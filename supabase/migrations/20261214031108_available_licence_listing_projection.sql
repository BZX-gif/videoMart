-- Hide listings with no available licence and avoid advertising an exclusive licence after sale.
create or replace view public.marketplace_listing_cards with (security_invoker=true) as
select
  l.id,l.slug,l.title,l.category_id,c.slug as category_slug,c.name as category_name,
  l.duration_seconds,l.resolution,l.language,l.price_minor,l.currency,
  sp.handle,
  lic.kind as licence_kind,
  lic.price_minor as licence_price_minor,
  (select a.public_url from public.listing_assets a where a.listing_id=l.id and a.kind='thumbnail' order by a.created_at limit 1) as thumbnail_url
from public.listings l
join public.categories c on c.id=l.category_id and c.active
join public.seller_profiles sp on sp.user_id=l.seller_id and sp.application_status='approved'
join lateral (
  select x.kind,x.price_minor from public.listing_licences x
  where x.listing_id=l.id and x.active and public.is_listing_license_available(l.id,x.kind)
  order by case x.kind when 'non_exclusive' then 0 else 1 end
  limit 1
) lic on true
where l.status='approved';
grant select on public.marketplace_listing_cards to anon,authenticated;
