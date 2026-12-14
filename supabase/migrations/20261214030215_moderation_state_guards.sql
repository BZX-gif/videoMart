-- Ensure rejected/suspended sellers cannot submit, and account suspension suppresses listings.
begin;
create or replace function public.submit_listing(p_listing_id uuid) returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'authentication required' using errcode='42501'; end if;
  if not exists(select 1 from public.users where id=auth.uid() and role='seller' and status='active') then raise exception 'active seller required' using errcode='42501'; end if;
  if not exists(select 1 from public.seller_profiles where user_id=auth.uid() and application_status in ('pending','approved')) then raise exception 'seller application is not eligible'; end if;
  if not exists(select 1 from public.listings where id=p_listing_id and seller_id=auth.uid() and status in ('draft','rejected')) then raise exception 'listing not editable'; end if;
  if not exists(select 1 from public.listing_licences where listing_id=p_listing_id and active) then raise exception 'licence terms required'; end if;
  if not exists(select 1 from public.listing_assets where listing_id=p_listing_id and kind='thumbnail') then raise exception 'thumbnail required'; end if;
  if not exists(select 1 from public.listing_assets where listing_id=p_listing_id and kind='original') then raise exception 'private source storage reference required'; end if;
  if not exists(select 1 from public.ownership_declarations where listing_id=p_listing_id and declared_by=auth.uid() and creator_or_authorized and gameplay_rights_confirmed and music_cleared and third_party_footage_authorized and included_assets_licensed and publisher_policy_confirmed) then raise exception 'all rights declarations must be confirmed'; end if;
  update public.listings set status='pending',submitted_at=now(),review_note=null where id=p_listing_id;
end $$;
create or replace function public.set_user_status(p_user_id uuid,p_status text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_status not in ('active','suspended','closed') then raise exception 'invalid account status'; end if;
  update public.users set status=p_status where id=p_user_id and role<>'admin';
  if not found then raise exception 'user unavailable or admin account protected'; end if;
  if p_status in ('suspended','closed') then
    update public.listings set status='suspended',review_note='Account suspended by marketplace administrator',reviewed_at=now() where seller_id=p_user_id and status in ('approved','pending');
  end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'user_'||p_status,'user',p_user_id,coalesce(p_reason,''));
end $$;
create or replace function public.review_listing(p_listing_id uuid,p_decision text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
declare old_status public.review_state; owner_id uuid;
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_decision not in ('approved','rejected','suspended') then raise exception 'invalid moderation decision'; end if;
  select status,seller_id into old_status,owner_id from public.listings where id=p_listing_id for update;
  if not found then raise exception 'listing not found'; end if;
  if p_decision='approved' and not exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=owner_id and u.role='seller' and u.status='active' and s.application_status in ('pending','approved')) then raise exception 'seller account/application is not eligible for approval'; end if;
  update public.listings set status=p_decision::public.review_state,reviewed_at=now(),review_note=left(p_reason,1000) where id=p_listing_id;
  if p_decision='approved' then update public.seller_profiles set application_status='approved' where user_id=owner_id and application_status='pending'; end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason,metadata) values(auth.uid(),'listing_'||p_decision,'listing',p_listing_id,coalesce(p_reason,''),jsonb_build_object('previous_status',old_status));
end $$;
commit;
