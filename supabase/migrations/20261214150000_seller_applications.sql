-- Additive application workflow. Existing profiles and historical records are retained.
create table public.seller_applications (
  user_id uuid primary key references public.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  mobile text not null check (char_length(mobile) between 7 and 25),
  instagram_handle text not null check (instagram_handle ~ '^[A-Za-z0-9._]{1,30}$'),
  youtube_url text check (youtube_url is null or (char_length(youtube_url) <= 500 and (youtube_url like 'https://youtube.com/%' or youtube_url like 'https://www.youtube.com/%' or youtube_url like 'https://m.youtube.com/%'))),
  gaming_titles text not null check (char_length(gaming_titles) between 2 and 500),
  content_description text not null check (char_length(content_description) between 10 and 2000),
  rights_confirmed boolean not null check (rights_confirmed),
  submitted_at timestamptz not null default now()
);
alter table public.seller_applications enable row level security;
-- Contact details are never public, including to other sellers.
create policy seller_applications_private_read on public.seller_applications for select to authenticated
  using (user_id=auth.uid() or public.is_admin());
revoke all on public.seller_applications from anon, authenticated;
grant select on public.seller_applications to authenticated;


-- Resubmission may only return a rejected application to pending, never approve it.
create or replace function public.protect_privileged_fields() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then
    if tg_table_name='users' and (new.role is distinct from old.role or new.status is distinct from old.status) then raise exception 'role and account status are admin-managed' using errcode='42501'; end if;
    if tg_table_name='seller_profiles' and new.application_status is distinct from old.application_status then
      if not (old.user_id=auth.uid() and old.application_status='rejected' and new.application_status='pending' and exists(select 1 from public.seller_applications where user_id=auth.uid())) then raise exception 'seller application status is admin-managed' using errcode='42501'; end if;
    end if;
  end if;
  return new;
end $$;

create or replace function public.apply_to_sell(p_full_name text,p_mobile text,p_instagram text,p_youtube text,p_games text,p_description text,p_rights boolean)
returns void language plpgsql security definer set search_path=public as $$
declare current_status text;
begin
  if auth.uid() is null or not exists(select 1 from public.users where id=auth.uid() and status='active' and role in ('buyer','seller')) then
    raise exception 'active account required' using errcode='42501';
  end if;
  select application_status into current_status from public.seller_profiles where user_id=auth.uid() for update;
  if current_status in ('approved','suspended') then raise exception 'Application cannot be changed in its current state'; end if;
  if exists(select 1 from public.seller_applications where user_id=auth.uid()) and current_status='pending' then raise exception 'Application already pending'; end if;
  insert into public.seller_applications(user_id,full_name,mobile,instagram_handle,youtube_url,gaming_titles,content_description,rights_confirmed)
  values(auth.uid(),trim(p_full_name),trim(p_mobile),trim(leading '@' from trim(p_instagram)),nullif(trim(p_youtube),''),trim(p_games),trim(p_description),p_rights)
  on conflict(user_id) do update set full_name=excluded.full_name,mobile=excluded.mobile,instagram_handle=excluded.instagram_handle,youtube_url=excluded.youtube_url,gaming_titles=excluded.gaming_titles,content_description=excluded.content_description,rights_confirmed=excluded.rights_confirmed,submitted_at=now();
  insert into public.seller_profiles(user_id,handle,application_status) values(auth.uid(),'creator-'||replace(auth.uid()::text,'-',''),'pending')
  on conflict(user_id) do update set application_status='pending';
end $$;
revoke all on function public.apply_to_sell(text,text,text,text,text,text,boolean) from public, anon;
grant execute on function public.apply_to_sell(text,text,text,text,text,text,boolean) to authenticated;

-- A pending profile alone is not seller approval.
drop policy if exists listings_seller_insert on public.listings;
create policy listings_seller_insert on public.listings for insert to authenticated with check (
 seller_id=auth.uid() and status='draft' and exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=auth.uid() and u.role='seller' and u.status='active' and s.application_status='approved')
);
create or replace function public.submit_listing(p_listing_id uuid) returns void language plpgsql security definer set search_path=public as $$
declare prior_status text;
begin
  if not exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=auth.uid() and u.role='seller' and u.status='active' and s.application_status='approved') then raise exception 'approved seller required' using errcode='42501'; end if;
  select status::text into prior_status from public.listings where id=p_listing_id and seller_id=auth.uid() for update;
  if prior_status is null or prior_status not in ('draft','rejected','needs_evidence') then raise exception 'listing not editable'; end if;
  if not exists(select 1 from public.listing_licences where listing_id=p_listing_id and active) then raise exception 'licence terms required'; end if;
  if not exists(select 1 from public.listing_assets where listing_id=p_listing_id and kind='thumbnail') then raise exception 'thumbnail required'; end if;
  if not exists(select 1 from public.listing_assets where listing_id=p_listing_id and kind='original') then raise exception 'private source storage reference required'; end if;
  if not exists(select 1 from public.ownership_declarations where listing_id=p_listing_id and declared_by=auth.uid() and creator_or_authorized and gameplay_rights_confirmed and music_cleared and third_party_footage_authorized and included_assets_licensed and publisher_policy_confirmed and (prior_status<>'needs_evidence' or evidence_locator is not null)) then raise exception 'rights declarations and any requested evidence must be provided'; end if;
  update public.listings set status='pending',submitted_at=now(),review_note=null where id=p_listing_id;
end $$;
create or replace function public.review_seller(p_user_id uuid,p_decision text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_decision not in ('approved','rejected','suspended') then raise exception 'invalid seller decision'; end if;
  if p_decision in ('approved','rejected') and not exists(select 1 from public.seller_applications where user_id=p_user_id) then raise exception 'completed application required'; end if;
  if p_decision='approved' then update public.users set role='seller' where id=p_user_id and role='buyer' and status='active'; end if;
  update public.seller_profiles set application_status=p_decision where user_id=p_user_id;
  if not found then raise exception 'seller not found'; end if;
  if p_decision='suspended' then update public.listings set status='suspended',review_note='Seller suspended',reviewed_at=now() where seller_id=p_user_id and status in ('approved','pending'); end if;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason) values(auth.uid(),'seller_'||p_decision,'seller',p_user_id,left(coalesce(p_reason,''),1000));
end $$;
create or replace function public.review_listing(p_listing_id uuid,p_decision text,p_reason text) returns void language plpgsql security definer set search_path=public as $$
declare old_status public.review_state; owner_id uuid;
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_decision not in ('approved','rejected','suspended','needs_evidence') then raise exception 'invalid moderation decision'; end if;
  select status,seller_id into old_status,owner_id from public.listings where id=p_listing_id for update;
  if not found then raise exception 'listing not found'; end if;
  if p_decision='approved' and not exists(select 1 from public.users u join public.seller_profiles s on s.user_id=u.id where u.id=owner_id and u.role='seller' and u.status='active' and s.application_status='approved') then raise exception 'approved seller required'; end if;
  update public.listings set status=p_decision::public.review_state,reviewed_at=now(),review_note=left(p_reason,1000) where id=p_listing_id;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason,metadata) values(auth.uid(),'listing_'||p_decision,'listing',p_listing_id,coalesce(p_reason,''),jsonb_build_object('previous_status',old_status));
end $$;

-- Keep the existing taxonomy and listings intact while introducing platform categories.
insert into public.categories(slug,name) values ('youtube','YouTube'),('instagram','Instagram') on conflict(slug) do nothing;
insert into public.categories(slug,name,parent_id)
select v.slug,v.name,p.id from (values
 ('youtube','youtube-shorts','YouTube Shorts'),('youtube','youtube-long-videos','YouTube Long Videos'),
 ('instagram','instagram-gaming-highlights','Gaming Highlights'),('instagram','instagram-reels-content','Reels Content'),
 ('instagram','instagram-gameplay','Gameplay'),('instagram','instagram-cinematic-edits','Cinematic Edits'),
 ('instagram','instagram-tutorials','Tutorials'),('instagram','instagram-other-gaming-content','Other Gaming Content')
) as v(parent_slug,slug,name) join public.categories p on p.slug=v.parent_slug
on conflict(slug) do nothing;
