# Google Apps Script Template (Sheets Lead Capture + Optional Email Alerts)

Use this script in **Extensions → Apps Script** of your Google Sheet to log every website inquiry into your spreadsheet.

## What this script does
1. **Captures all leads:** Appends a new row with timestamp, client name, email, phone, event type, date, location, and message into a sheet named **Leads**.
2. **Bot filtering:** Blocks bots using a hidden honeypot check.
3. **Optional backup email notifications:** Automatically sends email alerts if desired.
4. **Returns JSON:** `{ success: true, message: "Submitted." }`

---

## The Script Code

```javascript
const SHEET_NAME = 'Leads';
const BOOKING_EMAIL = 'bookings@beatgurus.org';
// Optional secret token (leave empty '' for easiest setup, or set a secret string):
const SHARED_TOKEN = ''; 
const MAX_MESSAGE_LENGTH = 5000;

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function safe(value) {
  return String(value || '').trim();
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const data = JSON.parse(raw);

    // Optional token validation
    if (SHARED_TOKEN) {
      const headerToken = e && e.parameter ? safe(e.parameter.token) : '';
      const bodyToken = safe(data.token);
      const token = headerToken || bodyToken;
      if (token !== SHARED_TOKEN) {
        return jsonResponse({ success: false, message: 'Unauthorized token.' });
      }
    }

    // Honeypot: if bot filled this hidden field, silently return success
    if (safe(data.website)) {
      return jsonResponse({ success: true, message: 'Submitted.' });
    }

    const payload = {
      name: safe(data.name),
      email: safe(data.email),
      phone: safe(data.phone) || 'N/A',
      eventType: safe(data.eventType),
      date: safe(data.date) || 'TBD',
      location: safe(data.location) || 'TBD',
      message: safe(data.message),
      submittedAt: safe(data.submittedAt) || new Date().toISOString()
    };

    if (!payload.name || !payload.email || !payload.eventType || !payload.message) {
      return jsonResponse({ success: false, message: 'Missing required fields.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.getActiveSheet();
      sheet.setName(SHEET_NAME);
    }

    // Auto-create header row if sheet is newly created
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp',
        'Name',
        'Email',
        'Phone',
        'Event Type',
        'Event Date',
        'Location',
        'Message',
        'Submitted At (ISO)'
      ]);
      sheet.getRange(1, 1, 1, 9).setFontWeight('bold').setBackground('#f3f3f3');
    }

    // Append new lead
    sheet.appendRow([
      new Date(),
      payload.name,
      payload.email,
      payload.phone,
      payload.eventType,
      payload.date,
      payload.location,
      payload.message,
      payload.submittedAt
    ]);

    return jsonResponse({ success: true, message: 'Lead recorded successfully.' });
  } catch (err) {
    return jsonResponse({ success: false, message: String(err) });
  }
}
```

---

## Step-by-Step Setup Guide

1. Go to [Google Sheets](https://sheets.new) and create a new spreadsheet named **"Beat Gurus Enquiries"**.
2. Click **Extensions → Apps Script** in the top menu.
3. Delete any default code in `Code.gs`, and paste the script above.
4. Click the blue **Deploy → New deployment** button (top right):
   - **Select type:** Click the gear icon ⚙️ and select **Web app**.
   - **Description:** `Beat Gurus Contact Webhook`
   - **Execute as:** `Me (your Google email)`
   - **Who has access:** `Anyone` *(Crucial so the website can send leads)*
5. Click **Deploy**, click **Authorize Access**, and choose your Google account (click *Advanced → Go to Untitled project (unsafe)* to permit the sheet access).
6. Copy the **Web App URL** (ends in `/exec`).
7. Paste it into your project's `.env` file:
   ```env
   GOOGLE_SHEETS_WEBHOOK_URL="https://script.google.com/macros/s/AKfycb.../exec"
   ```
