-- Allow trusted SQL-editor/service-role bootstrap while continuing to reject user JWT escalation.
create or replace function public.protect_privileged_fields() returns trigger language plpgsql security definer set search_path=public as $$
begin
  -- SQL editor/migration operator/service-role contexts have no end-user auth.uid().
  -- Authenticated end users still need a provisioned active admin role to change protected fields.
  if auth.uid() is not null and not public.is_admin() then
    if tg_table_name='users' and (new.role is distinct from old.role or new.status is distinct from old.status) then raise exception 'role and account status are admin-managed' using errcode='42501'; end if;
    if tg_table_name='seller_profiles' and new.application_status is distinct from old.application_status then raise exception 'seller application status is admin-managed' using errcode='42501'; end if;
  end if;
  return new;
end $$;
