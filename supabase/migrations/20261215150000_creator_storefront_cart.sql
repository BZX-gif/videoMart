-- Prerequisite: apply/review 20261214150000_seller_applications.sql and
-- 20261214160000_manual_checkout.sql before this migration. The live project
-- was not changed by this repository patch.
-- Verified seller storefront themes, avatar storage, and account-scoped buyer carts.
-- Payment collection remains explicitly disabled until official provider/QR setup is completed.

alter table public.seller_profiles
  add column if not exists storefront_theme text not null default 'crownreign';

do $$ begin
  if not exists(select 1 from pg_constraint where conname='seller_profiles_storefront_theme_check' and conrelid='public.seller_profiles'::regclass) then
    alter table public.seller_profiles add constraint seller_profiles_storefront_theme_check
      check (storefront_theme in ('crownreign','tuhate'));
  end if;
end $$;

create or replace function public.guard_verified_creator_media()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then
    if new.avatar_url is distinct from old.avatar_url and new.avatar_url is not null then
      if not exists(
        select 1 from public.users u
        where u.id=new.user_id and u.role='seller' and u.status='active'
          and exists(select 1 from public.seller_profiles s where s.user_id=u.id and s.application_status='approved')
      ) then raise exception 'approved sellers only can upload profile avatars' using errcode='42501'; end if;
      if new.avatar_url !~ ('^https://[^/]+/storage/v1/object/public/creator-avatars/'||new.user_id::text||'/[^[:space:]]+$') then
        raise exception 'avatar must be stored in the creator avatar bucket' using errcode='22023';
      end if;
    end if;
    if new.storefront_theme is distinct from old.storefront_theme and not exists(
      select 1 from public.users u join public.seller_profiles s on s.user_id=u.id
      where u.id=new.user_id and u.role='seller' and u.status='active' and s.application_status='approved'
    ) then raise exception 'approved sellers only can change storefront themes' using errcode='42501'; end if;
  end if;
  return new;
end $$;

drop trigger if exists guard_verified_creator_media on public.seller_profiles;
create trigger guard_verified_creator_media before update on public.seller_profiles
for each row execute function public.guard_verified_creator_media();

create table if not exists public.buyer_cart_items (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.users(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  licence_id uuid not null references public.listing_licences(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(buyer_id,listing_id)
);
create index if not exists buyer_cart_items_buyer_created_idx on public.buyer_cart_items(buyer_id,created_at desc);
alter table public.buyer_cart_items enable row level security;
revoke all on public.buyer_cart_items from anon,authenticated;
grant select,insert,delete on public.buyer_cart_items to authenticated;
drop policy if exists buyer_cart_owner_read on public.buyer_cart_items;
create policy buyer_cart_owner_read on public.buyer_cart_items for select to authenticated using(buyer_id=auth.uid());
drop policy if exists buyer_cart_verified_listing_insert on public.buyer_cart_items;
create policy buyer_cart_verified_listing_insert on public.buyer_cart_items for insert to authenticated with check (
  buyer_id=auth.uid()
  and exists(select 1 from public.users u where u.id=auth.uid() and u.role='buyer' and u.status='active')
  and exists(
    select 1 from public.listings l
    join public.listing_licences lic on lic.listing_id=l.id
    join public.seller_profiles sp on sp.user_id=l.seller_id
    join public.users seller on seller.id=l.seller_id
    where l.id=public.buyer_cart_items.listing_id and lic.id=public.buyer_cart_items.licence_id and l.status='approved' and lic.active
      and l.seller_id<>auth.uid() and sp.application_status='approved' and seller.status='active'
      and public.is_listing_license_available(l.id,lic.kind)
  )
);
drop policy if exists buyer_cart_owner_delete on public.buyer_cart_items;
create policy buyer_cart_owner_delete on public.buyer_cart_items for delete to authenticated using(buyer_id=auth.uid());

-- Thumbnail URLs are optional: cards use a creator-provided image when present,
-- otherwise the listing projection derives the YouTube preview thumbnail.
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
 if not exists(select 1 from public.ownership_declarations where listing_id=item.id and declared_by=auth.uid() and creator_or_authorized and gameplay_rights_confirmed and music_cleared and third_party_footage_authorized and included_assets_licensed and publisher_policy_confirmed and (item.status::text<>'needs_evidence' or evidence_locator is not null)) then raise exception 'rights declarations and requested evidence required'; end if;
 update public.listings set status='pending',submitted_at=now(),review_note=null where id=item.id;
end $$;

create or replace view public.marketplace_listing_cards with (security_invoker=true) as
select
  l.id,l.slug,l.title,l.category_id,c.slug as category_slug,c.name as category_name,
  l.duration_seconds,l.resolution,l.language,l.price_minor,l.currency,sp.handle,
  lic.kind as licence_kind,lic.price_minor as licence_price_minor,
  coalesce(
    (select a.public_url from public.listing_assets a where a.listing_id=l.id and a.kind='thumbnail' order by a.created_at limit 1),
    (select case when a.public_url ~ '^https://((www\.|m\.)?youtube\.com/(watch\?([^#]*&)?v=[A-Za-z0-9_-]{11}([&#].*)?|(shorts|embed)/[A-Za-z0-9_-]{11}/?(\?.*)?)|youtu\.be/[A-Za-z0-9_-]{11}/?(\?.*)?)$'
      then 'https://i.ytimg.com/vi/'||substring(a.public_url from '(?:v=|youtu\.be/|shorts/|embed/)([A-Za-z0-9_-]{11})')||'/hqdefault.jpg' end
     from public.listing_assets a where a.listing_id=l.id and a.kind='preview' order by a.created_at limit 1)
  ) as thumbnail_url
from public.listings l
join public.categories c on c.id=l.category_id and c.active
join public.seller_profiles sp on sp.user_id=l.seller_id and sp.application_status='approved'
join lateral (
  select x.kind,x.price_minor from public.listing_licences x
  where x.listing_id=l.id and x.active and public.is_listing_license_available(l.id,x.kind)
  order by case x.kind when 'non_exclusive' then 0 else 1 end limit 1
) lic on true
where l.status='approved';
grant select on public.marketplace_listing_cards to anon,authenticated;

create table if not exists public.manual_checkout_groups (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.manual_checkout_group_items (
  group_id uuid not null references public.manual_checkout_groups(id) on delete cascade,
  order_id uuid not null references public.manual_payment_orders(id) on delete cascade,
  primary key(group_id,order_id)
);
alter table public.manual_checkout_groups enable row level security;
alter table public.manual_checkout_group_items enable row level security;
revoke all on public.manual_checkout_groups,public.manual_checkout_group_items from anon,authenticated;
grant select on public.manual_checkout_groups,public.manual_checkout_group_items to authenticated;
create policy manual_checkout_group_owner_read on public.manual_checkout_groups for select to authenticated using(buyer_id=auth.uid());
create policy manual_checkout_group_item_owner_read on public.manual_checkout_group_items for select to authenticated using(
  exists(select 1 from public.manual_checkout_groups g where g.id=group_id and g.buyer_id=auth.uid())
);

create or replace function public.create_cart_manual_orders(p_cart_item_ids uuid[]) returns uuid
language plpgsql security definer set search_path=public as $$
declare item record; checkout_group_id uuid; created_id uuid;
begin
  if auth.uid() is null or not exists(select 1 from public.users where id=auth.uid() and role='buyer' and status='active') then
    raise exception 'active buyer account required' using errcode='42501';
  end if;
  if coalesce(cardinality(p_cart_item_ids),0)<1 or cardinality(p_cart_item_ids)>20 then raise exception 'select between 1 and 20 cart items'; end if;
  if (select count(distinct x) from unnest(p_cart_item_ids) x)<>cardinality(p_cart_item_ids) then raise exception 'duplicate cart item'; end if;
  insert into public.manual_checkout_groups(buyer_id) values(auth.uid()) returning id into checkout_group_id;
  for item in
    select c.id,c.listing_id,c.licence_id from public.buyer_cart_items c
    where c.buyer_id=auth.uid() and c.id=any(p_cart_item_ids) order by c.listing_id
  loop
    created_id:=public.create_manual_order(item.listing_id,item.licence_id);
    insert into public.manual_checkout_group_items(group_id,order_id) values(checkout_group_id,created_id);
  end loop;
  if (select count(*) from public.manual_checkout_group_items where group_id=checkout_group_id)<>cardinality(p_cart_item_ids) then raise exception 'one or more cart items are no longer available'; end if;
  delete from public.buyer_cart_items where buyer_id=auth.uid() and id=any(p_cart_item_ids);
  return checkout_group_id;
end $$;
revoke all on function public.create_cart_manual_orders(uuid[]) from public,anon;
grant execute on function public.create_cart_manual_orders(uuid[]) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('creator-avatars','creator-avatars',true,4194304,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
drop policy if exists creator_avatars_public_read on storage.objects;
create policy creator_avatars_public_read on storage.objects for select to public using(bucket_id='creator-avatars');
drop policy if exists creator_avatars_verified_insert on storage.objects;
create policy creator_avatars_verified_insert on storage.objects for insert to authenticated with check (
  bucket_id='creator-avatars'
  and (storage.foldername(name))[1]=auth.uid()::text
  and exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=auth.uid() and u.role='seller' and u.status='active' and s.application_status='approved')
);
drop policy if exists creator_avatars_verified_update on storage.objects;
create policy creator_avatars_verified_update on storage.objects for update to authenticated using (
  bucket_id='creator-avatars'
  and (storage.foldername(name))[1]=auth.uid()::text
  and exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=auth.uid() and u.role='seller' and u.status='active' and s.application_status='approved')
) with check (
  bucket_id='creator-avatars'
  and (storage.foldername(name))[1]=auth.uid()::text
  and exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=auth.uid() and u.role='seller' and u.status='active' and s.application_status='approved')
);
drop policy if exists creator_avatars_verified_delete on storage.objects;
create policy creator_avatars_verified_delete on storage.objects for delete to authenticated using (
  bucket_id='creator-avatars'
  and (storage.foldername(name))[1]=auth.uid()::text
  and exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=auth.uid() and u.role='seller' and u.status='active' and s.application_status='approved')
);
