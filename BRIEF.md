# BRIEF: SOC Toolkit Portfolio Site (SOC Toolkit app 24)

**Slug:** `soc-toolkit-portfolio` · **Icon:** lucide `UserRound`

## Purpose
A personal portfolio site for a **Senior SOC Analyst** that showcases the SOC Toolkit apps and the analyst's experience to hiring managers. It links every app in the toolkit, explains the problem each solves, and presents skills, certifications, experience highlights and sanitised sample work. It must look professional and load fast, in the same dark SOC theme as the apps.

## 1. Content source
All content lives in typed data files so the owner can edit it without touching components:
- `src/content/profile.ts`: name, title, location, a short bio, contact links (email as a `mailto:` link, LinkedIn URL, GitHub URL), availability statement. **Fill these with clearly marked placeholders** (for example `name: "Your Name"`, `linkedin: "https://www.linkedin.com/in/your-profile"`); the owner will replace them. Do not invent personal details.
- `src/content/apps.ts`: one entry per toolkit app, generated from the sibling folders: read every `../NN-*/BRIEF.md` at build time is **not** required; instead, create the entries by hand from those briefs (number, name, slug, icon, one-line problem statement, 3–4 key features, tech tags, a demo URL `./apps/<slug>/` and a source URL placeholder). Include all 21 apps (01–21).
- `src/content/skills.ts`: grouped skills (SIEM & detection, Incident response & EDR, Email security, Cloud & identity, Network & governance, Scripting & automation, AI in security operations) as placeholders with example values typical of a senior SOC analyst (Microsoft Sentinel/KQL, Splunk ES/SPL, CrowdStrike Falcon, Defender XDR, Proofpoint, Entra ID, AWS, MITRE ATT&CK, Python, PowerShell, …), clearly marked to be reviewed by the owner.
- `src/content/experience.ts` and `certifications.ts`: placeholder structures with one example entry each, marked "replace with your own".

## 2. Pages (client-side routing with hash routes so it works on GitHub Pages without server config)
1. **Home**: hero (name, title, one-line value proposition, "View the SOC Toolkit" and "Contact" buttons), the toolkit at a glance (grid of app cards with icon, name and problem statement, grouped like the ideas document: Core Workbench, Daily operations, Incident response, Threat intel & email security, MSSP & client management, Team & mentoring), highlights (numbers from the profile data), skills, certifications.
2. **Toolkit**: filterable/searchable grid of all apps (by group and tech tags); each card links to an **app page**.
3. **App page** (`#/apps/<slug>`): the problem, who uses it and when, features, how it protects privacy (runs locally), tech stack, a screenshot area (shows `public/screenshots/<slug>.png` when present, otherwise a tasteful placeholder card with the app icon), and buttons "Open demo" and "Source".
4. **Experience**: a timeline of roles from `experience.ts`, plus certifications and awards.
5. **Contact**: contact links; no form (no backend).

## 3. Build & deployment
- `npm run build` outputs `dist/` for the portfolio itself. A script `npm run assemble` builds every sibling app (`../NN-*/`, running `npm ci && npm run build` in each where `package.json` exists) and copies each `dist/` into `dist/apps/<slug>/`, so one static folder hosts the whole toolkit (works on GitHub Pages because every app uses `base: "./"`). The script reports which apps were included or skipped and why, and exits non-zero if any app fails to build.
- A GitHub Actions workflow file (`.github/workflows/deploy.yml`) for GitHub Pages deployment of the assembled site (it is only a file in the repo; do not push or run it).
- SEO and sharing: title, description, Open Graph tags, a favicon (SVG, matching the theme), `robots.txt`.
- Performance: Lighthouse-friendly (no large images; lazy-load screenshots; total JS for the portfolio under about 200 KB gzipped).

## 4. Tests (minimum)
Content schema validation (every app entry has a slug matching an existing sibling folder name pattern, a name, a problem statement and features; no duplicate slugs; all 21 apps present), routing (hash routes render the right page, an unknown slug shows a friendly not-found), filters/search on the toolkit page, and a unit test for the assemble script's folder discovery logic (with a temporary directory).

## 5. Acceptance checklist
- [ ] Content in typed data files with clearly marked placeholders for personal details (nothing invented).
- [ ] Home, Toolkit (filter and search), App pages for all 21 apps, Experience, Contact.
- [ ] Hash routing working from a sub-path; not-found page.
- [ ] `npm run assemble` builds and bundles all sibling apps into `dist/apps/<slug>/`, with a clear report and non-zero exit on failure.
- [ ] GitHub Pages workflow file, SEO tags, favicon, robots.txt; performance budget met.
- [ ] STANDARDS.md fully met (theme, privacy, accessibility, tests ≥90 %, README, git, REPORT.md).
