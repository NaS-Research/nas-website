create table public.institute_owner_terminology_preview (
  id smallint primary key check (id = 1),
  owner_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null check (jsonb_typeof(payload) = 'object')
);
alter table public.institute_owner_terminology_preview enable row level security;
revoke all on table public.institute_owner_terminology_preview from public, anon, authenticated;
grant select (id,payload) on table public.institute_owner_terminology_preview to authenticated;
create policy terminology_preview_owner_read on public.institute_owner_terminology_preview
  for select to authenticated using (
    owner_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
  );
