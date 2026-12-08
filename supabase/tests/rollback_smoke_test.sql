-- NON-PERSISTENT SQL smoke test. Run in Supabase SQL Editor after schema.sql.
-- The transaction is ALWAYS rolled back. No real respondent data is used.
-- Do not use a real person's name or answers here.
begin;
do $$
declare
  test_id uuid;
  found_count integer;
begin
  insert into public.survey_responses(schema_version, language, answers)
  values (1, 'ko', '{"test_only":true,"synthetic":true}'::jsonb)
  returning id into test_id;
  select count(*) into found_count from public.survey_responses where id=test_id;
  if found_count <> 1 then raise exception 'Smoke test insert/read failed'; end if;
  raise notice 'Synthetic insert/read succeeded inside transaction; transaction will be rolled back.';
end $$;
rollback;
-- Check after rollback: no synthetic record from this test remains.
-- This checks the SQL table only, NOT the public Edge Function / Turnstile flow.
