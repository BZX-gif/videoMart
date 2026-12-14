-- Tighten seller/buyer write rules and keep payout requests behind the balance-checking RPC.
begin;

drop policy if exists seller_profiles_owner_update on public.seller_profiles;
create policy seller_profiles_owner_update on public.seller_profiles for update
  using(user_id=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'))
  with check(user_id=auth.uid());

drop policy if exists listings_seller_insert on public.listings;
create policy listings_seller_insert on public.listings for insert
  with check(seller_id=auth.uid() and status='draft' and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'));
drop policy if exists listings_seller_update on public.listings;
create policy listings_seller_update on public.listings for update
  using(seller_id=auth.uid() and status in ('draft','rejected') and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'))
  with check(seller_id=auth.uid() and status in ('draft','rejected') and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'));

drop policy if exists listing_assets_seller_write on public.listing_assets;
create policy listing_assets_seller_write on public.listing_assets for all
  using((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin())
  with check((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin());

drop policy if exists licences_seller_manage on public.listing_licences;
create policy licences_seller_manage on public.listing_licences for all
  using((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin())
  with check((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status in ('draft','rejected')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin());

drop policy if exists ownership_seller_insert on public.ownership_declarations;
create policy ownership_seller_insert on public.ownership_declarations for insert
  with check(declared_by=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active') and exists(select 1 from public.listings where id=listing_id and seller_id=auth.uid() and status='draft'));
drop policy if exists ownership_seller_update on public.ownership_declarations;
create policy ownership_seller_update on public.ownership_declarations for update
  using(declared_by=auth.uid() and exists(select 1 from public.listings where id=listing_id and seller_id=auth.uid() and status='draft'))
  with check(declared_by=auth.uid() and exists(select 1 from public.listings where id=listing_id and seller_id=auth.uid() and status='draft'));

drop policy if exists requests_buyer_insert on public.purchase_requests;
create policy requests_buyer_insert on public.purchase_requests for insert
  with check(buyer_id=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='buyer' and status='active') and exists(select 1 from public.listings l join public.listing_licences x on x.listing_id=l.id where l.id=listing_id and l.status='approved' and x.id=licence_id and x.active and public.is_listing_license_available(l.id,x.kind)));

drop policy if exists payouts_owner_insert on public.payout_requests;
revoke insert,update on public.payout_requests from authenticated;
grant select on public.payout_requests to authenticated;

drop policy if exists favourites_owner on public.favourites;
create policy favourites_owner on public.favourites for all
  using(buyer_id=auth.uid() or public.is_admin())
  with check(buyer_id=auth.uid() and exists(select 1 from public.users where id=auth.uid() and role='buyer' and status='active') and exists(select 1 from public.listings where id=listing_id and status='approved'));

do $$ begin
  if not exists(select 1 from pg_constraint where conname='ownership_evidence_https') then
    alter table public.ownership_declarations add constraint ownership_evidence_https check(evidence_locator is null or evidence_locator ~ '^https://[^[:space:]]+$');
  end if;
  if not exists(select 1 from pg_constraint where conname='copyright_evidence_https') then
    alter table public.copyright_reports add constraint copyright_evidence_https check(evidence_locator_private is null or evidence_locator_private ~ '^https://[^[:space:]]+$');
  end if;
end $$;

grant select on public.copyright_reports, public.contact_messages to authenticated;
commit;
