/**
 * Appends website form submissions to this spreadsheet (see lib/sheet.ts).
 * This runs in Google Apps Script, not in the website.
 *
 * Setup, once:
 *   1. Make a Google Sheet. Extensions > Apps Script, paste this file, save.
 *   2. Project Settings > Script properties: add SECRET, a long random value.
 *   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *   4. In Vercel (Production), set SHEET_WEBHOOK_URL to the /exec address and
 *      SHEET_WEBHOOK_SECRET to the same secret, then redeploy.
 *
 * "Anyone" lets the website call the script; the secret stops anybody else adding
 * rows. It does not share the spreadsheet, which holds personal details: keep it
 * private and share it only with MEGA-TEC staff who need it.
 */
const HEADERS = [
  "Received (Lagos)", "Form", "Name", "Phone", "Company", "Email",
  "Product", "What they need", "Message", "Spec sheet", "Page",
];

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
  if (!secret || body.secret !== secret) return reply(false);

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    // A leading apostrophe keeps text as text: visitors cannot plant formulas,
    // and phone numbers keep their + and leading zero.
    sheet.appendRow(body.row.map((value) => (value ? "'" + value : "")));
  } finally {
    lock.releaseLock();
  }
  return reply(true);
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
