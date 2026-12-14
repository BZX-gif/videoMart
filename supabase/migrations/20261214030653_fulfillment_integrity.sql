-- Defense-in-depth for admin manual fulfillment: matching buyer/listing/licence and an independently verified reference.
create or replace function public.admin_fulfill_purchase(p_request_id uuid, p_amount_minor bigint, p_payment_reference text default null, p_note text default '')
returns uuid language plpgsql security definer set search_path=public as $$
declare req public.purchase_requests%rowtype; li public.listings%rowtype; lic public.listing_licences%rowtype; new_purchase uuid; terms jsonb;
begin
  if not public.is_admin() then raise exception 'admin authorization required' using errcode='42501'; end if;
  if p_payment_reference is null or char_length(btrim(p_payment_reference))<3 then raise exception 'verified external payment reference is required'; end if;
  select * into req from public.purchase_requests where id=p_request_id for update;
  if not found or req.status <> 'pending' then raise exception 'request is not pending'; end if;
  select * into li from public.listings where id=req.listing_id for update;
  select * into lic from public.listing_licences where id=req.licence_id and active;
  if li.status <> 'approved' or lic.id is null or lic.listing_id<>li.id then raise exception 'listing or licence unavailable'; end if;
  if not exists(select 1 from public.users where id=req.buyer_id and role='buyer' and status='active') then raise exception 'active buyer required'; end if;
  if p_amount_minor <> lic.price_minor then raise exception 'amount must match listed licence price'; end if;
  if not public.is_listing_license_available(li.id,lic.kind) then raise exception 'licence conflicts with an existing completed purchase'; end if;
  update public.purchase_requests set status='approved',updated_at=now() where id=req.id;
  insert into public.purchases(request_id,listing_id,buyer_id,seller_id,licence_id,licence_kind,state,amount_minor)
  values(req.id,li.id,req.buyer_id,li.seller_id,lic.id,lic.kind,'payment_recorded',p_amount_minor) returning id into new_purchase;
  insert into public.transactions(purchase_id,amount_minor,recorded_by,external_reference,note)
  values(new_purchase,p_amount_minor,auth.uid(),left(btrim(p_payment_reference),160),left(coalesce(p_note,''),1000));
  insert into public.seller_earnings(purchase_id,seller_id,gross_minor,seller_share_minor,marketplace_fee_minor)
  values(new_purchase,li.seller_id,p_amount_minor,floor(p_amount_minor*0.85),p_amount_minor-floor(p_amount_minor*0.85));
  terms := jsonb_build_object('kind',lic.kind,'permitted_platforms',lic.permitted_platforms,'editing_allowed',lic.editing_allowed,'commercial_use',lic.commercial_use,'redistribution_allowed',lic.redistribution_allowed,'attribution_required',lic.attribution_required,'duration_months',lic.duration_months,'geographic_restrictions',lic.geographic_restrictions,'seller_retains_use',lic.seller_retains_use,'price_minor',lic.price_minor,'currency',li.currency);
  insert into public.licence_certificates(purchase_id,terms_snapshot) values(new_purchase,terms);
  update public.purchases set state='licence_issued',updated_at=now() where id=new_purchase;
  insert into public.admin_actions(admin_id,action,entity_type,entity_id,reason,metadata)
  values(auth.uid(),'fulfill_purchase','purchase',new_purchase,'Admin-recorded pilot transaction',jsonb_build_object('request_id',req.id,'external_reference',left(btrim(p_payment_reference),160)));
  return new_purchase;
end $$;
