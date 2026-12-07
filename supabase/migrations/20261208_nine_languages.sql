-- Non-destructive migration for the original seven-language schema.
-- Keeps every existing row. Run only after inspecting the existing constraint.
begin;
alter table public.survey_responses drop constraint if exists survey_responses_language_check;
alter table public.survey_responses add constraint survey_responses_language_check
 check (language in ('ko','en','vi','zh-CN','mn','hi','ne','my','km'));
commit;
