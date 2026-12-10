# AI/ML Tools & Frameworks – MCQ Test

A 200-question MCQ bank (70 Basic, 70 Intermediate, 60 Advanced across 9 topics) with open registration: candidates enter only their full name and email.
Each test is a random draw: students pick level, topics and number of questions (10/25/50/100/All),
and both question order and answer options are shuffled every attempt. Practice and timed exam modes,
score dial with level and topic breakdown, answer review, and an admin results dashboard.
It is one static file (`index.html`), so it runs on GitHub Pages.

## 1. Set your admin password (required)
Open `index.html` and edit the `CONFIG` block near the bottom:

```js
const CONFIG={
  ADMIN_PASSWORD:"Admin@2026",   // admin password when SHEET_URL is empty
  SHEET_URL:"",                  // Google Apps Script URL (step 3) – optional
  PASS_MARK:60,
  SECONDS_PER_QUESTION:54
};
```

## 2. Publish on GitHub Pages
1. On GitHub, create a new repository (for example `aiml-mcq-test`). It must be **public** on a free account.
2. Click **Add file → Upload files**, drag in `index.html` (and this README), then **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**,
   branch **main**, folder **/ (root)**, then **Save**.
4. After about a minute the site is live at `https://<your-username>.github.io/aiml-mcq-test/`.

## 3. Collect every student's results in a Google Sheet (recommended)
Without this step, results stay in the browser where the test was taken, and the admin dashboard
only shows attempts from that browser.

1. Create a new Google Sheet (any name).
2. In the sheet: **Extensions → Apps Script**. Delete the sample code and paste the contents of `Code.gs`.
3. Change `ADMIN_KEY` at the top of `Code.gs` to your own admin password. Click **Save**.
4. **Deploy → New deployment →** gear icon **→ Web app**.
   *Execute as:* **Me** · *Who has access:* **Anyone** → **Deploy**, then authorise with your Google account.
5. Copy the **Web app URL** (it ends in `/exec`) and paste it into `SHEET_URL` in `index.html`.
6. Upload the updated `index.html` to GitHub again (it replaces the old one).

Every registration appears in the **Candidates** tab and every submitted attempt in the **Results** tab, and the admin dashboard reads from it.
With the sheet connected, the admin password is checked by the Apps Script (`ADMIN_KEY`), not by the web page.
If you edit `Code.gs` later: **Deploy → Manage deployments → Edit → Version: New version → Deploy**.

## What each role sees
- **Candidate:** register with full name and email (returning candidates use the same email) → choose level, topics, question count and mode →
  take a randomly drawn test (questions and options shuffled every attempt) → score, section breakdown and full answer review →
  "My results" history on the home page.
- **Admin:** attempts, students, average score and pass rate; searchable, sortable results table;
  accuracy by topic; the 10 most-missed questions; CSV download.

## Security note
Registration is open: anyone with the link can register with a name and email, and emails are not
verified. Share the link only with your candidates. Use this for practice tests and assessments,
not for high-stakes exams.
