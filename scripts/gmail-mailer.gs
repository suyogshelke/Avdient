/**
 * AVDIENT Free Gmail Email Bridge (Google Apps Script Web App)
 *
 * Deploy under the avdientbusiness@gmail.com Google account:
 * 1. Open https://script.google.com and create a New project.
 * 2. Paste this file into Code.gs and save.
 * 3. Run `testSend` once from the editor to authorize Gmail sending permissions.
 * 4. Optional (recommended): Project Settings -> Script Properties -> Add
 *    `APPS_SCRIPT_SECRET` with a random secret string matching Cloudflare Pages.
 * 5. Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me (avdientbusiness@gmail.com)
 *    - Who has access: Anyone
 * 6. Copy the Web App URL (`https://script.google.com/macros/s/.../exec`)
 *    and set it as `APPS_SCRIPT_WEBHOOK_URL` in Cloudflare Pages Secrets.
 */

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Missing request body' });
    }

    var data = JSON.parse(e.postData.contents);
    var expectedSecret =
      PropertiesService.getScriptProperties().getProperty('APPS_SCRIPT_SECRET') || '';

    if (expectedSecret && data.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: 'Unauthorized webhook secret' });
    }

    var to = String(data.to || '').trim();
    var subject = String(data.subject || '').trim();
    var textBody = String(data.text || '').trim();
    var htmlBody = String(data.html || '').trim();
    var replyTo = String(data.replyTo || '').trim();

    if (!to || !subject || (!textBody && !htmlBody)) {
      return jsonResponse({ ok: false, error: 'Missing required email fields' });
    }

    var options = {
      name: 'AVDIENT',
      htmlBody: htmlBody || textBody,
    };

    if (replyTo) {
      options.replyTo = replyTo;
    }

    MailApp.sendEmail(to, subject, textBody || 'Please view this email in HTML format.', options);
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Apps Script send error',
    });
  }
}

function testSend() {
  var owner = Session.getActiveUser().getEmail() || 'avdientbusiness@gmail.com';
  MailApp.sendEmail({
    to: owner,
    name: 'AVDIENT',
    subject: '[AVDIENT] Gmail Web App Bridge Authorized',
    body: 'Your Google Apps Script email bridge for AVDIENT is authorized and ready.',
  });
}
