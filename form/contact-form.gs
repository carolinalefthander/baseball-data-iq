// Google Apps Script for the website's contact form. Runs on info@carolinalefthander.com.
// Deploy as a web app (run as: me, access: anyone), then paste its link into FORM_URL in site.js.
const TO = 'info@carolinalefthander.com';

function doPost(e) {
  let ok = false;
  try {
    const f = JSON.parse(e.postData.contents);
    const get = (k, max) => String(f[k] || '').trim().slice(0, max);
    const email = get('email', 200);
    if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
      const name = (get('first_name', 80) + ' ' + get('last_name', 80)).replace(/\s+/g, ' ').trim();
      MailApp.sendEmail({
        to: TO,
        replyTo: email,
        subject: 'Website message from ' + name,
        body: ['Name: ' + name, 'Email: ' + email, 'Phone: ' + get('phone', 40),
          'Organization or team: ' + get('organization', 200), 'Role: ' + get('role', 40), '',
          get('message', 5000)].join('\n'),
      });
      ok = true;
    }
  } catch (err) {
    console.error(err);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
}
