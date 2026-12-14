-- Give moderators an explicit request-for-evidence path and let owners resubmit privately.
begin;
alter type public.review_state add value if not exists 'needs_evidence';

drop policy if exists listings_seller_update on public.listings;
create policy listings_seller_update on public.listings for update
  using(seller_id=auth.uid() and status::text in ('draft','rejected','needs_evidence') and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'))
  with check(seller_id=auth.uid() and status::text in ('draft','rejected','needs_evidence') and exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active'));
drop policy if exists listing_assets_seller_write on public.listing_assets;
create policy listing_assets_seller_write on public.listing_assets for all
  using((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status::text in ('draft','rejected','needs_evidence')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin())
  with check((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status::text in ('draft','rejected','needs_evidence')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin());
drop policy if exists licences_seller_manage on public.listing_licences;
create policy licences_seller_manage on public.listing_licences for all
  using((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status::text in ('draft','rejected','needs_evidence')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin())
  with check((exists(select 1 from public.listings l where l.id=listing_id and l.seller_id=auth.uid() and l.status::text in ('draft','rejected','needs_evidence')) and exists(select 1 from public.users where id=auth.uid() and status='active')) or public.is_admin());
drop policy if exists ownership_seller_update on public.ownership_declarations;
create policy ownership_seller_update on public.ownership_declarations for update
  using(declared_by=auth.uid() and exists(select 1 from public.listings where id=listing_id and seller_id=auth.uid() and status::text in ('draft','rejected','needs_evidence')))
  with check(declared_by=auth.uid() and exists(select 1 from public.listings where id=listing_id and seller_id=auth.uid() and status::text in ('draft','rejected','needs_evidence')));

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
create or replace function public.review_listing(p_listing_id uuid,p_decision text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
declare old_status public.review_state; owner_id uuid;
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_decision not in ('approved','rejected','suspended','needs_evidence') then raise exception 'invalid moderation decision'; end if;
  select status,seller_id into old_status,owner_id from public.listings where id=p_listing_id for update;
  if not found then raise exception 'listing not found'; end if;
  if p_decision='approved' and not exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=owner_id and u.role='seller' and u.status='active' and s.application_status in ('pending','approved')) then raise exception 'seller account/application is not eligible for approval'; end if;
  update public.listings set status=p_decision::public.review_state,reviewed_at=now(),review_note=left(p_reason,1000) where id=p_listing_id;
  if p_decision='approved' then update public.seller_profiles set application_status='approved' where user_id=owner_id and application_status='pending'; end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason,metadata) values(auth.uid(),'listing_'||p_decision,'listing',p_listing_id,coalesce(p_reason,''),jsonb_build_object('previous_status',old_status));
end $$;
commit;
