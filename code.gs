/**
 * Sumudu & Heshani – Wedding RSVP & Wishes
 *
 * Saves RSVP replies and wishes from the invitation website into:
 * https://docs.google.com/spreadsheets/d/1LqAimT8JJQL5KijuLqfo0tjgcL_AmHAietmCxn_SWEI/edit
 *
 * Tabs "RSVP" and "Wishes" are created automatically on the first submission.
 *
 * GET  ?type=wishes  → returns approved wishes as JSON (shown on the website)
 * POST { formType: 'rsvp' | 'wish', ... } → appends a row
 */

var SPREADSHEET_ID = '1LqAimT8JJQL5KijuLqfo0tjgcL_AmHAietmCxn_SWEI';
var TIMEZONE = 'Asia/Colombo';

var RSVP_SHEET = 'RSVP';
var WISH_SHEET = 'Wishes';

var RSVP_HEADERS = ['Submitted At', 'Guest Name', 'Attending', 'Invited By (Side)', 'Number of Guests'];
// Set "Show on Site" to NO for any wish you don't want displayed on the website.
var WISH_HEADERS = ['Submitted At', 'Guest Name', 'Message', 'Invited By (Side)', 'Show on Site'];

/* ---------------- helpers ---------------- */

function getSheet_(name, headers) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#d8b78c')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < headers.length) {
    // Sheet was created with fewer columns: add the new headers.
    var start = sheet.getLastColumn() + 1;
    sheet.getRange(1, start, 1, headers.length - start + 1)
      .setValues([headers.slice(start - 1)])
      .setFontWeight('bold')
      .setBackground('#d8b78c')
      .setFontColor('#ffffff');
  }
  return sheet;
}

function clean_(value, maxLength) {
  // Stop spreadsheet formula injection and trim very long input.
  var s = String(value == null ? '' : value).trim();
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s.substring(0, maxLength || 500);
}

function sideLabel_(side) {
  var s = String(side || '').toLowerCase();
  if (s === 'bride' || s === 'b') return 'Bride Side';
  if (s === 'groom' || s === 'g') return 'Groom Side';
  return '';
}

function now_() {
  return Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- GET: list wishes ---------------- */

function doGet(e) {
  var type = e && e.parameter ? String(e.parameter.type || '') : '';

  if (type !== 'wishes') {
    return ContentService.createTextOutput('Wedding script is running. Use ?type=wishes or POST.')
      .setMimeType(ContentService.MimeType.TEXT);
  }

  try {
    var sheet = getSheet_(WISH_SHEET, WISH_HEADERS);
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return json_({ success: true, wishes: [] });

    var rows = sheet.getRange(2, 1, lastRow - 1, WISH_HEADERS.length).getValues();
    var wishes = [];
    for (var i = rows.length - 1; i >= 0; i--) {          // newest first
      var r = rows[i];
      var show = String(r[4] || '').toUpperCase();
      if (show === 'NO' || !r[1] || !r[2]) continue;
      var at = r[0] instanceof Date
        ? Utilities.formatDate(r[0], TIMEZONE, 'yyyy-MM-dd HH:mm:ss')
        : String(r[0]);
      wishes.push({ name: String(r[1]), message: String(r[2]), submittedAt: at });
      if (wishes.length >= 100) break;
    }
    return json_({ success: true, wishes: wishes });
  } catch (err) {
    return json_({ success: false, error: String(err) });
  }
}

/* ---------------- POST: save RSVP / wish ---------------- */

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    var body = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(body);
    var formType = String(payload.formType || '').toLowerCase();

    if (formType === 'rsvp') {
      var name = clean_(payload.name, 120);
      if (!name) throw new Error('Name is required.');
      var attending = String(payload.attending || '').toLowerCase() === 'no' ? 'No' : 'Yes';
      var guests = parseInt(payload.guests, 10);
      if (attending === 'No') guests = 0;
      else if (!(guests >= 1)) guests = 1;
      else if (guests > 20) guests = 20;

      getSheet_(RSVP_SHEET, RSVP_HEADERS).appendRow([
        now_(),
        name,
        attending,
        sideLabel_(payload.side),
        guests,
      ]);
    } else if (formType === 'wish') {
      var wishName = clean_(payload.name, 120);
      var message = clean_(payload.message, 1000);
      if (!wishName || !message) throw new Error('Name and message are required.');

      getSheet_(WISH_SHEET, WISH_HEADERS).appendRow([
        now_(),
        wishName,
        message,
        sideLabel_(payload.side),
        'YES',
      ]);
    } else {
      throw new Error('Invalid formType. Expected rsvp or wish.');
    }

    return json_({ success: true });
  } catch (err) {
    return json_({ success: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Optional: run this once from the Apps Script editor (select "setup" → Run)
 * to create both tabs and approve permissions before going live.
 */
function setup() {
  getSheet_(RSVP_SHEET, RSVP_HEADERS);
  getSheet_(WISH_SHEET, WISH_HEADERS);
}
