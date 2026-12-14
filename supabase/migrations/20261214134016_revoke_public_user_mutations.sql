-- Keep public.users profile data read-only through PostgREST. Signup and admin mutations use trusted SECURITY DEFINER functions.
revoke all on table public.users from anon, authenticated, public;
grant select on table public.users to authenticated;
