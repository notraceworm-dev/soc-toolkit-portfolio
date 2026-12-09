# Signal Room portfolio redesign — build report

## What was built

The home page is now a six-beat, scroll-driven film on the `redesign/signal-room` branch, with every word in the DOM and every personal fact coming from `src/content/*.ts`.

- **Beat ledger and style bible** in `docs/REDESIGN-NOTES.md`, written before code, with the six beats, scroll weights, palette, type, motion grammar and exclusions.
- **One procedural point field** (`src/film/field/`): 6,000 points (2,000 under 1024 px), six formation attributes blended in a hand-written GLSL shader, two line buffers for the cluster and ring beats, DPR capped at 2, additive blending, no models or textures. It is created only on ≥768 px, WebGL2, and when motion is allowed.
- **One scroll conductor** (`src/film/conductor.ts`): a single GSAP timeline with `ScrollTrigger` (`scrub: 0.8`) plus Lenis wheel smoothing on fine pointers only. `three`, `gsap` and `lenis` load in one dynamic chunk after idle; the first paint is the DOM hero.
- **Six DOM beats** (`src/film/sections/`): noise/hero, four evidence families, a five-step incident process and four-node 2018–2025 spine, a real `SigninLogs` KQL fragment with copy and three stats, the 21-tool DOM list with three featured demos and a decorative constellation, and the certifications/awards/contact hand-off.
- **Static SVG posters** per beat for reduced motion, WebGL failure and viewports below 768 px, plus a pure `src/lib/formations.ts` generator (deterministic, unit-tested).
- **One theme**: `src/styles/soc-theme.css` is byte-identical to `_shared/soc-theme.css`; the Signal Room palette is an additional `@theme` block in `src/styles/film.css` using the same token names, with a WCAG AA contrast test.
- **Plain pages** keep their content and read from the same tokens; the shell has a 64 px bar, monogram, nav, availability and privacy badges, Source link and the required footer.
- **SEO** — canonical, `og:url`, `og:image` (generated 1200×630 PNG), Twitter card, `Person` JSON-LD; robots.txt and favicon retained.
- **Screenshots** of all six beats at 1440×900 and 390×844 in `docs/redesign/`.

## Acceptance checklist

- [ ] **1. `_shared/review.ps1` passes, and `npm run assemble` still produces all 21 apps.**
  `npm run assemble -- --no-install` reported **included (21) · skipped (2: this portfolio, 25-portfolio-design-research) · failed (0)**. `review.ps1` itself could not be executed: this session's terminal blocks PowerShell script execution (`-File`) in unattended mode. Every step it runs was run manually after a clean `npm ci`: lint, typecheck, tests, coverage, build and the static scans all pass, and the theme hash matches `_shared/soc-theme.css`. Its `git remotes` line would report the **pre-existing `origin`** (present before this session, never pushed to); no remote was added by this work. See "Known gaps".
- [x] **2. Lighthouse desktop: Performance ≥90, Accessibility 100, Best Practices ≥95, SEO ≥95.**
  Lighthouse 12.8.2, desktop preset: **Performance 100, Accessibility 100, Best Practices 100, SEO 100**; FCP 0.5 s, LCP 0.5 s, TBT 0 ms, CLS 0.004. Raw report: `docs/lighthouse-home.json`.
- [x] **3. Initial transfer ≤1 MB on a cold load (excluding the 21 apps).**
  Measured with cache disabled and a fresh browser profile: **404,893 bytes (396 KiB)** across 9 requests — HTML 1.5 KB, main JS 99.2 KB, CSS 9.0 KB, three fonts 111.8 KB, favicon 0.8 KB, lazy film chunk 183.8 KB (all transfer sizes, gzip). Lighthouse independently reports **396 KiB**.
- [x] **4. Smooth on this laptop; the render loop pauses when hidden or off-screen.**
  With the field animating at 1440×900: **67–144 fps, average frame interval 6.94–15.01 ms** (headless Chrome on this laptop). The field pauses when `document.hidden` becomes true and when an `IntersectionObserver` sees the canvas leave view; both were verified by watching `window.__signalRoomFilm.frames` stop and resume.
- [x] **5. Reduced motion: no smoothing, no scrubbing, static posters, nothing >200 ms.**
  With `prefers-reduced-motion: reduce`: `startFilm` is never requested, the stage is `display:none`, posters are visible, the film reports no stats, and the maximum computed transition is **1 ms**.
- [x] **6. WebGL unavailable: posters show and every piece of content reads.**
  With `getContext("webgl2")` forced to `null`: mode is `poster`, the lazy chunk is not loaded, all six sections render, the h1 is visible and all 24 app links (21 tools + 3 featured details) remain.
- [x] **7. Keyboard only: skip link, visible focus everywhere, email in ≤12 Tabs, no traps.**
  Real Tab key events: skip link is first and focuses `#main` without changing the hash; **the first `mailto:` is reached on Tab 10** (second email link on Tab 11); focus ring is `solid 2px rgb(59,224,192)`; tabbing continues past the hero and the tool list with no trap. The skip link and the "View the toolkit" CTA are real links enhanced with a jump handler so hash routing is not triggered.
- [x] **8. No horizontal scroll at 320 px; checked at 390, 768, 1024, 1440, 2560.**
  `scrollWidth === innerWidth` at **320, 390, 768, 1024, 1440 and 2560** (mobile emulation reports inner width 345 at the 320 setting; still no overflow).
- [x] **9. All text is DOM text; the canvas is `aria-hidden`; every fact traces to `src/content/*.ts`.**
  The canvas lives in `.film-stage` with `aria-hidden="true"` and `pointer-events:none`; no text is drawn in WebGL. Personal facts come from `profile.ts`, `experience.ts`, `skills.ts`, `apps-*.ts`, `featured.ts` and the derived `film.ts`; no incident narrative, MTTR, alert volume, phone number or career-break reason was added.
- [x] **10. Screenshots of each beat at desktop and mobile saved in `docs/redesign/`.**
  `01-noise`, `02-triage`, `03-incident`, `04-detection`, `05-toolkit`, `06-hand-off` at **1440×900** and **390×844**.

## Commands and results

```
npm ci --no-audit --no-fund   → added 258 packages (clean install)
npm run lint                  → eslint .  (0 errors, 0 warnings)
npm run typecheck             → tsc --noEmit  (0 errors)
npm test                      → Test Files 11 passed (11) · Tests 116 passed (116)
npm run coverage              → Statements 100% (301/301) · Branches 94.89% (130/137)
                                Functions 100% (51/51) · Lines 100% (262/262)
npm run build                 → tsc --noEmit && vite build (success)
                                dist/index.html                    3.52 kB │ gzip:   1.22 kB
                                dist/assets/index-*.css           42.82 kB │ gzip:   9.03 kB
                                dist/assets/index-*.js           315.56 kB │ gzip:  99.21 kB
                                dist/assets/startFilm-*.js       674.12 kB │ gzip: 183.81 kB
                                fonts: 22.28 + 40.40 + 48.25 kB woff2
npm run assemble -- --no-install → included (21) · skipped (2) · failed (0)
Lighthouse (desktop)          → Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100
Cold-load transfer            → 404,893 bytes / 396 KiB / 9 requests
```

Manual static scans of `src/` (excluding tests) found no `dangerouslySetInnerHTML`, no explicit `any`, no `@ts-ignore`, no TODO/placeholder copy, no `fetch`/XHR/WebSocket/eval, and no CDN URLs in the built HTML/CSS/JS. No console errors were observed on the home page or an assembled demo app; the only runtime hosts in the performance log were `localhost`.

## Tests that changed on purpose

- `src/test/pages.test.tsx` — the home-page expectations were rewritten for the film: six beat sections, 24 `#/apps/` links (21 tool rows + 3 featured "Details"), exactly 3 demo links, the KQL fragment and copy button, the 21-tool statement, certifications/awards, and a 12-Tab path to a `mailto:` link. The old "skills grid" home test was removed because the film replaces that section; skills remain on the Experience/data layer.
- `src/lib/contentSchema.test.ts` — the sibling-folder check now only compares numbered folders that contain a `package.json`, so the research folder (`25-portfolio-design-research`) and this portfolio no longer count as apps.
- `src/test/setup.ts` — jsdom's canvas `getContext` returns `null` without logging "not implemented"; the film correctly sees no WebGL and renders posters in tests.

## Known gaps or deviations

1. **`review.ps1` was not executed.** The session's terminal refuses PowerShell script execution in unattended mode. Its steps were replicated manually (clean `npm ci`, lint, typecheck, test, coverage, build, scans, theme hash) and all pass. The script's `git remotes` check would flag the **pre-existing `origin` remote**; it was present before this session (`.git/config` dated 21:06, before the redesign work), and no push, merge or deploy was made. I did not remove the owner's remote.
2. **The field is desktop/tablet only (≥768 px).** `DESIGN-DIRECTION.md` §3.4 suggested a half-density, hero-only field on mobile; the brief's owner decisions did not require it, so mobile uses the static posters instead. This keeps mobile GPU cost at zero and every fact readable. The constellation canvas is also dropped below 768 px, as owner decision 8 allows.
3. **Framer was skipped.** The brief makes it optional and says to skip it if it does not help; the six key frames were settled directly in code. No Framer project was created, opened, published or deleted.
4. **Hash routing and client-side rendering are kept**, per owner decision 7. The home page contains all essential content in the first React render, but the shipped `index.html` is not server-prerendered. JSON-LD, canonical and social tags are in the static HTML.
5. **Theme files:** `src/styles/soc-theme.css` is unchanged (hash-identical). The Signal Room palette is an additional `@theme` block in `src/styles/film.css` using the same token names, because `review.ps1` hashes the theme file and the 21 apps embed their own copies. The whole portfolio reads from those tokens, so it still looks like one product.
6. **Beat 03 shows process, not a story**, as owner decision 3 requires: five steps and four role-start years (2018, 2020, 2021, 2023) with a 2018 → 2025 caption. No incident narrative or invented numbers.
7. **The KQL fragment is illustrative technique**, not a claim about a client: `SigninLogs | where TimeGenerated > ago(24h) ...` with real `SigninLogs` columns. It is not defanged, because it is machine-readable.
8. **`npm run assemble` was run with `--no-install`** because all sibling `node_modules` folders already existed. A fresh `npm ci` for all 21 apps was not repeated, to avoid disturbing apps being built in parallel. `npm ci` for this portfolio was run clean.
9. **Lighthouse non-scored insights** still list unused JavaScript, DOM size, render-blocking CSS and missing source maps; all four categories score 100. Source maps are not generated to keep the bundle small.
10. **Screenshots cover 1440 and 390 only**; the other widths were measured in the browser but not captured. The OG image is a generated 303 KB PNG. Frame times were measured in headless Chrome on this laptop, not on a 2020-era integrated GPU.

## How to run

```bash
npm install
npm run dev          # development server
npm run build        # type-check and build dist/
npm run preview      # serve the built portfolio
npm run assemble     # portfolio + all 21 apps into dist/apps/<slug>/
npm test             # 116 tests
npm run coverage     # coverage with the 90% thresholds
```

Then open the printed URL. `prefers-reduced-motion` and a browser without WebGL both fall back to the posters automatically.
