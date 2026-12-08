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
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.saved !== true) {
      const code = result?.error;
      const safeCodes = ['FORBIDDEN', 'METHOD', 'NOT_CONFIGURED', 'CONTENT_TYPE', 'TOO_LARGE', 'INVALID_JSON', 'INVALID', 'CAPTCHA_UNAVAILABLE', 'CAPTCHA_FAILED', 'STORAGE_FAILED', 'STORAGE_REJECTED', 'SUBMISSION_FAILED'];
      const error = new Error('SAVE_FAILED');
      error.saveCode = safeCodes.includes(code) ? code : 'HTTP_' + response.status;
      throw error;
    }
    return result;
  } catch (error) {
    if (!error.saveCode) error.saveCode = controller.signal.aborted ? 'TIMEOUT' : 'NETWORK';
    throw error;
  } finally { clearTimeout(timeout); }
}
