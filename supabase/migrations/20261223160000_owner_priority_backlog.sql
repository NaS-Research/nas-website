create table public.nas_owner_work_items (
  id text primary key check (length(id) <= 120 and id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  owner_id uuid not null references auth.users(id),
  day date not null,
  priority smallint not null check (priority between 1 and 10),
  title text not null check (char_length(title) between 1 and 150 and title = btrim(title)),
  detail text check (char_length(detail) <= 450),
  status text not null default 'planned' check (status in ('planned', 'working', 'blocked')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create unique index nas_owner_work_items_unfinished_title
  on public.nas_owner_work_items
     (owner_id, priority, lower(regexp_replace(title, '[[:space:]]+', ' ', 'g')))
  where completed_at is null;

alter table public.nas_owner_work_items enable row level security;
revoke all on public.nas_owner_work_items from public, anon, authenticated;
grant select on public.nas_owner_work_items to authenticated;
grant insert (id, owner_id, day, priority, title) on public.nas_owner_work_items to authenticated;
grant update (completed_at) on public.nas_owner_work_items to authenticated;

create policy nas_owner_work_items_read on public.nas_owner_work_items
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    and encode(sha256(convert_to(owner_id::text, 'UTF8')), 'hex') =
      'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9'
    and (select public.is_nas_admin())
  );

create policy nas_owner_work_items_assign on public.nas_owner_work_items
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and encode(sha256(convert_to(owner_id::text, 'UTF8')), 'hex') =
      'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9'
    and (select public.is_nas_admin())
    and completed_at is null
  );

create policy nas_owner_work_items_complete on public.nas_owner_work_items
  for update to authenticated
  using (
    owner_id = (select auth.uid())
    and encode(sha256(convert_to(owner_id::text, 'UTF8')), 'hex') =
      'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9'
    and (select public.is_nas_admin())
    and completed_at is null
  )
  with check (
    owner_id = (select auth.uid())
    and encode(sha256(convert_to(owner_id::text, 'UTF8')), 'hex') =
      'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9'
    and (select public.is_nas_admin())
    and completed_at is not null
  );
