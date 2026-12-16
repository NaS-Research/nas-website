create table public.institute_owner_terminology_audio_s3 (
  term_id text primary key check (term_id ~ '^[a-z]{1,40}$'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  sha256 text not null check (sha256 ~ '^[a-f0-9]{64}$')
);
alter table public.institute_owner_terminology_audio_s3 enable row level security;
revoke all on table public.institute_owner_terminology_audio_s3 from public, anon, authenticated;
grant select (term_id, sha256) on table public.institute_owner_terminology_audio_s3 to authenticated;
create policy terminology_audio_s3_owner_read on public.institute_owner_terminology_audio_s3 for select to authenticated
using (owner_id = (select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true');
