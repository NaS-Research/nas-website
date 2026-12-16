create table public.institute_owner_terminology_audio (
  term_id text primary key check (term_id ~ '^[a-z]{1,40}$'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  audio_base64 text not null check (length(audio_base64) between 1 and 375000)
);
alter table public.institute_owner_terminology_audio enable row level security;
revoke all on table public.institute_owner_terminology_audio from public,anon,authenticated;
grant select (term_id,audio_base64) on table public.institute_owner_terminology_audio to authenticated;
create policy terminology_audio_owner_read on public.institute_owner_terminology_audio for select to authenticated
using (owner_id=(select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true');
