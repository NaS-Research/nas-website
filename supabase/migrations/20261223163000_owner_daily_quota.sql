create table public.nas_owner_work_slots (
  owner_id uuid not null references auth.users(id),
  day date not null check (day >= date '2026-12-23'),
  priority smallint not null check (priority between 1 and 10),
  primary key (owner_id, day, priority)
);

alter table public.nas_owner_work_slots enable row level security;
revoke all on public.nas_owner_work_slots from public, anon, authenticated;
grant select on public.nas_owner_work_slots to authenticated;
grant insert (owner_id, day, priority) on public.nas_owner_work_slots to authenticated;

create policy nas_owner_work_slots_read on public.nas_owner_work_slots
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    and encode(sha256(convert_to(owner_id::text, 'UTF8')), 'hex') =
      'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9'
    and (select public.is_nas_admin())
  );

create policy nas_owner_work_slots_plan on public.nas_owner_work_slots
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and encode(sha256(convert_to(owner_id::text, 'UTF8')), 'hex') =
      'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9'
    and (select public.is_nas_admin())
    and (
      day <= (statement_timestamp() at time zone 'America/Chicago')::date + 1
      or exists (
        select 1 from public.nas_owner_work_items item
        where item.owner_id = nas_owner_work_slots.owner_id and item.day = nas_owner_work_slots.day
      )
    )
  );

create function public.ensure_nas_owner_work_slots()
returns void
language plpgsql
security invoker
set search_path to ''
as $function$
declare
  actor uuid := auth.uid();
  tomorrow date := (statement_timestamp() at time zone 'America/Chicago')::date + 1;
begin
  if actor is null or encode(sha256(convert_to(actor::text, 'UTF8')), 'hex') <>
      'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9'
      or not public.is_nas_admin() then
    raise insufficient_privilege using message = 'Owner access required';
  end if;

  insert into public.nas_owner_work_slots (owner_id, day, priority)
  select actor, dates.day, p.priority
  from (
    select date '2026-12-23' + n as day
    from generate_series(0, tomorrow - date '2026-12-23') as days(n)
    union
    select item.day from public.nas_owner_work_items item
    where item.owner_id = actor and item.day >= date '2026-12-23'
  ) as dates
  cross join generate_series(1, 10) as p(priority)
  where not exists (
    select 1 from public.nas_owner_work_slots slot
    where slot.owner_id = actor and slot.day = dates.day and slot.priority = p.priority
  )
  on conflict (owner_id, day, priority) do nothing;
end
$function$;

revoke all on function public.ensure_nas_owner_work_slots() from public, anon, authenticated;
grant execute on function public.ensure_nas_owner_work_slots() to authenticated;

-- Initialize the new quota series and the next-day plan without altering saved work.
insert into public.nas_owner_work_slots (owner_id, day, priority)
select member.user_id, date '2026-12-23' + d.day_offset, p.priority
from public.admin_members member
cross join (values (0), (1)) as d(day_offset)
cross join generate_series(1, 10) as p(priority)
where member.role = 'admin'
  and encode(sha256(convert_to(member.user_id::text, 'UTF8')), 'hex') =
    'a2f163f849bf02aabec78236198bf61b0c42737c4376e1d5edf52af045b075d9';