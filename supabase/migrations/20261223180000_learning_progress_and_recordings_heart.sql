-- Retain the existing verified lists verbatim, including unreleased recordings.
-- No changes to policies, grants, readiness, or existing progress.
DO $heart$
DECLARE
  existing_progress text;
  existing_recordings text;
BEGIN
  SET LOCAL lock_timeout = '3s';
  LOCK TABLE public.learning_progress, public.learn_lesson_narration IN ACCESS EXCLUSIVE MODE;
  SELECT pg_get_expr(conbin,conrelid) INTO STRICT existing_progress
  FROM pg_constraint WHERE conrelid='public.learning_progress'::regclass
    AND conname='learning_progress_module_check' AND convalidated
    AND encode(sha256(convert_to(pg_get_constraintdef(oid),'UTF8')),'hex')='88d50ccfa39ef98c1024822bc057877ef672a9eab978301c3f86c59467fe28bf';
  SELECT pg_get_expr(conbin,conrelid) INTO STRICT existing_recordings
  FROM pg_constraint WHERE conrelid='public.learn_lesson_narration'::regclass
    AND conname='verified_lesson_recording' AND convalidated
    AND encode(sha256(convert_to(pg_get_constraintdef(oid),'UTF8')),'hex')='ca2bdf9d6f2c79b5c961ac44923790fc78ca6a0d4e3de9e8aeb1af241fd75bc3';
  EXECUTE format($check$
    ALTER TABLE public.learning_progress ADD CONSTRAINT learning_progress_with_heart
    CHECK ((%s) OR module='heart')
  $check$,existing_progress);
  EXECUTE format($check$
    ALTER TABLE public.learn_lesson_narration ADD CONSTRAINT verified_lesson_with_heart
    CHECK ((%s) OR (module='heart' AND (lesson,encode(sha256(decode(audio_base64,'base64')),'hex')) IN (
      ('chambers','a34638b4a3b7c72a0e9bb75a97b798227fe3fab7bf7d25e627b7e3166e46235f'),
      ('lungs','f545bacebd3e327b6558a2af4b98ee4fd44280e7cf97a8285f9867efa71b7048'),
      ('body','a70acc4d0de8f861017cfd487145a2d9edd98b2344323b02caabe145f05e6009'),
      ('loop','e746e6a6804091e3d3eba6b91fa25e888d2b5cae247b281b15a3002a3fb40941')
    )))
  $check$,existing_recordings);
  ALTER TABLE public.learning_progress DROP CONSTRAINT learning_progress_module_check;
  ALTER TABLE public.learning_progress RENAME CONSTRAINT learning_progress_with_heart TO learning_progress_module_check;
  ALTER TABLE public.learn_lesson_narration DROP CONSTRAINT verified_lesson_recording;
  ALTER TABLE public.learn_lesson_narration RENAME CONSTRAINT verified_lesson_with_heart TO verified_lesson_recording;
END
$heart$;
