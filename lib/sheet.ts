/**
 * Backs up each form submission to a Google Sheet, through the Apps Script web app in
 * scripts/enquiry-sheet.gs (setup steps are at the top of that file).
 *
 * Environment — set in Vercel for Production only, so test submissions stay out:
 *   SHEET_WEBHOOK_URL      the web app's /exec address
 *   SHEET_WEBHOOK_SECRET   the same value as the script's SECRET property
 *
 * Does nothing when either is missing. Never throws: a failed backup is logged and
 * must not stop the email to sales@.
 */
export async function appendToSheet(row: string[]) {
  const { SHEET_WEBHOOK_URL, SHEET_WEBHOOK_SECRET } = process.env;
  if (!SHEET_WEBHOOK_URL || !SHEET_WEBHOOK_SECRET) return;
  try {
    const response = await fetch(SHEET_WEBHOOK_URL, {
      method: "POST",
      body: JSON.stringify({ secret: SHEET_WEBHOOK_SECRET, row }),
      signal: AbortSignal.timeout(10_000),
    });
    // Apps Script answers 200 even when it refuses a request, so read the reply.
    const result = (await response.json()) as { ok?: boolean };
    if (!result.ok) throw new Error("the sheet script refused the row");
  } catch (error) {
    console.error("[enquiry] sheet backup failed", error);
  }
}
