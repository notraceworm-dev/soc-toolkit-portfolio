# SOC Analyst Portfolio

A personal portfolio site for a Senior SOC Analyst and the 21-app **SOC Toolkit**. It presents the analyst's experience, skills and certifications, documents every tool in the toolkit with its own page, and can assemble all of the sibling apps into one static folder for GitHub Pages. Everything is static: hash routing means it works from any sub-path without server configuration, and the site makes no network requests at runtime.

## Features

- **Home** — hero with name, title, value proposition and contact actions; the whole toolkit grouped into six workflow areas (Core Workbench, Daily operations, Incident response, Threat intel & email security, MSSP & client management, Team & mentoring); highlights, skills and credentials.
- **Toolkit** — search and filter all 21 apps by group and tech tag, with live counts, a `/` search shortcut, an empty state and a clear-filters action.
- **App pages** — one page per app (`#/apps/<slug>`) with the problem, who uses it and when, key features, how it protects privacy, tech stack, a screenshot area with a graceful placeholder, and "Open demo" / "Source" buttons.
- **Experience** — a timeline of roles plus certifications and awards, all from typed data files.
- **Contact** — direct links only (no form, no backend), with copy buttons.
- **Assemble** — `npm run assemble` builds every sibling `NN-*/` app and copies its `dist/` to `dist/apps/<slug>/`, printing a clear included/skipped/failed report and exiting non-zero if any build fails.
- **Static deployment** — a GitHub Pages workflow, Open Graph and Twitter meta tags, an SVG favicon, `robots.txt`, and a total JS bundle well under the 200 KB gzipped budget.
- **Placeholder-safe** — all personal content starts as clearly marked placeholders; nothing about a real person, employer or client is invented.

## Screenshot

![Portfolio home page](docs/screenshot.png)

The screenshot is generated from the built site at a 1440 px viewport. App pages show `public/screenshots/<slug>.png` when a real screenshot is present and a themed placeholder otherwise.

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL. Hash routes such as `#/toolkit` and `#/apps/ioc-extractor` work directly.

To build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite development server |
| `npm run build` | Type-check with `tsc` and build `dist/` |
| `npm run preview` | Serve the built site locally |
| `npm run lint` | ESLint flat config with TypeScript and React Hooks rules |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest + Testing Library (jsdom) |
| `npm run coverage` | Vitest with V8 coverage; `src/lib/` must stay ≥ 90 % |
| `npm run assemble` | Build the portfolio and every sibling app into `dist/apps/<slug>/` |

`npm run assemble` accepts `-- --no-install` (reuse existing `node_modules`), `-- --only=<slug[,slug]>`, `-- --dry-run` and `-- --skip-portfolio-build`. The sibling root defaults to the parent folder; override it with `-- --root=<dir>` or `SOC_TOOLKIT_ROOT`.

## Privacy

- No analytics, trackers, CDN fonts, third-party scripts or external API calls at runtime.
- No cookies, no localStorage and no IndexedDB: the portfolio stores nothing.
- Contact links are plain links that only act when clicked; external links use `target="_blank" rel="noopener noreferrer"`.
- User content is never rendered as HTML, and nothing is ever sent anywhere by this app.

## Project structure

```
src/
  content/      typed profile, apps, groups, skills, experience (edit these)
  lib/          pure logic: hash routing, filtering/search, zod content schemas, formatting
  components/   shell, cards, icons, copy button, error boundary, screenshot frame
  pages/        Home, Toolkit, App detail, Experience, Contact, Not found
  hooks/        hash-route hook
  test/         setup, fixtures-style tests, assemble script test
  styles/       soc-theme.css (copied from the shared toolkit theme)
public/         favicon, OG image, robots.txt, screenshots folder
scripts/        assemble.mjs and its type declarations
docs/           screenshot
```

## Editing the content

1. `src/content/profile.ts` — name, title, location, bio, contact links, highlights, availability.
2. `src/content/experience.ts` — roles, certifications and awards.
3. `src/content/skills.ts` — skill groups.
4. `src/content/apps-*.ts` — the 21 app entries; `src/content/apps.ts` combines them.
5. `index.html` — canonical URL, Open Graph image URL and author meta tag (placeholder values).

Keep the shapes intact: Zod schemas in `src/lib/contentSchema.ts` validate the content, and the test suite fails if an app is missing, duplicated or malformed. Replace the placeholder canonical/OG URLs with your own deployment URL before publishing.

## Licence

MIT — see [LICENSE](LICENSE).
