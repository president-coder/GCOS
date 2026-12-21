# Global Community of Support

Static website (HTML/CSS/JS, no build step). Light green and white, six languages (English, Español, Français, العربية, 中文, Русский).

## Pages
- `index.html` – home · `about.html` – who runs the community
- `community-sessions.html` – Community of Support Sessions: free and virtual (edit the **Next session** box near the top when a date is set)
- `resources.html` – Resource Library · `resources/<slug>.html` – one page per collection (built automatically; old `resource.html?s=…` and `resources/NN-….html` links forward to them)
- `tip-sheets.html`, `green-jobs.html`, `progress-report.html` – Resource Library Examples
- `connect.html` – Stay Connected and Communicate (WhatsApp group is for logged-in members only)
- `login.html`, `register.html`, `forgot-password.html`
- `js/resources-data.js` – the Resource Library content · `js/config.js` – admin email + optional form address
- `tools/build.js` – writes the page head (title, description, share tags, favicon, fonts), header menu, footer, Resource Library pages, `sitemap.xml` and `robots.txt` into the HTML
- `fonts/`, `images/`, `favicon.*` – self-hosted fonts, share image and icons

## After changing pages or resources
The header, footer, `<head>` tags and Resource Library pages are written into the HTML by `tools/build.js`, so search engines and link previews see full pages.
- On GitHub this runs by itself after every push (Actions tab → "Build pages"), and commits any updated pages.
- On your own computer: `node tools/build.js`.
- To change a page's title or description, or the menu, edit the `PAGES` or `NAV` list at the top of `tools/build.js`, not the HTML head.

## Publish on GitHub Pages
Upload everything (keep the `css` and `js` folders), then Settings → Pages → Deploy from a branch → `main` / `(root)`.
In Settings → Pages, keep **Enforce HTTPS** ticked. In Settings → Actions → General → Workflow permissions, choose **Read and write permissions** so the build can commit.

## Connect Google Sheets (members, login, forgot password, WhatsApp)
1. Create a Google Sheet, then Extensions > Apps Script. Paste the contents of `members-script.gs` (keep this file private; do not upload it to GitHub). Change `ADMIN_EMAILS`.
2. Choose `setup` in the function list and click Run; approve the permissions.
3. Deploy > New deployment > type Web app. Execute as: Me. Who has access: Anyone. Deploy, copy the Web app URL.
4. Paste that URL into `SCRIPT_URL` in `js/config.js` on GitHub.
5. Register on the site. A row appears in the Members sheet. The people listed in `ADMIN_EMAILS` see the Admin tools on the Resource Library page after they log in.
After editing the script later, use Deploy > Manage deployments > Edit > New version.

## Admin: add, edit or remove resources
Log in as an admin and open the Resource Library page. Fill in the form under **Admin tools** and click **Publish**. The change goes to the live site by itself in about 2 minutes. **Add New Section** creates a new numbered section with its own page. Every change is a commit on GitHub, so it can be undone there. A login can publish for 6 hours; after that, log in again.

### The Google Doc
The same change is also made in the Google Doc of resources. New resources and sections are added to it, and those can be edited or removed from the form. For older, hand-written text the form updates a title or link only where it finds an exact match; otherwise it asks you to edit the document by hand. Changes made directly in the document do not appear on the website.
The account that runs the script needs edit access to the document. To set up: run `checkDocument` in Apps Script and approve. To try it safely, set the Script Property `DOC_ID` to the ID of a copy, run `testOnCopy`, then delete the property.

### Automatic publishing (one-time setup)
The form sends changes to the Google Sheet script, which saves them to `js/resources-data.js` on GitHub.
1. On GitHub, signed in as the repository owner: Settings > Developer settings > Fine-grained tokens > Generate. Repository access: only this repository. Permissions: **Contents: Read and write**. Note the expiry date; publishing stops when the token expires.
2. In Apps Script: Project Settings > Script Properties > add `GITHUB_TOKEN` with the token as its value. Never put the token in a file on GitHub.
3. Paste in the current `members-script.gs`, save, choose `checkPublishing` in the function list and click Run; approve the permissions. The log should say OK.
4. Deploy > Manage deployments > Edit > New version > Deploy.
5. For security, admins set their password with **Forgot password** (a code is emailed to them), not by registering.

If the site is not connected to the script, or the login has no publishing permission, the form falls back to **Download updated resource file**: upload that file to the `js` folder on GitHub.

## Demo mode
While `SCRIPT_URL` is empty, accounts are stored only in each visitor's own browser, and the WhatsApp link stays hidden.
