-- Use the VYDEORA identifier for newly issued licence certificates. Existing certificates remain immutable.
alter table public.licence_certificates
  alter column certificate_number
  set default ('VYDEORA-' || upper(substr(encode(gen_random_bytes(8), 'hex'), 1, 12)));
