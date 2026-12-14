-- Do not allow long payment-card-like number sequences in transaction notes/references.
begin;
alter table public.transactions
  add constraint transaction_reference_safe check(external_reference is null or (char_length(external_reference)<=160 and external_reference !~ '([0-9][- ]?){13,19}')),
  add constraint transaction_note_safe check(char_length(note)<=1000 and note !~ '([0-9][- ]?){13,19}');
commit;
