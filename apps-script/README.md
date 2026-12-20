# Enquiry form receiver

The site form posts to a Google Apps Script web app. That script emails the enquiry to `hello@ctrls.report` and sets Reply-To to the visitor's email. It does not store the submission.

The web app is **not deployed yet**. Do not invent a script URL. Leave `window.CTRLS_CONTACT_ENDPOINT` empty in `assets/contact-config.js` until you have a real `/exec` URL.

While the endpoint is empty, the form does not post to Google. A completed form opens the visitor's email app, addressed to `hello@ctrls.report`. The mailto link next to the form still works.

## Deploy the web app

Do this in the Google account that should send the mail. For ctrls.report that is the Google Workspace account for the domain, whose MX is `smtp.google.com`.

1. Open [https://script.google.com](https://script.google.com) and create a new project. Name it something like `ctrls.report enquiry`.
2. Replace the default `Code.gs` contents with the contents of `apps-script/Code.gs` in this repository.
3. Open **Project Settings** and tick **Show "appsscript.json" manifest file in editor**. Replace the manifest with `apps-script/appsscript.json`.
4. Click **Deploy** → **New deployment**.
5. Click the gear icon and choose **Web app**.
6. Set **Execute as** to **Me**.
7. Set **Who has access** to **Anyone**.
8. Click **Deploy**. Google will ask you to authorise the script to send email. Approve that for the Workspace account.
9. Copy the web app URL. It ends in `/exec`.
10. Paste that URL into `assets/contact-config.js`:

    ```js
    window.CTRLS_CONTACT_ENDPOINT = "https://script.google.com/macros/s/REPLACE_WITH_YOUR_DEPLOYMENT_ID/exec";
    ```

    Use the URL Google gives you. Do not guess the ID.

11. Publish the site change only after you have reviewed it. The live site stays on the default branch until you merge.

## Check it

1. Open the deployed `/exec` URL in a browser. It should return `{"ok":true,"service":"ctrls.report enquiry"}`.
2. Submit the form on the site with a real address you control.
3. Confirm `hello@ctrls.report` receives the email, and that Reply goes to the visitor.

If you change `Code.gs` later, use **Deploy** → **Manage deployments** → edit the existing deployment → **New version**. The `/exec` URL stays the same.

## What the script accepts

- `name`, `email`, `company`, `need`, `message`
- `website` is a honeypot. If it is filled, the script returns success and sends nothing.
- `started` is a timestamp from the page. Submissions faster than a few seconds are rejected.

The script emails the enquiry and keeps no copy.
