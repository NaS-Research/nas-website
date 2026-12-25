-- Private candidate only. Review live check definition and current migrations before use.
-- Keep every existing slug, policy and grant, adding only pharmacogenomics.
begin;
set local lock_timeout = '3s';
lock table public.learning_progress in access exclusive mode;
do $pgx$
declare
 previous text;
begin
 select pg_get_expr(conbin,conrelid) into strict previous
 from pg_catalog.pg_constraint where conrelid='public.learning_progress'::regclass
 and conname='learning_progress_module_check' and contype='c' and convalidated;
 if position('milliequivalents' in previous)=0 or position('insulin' in previous)=0 then
   raise exception 'Unexpected existing learning_progress allowlist. Review before continuing.';
 end if;
 if position('''pharmacogenomics''' in previous)>0 then
   raise notice 'Already registered, no change';
   return;
 end if;
 execute format('alter table public.learning_progress drop constraint learning_progress_module_check,
 add constraint learning_progress_module_check check ((%s) or module = %L)',previous,'pharmacogenomics');
end;
$pgx$;
commit;
