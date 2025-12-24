// Google Apps Script - Web App
// Replace the two constants below with your spreadsheet ID and sheet name
const SHEET_ID = "1ZR62VtnJVLXjVqB7KiuEYF1_J9J1Ok67ARYOA5xOzbI";
const SHEET_NAME = "MOCWO";

function _jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    // Parse incoming payload (support JSON body or form-urlencoded)
    let data = {};
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        // fallback to parameters (form-encoded)
        data = e.parameter || {};
      }
    } else {
      data = e.parameter || {};
    }

    const name = (data.name || "").toString().trim();
    const level = (data.level || "").toString().trim();
    const residence = (data.residence || "").toString().trim();
    const email = (data.email || "").toString().trim();
    const phone = (data.phone || "").toString().trim();
    const message = (data.message || "").toString().trim();

    // Validate required fields
    if (!name || !level || !residence || !email || !phone) {
      return _jsonResponse({ success: false, error: "Missing required fields (name, level, residence, email, phone)" });
    }

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      return _jsonResponse({ success: false, error: "Sheet not found: " + SHEET_NAME });
    }

    // Append a row: [Name, Level, Residence, Email, Phone, Message]
    sheet.appendRow([name, level, residence, email, phone, message]);

    return _jsonResponse({ success: true, message: "Data saved successfully" });
  } catch (err) {
    return _jsonResponse({ success: false, error: err.toString() });
  }
}

function doGet(e) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      return _jsonResponse({ success: false, error: "Sheet not found: " + SHEET_NAME });
    }

    const lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      return _jsonResponse({ success: true, data: [] });
    }

    // Read all data columns starting row 2
    const lastCol = Math.max(sheet.getLastColumn(), 6);
    const range = sheet.getRange(2, 1, lastRow - 1, lastCol);
    const values = range.getValues();

    const users = values.map((r, i) => ({
      id: i,
      name: r[0] || "",
      level: r[1] || "",
      residence: r[2] || "",
      email: r[3] || "",
      phone: r[4] || "",
      message: r[5] || ""
    }));

    return _jsonResponse({ success: true, data: users });
  } catch (err) {
    return _jsonResponse({ success: false, error: err.toString() });
  }
}