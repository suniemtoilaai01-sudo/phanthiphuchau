// Google Sheets submission via Cloudflare Worker → Google Apps Script.
// This public endpoint is not a secret. The Worker holds all server credentials.
const SUBMIT_ENDPOINT = 'https://vietnam-survey-responses.suniemtoilaai01.workers.dev/submit';
export const isSubmissionConfigured = () => /^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/submit$/.test(SUBMIT_ENDPOINT);
export async function saveSurvey(payload) {
  if (!isSubmissionConfigured()) throw new Error('NOT_CONFIGURED');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(SUBMIT_ENDPOINT, {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload), signal: controller.signal
    });
    if (!response.ok) throw new Error('SAVE_FAILED');
    const result = await response.json();
    if (result?.saved !== true) throw new Error('SAVE_FAILED');
    return result;
  } finally { clearTimeout(timeout); }
}
