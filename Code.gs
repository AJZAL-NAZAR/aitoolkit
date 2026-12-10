/**
 * Google Apps Script backend for the AI/ML MCQ test.
 * Stores every registered candidate in the "Candidates" tab and every submitted attempt
 * in the "Results" tab of this spreadsheet,
 * and returns results to the admin dashboard when the correct admin password is given.
 *
 * 1. Change ADMIN_KEY below to your own admin password.
 * 2. Deploy > New deployment > Web app
 *      Execute as: Me      Who has access: Anyone
 * 3. Copy the Web app URL (ends in /exec) into SHEET_URL in index.html.
 * After editing this file later, use Deploy > Manage deployments > Edit > New version.
 */
const ADMIN_KEY = 'Admin@2026';          // <-- CHANGE THIS
const SHEET_NAME = 'Results';
const HEAD = ['Submitted', 'Name', 'Email', 'Section', 'Mode', 'Score', 'Total', 'Percent',
              'Basic', 'Intermediate', 'Advanced', 'Time (s)', 'Answers', 'Attempt ID'];

function tab_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(head);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold');
  }
  return sh;
}
function sheet_() { return tab_(SHEET_NAME, HEAD); }
function cands_() { return tab_('Candidates', ['Registered', 'Name', 'Email']); }

// Text that starts with = + - @ is stored as plain text, not as a formula.
function safe_(v) {
  const s = String(v == null ? '' : v).slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (d.type === 'register') {
      const cs = cands_();
      const email = String(d.email || '').trim().toLowerCase();
      const have = cs.getLastRow() > 1 ? cs.getRange(2, 3, cs.getLastRow() - 1, 1).getValues().flat().map(String) : [];
      if (email && have.indexOf(email) === -1) cs.appendRow([new Date(d.at || Date.now()), safe_(d.name), safe_(email)]);
      return json_({ ok: true });
    }
    const sh = sheet_();
    // ignore duplicates of the same attempt
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 14, sh.getLastRow() - 1, 1).getValues().flat() : [];
    if (ids.indexOf(String(d.id)) === -1) {
      sh.appendRow([new Date(d.at), safe_(d.name), safe_(d.roll), safe_(d.section), safe_(d.mode),
        Number(d.score), Number(d.total), Number(d.pct), safe_(d.basic), safe_(d.inter), safe_(d.adv),
        Number(d.secs), safe_(d.answers), safe_(d.id)]);
    }
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function rows_() {
  const v = sheet_().getDataRange().getValues();
  v.shift();
  return v.map(r => { r[0] = r[0] instanceof Date ? r[0].toISOString() : r[0]; return r; });
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.action === 'results') {
    if (p.key !== ADMIN_KEY) return json_({ ok: false, error: 'Wrong admin password.' });
    const c = cands_().getDataRange().getValues(); c.shift();
    return json_({ ok: true, rows: rows_(), cands: c.map(r => String(r[2])) });
  }
  if (p.action === 'mine') {
    const email = String(p.email || '').trim().toLowerCase();
    const mine = rows_().filter(r => String(r[2]).trim().toLowerCase() === email);
    return json_({ ok: true, rows: mine });
  }
  return json_({ ok: true, service: 'AI/ML MCQ results' });
}
