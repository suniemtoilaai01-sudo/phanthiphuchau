# Production Supabase setup — Vietnam Through Your Eyes

## Status
This branch contains production-capable code, but **no Supabase project or Turnstile credentials are configured**. It will refuse to submit until the owner completes the steps below. No existing responses are deleted. The public GitHub Pages deployment is not changed until this PR is merged.

## 1. Create a Supabase project
1. Sign in at https://supabase.com/dashboard/projects and choose **New project**.
2. Keep the project reference (shown in the project's URL and Project Settings).
3. Open **SQL Editor** and run `supabase/schema.sql` for a NEW project. For an existing project already using the original 7-language table, run ONLY `supabase/migrations/20261208_nine_languages.sql` after inspecting the current schema; do not recreate or drop the table.
4. Confirm `public.survey_responses` exists in **Table Editor**. RLS is enabled; anon/authenticated have no SELECT/INSERT/UPDATE/DELETE grants or policies. Do not create public read policies.

## 2. Set up anti-bot verification
1. Create a Cloudflare Turnstile widget at https://dash.cloudflare.com/ with hostname `suniemtoilaai01-sudo.github.io`.
2. Copy the **public site key** to `TURNSTILE_SITE_KEY` in `js/app.js` (safe to expose publicly).
3. Store the **secret key** only as `TURNSTILE_SECRET_KEY` in Supabase Edge Function secrets. Never commit the secret to GitHub.
4. The Edge Function checks the Turnstile response server-side and verifies the hostname. This mitigates automated spam, but it is not a persistent rate limiter. Add server-side rate limiting and abuse monitoring before high-volume public collection.

## 3. Deploy the Edge Function
1. Open Supabase **Edge Functions**, create/deploy function named `submit-survey` with source `supabase/functions/submit-survey/index.ts`. Supabase CLI deployment is also possible.
2. Set **Verify JWT** to OFF for this anonymous public survey function. Only this function is public; the table remains private.
3. Set secret `SURVEY_ALLOWED_ORIGIN=https://suniemtoilaai01-sudo.github.io` (no trailing slash). This is the browser Origin, not the full GitHub Pages path.
4. Ensure server-side `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are available as Edge Function environment secrets. Supabase commonly supplies them to hosted functions. Do not put either service role key or database password in the frontend.
5. Test the function with a **consenting test submission** before collecting real participants. Verify the record appears in Table Editor. Remove test records only if you explicitly decide to, and never delete others' data without authorization.

## 4. Connect the website
1. Copy the function URL from Supabase Edge Functions. It is normally `https://PROJECT_REF.supabase.co/functions/v1/submit-survey`.
2. Paste it as `SUBMIT_ENDPOINT` in `js/supabase.js`. This endpoint URL is public information; do not add secrets.
3. Merge this branch into `main` **only after** Supabase and Turnstile are ready. GitHub Pages will deploy the updated website.
4. Verify all nine languages and INFO/Q1–Q11, Q2 branching, Q6 six statements, final submission and confirmation. The Discover Vietnam 10-second scene starts only when Supabase returns `saved:true`.

## Links
- Participant website: https://suniemtoilaai01-sudo.github.io/phanthiphuchau/
- Source code: https://github.com/suniemtoilaai01-sudo/phanthiphuchau
- Admin login: https://supabase.com/dashboard/projects
- Once a project exists, its table editor is accessible via Supabase Dashboard → project → Table Editor → `survey_responses`.
- Never create a publicly accessible GitHub Pages admin page exposing response data or a service role key.

## Privacy and security
- Responses are sent only after the final Submit click. A save failure leaves the answers in memory and offers retry.
- Data include optional name, optional nationality, and survey answers. An optional name is personally identifying; obtain appropriate participant consent, explain retention/deletion and access, and collect the minimum needed.
- No response data are stored in localStorage, cookies or GitHub. The Edge Function inserts into private PostgreSQL with server-side credentials.
- Browser Origin/CORS is not authentication; Turnstile helps block bots, and database RLS prevents direct public access.
- Add production monitoring and rate limits. Conduct a security review before distributing the survey publicly.
- To view responses, log in as an authorized Supabase project member and open the Table Editor. Export CSV only from an authorized account.
