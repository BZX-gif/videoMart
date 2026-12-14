-- Do not let a seller submit a nonexistent or non-owned listing after a NULL status lookup.
create or replace function public.submit_listing(p_listing_id uuid) returns void language plpgsql security definer set search_path=public as $$
declare prior_status text;
begin
  if auth.uid() is null then raise exception 'authentication required' using errcode='42501'; end if;
  if not exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active') then raise exception 'active seller required' using errcode='42501'; end if;
  if not exists(select 1 from public.seller_profiles where user_id=auth.uid() and application_status in ('pending','approved')) then raise exception 'seller application is not eligible'; end if;
  select status::text into prior_status from public.listings where id=p_listing_id and seller_id=auth.uid() for update;
  if prior_status is null or prior_status not in ('draft','rejected','needs_evidence') then raise exception 'listing not editable'; end if;
  if not exists(select 1 from public.listing_licences where listing_id=p_listing_id and active) then raise exception 'licence terms required'; end if;
  if not exists(select 1 from public.listing_assets where listing_id=p_listing_id and kind='thumbnail') then raise exception 'thumbnail required'; end if;
  if not exists(select 1 from public.listing_assets where listing_id=p_listing_id and kind='original') then raise exception 'private source storage reference required'; end if;
  if not exists(select 1 from public.ownership_declarations where listing_id=p_listing_id and declared_by=auth.uid() and creator_or_authorized and gameplay_rights_confirmed and music_cleared and third_party_footage_authorized and included_assets_licensed and publisher_policy_confirmed and (prior_status<>'needs_evidence' or evidence_locator is not null)) then raise exception 'rights declarations and any requested evidence must be provided'; end if;
  update public.listings set status='pending',submitted_at=now(),review_note=null where id=p_listing_id;
end $$;
