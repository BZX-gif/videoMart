-- Buyers consume manually coordinated delivery but never read seller source locators through PostgREST.
begin;
drop policy if exists listing_assets_authorized_read on public.listing_assets;
create policy listing_assets_authorized_read on public.listing_assets for select using(
  exists(select 1 from public.listings l where l.id=listing_id and ((l.status='approved' and kind in ('thumbnail','preview')) or l.seller_id=auth.uid() or public.is_admin()))
);
commit;
