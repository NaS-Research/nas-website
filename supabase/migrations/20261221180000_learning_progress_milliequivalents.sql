-- Keep the existing progress table, grants and per-account RLS policies.
begin;
set local lock_timeout = '3s';
alter table public.learning_progress
  drop constraint learning_progress_module_check,
  add constraint learning_progress_module_check check (module in (
    'respiratory','albuterol','saliva','saturn-rings','lipoproteins','withdrawal-reflex','insulin','milliequivalents'
  ));
commit;
