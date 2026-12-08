# Google Sheets receiver setup (no real data during tests)

1. Create a Google Sheet. Copy its spreadsheet ID from the URL. Keep the sheet private.
2. Open Extensions → Apps Script. Replace Code.gs with the code in this directory.
3. Project Settings → Script properties: add SHEET_ID (spreadsheet ID) and INBOUND_SECRET (long random value). Do not paste these values into GitHub.
4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Authorize, then copy the /exec URL. This makes the receiver callable publicly, but the script verifies INBOUND_SECRET; use a high-entropy secret and restrict access to the sheet itself.
5. Cloudflare Worker → Settings → Variables and Secrets: add GAS_WEB_APP_URL (the /exec URL), GAS_SHARED_SECRET (same random value as INBOUND_SECRET), TURNSTILE_SECRET_KEY (Cloudflare Turnstile secret). Add ALLOWED_ORIGIN = https://suniemtoilaai01-sudo.github.io.
6. In Cloudflare Worker editor replace existing code with cloudflare/google-sheets-worker.js and deploy. Do not deploy until all secrets are set.
7. Set TURNSTILE_SITE_KEY (public) in js/app.js. Cloudflare Turnstile must permit hostname suniemtoilaai01-sudo.github.io.
8. The frontend sends to https://vietnam-survey-responses.suniemtoilaai01.workers.dev/submit.
9. Test with synthetic answers only. Verify the response is saved in Responses, the browser sees {saved:true}, and failed CAPTCHA does not create a row. Delete synthetic rows afterwards. Also test an incorrect secret and invalid answer payload.

Notes:
- Google Apps Script ContentService may redirect responses to script.googleusercontent.com. Cloudflare Worker follows redirects.
- Google Apps Script does not provide a reliable HTTP status for doPost errors; the Worker requires JSON saved:true before reporting success.
- CORS origin checks alone do not authenticate callers. Turnstile helps mitigate bots, and the shared secret protects direct Apps Script writes. Additional rate limits are recommended before wider launch.
- The old Supabase files remain for reference but are no longer used by the frontend.
