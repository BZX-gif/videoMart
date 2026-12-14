-- Serialize concurrent payout requests and reject duplicate verified payment references.
begin;
create unique index if not exists transaction_external_reference_unique
  on public.transactions(lower(external_reference)) where external_reference is not null;
create or replace function public.request_payout(p_amount_minor bigint) returns uuid language plpgsql security definer set search_path=public as $$
declare available bigint; created uuid; eligible_user uuid;
begin
  select id into eligible_user from public.users where id=auth.uid() and role='seller' and status='active' for update;
  if eligible_user is null then raise exception 'active seller required' using errcode='42501'; end if;
  select coalesce((select sum(seller_share_minor) from public.seller_earnings where seller_id=eligible_user),0)-coalesce((select sum(amount_minor) from public.payout_requests where seller_id=eligible_user and status<>'rejected'),0) into available;
  if p_amount_minor<=0 or p_amount_minor>available then raise exception 'requested amount exceeds available balance'; end if;
  insert into public.payout_requests(seller_id,amount_minor) values(eligible_user,p_amount_minor) returning id into created;
  return created;
end $$;
commit;
