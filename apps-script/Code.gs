/**
 * ctrls.report enquiry receiver.
 *
 * Deploy as a web app. It emails the submission to the ctrls.report mailbox
 * and does not write the enquiry to a spreadsheet, Drive, or any other store.
 *
 * Reply-To is the visitor's email so a reply goes back to them.
 */

var TO = 'den@ctrls.report';
var MAX = {
  name: 120,
  email: 200,
  company: 160,
  need: 80,
  message: 4000
};

function doGet() {
  return json_({ ok: true, service: 'ctrls.report enquiry' });
}

function doPost(e) {
  try {
    var data = parse_(e);

    // Honeypot: bots often fill hidden fields. Pretend success and send nothing.
    if (trim_(data.website)) {
      return json_({ ok: true });
    }

    // Simple timing check. A real person needs a few seconds to complete the form.
    var started = Number(data.started || 0);
    if (started && (Date.now() - started) < 2500) {
      return json_({ ok: false, error: 'Please try again.' });
    }

    var name = clip_(data.name, MAX.name);
    var email = clip_(data.email, MAX.email);
    var company = clip_(data.company, MAX.company);
    var need = clip_(data.need, MAX.need);
    var message = clip_(data.message, MAX.message);

    if (!name || !email || !need || !message) {
      return json_({ ok: false, error: 'Name, work email, what you need, and a message are required.' });
    }
    if (!validEmail_(email)) {
      return json_({ ok: false, error: 'Enter a valid work email.' });
    }

    var subject = 'Enquiry via ctrls.report: ' + need;
    var body = [
      'Name: ' + name,
      'Work email: ' + email,
      'Company: ' + (company || '(not given)'),
      'What they need: ' + need,
      '',
      message
    ].join('\n');

    MailApp.sendEmail({
      to: TO,
      subject: subject,
      body: body,
      replyTo: email,
      name: 'ctrls.report'
    });

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'The enquiry could not be sent.' });
  }
}

function parse_(e) {
  if (e && e.postData && e.postData.contents) {
    var type = String(e.postData.type || '').toLowerCase();
    if (type.indexOf('application/json') !== -1 || type.indexOf('text/plain') !== -1) {
      try {
        return JSON.parse(e.postData.contents);
      } catch (err) {
        // Fall through to form parameters.
      }
    }
  }
  return (e && e.parameter) || {};
}

function trim_(value) {
  return String(value == null ? '' : value).replace(/^\s+|\s+$/g, '');
}

function clip_(value, max) {
  return trim_(value).slice(0, max);
}

function validEmail_(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function json_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
