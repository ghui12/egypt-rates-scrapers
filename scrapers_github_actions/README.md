Scrapers + GitHub Actions Workflow
---------------------------------
This repo runs scrapers on GitHub Actions (cron) and commits JSON output to the repo's out/ folder.
You can serve those JSON files via raw.githubusercontent.com or GitHub Pages.

Steps:
1. Push this repo to GitHub (main branch).
2. Enable GitHub Actions.
3. The workflow (.github/workflows/scrape.yml) will run every 15 minutes and commit out/*.json updates.
4. Configure your Hostinger site's config.json "api_url" to point to your repo raw URL, e.g.:
   https://raw.githubusercontent.com/<user>/<repo>/main/out
Note: For JS-rendered bank pages, this simple approach may miss data. You can later replace fetch with Puppeteer on an external server and push results.
