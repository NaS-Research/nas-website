-- Only the three approved lesson recordings, separate from owner-only audio.
create table public.learn_insulin_narration (
  lesson text primary key check (lesson in ('signal','response','follow-up')),
  audio_base64 text not null check (length(audio_base64) between 1 and 1500000),
  ready boolean not null default false,
  constraint verified_insulin_recording check (not ready or
    encode(sha256(decode(audio_base64,'base64')),'hex') = case lesson
      when 'signal' then '82027deb5d5d5128743ea11211d57be0716148af3d941ecd3ee8943e79a7fc3a'
      when 'response' then '76f89ecfe02a2d44c6562b497b5fdf67e89cc88c3d7ff80e9270a9322e457416'
      when 'follow-up' then '34ab342deb50a812a7d3325dea256138474285f68c72cc32d546501d7fcc7234'
    end)
);
alter table public.learn_insulin_narration enable row level security;
revoke all on public.learn_insulin_narration from public, anon, authenticated;
grant select (lesson,audio_base64) on public.learn_insulin_narration to authenticated;
create policy "Members can read released insulin narration"
  on public.learn_insulin_narration for select to authenticated
  using (ready and (select auth.uid()) is not null and (select auth.jwt() ->> 'is_anonymous') = 'false');

-- Preserve all existing modules, account policies, snapshots and revisions.
alter table public.learning_progress
  drop constraint learning_progress_module_check,
  add constraint learning_progress_module_check check (module in (
    'respiratory','albuterol','saliva','saturn-rings','lipoproteins','withdrawal-reflex','insulin'
  ));
