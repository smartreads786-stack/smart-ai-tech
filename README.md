# SMART AI TECH

A responsive, mobile-first technology website focused on AI tools, smartphones, Android apps, practical tips and gadgets.

## Included pages and features
- `index.html` — homepage, category navigation and client-side search
- `about.html` — about and editorial information
- `contact.html` — contact email link
- `privacy.html` — privacy policy starter
- `404.html` — not-found page
- `assets/style.css` — responsive dark navy / neon blue design
- `assets/app.js` — mobile navigation and local page-card search
- `favicon.svg` — site icon
- `robots.txt` and `sitemap.xml` — basic search-engine files

## Publish on InfinityFree
Upload the website files into the account's `htdocs` directory. Do not upload this README or the backup note as website pages. First verify that the exact domain configured in the hosting dashboard resolves correctly. The domain spelling supplied so far is `samrt.lovestoblog.com`; if that hostname is not active, correct or activate it in the hosting dashboard before relying on the sitemap URL.

## Current limitations
This is a static front-end site. It does not yet have a live news feed, article CMS, user accounts, comments, analytics, or connected advertising scripts. Do not publish made-up breaking news or unverified ad scripts. Add those integrations only after their providers and credentials are confirmed.

## Backup
Git history preserves earlier source revisions. For an independent offline backup, download the repository ZIP from GitHub and keep it outside the hosting account.


## Cloudflare Pages
This repository is connected to the `smart-ai-tech` Cloudflare Pages project. Production deployments are built from the `main` branch. The AI chat endpoint is implemented as a Pages Function at `functions/api/chat.js`; configure the `GEMINI_API_KEY` secret in the Cloudflare Pages production environment before expecting AI replies.
