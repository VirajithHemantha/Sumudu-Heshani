export type GoogleSheetFormType = 'rsvp' | 'wish';

interface SubmitPayload {
  formType: GoogleSheetFormType;
  name: string;
  attending?: string;
  message?: string;
  side?: 'groom' | 'bride';
}

export interface SheetWish {
  name: string;
  message: string;
  submittedAt: string;
}

/** Google Apps Script web app (see code.gs) that writes to the RSVP / Wishes sheet. */
const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbz9Jfr1RD_mcEOnXgZ9ED_cXk5fvCA4jYVtlkMwm5B5vOZX8fvfNgKj2VdbIfV4gtDFgw/exec';

function getScriptUrl(): string {
  return GOOGLE_SCRIPT_URL;
}

/** Saves an RSVP or wish as a new row in the Google Sheet. */
export async function submitToGoogleSheets(payload: SubmitPayload): Promise<void> {
  // "no-cors" + text/plain avoids the CORS preflight Apps Script can't answer.
  // The response can't be read in this mode, so a network failure is the only error we see.
  await fetch(getScriptUrl(), {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });
}

/** Loads the wishes saved in the Google Sheet (newest first). */
export async function fetchWishes(): Promise<SheetWish[]> {
  const url = `${getScriptUrl()}?type=wishes`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load wishes (${res.status})`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to load wishes');
  return Array.isArray(data.wishes) ? data.wishes : [];
}
