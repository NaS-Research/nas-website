-- Support the dictionary's existing canonical IDs, including multiword terms and numbered names.
-- Only the identifier format changes. Preserve owner checks, RLS, grants and digest checks.
set local lock_timeout = '3s';
alter table public.institute_owner_terminology_audio_s3
  drop constraint institute_owner_terminology_audio_s3_term_id_check,
  add constraint institute_owner_terminology_audio_s3_term_id_check
    check (char_length(term_id) between 1 and 40 and term_id ~ '^[a-z][a-z0-9]*(-[a-z0-9]+)*$');
