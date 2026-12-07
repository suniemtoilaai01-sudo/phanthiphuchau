// Set the deployed Supabase Edge Function endpoint below after server-side configuration.
// Never put a service_role key, database password, or private token in this file.
const SUBMIT_ENDPOINT = ''; // Paste: https://YOUR_PROJECT_REF.supabase.co/functions/v1/submit-survey
export const isSubmissionConfigured = () => /^https:\/\/[a-z0-9-]+\.supabase\.co\/functions\/v1\/submit-survey$/.test(SUBMIT_ENDPOINT);
export async function saveSurvey(payload) {
  if (!isSubmissionConfigured()) throw new Error('NOT_CONFIGURED');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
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
