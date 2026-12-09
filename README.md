# SOC Analyst Portfolio — Signal Room

A one-page portfolio for **Ajay Kumar Balam**, Senior SOC Analyst, and the 21-app **SOC Toolkit**. The home page is a six-beat scroll film: a procedural field of signal points resolves from noise into triage clusters, an incident timeline, a detection query, a constellation of 21 tools and, finally, a single point. All copy is real DOM text, the canvas is decorative and `aria-hidden`, and every fact comes from the typed content files. The toolkit, experience, contact and app pages stay plain, fast documents on the same tokens, and `npm run assemble` still bundles all 21 sibling apps under `dist/apps/<slug>/`.

## Screenshot

![The Signal Room hero](docs/screenshot.png)

More screenshots of every beat at 1440×900 and 390×844 are in [`docs/redesign/`](docs/redesign/).

## Features

- **Six beats, one field** — noise → triage → incident → detection → toolkit → hand-off. The same 6,000 points are re-formed by one scroll conductor: GSAP/ScrollTrigger keeps native scrolling, while the real section offsets drive a continuous beat position `f` 0..5, so every scroll pixel moves the field and each formation lands exactly when its section is centred. A per-point stagger and a slow `uTime` drift keep it alive when scrolling stops; scrolling backward replays the film backwards.
- **Three.js, procedurally** — one `THREE.Points` object, two line buffers, hand-written GLSL, no models, textures or 3D assets. DPR capped at 2, the render loop pauses when the tab is hidden or the canvas is off-screen, and everything is disposed on unmount.
- **Content from data** — `src/content/profile.ts`, `experience.ts`, `skills.ts`, `apps-*.ts`, `featured.ts` and `film.ts` are the only sources of personal facts. No incident narrative, no invented metrics, no phone number.
- **DOM-first and accessible** — every heading, tool, query and stat is selectable text; the canvas is `aria-hidden`; a skip link, visible focus rings and a ≤12-Tab path to the email link are tested.
- **Reduced motion and no WebGL** — static SVG posters per beat, no Lenis, no GSAP, no WebGL, and no transition longer than 200 ms. The same posters appear if WebGL fails or the viewport is below 1024 px.
- **Plain pages** — Toolkit (search and filter all 21 apps), Experience, Contact and per-app detail pages keep their content and use the same Signal Room tokens.
- **SEO** — canonical, Open Graph/Twitter tags, a generated 1200×630 OG image, `Person` JSON-LD, and all essential home content in the first React render.
- **Privacy** — no analytics, no CDN, no external runtime requests; fonts are self-hosted latin subsets.

## Quick start

```bash
npm install
npm run dev
```

Hash routes work directly: `#/toolkit`, `#/experience`, `#/contact`, `#/apps/<slug>`.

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

`npm run assemble` accepts `-- --no-install`, `-- --only=<slug[,slug]>`, `-- --dry-run` and `-- --skip-portfolio-build`. The sibling root defaults to the parent folder; override it with `-- --root=<dir>` or `SOC_TOOLKIT_ROOT`.

## Privacy

- No analytics, trackers, CDN fonts, third-party scripts or external API calls at runtime.
- No cookies and no storage: the portfolio stores nothing in `localStorage` or IndexedDB.
- Contact links are plain links that act only when clicked; external links use `target="_blank" rel="noopener noreferrer"`.
- No user content is rendered as HTML and nothing is sent anywhere by this app.
- Fonts are self-hosted latin subsets: Space Grotesk, Inter and JetBrains Mono (SIL OFL 1.1, licence at `src/assets/fonts/OFL.txt`).

## Project structure

```
src/
  film/         the home-page film: beats, sections, conductor, posters, field/
  content/      typed profile, apps, groups, skills, experience, film copy
  lib/          pure logic: formations, contrast, routing, filtering, schemas
  components/   shell, cards, icons, copy button, jump link, error boundary
  pages/        Home (the film), Toolkit, App detail, Experience, Contact, 404
  hooks/        hash-route hook
  styles/       soc-theme.css (shared, unchanged) + film.css (Signal Room tokens)
  assets/fonts/ self-hosted woff2 subsets and the OFL licence
  test/         setup and component tests
public/         favicon, OG image, robots.txt, app screenshots
scripts/        assemble.mjs and its type declarations
docs/           redesign notes, Lighthouse report, beat screenshots, OG source
```

## Editing the content

1. `src/content/profile.ts` — name, title, contacts, highlights, availability.
2. `src/content/experience.ts` — roles, certifications and awards.
3. `src/content/skills.ts` — skill groups.
4. `src/content/apps-*.ts` — the 21 app entries; `src/content/apps.ts` combines them.
5. `src/content/film.ts` — the four evidence families, the incident loop, the KQL fragment and the readout rows used by the film. Keep every line traceable to the other content files.
6. `index.html` — canonical, social metadata and `Person` JSON-LD.

The Zod schemas in `src/lib/contentSchema.ts` validate the content and the test suite fails if an app is missing, duplicated or malformed.

## Licence

MIT — see [LICENSE](LICENSE). The typefaces are licensed under SIL OFL 1.1; see `src/assets/fonts/OFL.txt`.
