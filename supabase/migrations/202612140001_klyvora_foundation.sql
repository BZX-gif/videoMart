-- KLYVORA foundational schema. Video binaries stay outside this database.
create extension if not exists pgcrypto;

create type public.account_role as enum ('buyer','seller','admin');
create type public.review_state as enum ('draft','pending','approved','rejected','suspended');
create type public.licence_kind as enum ('non_exclusive','exclusive');
create type public.request_state as enum ('pending','approved','declined','cancelled');
create type public.purchase_state as enum ('awaiting_manual_payment','payment_recorded','licence_issued','delivery_pending','delivered','refunded','disputed');
create type public.report_state as enum ('open','under_review','resolved','dismissed');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  role public.account_role not null default 'buyer',
  status text not null default 'active' check (status in ('active','suspended','closed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.seller_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  handle text not null unique, bio text not null default '', avatar_url text,
  application_status text not null default 'pending' check (application_status in ('pending','approved','rejected','suspended')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.buyer_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  display_name text not null default '', created_at timestamptz not null default now()
);
create table public.categories (
  id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null,
  parent_id uuid references public.categories(id), active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.listings (
  id uuid primary key default gen_random_uuid(), seller_id uuid not null references public.users(id),
  category_id uuid not null references public.categories(id), slug text not null unique,
  title text not null check (char_length(title) between 4 and 120), description text not null default '',
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0), resolution text,
  language text not null default 'English', price_minor bigint not null check(price_minor >= 0), currency char(3) not null default 'INR',
  status public.review_state not null default 'draft', submitted_at timestamptz, reviewed_at timestamptz,
  review_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index listings_public_search_idx on public.listings(status, category_id, created_at desc);
create index listings_seller_idx on public.listings(seller_id, created_at desc);
create table public.listing_assets (
  id uuid primary key default gen_random_uuid(), listing_id uuid not null references public.listings(id) on delete cascade,
  kind text not null check(kind in ('thumbnail','preview','original','evidence')),
  public_url text, private_locator text, label text,
  created_at timestamptz not null default now(),
  check ((kind in ('thumbnail','preview') and public_url ~ '^https://[^[:space:]]+$' and private_locator is null) or (kind in ('original','evidence') and public_url is null and (private_locator is null or private_locator ~ '^https://[^[:space:]]+$')))
);
create index listing_assets_listing_idx on public.listing_assets(listing_id);
create table public.listing_licences (
  id uuid primary key default gen_random_uuid(), listing_id uuid not null references public.listings(id) on delete cascade,
  kind public.licence_kind not null, price_minor bigint not null check(price_minor >= 0),
  permitted_platforms text[] not null default array['YouTube'], editing_allowed boolean not null default true,
  commercial_use boolean not null default true, redistribution_allowed boolean not null default false,
  attribution_required boolean not null default false, duration_months integer,
  geographic_restrictions text, seller_retains_use boolean not null default true, active boolean not null default true,
  created_at timestamptz not null default now(), unique(listing_id, kind)
);
create table public.ownership_declarations (
  id uuid primary key default gen_random_uuid(), listing_id uuid not null unique references public.listings(id) on delete cascade,
  creator_or_authorized boolean not null, gameplay_rights_confirmed boolean not null,
  music_cleared boolean not null, third_party_footage_authorized boolean not null,
  included_assets_licensed boolean not null, publisher_policy_confirmed boolean not null,
  declaration_text text not null, evidence_locator text check(evidence_locator is null or evidence_locator ~ '^https://[^[:space:]]+$'), declared_at timestamptz not null default now(),
  declared_by uuid not null references public.users(id)
);
create table public.purchase_requests (
  id uuid primary key default gen_random_uuid(), listing_id uuid not null references public.listings(id),
  buyer_id uuid not null references public.users(id), licence_id uuid not null references public.listing_licences(id),
  message text not null default '', status public.request_state not null default 'pending',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index purchase_requests_buyer_idx on public.purchase_requests(buyer_id, created_at desc);
create table public.purchases (
  id uuid primary key default gen_random_uuid(), request_id uuid not null unique references public.purchase_requests(id),
  listing_id uuid not null references public.listings(id), buyer_id uuid not null references public.users(id),
  seller_id uuid not null references public.users(id), licence_id uuid not null references public.listing_licences(id), licence_kind public.licence_kind not null,
  state public.purchase_state not null default 'awaiting_manual_payment', amount_minor bigint not null check(amount_minor >= 0),
  currency char(3) not null default 'INR', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index purchases_buyer_idx on public.purchases(buyer_id, created_at desc);
create index purchases_listing_idx on public.purchases(listing_id, state);
create unique index one_exclusive_purchase_per_listing on public.purchases(listing_id)
  where licence_kind='exclusive' and state in ('payment_recorded','licence_issued','delivery_pending','delivered','disputed');
create table public.licence_certificates (
  id uuid primary key default gen_random_uuid(), purchase_id uuid not null unique references public.purchases(id),
  certificate_number text not null unique default ('KLY-' || upper(substr(encode(gen_random_bytes(8),'hex'),1,12))),
  terms_snapshot jsonb not null, issued_at timestamptz not null default now(), revoked_at timestamptz, revoked_reason text
);
create table public.download_authorizations (
  id uuid primary key default gen_random_uuid(), purchase_id uuid not null references public.purchases(id),
  authorized_by uuid not null references public.users(id), delivery_method text not null default 'admin_coordinated',
  delivery_reference_private text, expires_at timestamptz, accessed_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.transactions (
  id uuid primary key default gen_random_uuid(), purchase_id uuid not null unique references public.purchases(id),
  amount_minor bigint not null check(amount_minor >= 0), currency char(3) not null default 'INR',
  recorded_by uuid not null references public.users(id), external_reference text, note text not null default '',
  recorded_at timestamptz not null default now()
);
create table public.seller_earnings (
  id uuid primary key default gen_random_uuid(), purchase_id uuid not null unique references public.purchases(id),
  seller_id uuid not null references public.users(id), gross_minor bigint not null,
  seller_share_minor bigint not null, marketplace_fee_minor bigint not null,
  split_basis_points integer not null default 8500 check(split_basis_points between 0 and 10000), created_at timestamptz not null default now()
);
create table public.payout_requests (
  id uuid primary key default gen_random_uuid(), seller_id uuid not null references public.users(id),
  amount_minor bigint not null check(amount_minor > 0), status text not null default 'requested' check(status in ('requested','under_review','approved','rejected','paid')),
  payout_details_private text, admin_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.favourites (
  buyer_id uuid not null references public.users(id) on delete cascade, listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(), primary key(buyer_id, listing_id)
);
create table public.copyright_reports (
  id uuid primary key default gen_random_uuid(), listing_id uuid references public.listings(id), reporter_id uuid references public.users(id),
  reporter_name text not null, reporter_email text not null, claim_type text not null, details text not null,
  evidence_locator_private text check(evidence_locator_private is null or evidence_locator_private ~ '^https://[^[:space:]]+$'), status public.report_state not null default 'open', outcome text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(), sender_id uuid references public.users(id),
  sender_name text not null, sender_email text not null, topic text not null, message text not null,
  status text not null default 'open' check(status in ('open','in_progress','closed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.admin_actions (
  id uuid primary key default gen_random_uuid(), admin_id uuid not null references public.users(id),
  action text not null, entity_type text not null, entity_id uuid, reason text not null,
  metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  title text not null, body text not null, read_at timestamptz, created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.users where id=auth.uid() and role='admin' and status='active') $$;
create or replace function public.is_listing_license_available(p_listing_id uuid,p_kind public.licence_kind) returns boolean language sql stable security definer set search_path=public
as $$ select not exists(select 1 from public.purchases p where p.listing_id=p_listing_id and p.state in ('payment_recorded','licence_issued','delivery_pending','delivered','disputed') and (p_kind='exclusive' or p.licence_kind='exclusive')) $$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public
as $$ declare wanted text; safe_role public.account_role; begin
  wanted := coalesce(new.raw_user_meta_data->>'role','buyer');
  safe_role := case when wanted='seller' then 'seller'::public.account_role else 'buyer'::public.account_role end;
  insert into public.users(id,email,display_name,role) values(new.id,coalesce(new.email,''),coalesce(new.raw_user_meta_data->>'display_name',''),safe_role);
  if safe_role='seller' then
    insert into public.seller_profiles(user_id,handle) values(new.id,lower(regexp_replace(coalesce(new.raw_user_meta_data->>'handle','creator-'||substr(new.id::text,1,8)),'[^a-zA-Z0-9_-]','','g')));
  else insert into public.buyer_profiles(user_id,display_name) values(new.id,coalesce(new.raw_user_meta_data->>'display_name','')); end if;
  return new;
end $$;
create trigger auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path=public as $$ begin new.updated_at=now(); return new; end $$;
create trigger users_touch before update on public.users for each row execute procedure public.touch_updated_at();
create trigger listings_touch before update on public.listings for each row execute procedure public.touch_updated_at();
create trigger seller_profiles_touch before update on public.seller_profiles for each row execute procedure public.touch_updated_at();
create trigger contact_messages_touch before update on public.contact_messages for each row execute procedure public.touch_updated_at();
create or replace function public.protect_privileged_fields() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then
    if tg_table_name='users' and (new.role is distinct from old.role or new.status is distinct from old.status) then raise exception 'role and account status are admin-managed' using errcode='42501'; end if;
    if tg_table_name='seller_profiles' and new.application_status is distinct from old.application_status then raise exception 'seller application status is admin-managed' using errcode='42501'; end if;
  end if;
  return new;
end $$;
create trigger protect_user_fields before update on public.users for each row execute procedure public.protect_privileged_fields();
create trigger protect_seller_fields before update on public.seller_profiles for each row execute procedure public.protect_privileged_fields();

-- Only admin can fulfill an inquiry. Row lock serializes conflicting exclusive sales.
create or replace function public.admin_fulfill_purchase(p_request_id uuid, p_amount_minor bigint, p_payment_reference text default null, p_note text default '')
returns uuid language plpgsql security definer set search_path=public as $$
declare req public.purchase_requests%rowtype; li public.listings%rowtype; lic public.listing_licences%rowtype; new_purchase uuid; terms jsonb;
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  select * into req from public.purchase_requests where id=p_request_id for update;
  if not found or req.status <> 'pending' then raise exception 'request is not pending'; end if;
  select * into li from public.listings where id=req.listing_id for update;
  select * into lic from public.listing_licences where id=req.licence_id and active;
  if li.status <> 'approved' or lic.id is null then raise exception 'listing or licence unavailable'; end if;
  if p_amount_minor <> lic.price_minor then raise exception 'amount must match listed licence price'; end if;
  if not public.is_listing_license_available(li.id,lic.kind) then raise exception 'licence conflicts with an existing completed purchase'; end if;
  update public.purchase_requests set status='approved',updated_at=now() where id=req.id;
  insert into public.purchases(request_id,listing_id,buyer_id,seller_id,licence_id,licence_kind,state,amount_minor)
  values(req.id,li.id,req.buyer_id,li.seller_id,lic.id,lic.kind,'payment_recorded',p_amount_minor) returning id into new_purchase;
  insert into public.transactions(purchase_id,amount_minor,recorded_by,external_reference,note) values(new_purchase,p_amount_minor,auth.uid(),p_payment_reference,p_note);
  insert into public.seller_earnings(purchase_id,seller_id,gross_minor,seller_share_minor,marketplace_fee_minor)
  values(new_purchase,li.seller_id,p_amount_minor,floor(p_amount_minor*0.85),p_amount_minor-floor(p_amount_minor*0.85));
  terms := jsonb_build_object('kind',lic.kind,'permitted_platforms',lic.permitted_platforms,'editing_allowed',lic.editing_allowed,'commercial_use',lic.commercial_use,'redistribution_allowed',lic.redistribution_allowed,'attribution_required',lic.attribution_required,'duration_months',lic.duration_months,'geographic_restrictions',lic.geographic_restrictions,'seller_retains_use',lic.seller_retains_use,'price_minor',lic.price_minor,'currency',li.currency);
  insert into public.licence_certificates(purchase_id,terms_snapshot) values(new_purchase,terms);
  update public.purchases set state='licence_issued',updated_at=now() where id=new_purchase;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'fulfill_purchase','purchase',new_purchase,'Admin-recorded pilot transaction');
  return new_purchase;
end $$;

-- Submission and moderation state changes only occur through auditable functions.
create or replace function public.request_payout(p_amount_minor bigint) returns uuid language plpgsql security definer set search_path=public as $$
declare available bigint; created uuid;
begin
  if auth.uid() is null or not exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active') then raise exception 'active seller required' using errcode='42501'; end if;
  select coalesce((select sum(seller_share_minor) from public.seller_earnings where seller_id=auth.uid()),0)-coalesce((select sum(amount_minor) from public.payout_requests where seller_id=auth.uid() and status<>'rejected'),0) into available;
  if p_amount_minor<=0 or p_amount_minor>available then raise exception 'requested amount exceeds available balance'; end if;
  insert into public.payout_requests(seller_id,amount_minor) values(auth.uid(),p_amount_minor) returning id into created;
  return created;
end $$;
create or replace function public.submit_listing(p_listing_id uuid) returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'authentication required' using errcode='42501'; end if;
  if not exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active') then raise exception 'active seller required' using errcode='42501'; end if;
  if not exists(select 1 from public.listings where id=p_listing_id and seller_id=auth.uid() and status in ('draft','rejected')) then raise exception 'listing not editable'; end if;
  if not exists(select 1 from public.listing_licences where listing_id=p_listing_id and active) then raise exception 'licence terms required'; end if;
  if not exists(select 1 from public.listing_assets where listing_id=p_listing_id and kind='thumbnail') then raise exception 'thumbnail required'; end if;
  if not exists(select 1 from public.listing_assets where listing_id=p_listing_id and kind='original') then raise exception 'private source storage reference required'; end if;
  if not exists(select 1 from public.ownership_declarations where listing_id=p_listing_id and declared_by=auth.uid() and creator_or_authorized and gameplay_rights_confirmed and music_cleared and third_party_footage_authorized and included_assets_licensed and publisher_policy_confirmed) then raise exception 'all rights declarations must be confirmed'; end if;
  update public.listings set status='pending',submitted_at=now(),review_note=null where id=p_listing_id;
end $$;
create or replace function public.review_seller(p_user_id uuid,p_decision text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_decision not in ('approved','rejected','suspended') then raise exception 'invalid seller decision'; end if;
  update public.seller_profiles set application_status=p_decision where user_id=p_user_id;
  if not found then raise exception 'seller not found'; end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'seller_'||p_decision,'seller',p_user_id,coalesce(p_reason,''));
end $$;
create or replace function public.review_copyright_report(p_report_id uuid,p_decision text,p_outcome text) returns void language plpgsql security definer set search_path=public as $$
declare target_listing uuid;
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_decision not in ('under_review','resolved','dismissed') then raise exception 'invalid report decision'; end if;
  update public.copyright_reports set status=p_decision::public.report_state,outcome=left(p_outcome,2000),updated_at=now() where id=p_report_id returning listing_id into target_listing;
  if not found then raise exception 'report not found'; end if;
  if p_decision='resolved' and target_listing is not null then update public.listings set status='suspended',review_note='Suspended during copyright report resolution',reviewed_at=now() where id=target_listing; end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'copyright_'||p_decision,'copyright_report',p_report_id,coalesce(p_outcome,''));
end $$;
create or replace function public.admin_record_delivery(p_purchase_id uuid) returns uuid language plpgsql security definer set search_path=public as $$
declare created uuid; current_state public.purchase_state;
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  select state into current_state from public.purchases where id=p_purchase_id for update;
  if not found or current_state not in ('licence_issued','delivery_pending') then raise exception 'purchase is not eligible for manual delivery'; end if;
  insert into public.download_authorizations(purchase_id,authorized_by,delivery_method,expires_at) values(p_purchase_id,auth.uid(),'admin_coordinated',now()+interval '72 hours') returning id into created;
  update public.purchases set state='delivered',updated_at=now() where id=p_purchase_id;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'manual_delivery_recorded','purchase',p_purchase_id,'Delivery coordinated outside platform; no private source link stored');
  return created;
end $$;
create or replace function public.review_payout(p_payout_id uuid,p_decision text,p_note text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_decision not in ('under_review','approved','rejected') then raise exception 'invalid payout decision'; end if;
  update public.payout_requests set status=p_decision,admin_note=left(p_note,1000),updated_at=now() where id=p_payout_id and status in ('requested','under_review');
  if not found then raise exception 'payout request unavailable'; end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'payout_'||p_decision,'payout_request',p_payout_id,coalesce(p_note,''));
end $$;
create or replace function public.review_contact_message(p_message_id uuid,p_status text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_status not in ('in_progress','closed') then raise exception 'invalid contact status'; end if;
  update public.contact_messages set status=p_status,updated_at=now() where id=p_message_id;
  if not found then raise exception 'message not found'; end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'contact_'||p_status,'contact_message',p_message_id,'Support request handled');
end $$;
create or replace function public.set_user_status(p_user_id uuid,p_status text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_status not in ('active','suspended','closed') then raise exception 'invalid account status'; end if;
  update public.users set status=p_status where id=p_user_id and role<>'admin';
  if not found then raise exception 'user unavailable or admin account protected'; end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'user_'||p_status,'user',p_user_id,coalesce(p_reason,''));
end $$;
create or replace function public.review_listing(p_listing_id uuid,p_decision text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
declare old_status public.review_state;
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_decision not in ('approved','rejected','suspended') then raise exception 'invalid moderation decision'; end if;
  select status into old_status from public.listings where id=p_listing_id for update;
  if not found then raise exception 'listing not found'; end if;
  update public.listings set status=p_decision::public.review_state,reviewed_at=now(),review_note=left(p_reason,1000) where id=p_listing_id;
  if p_decision='approved' then update public.seller_profiles set application_status='approved' where user_id=(select seller_id from public.listings where id=p_listing_id) and application_status='pending'; end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason,metadata) values(auth.uid(),'listing_'||p_decision,'listing',p_listing_id,coalesce(p_reason,''),jsonb_build_object('previous_status',old_status));
end $$;

-- Prevent mutation/removal of transaction ledger rows.
create or replace function public.block_ledger_mutation() returns trigger language plpgsql set search_path=public as $$ begin raise exception 'financial ledger entries are immutable'; end $$;
create trigger immutable_transactions before update or delete on public.transactions for each row execute procedure public.block_ledger_mutation();
create trigger immutable_certificates before update or delete on public.licence_certificates for each row execute procedure public.block_ledger_mutation();

alter table public.users enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.buyer_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.listings enable row level security;
alter table public.listing_assets enable row level security;
alter table public.listing_licences enable row level security;
alter table public.ownership_declarations enable row level security;
alter table public.purchase_requests enable row level security;
alter table public.purchases enable row level security;
alter table public.licence_certificates enable row level security;
alter table public.download_authorizations enable row level security;
alter table public.transactions enable row level security;
alter table public.seller_earnings enable row level security;
alter table public.payout_requests enable row level security;
alter table public.favourites enable row level security;
alter table public.copyright_reports enable row level security;
alter table public.admin_actions enable row level security;
alter table public.notifications enable row level security;
alter table public.contact_messages enable row level security;

create policy users_read_self_admin on public.users for select using(id=auth.uid() or public.is_admin());
create policy seller_profiles_public_approved on public.seller_profiles for select using(application_status='approved' or user_id=auth.uid() or public.is_admin());
create policy seller_profiles_owner_update on public.seller_profiles for update using(user_id=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active')) with check(user_id=auth.uid());
create policy buyer_profiles_self on public.buyer_profiles for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());
create policy categories_public_read on public.categories for select using(active=true or public.is_admin());
create policy listings_public_read on public.listings for select using(status='approved' or seller_id=auth.uid() or public.is_admin());
create policy listings_seller_insert on public.listings for insert with check(seller_id=auth.uid() and status='draft' and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'));
create policy listings_seller_update on public.listings for update using(seller_id=auth.uid() and status in ('draft','rejected') and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active')) with check(seller_id=auth.uid() and status in ('draft','rejected') and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'));
create policy listings_admin_update on public.listings for update using(public.is_admin()) with check(public.is_admin());
create policy listings_seller_delete_draft on public.listings for delete using(seller_id=auth.uid() and status='draft');
create policy listing_assets_authorized_read on public.listing_assets for select using(
  exists(select 1 from public.listings l where l.id=listing_id and ((l.status='approved' and kind in ('thumbnail','preview')) or l.seller_id=auth.uid() or public.is_admin()))
  or exists(select 1 from public.purchases p where p.listing_id=listing_id and p.buyer_id=auth.uid() and p.state in ('licence_issued','delivery_pending','delivered') and kind='original'));
create policy listing_assets_seller_write on public.listing_assets for all using((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin()) with check((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin());
create policy licences_public_read on public.listing_licences for select using((active and exists(select 1 from public.listings l where l.id=listing_id and l.status='approved') and public.is_listing_license_available(listing_id,kind)) or public.is_admin());
create policy licences_seller_manage on public.listing_licences for all using((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin()) with check((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin());
create policy ownership_private_read on public.ownership_declarations for select using(declared_by=auth.uid() or public.is_admin());
create policy ownership_seller_insert on public.ownership_declarations for insert with check(declared_by=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active') and exists(select 1 from public.listings where id=listing_id and seller_id=auth.uid() and status='draft'));
create policy ownership_seller_update on public.ownership_declarations for update using(declared_by=auth.uid() and exists(select 1 from public.listings where id=listing_id and seller_id=auth.uid() and status='draft')) with check(declared_by=auth.uid() and exists(select 1 from public.listings where id=listing_id and seller_id=auth.uid() and status='draft'));
create policy requests_read_related on public.purchase_requests for select using(buyer_id=auth.uid() or exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid()) or public.is_admin());
create policy requests_buyer_insert on public.purchase_requests for insert with check(buyer_id=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='buyer' and status='active') and exists(select 1 from public.listings l join public.listing_licences x on x.listing_id=l.id where l.id=listing_id and l.status='approved' and x.id=licence_id and x.active and public.is_listing_license_available(l.id,x.kind)));
create policy purchases_related_read on public.purchases for select using(buyer_id=auth.uid() or seller_id=auth.uid() or public.is_admin());
create policy cert_buyer_admin_read on public.licence_certificates for select using(public.is_admin() or exists(select 1 from public.purchases p where p.id=purchase_id and (p.buyer_id=auth.uid() or p.seller_id=auth.uid())));
create policy downloads_related_read on public.download_authorizations for select using(public.is_admin() or exists(select 1 from public.purchases p where p.id=purchase_id and p.buyer_id=auth.uid()));
create policy transactions_related_read on public.transactions for select using(public.is_admin() or exists(select 1 from public.purchases p where p.id=purchase_id and (p.buyer_id=auth.uid() or p.seller_id=auth.uid())));
create policy earnings_owner_admin_read on public.seller_earnings for select using(seller_id=auth.uid() or public.is_admin());
create policy payouts_owner_admin_read on public.payout_requests for select using(seller_id=auth.uid() or public.is_admin());
create policy payouts_owner_insert on public.payout_requests for insert with check(seller_id=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'));
create policy favourites_owner on public.favourites for all using(buyer_id=auth.uid() or public.is_admin()) with check(buyer_id=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='buyer' and status='active') and exists(select 1 from public.listings where id=listing_id and status='approved'));
create policy reports_private_read on public.copyright_reports for select using(reporter_id=auth.uid() or public.is_admin());
create policy reports_submit on public.copyright_reports for insert with check((reporter_id=auth.uid() or reporter_id is null) and status='open');
create policy admin_actions_admin_read on public.admin_actions for select using(public.is_admin());
create policy contact_admin_read on public.contact_messages for select using(public.is_admin());
create policy contact_public_insert on public.contact_messages for insert with check(status='open' and (sender_id=auth.uid() or sender_id is null));
create policy notifications_owner on public.notifications for all using(user_id=auth.uid() or public.is_admin()) with check(user_id=auth.uid() or public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.listings, public.seller_profiles, public.listing_licences, public.listing_assets to anon, authenticated;
grant select,insert,update on public.users, public.seller_profiles, public.buyer_profiles, public.listings, public.listing_assets, public.listing_licences, public.ownership_declarations, public.purchase_requests, public.favourites, public.notifications to authenticated;
grant delete on public.listings to authenticated;
grant insert (listing_id,reporter_name,reporter_email,claim_type,details,evidence_locator_private) on public.copyright_reports to anon;
grant insert (listing_id,reporter_id,reporter_name,reporter_email,claim_type,details,evidence_locator_private) on public.copyright_reports to authenticated;
grant insert (sender_id,sender_name,sender_email,topic,message) on public.contact_messages to anon, authenticated;
grant select on public.purchases, public.licence_certificates, public.download_authorizations, public.transactions, public.seller_earnings, public.admin_actions, public.copyright_reports, public.contact_messages, public.payout_requests to authenticated;
revoke all on function public.admin_fulfill_purchase(uuid,bigint,text,text) from public, anon;
revoke all on function public.submit_listing(uuid) from public, anon;
revoke all on function public.request_payout(bigint) from public, anon;
revoke all on function public.review_listing(uuid,text,text) from public, anon;
revoke all on function public.review_seller(uuid,text,text) from public, anon;
revoke all on function public.review_copyright_report(uuid,text,text) from public, anon;
revoke all on function public.review_payout(uuid,text,text) from public, anon;
revoke all on function public.admin_record_delivery(uuid) from public, anon;
revoke all on function public.set_user_status(uuid,text,text) from public, anon;
revoke all on function public.review_contact_message(uuid,text) from public, anon;
grant execute on function public.admin_fulfill_purchase(uuid,bigint,text,text) to authenticated;
grant execute on function public.submit_listing(uuid) to authenticated;
grant execute on function public.request_payout(bigint) to authenticated;
grant execute on function public.review_listing(uuid,text,text) to authenticated;
grant execute on function public.review_seller(uuid,text,text) to authenticated;
grant execute on function public.review_copyright_report(uuid,text,text) to authenticated;
grant execute on function public.review_payout(uuid,text,text) to authenticated;
grant execute on function public.admin_record_delivery(uuid) to authenticated;
grant execute on function public.set_user_status(uuid,text,text) to authenticated;
grant execute on function public.review_contact_message(uuid,text) to authenticated;

insert into public.categories(slug,name) values
('gameplay','Gameplay'),('cinematic-montage','Cinematic montage'),('tips-and-tricks','Tips and tricks'),('character-guides','Character guides'),('weapon-guides','Weapon guides'),('esports-highlights','Esports highlights'),('custom-room-highlights','Custom-room highlights'),('tutorials','Tutorials'),('other-original-gaming-content','Other original gaming content')
on conflict(slug) do nothing;
