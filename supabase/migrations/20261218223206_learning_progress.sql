-- One versioned snapshot per account and module. No access for anonymous sessions.
create table public.learning_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  module text not null check (module in ('respiratory','albuterol','saliva','saturn-rings','lipoproteins','withdrawal-reflex')),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 60000),
  hidden boolean not null default false,
  revision bigint not null default 1,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, module)
);
alter table public.learning_progress enable row level security;
revoke all on public.learning_progress from public, anon, authenticated;
grant select on public.learning_progress to authenticated;
grant insert (module,snapshot), update (snapshot,hidden) on public.learning_progress to authenticated;
create policy "Own learning snapshots" on public.learning_progress to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.advance_learning_revision() returns trigger language plpgsql
set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  -- Changing visibility alone must not change the order of recently studied lessons.
  if tg_argv[0] = 'study' then
    new.hidden := false;
    new.updated_at := clock_timestamp();
  end if;
  return new;
end;
$$;
revoke all on function public.advance_learning_revision() from public, anon, authenticated;
create trigger advance_learning_revision before update of snapshot on public.learning_progress
for each row execute function public.advance_learning_revision('study');
create trigger change_learning_visibility before update of hidden on public.learning_progress
for each row execute function public.advance_learning_revision('visibility');
