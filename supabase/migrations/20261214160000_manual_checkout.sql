-- Proposed only: manual checkout built on the existing purchase and certificate ledger.
-- Apply after the seller-applications migration, only after isolated DB/RLS review.
create table public.payment_settings (
  id boolean primary key default true check(id),
  qr_url text check(qr_url is null or (length(qr_url)<=1000 and qr_url ~ '^https://[^[:space:]]+$')),
  instructions text not null default '' check(length(instructions)<=2000),
  updated_at timestamptz not null default now()
);
insert into public.payment_settings(id) values(true);
alter table public.payment_settings enable row level security;
create policy payment_settings_public_read on public.payment_settings for select to anon,authenticated using(true);
revoke all on public.payment_settings from anon,authenticated;
grant select on public.payment_settings to anon,authenticated;

create table public.manual_payment_orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique default ('VY-'||upper(encode(gen_random_bytes(10),'hex'))),
  purchase_id uuid not null unique references public.purchases(id),
  buyer_id uuid not null references public.users(id),
  status text not null default 'pending' check(status in ('pending','submitted','verified','rejected','refunded')),
  payment_reference text check(payment_reference is null or length(payment_reference) between 3 and 160),
  terms_snapshot jsonb not null,
  reviewed_by uuid references public.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index manual_verified_payment_reference on public.manual_payment_orders(lower(payment_reference)) where status='verified';
alter table public.manual_payment_orders enable row level security;
create policy manual_orders_private_read on public.manual_payment_orders for select to authenticated using(buyer_id=auth.uid() or public.is_admin());
revoke all on public.manual_payment_orders from anon,authenticated;
grant select on public.manual_payment_orders to authenticated;

create table public.buyer_license_submissions (
  purchase_id uuid primary key references public.purchases(id),
  buyer_id uuid not null references public.users(id),
  platform text not null check(platform in ('YouTube','Instagram')),
  channel_name text not null check(length(channel_name) between 1 and 120),
  channel_url text not null check(length(channel_url)<=500 and channel_url ~ '^https://[^[:space:]]+$'),
  intended_use text not null check(length(intended_use) between 10 and 2000),
  accepted_at timestamptz not null default now()
);
alter table public.buyer_license_submissions enable row level security;
create policy buyer_license_private_read on public.buyer_license_submissions for select to authenticated using(buyer_id=auth.uid() or public.is_admin());
revoke all on public.buyer_license_submissions from anon,authenticated;
grant select on public.buyer_license_submissions to authenticated;

create or replace function public.configure_manual_payment(p_qr_url text,p_instructions text) returns void
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_admin() then raise exception 'active admin required' using errcode='42501'; end if;
 if (nullif(btrim(p_qr_url),'') is null) <> (nullif(btrim(p_instructions),'') is null) then raise exception 'provide both QR URL and instructions, or clear both'; end if;
 update public.payment_settings set qr_url=nullif(btrim(p_qr_url),''),instructions=coalesce(btrim(p_instructions),''),updated_at=now() where id=true;
 insert into public.admin_actions(admin_id,action,entity_type,reason) values(auth.uid(),'payment_settings_updated','payment_settings','Payment configuration changed');
end $$;

create or replace function public.create_manual_order(p_listing_id uuid,p_licence_id uuid) returns uuid
language plpgsql security definer set search_path=public as $$
declare li public.listings%rowtype; lic public.listing_licences%rowtype; req_id uuid; purchase_id uuid; order_id uuid; terms jsonb;
begin
 if not exists(select 1 from public.users where id=auth.uid() and status='active') then raise exception 'active account required' using errcode='42501'; end if;
 -- Serialize all order creation and payment verification for this listing.
 select * into li from public.listings where id=p_listing_id for update;
 select * into lic from public.listing_licences where id=p_licence_id and listing_id=p_listing_id and active;
 if li.id is null or li.status<>'approved' or lic.id is null or lic.price_minor<=0 or li.seller_id=auth.uid() then raise exception 'listing or licence unavailable'; end if;
 if not exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=li.seller_id and u.status='active' and s.application_status='approved') then raise exception 'seller unavailable'; end if;
 if not public.is_listing_license_available(li.id,lic.kind) then raise exception 'licence no longer available'; end if;
 select mo.id into order_id from public.manual_payment_orders mo join public.purchases p on p.id=mo.purchase_id where mo.buyer_id=auth.uid() and p.listing_id=li.id and mo.status in ('pending','submitted','verified') limit 1;
 if order_id is not null then return order_id; end if;
 insert into public.purchase_requests(listing_id,buyer_id,licence_id,status,message) values(li.id,auth.uid(),lic.id,'approved','Manual checkout order') returning id into req_id;
 insert into public.purchases(request_id,listing_id,buyer_id,seller_id,licence_id,licence_kind,state,amount_minor,currency) values(req_id,li.id,auth.uid(),li.seller_id,lic.id,lic.kind,'awaiting_manual_payment',lic.price_minor,li.currency) returning id into purchase_id;
 terms:=jsonb_build_object('listing_title',li.title,'seller_id',li.seller_id,'buyer_id',auth.uid(),'kind',lic.kind,'permitted_platforms',lic.permitted_platforms,'editing_allowed',lic.editing_allowed,'commercial_use',lic.commercial_use,'redistribution_allowed',lic.redistribution_allowed,'attribution_required',lic.attribution_required,'duration_months',lic.duration_months,'geographic_restrictions',lic.geographic_restrictions,'seller_retains_use',lic.seller_retains_use,'price_minor',lic.price_minor,'currency',li.currency,'resale_and_sublicensing','Not permitted');
 insert into public.manual_payment_orders(purchase_id,buyer_id,terms_snapshot) values(purchase_id,auth.uid(),terms) returning id into order_id;
 return order_id;
end $$;

create or replace function public.submit_manual_payment(p_order_id uuid,p_reference text) returns void
language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from public.users where id=auth.uid() and status='active') then raise exception 'active account required'; end if;
 if not exists(select 1 from public.payment_settings where id and qr_url is not null and length(btrim(instructions))>0) then raise exception 'Official VYDEORA payment details will be available soon.'; end if;
 if p_reference is null or length(btrim(p_reference)) not between 3 and 160 or p_reference ~ '([0-9][- ]?){13,19}' then raise exception 'invalid payment reference; do not enter card details'; end if;
 update public.manual_payment_orders set status='submitted',payment_reference=btrim(p_reference) where id=p_order_id and buyer_id=auth.uid() and status in ('pending','rejected');
 if not found then raise exception 'order unavailable or already submitted'; end if;
end $$;

create or replace function public.review_manual_payment(p_order_id uuid,p_decision text,p_note text) returns void
language plpgsql security definer set search_path=public as $$
declare o public.manual_payment_orders%rowtype; p public.purchases%rowtype; li public.listings%rowtype;
begin
 if not public.is_admin() then raise exception 'active admin required' using errcode='42501'; end if;
 if p_decision not in ('verified','rejected') or length(btrim(coalesce(p_note,'')))<3 or length(p_note)>1000 then raise exception 'decision and review note required'; end if;
 -- Lock listing first, matching create_manual_order, then order and purchase.
 select * into o from public.manual_payment_orders where id=p_order_id;
 if not found then raise exception 'order not found'; end if;
 select * into p from public.purchases where id=o.purchase_id;
 select * into li from public.listings where id=p.listing_id for update;
 select * into o from public.manual_payment_orders where id=p_order_id for update;
 if o.status<>'submitted' then raise exception 'payment is not awaiting review'; end if;
 if p_decision='verified' then
   if li.status<>'approved' or not exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=li.seller_id and u.status='active' and s.application_status='approved') then raise exception 'listing or seller unavailable'; end if;
   if not public.is_listing_license_available(li.id,p.licence_kind) then raise exception 'licence no longer available; reject and reconcile payment manually'; end if;
   if not exists(select 1 from public.listing_licences x where x.id=p.licence_id and x.listing_id=li.id and x.active and x.price_minor=p.amount_minor and x.kind=p.licence_kind and to_jsonb(x.permitted_platforms)=o.terms_snapshot->'permitted_platforms' and x.editing_allowed=(o.terms_snapshot->>'editing_allowed')::boolean and x.commercial_use=(o.terms_snapshot->>'commercial_use')::boolean and x.redistribution_allowed=(o.terms_snapshot->>'redistribution_allowed')::boolean and x.attribution_required=(o.terms_snapshot->>'attribution_required')::boolean and x.duration_months is not distinct from (o.terms_snapshot->>'duration_months')::integer and x.geographic_restrictions is not distinct from o.terms_snapshot->>'geographic_restrictions' and x.seller_retains_use=(o.terms_snapshot->>'seller_retains_use')::boolean) then raise exception 'licence terms changed; reject and reconcile payment manually'; end if;
   insert into public.transactions(purchase_id,amount_minor,currency,recorded_by,external_reference,note) values(p.id,p.amount_minor,p.currency,auth.uid(),o.payment_reference,left(p_note,1000));
   insert into public.seller_earnings(purchase_id,seller_id,gross_minor,seller_share_minor,marketplace_fee_minor) values(p.id,p.seller_id,p.amount_minor,floor(p.amount_minor*0.85),p.amount_minor-floor(p.amount_minor*0.85));
   update public.purchases set state='payment_recorded',updated_at=now() where id=p.id and state='awaiting_manual_payment';
   if not found then raise exception 'purchase is not awaiting payment'; end if;
 end if;
 update public.manual_payment_orders set status=p_decision,reviewed_by=auth.uid(),reviewed_at=now() where id=o.id;
 insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'manual_payment_'||p_decision,'purchase',p.id,left(p_note,1000));
end $$;

create or replace function public.complete_buyer_licence(p_order_id uuid,p_platform text,p_channel_name text,p_channel_url text,p_intended_use text,p_accept boolean) returns void
language plpgsql security definer set search_path=public as $$
declare o public.manual_payment_orders%rowtype; p public.purchases%rowtype; channel_host text;
begin
 if not exists(select 1 from public.users where id=auth.uid() and status='active') then raise exception 'active account required'; end if;
 select * into o from public.manual_payment_orders where id=p_order_id and buyer_id=auth.uid() for update;
 if not found or o.status<>'verified' or p_accept is not true then raise exception 'verified payment and licence acceptance required'; end if;
 select * into p from public.purchases where id=o.purchase_id for update;
 if p.state<>'payment_recorded' then raise exception 'licence already completed or purchase unavailable'; end if;
 if p_platform not in ('YouTube','Instagram') or not (o.terms_snapshot->'permitted_platforms' ? p_platform) then raise exception 'platform is not permitted by this licence'; end if;
 channel_host:=case when p_platform='YouTube' then '^https://(www\.)?youtube\.com/' else '^https://(www\.)?instagram\.com/' end;
 if p_channel_url !~ channel_host then raise exception 'enter a valid channel URL for the selected platform'; end if;
 insert into public.buyer_license_submissions(purchase_id,buyer_id,platform,channel_name,channel_url,intended_use) values(p.id,auth.uid(),p_platform,btrim(p_channel_name),btrim(p_channel_url),btrim(p_intended_use));
 insert into public.licence_certificates(purchase_id,terms_snapshot) values(p.id,o.terms_snapshot||jsonb_build_object('order_reference',o.order_reference,'destination_platform',p_platform,'channel_name',btrim(p_channel_name)));
 update public.purchases set state='licence_issued',updated_at=now() where id=p.id;
end $$;

revoke all on function public.configure_manual_payment(text,text), public.create_manual_order(uuid,uuid), public.submit_manual_payment(uuid,text), public.review_manual_payment(uuid,text,text), public.complete_buyer_licence(uuid,text,text,text,text,boolean) from public,anon;
grant execute on function public.configure_manual_payment(text,text), public.create_manual_order(uuid,uuid), public.submit_manual_payment(uuid,text), public.review_manual_payment(uuid,text,text), public.complete_buyer_licence(uuid,text,text,text,text,boolean) to authenticated;

-- Existing published and historical listings remain untouched. Resubmissions must use the new taxonomy.
alter table public.listings add column gaming_title text check(gaming_title is null or length(btrim(gaming_title)) between 2 and 120);
create or replace function public.submit_listing(p_listing_id uuid) returns void language plpgsql security definer set search_path=public as $$
declare item public.listings%rowtype; parent_slug text; preview text;
begin
 if not exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=auth.uid() and u.role='seller' and u.status='active' and s.application_status='approved') then raise exception 'approved seller required' using errcode='42501'; end if;
 select * into item from public.listings where id=p_listing_id and seller_id=auth.uid() for update;
 if item.id is null or item.status::text not in ('draft','rejected','needs_evidence') then raise exception 'listing not editable'; end if;
 if item.gaming_title is null or length(btrim(item.gaming_title))<2 then raise exception 'gaming title required'; end if;
 select parent.slug into parent_slug from public.categories c join public.categories parent on parent.id=c.parent_id where c.id=item.category_id and c.active and parent.active and parent.slug in ('youtube','instagram');
 if parent_slug is null then raise exception 'select an active platform subcategory'; end if;
 select public_url into preview from public.listing_assets where listing_id=item.id and kind='preview' order by created_at limit 1;
 if preview is null then raise exception 'authorized preview required'; end if;
 if parent_slug='youtube' and preview !~ '^https://((www\.|m\.)?youtube\.com/(watch\?([^#]*&)?v=[A-Za-z0-9_-]{11}([&#].*)?|(shorts|embed)/[A-Za-z0-9_-]{11}/?(\?.*)?)|youtu\.be/[A-Za-z0-9_-]{11}/?(\?.*)?)$' then raise exception 'valid YouTube video URL required'; end if;
 if not exists(select 1 from public.listing_licences where listing_id=item.id and active and price_minor>0 and duration_months>0 and cardinality(permitted_platforms)>0 and permitted_platforms <@ array['YouTube','Instagram']::text[]) then raise exception 'price, duration and valid permitted platforms required'; end if;
 if not exists(select 1 from public.listing_assets where listing_id=item.id and kind='thumbnail' and public_url is not null) then raise exception 'thumbnail required'; end if;
 if not exists(select 1 from public.ownership_declarations where listing_id=item.id and declared_by=auth.uid() and creator_or_authorized and gameplay_rights_confirmed and music_cleared and third_party_footage_authorized and included_assets_licensed and publisher_policy_confirmed and (item.status::text<>'needs_evidence' or evidence_locator is not null)) then raise exception 'rights declarations and requested evidence required'; end if;
 update public.listings set status='pending',submitted_at=now(),review_note=null where id=item.id;
end $$;

-- Approval follows submission, not a direct draft-to-public administrative shortcut.
create or replace function public.review_listing(p_listing_id uuid,p_decision text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
declare old_status text; owner_id uuid;
begin
 if not public.is_admin() then raise exception 'active admin required' using errcode='42501'; end if;
 if p_decision not in ('approved','rejected','suspended','needs_evidence') then raise exception 'invalid moderation decision'; end if;
 select status::text,seller_id into old_status,owner_id from public.listings where id=p_listing_id for update;
 if old_status is null then raise exception 'listing not found'; end if;
 if p_decision in ('approved','rejected') and old_status<>'pending' then raise exception 'listing must be pending review'; end if;
 if p_decision='needs_evidence' and old_status not in ('pending','suspended') then raise exception 'listing must be pending or suspended'; end if;
 if p_decision='suspended' and old_status not in ('approved','pending') then raise exception 'listing cannot be suspended from this state'; end if;
 if p_decision='approved' and not exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=owner_id and u.role='seller' and u.status='active' and s.application_status='approved') then raise exception 'approved seller required'; end if;
 update public.listings set status=p_decision::public.review_state,reviewed_at=now(),review_note=left(coalesce(p_reason,''),1000) where id=p_listing_id;
 insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason,metadata) values(auth.uid(),'listing_'||p_decision,'listing',p_listing_id,left(coalesce(p_reason,''),1000),jsonb_build_object('previous_status',old_status));
end $$;
