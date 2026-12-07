# Vietnam Through Your Eyes

Mobile-first, seven-language survey for the data visualization course. The original README.md is untouched.

## Survey
INFO + Q1–Q11, with visit-dependent Q2 follow-ups, five-point scales, six Likert items with an unknown option, max-three and max-two choice enforcement, mutually exclusive Q7/Q8 options, optional free text, back navigation and persistent answers across language switches.

Language files: ko, en, vi, zh-CN, mn, hi, ne. Korean is the default. Data codes are stable across languages.

## Deployment
1. Review all translations with native speakers and pilot the 3–5 minute completion estimate.
2. In Supabase SQL editor, run `supabase/schema.sql`.
3. Deploy `supabase/functions/submit-survey/index.ts` as `submit-survey` with JWT verification disabled. Configure the server secret `SURVEY_ALLOWED_ORIGIN` to the exact GitHub Pages origin (e.g. https://suniemtoilaai01-sudo.github.io), plus standard Supabase environment secrets. Add persistent rate limiting, bot protection and a retention policy before public launch.
4. Set `SUBMIT_ENDPOINT` in `js/supabase.js` to the deployed Edge Function URL. **Never add the service role key to the browser.**
5. Enable GitHub Pages for the intended branch/folder, or merge the reviewed branch into main and publish from main.

Until the endpoint is configured, submission fails safely and **no response is saved**. The completion screen appears only after a successful server response.

## Limitations / review
- The 10-second Discover Vietnam section currently uses a text-based timed storyboard, not licensed travel photography or a video. Replace with appropriately licensed assets before launch.
- A strict origin check and private RLS table do not by themselves prevent bot traffic. Add CAPTCHA and persistent server-side rate limits.
- Survey translations are initial drafts and have not received human linguistic review.
- No analytics, public response dashboard or respondent-data read endpoint is provided.
- Q2 places include suggested locations; verify the original questionnaire if exact location choices are required.
- No live survey responses have been generated or submitted by this implementation.
