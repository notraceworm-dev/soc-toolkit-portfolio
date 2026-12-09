# SOC Toolkit Portfolio Site build report

## What was built

A complete, static portfolio for a Senior SOC Analyst and the 21-app SOC Toolkit, built with Vite 8, React 19 and strict TypeScript, using Tailwind CSS v4 and the shared SOC Toolkit theme. All content lives in typed data modules so the owner can edit it without touching components.

- **Five routes plus not-found** using hash routing (`#/`, `#/toolkit`, `#/apps/<slug>`, `#/experience`, `#/contact`), which works from any GitHub Pages sub-path because `vite.config.ts` sets `base: "./"`.
- **Home** — hero with placeholder name, title, value proposition, availability, contact actions, highlight numbers, the 21 apps grouped into the six workflow areas from the brief, seven skill groups, certifications and awards.
- **Toolkit** — search across names, problems, features, stack and two-digit numbers; group and tech-tag facets with live counts; `/` shortcut, empty state, clear filters and a result count.
- **21 app pages** — problem, audience and timing, features, per-app privacy statement, tech stack, screenshot frame that falls back to a themed placeholder, "Open demo" and "Source" actions, and related apps in the same group.
- **Experience** — timeline with formatted month ranges, certifications and awards.
- **Contact** — mailto, LinkedIn and GitHub cards with clipboard copy and honest "no form" text.
- **Privacy and robustness** — no runtime network requests, no HTML rendering of content, error boundary with a recoverable panel, skip link, labelled controls, keyboard-visible facet focus and mobile layouts with no horizontal overflow.
- **Deployment** — `scripts/assemble.mjs` (discovery, plan, `npm ci`/`npm install`, `npm run build`, copy to `dist/apps/<slug>/`, report, non-zero exit on failure), a GitHub Pages workflow, SEO/Open Graph tags, an SVG favicon, PNG OG image, `robots.txt`, `docs/screenshot.png` and the README/LICENSE.
- **Tests** — 9 Vitest files, 79 tests: route parsing, filtering/facets, formatting, Zod content validation (all 21 apps, unique slugs/numbers, sibling folder matching), the assemble script against temporary directories, and component tests for home, toolkit search/filters, app pages, not-found, experience, contact copy, and error recovery.

## Acceptance checklist

- [x] Content in typed data files with clearly marked placeholders for personal details (nothing invented).
  - `src/content/profile.ts`, `experience.ts`, `skills.ts` and the app data are typed; every personal value is a documented placeholder (`Your Name`, `you@example.com`, `https://www.linkedin.com/in/your-profile`), and the home page shows a demo-content notice while `isPlaceholder` is true.
- [x] Home, Toolkit (filter and search), App pages for all 21 apps, Experience, Contact.
  - Verified in the browser: all 21 app routes plus home, toolkit, experience, contact and a bad slug render with no errors.
- [x] Hash routing working from a sub-path; not-found page.
  - `base: "./"` and relative asset URLs are in the built `dist/`; unknown paths and unknown slugs both show the friendly not-found page (tested).
- [x] `npm run assemble` builds and bundles all sibling apps into `dist/apps/<slug>/`, with a clear report and non-zero exit on failure.
  - Run against the sibling folder: 21 apps included and bundled, 1 skipped (this portfolio itself), 0 failed. The failure path was verified with a deliberately failing temporary app: the report listed it under failed and the script exited 1.
- [x] GitHub Pages workflow file, SEO tags, favicon, robots.txt; performance budget met.
  - `.github/workflows/deploy.yml`, title/description/canonical/Open Graph/Twitter tags, `public/favicon.svg`, `public/og-image.png`, `public/robots.txt`. Built JS is 293,344 bytes raw and 90,559 bytes gzipped (about 88 KiB), well under the 200 KB budget.
- [x] STANDARDS.md fully met (theme, privacy, accessibility, tests ≥90 %, README, git, REPORT.md).
  - Theme copied unchanged; lint/typecheck/test/build pass; `src/lib/` coverage is 100 % lines/statements/functions and 95.23 % branches; README and LICENSE present; local git history with six meaningful commits and no remotes.

## Commands and results

```
npm run lint       → eslint .  (0 errors, 0 warnings)
npm run typecheck  → tsc --noEmit  (0 errors)
npm test           → Test Files 9 passed (9) · Tests 79 passed (79)
npm run coverage   → Statements 100% (129/129) · Branches 95.23% (80/84)
                     Functions 100% (32/32) · Lines 100% (102/102)
npm run build      → tsc --noEmit && vite build  (success)
                     dist/assets/index-*.js   293.34 kB │ gzip: 90.56 kB
                     dist/assets/index-*.css   29.74 kB │ gzip:  6.40 kB
npm run assemble   → included (21) · skipped (1, this portfolio) · failed (0)
```

Browser verification: `npm run preview` was started on a free port, the page loaded with no console errors, every route was visited (26 including all 21 app pages), an assembled demo app (`/apps/ioc-extractor/`) loaded correctly, no external resources were requested, and 390 px mobile views of home, toolkit, app and contact had no horizontal overflow. All servers were stopped afterwards.

## Known gaps or deviations

- `npm run assemble` was executed in full with `--no-install` (21 bundled, 0 failed, this portfolio skipped) because all sibling `node_modules` folders were already present. The default install path was then exercised separately with `npm run assemble -- --only=ioc-extractor --skip-portfolio-build`, which ran `npm ci` and rebuilt and re-copied that app successfully; a fresh `npm ci` for all 21 apps was not repeated to avoid disturbing apps being built in parallel.
- No real app screenshots are shipped: every app page uses the designed placeholder card until the owner adds `public/screenshots/<slug>.png`. The home page screenshot in `docs/screenshot.png` is real.
- Social/SEO URLs (`https://your-username.github.io/soc-toolkit-portfolio/`) are deliberate placeholders because the deployment URL is unknown. Replace them in `index.html` before publishing.
- The personal name, contact links, experience, certifications and skills are placeholders exactly as the brief requires; they are not real claims.
- "Open demo" only resolves after `npm run assemble` (or on the assembled host). In a bare `npm run dev` the sibling apps are not served, which the app page and README both state.
- The portfolio itself is app 24 and is intentionally not one of the 21 cards; `assemble` skips it by folder name.

## How to run

```bash
npm install
npm run dev          # development server
npm run build        # type-check and build dist/
npm run preview      # serve the built portfolio
npm run assemble     # build the portfolio plus every sibling app into dist/apps/<slug>/
npm test             # 79 tests
npm run coverage     # coverage with the 90 % thresholds
```

Replace the placeholder content in `src/content/profile.ts`, `src/content/experience.ts` and `src/content/skills.ts`, then update the canonical/OG URLs in `index.html`.
