-- Run in the Supabase SQL editor. No public table access is granted.
create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  schema_version integer not null check (schema_version = 1),
  language text not null check (language in ('ko','en','vi','zh-CN','mn','hi','ne','my','km')),
  answers jsonb not null
);
alter table public.survey_responses enable row level security;
revoke all on public.survey_responses from anon, authenticated;
-- No anon/authenticated SELECT, INSERT, UPDATE, or DELETE policies.
-- Only the Edge Function, using its server-side service-role key, inserts.

-- Existing deployments created with the 7-language constraint need a non-destructive migration.
-- Execute supabase/migrations/20261208_nine_languages.sql on those deployments.
