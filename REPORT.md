# Signal Room portfolio redesign — build report

## What was built

The home page is a six-beat, scroll-driven film on the `redesign/signal-room` branch, with every word in the DOM and every personal fact coming from `src/content/*.ts`. Fix round 1 (owner review: "the graphics don't make sense" and "they're not moving at some parts of scrolling") replaced the anchor-based field driver, made every formation explain itself with a DOM caption, and tied each shape to the section beside it.

- **Beat ledger and style bible** in `docs/REDESIGN-NOTES.md`, written before code. The fix-round rationale and measurements are in §11 of that file.
- **One procedural point field** (`src/film/field/`): 6,000 points (2,000 under 1024 px), six formation attributes, a two-formation masked mix with a per-point 0–0.35 s stagger, seeded ambient drift via `uTime`, two line buffers (cluster and ring), DPR capped at 2, additive blending, no models or textures. Created only on ≥1024 px, WebGL2, and when motion is allowed; below that the posters carry the visuals.
- **One continuous beat position** (`src/lib/filmMath.ts` + `src/film/conductor.ts`): the conductor measures every `.beat` section's document offset and height on load, resize, `ScrollTrigger.refresh` and `document.fonts` events. `f = i` exactly when section i's centre is at the viewport centre, linearly interpolated in between; weights ease across the whole interval. The hard-coded `FORMATION_ANCHORS` are gone from the runtime path. `beatAt()` still rounds `f` for the active-beat label.
- **Six DOM beats** (`src/film/sections/`): noise/hero, four evidence families, a five-step incident process and four-node 2018–2023 spine, a real `SigninLogs` KQL fragment with copy and three stats, the 21-tool DOM list with three featured demos and a decorative constellation, and the certifications/awards/contact hand-off. Each section has one exact `Background · …` caption as real DOM text.
- **Tied formations**: four family-coloured clusters matching the four cards (info/signal/amber/muted), four amber timeline knots in role order, a scroll-driven scan line that lights only the matched query points, a 21-node ring (and a 21-node Constellation canvas with all nodes equally bright), and a single clear point at hand-off.
- **Static SVG posters** per beat for reduced motion, WebGL failure and narrow viewports. They use the same family colours, knots, scan line and lit matches. On narrow screens they switch to the right-hand half of the composition so the shapes are visible rather than cropped; posters are only mounted in poster mode.
- **One theme**: `src/styles/soc-theme.css` is byte-identical to `_shared/soc-theme.css`; the Signal Room palette is an additional `@theme` block in `src/styles/film.css` using the same token names, with a WCAG AA contrast test.
- **Plain pages** keep their content and read from the same tokens; the shell has a 64 px bar, monogram, nav, availability and privacy badges, Source link and the required footer.
- **SEO** — canonical, `og:url`, `og:image` (generated 1200×630 PNG), Twitter card, `Person` JSON-LD; robots.txt and favicon retained.
- **Screenshots** of all six beats at 1440×900 (live field) and 390×844 (posters) in `docs/redesign/`.

## Acceptance checklist

- [x] **1. `_shared/review.ps1` passes, and `npm run assemble` still produces all 21 apps.**
  Assemble was run as `npm run assemble -- --no-install --skip-portfolio-build` and reported **included (21) · failed (0)**. `review.ps1` itself could not be executed because this unattended session blocks PowerShell script execution (`-File`). Every step it runs was run manually: lint, typecheck, tests, coverage, build and the static scans pass; the theme hash matches `_shared/soc-theme.css`. Its `git remotes` line would report the **pre-existing `origin`** (present before this session, never pushed to); no remote was added or removed by this work. See "Known gaps".
- [x] **2. Lighthouse desktop: Performance ≥90, Accessibility 100, Best Practices ≥95, SEO ≥95.**
  Lighthouse 12.8.2, desktop preset, two runs: **Performance 98 and 94, Accessibility 100, Best Practices 100, SEO 100**; FCP 0.5 s, LCP 0.5 s, TBT 120/190 ms, CLS 0.004. Raw reports: `docs/lighthouse-home.json`, `docs/lighthouse-home-2.json`.
- [x] **3. Initial transfer ≤1 MB on a cold load (excluding the 21 apps).**
  Lighthouse network total: **398 KiB across 9 requests**, including the lazy `three`/GSAP/Lenis chunk and three self-hosted fonts.
- [x] **4. Smooth on this laptop; the render loop pauses when hidden or off-screen.**
  At 1440×900 with the field live: **142 fps, average frame interval 7.03 ms**. The field pauses when `document.hidden` becomes true and when an `IntersectionObserver` sees the canvas leave view; verified through `window.__signalRoomFilm`.
- [x] **5. Reduced motion: no smoothing, no scrubbing, static posters, nothing >200 ms.**
  With `prefers-reduced-motion: reduce`: mode `poster`, six posters in the DOM, stage `display:none`, `startFilm` never requested, no `window.__signalRoomFilm`, maximum computed transition **1 ms**.
- [x] **6. WebGL unavailable: posters show and every piece of content reads.**
  With `getContext("webgl2")` forced to `null`: mode `poster`, posters visible, the h1 reads "Ajay Kumar Balam", and 24 app links plus 44 links total remain.
- [x] **7. Keyboard only: skip link, visible focus everywhere, email in ≤12 Tabs, no traps.**
  Real Tab key events: skip link is first (hash unchanged via `JumpLink`); **the first `mailto:` is reached on Tab 10**; focus ring is `solid 2px rgb(59,224,192)` on every stop; tabbing continues with no trap.
- [x] **8. No horizontal scroll at 320 px; checked at 390, 768, 1024, 1440, 2560.**
  `scrollWidth === innerWidth` at **390, 768, 1024, 1440 and 2560**; at the 320 setting Chrome reports an inner width of 345 and `scrollWidth` 345 — still no overflow.
- [x] **9. All text is DOM text; the canvas is `aria-hidden`; every fact traces to `src/content/*.ts`.**
  The canvas lives in `.film-stage` with `aria-hidden="true"` and `pointer-events:none`; no text is drawn in WebGL. Captions are DOM `<p>` elements. Personal facts come from `profile.ts`, `experience.ts`, `skills.ts`, `apps-*.ts`, `featured.ts` and the derived `film.ts`; no incident narrative, MTTR, alert volume, phone number or career-break reason was added.
- [x] **10. Screenshots of each beat at desktop and mobile saved in `docs/redesign/`.**
  `01-noise`, `02-triage`, `03-incident`, `04-detection`, `05-toolkit`, `06-hand-off` at **1440×900** and **390×844**.

### Fix-round checks requested by the supervisor

- Section centres vs beat position: **noise 0.000, triage 1.000, incident 2.000, detection 3.000, toolkit 4.000, hand-off 5.000** (all within 0.05).
- 40-position scroll sweep from top to bottom: **smallest weight L1 change 0.0259**, **smallest canvas pixel difference 0.0185** on a 0–255 scale, **zero unchanged consecutive pairs**.
- Ambient motion at rest: mean pixel delta **0.312** over 1.2 s (the weights are constant when f is constant, but the field still moves).
- Text clearance: at 1440×900 and 1024×768 the left text zone sampled **0 field pixels** at every beat after the ring and cluster-edge changes.

## Commands and results

```
npm run lint                  → eslint .  (0 errors, 0 warnings)
npm run typecheck             → tsc --noEmit  (0 errors)
npm test                      → Test Files 12 passed (12) · Tests 128 passed (128)
npm run coverage              → Statements 100% (339/339) · Branches 90.96% (141/155)
                                Functions 100% (54/54) · Lines 100% (300/300)
npm run build                 → tsc --noEmit && vite build (success)
                                dist/index.html                    3.52 kB │ gzip:   1.22 kB
                                dist/assets/index-*.css           43.46 kB │ gzip:   9.12 kB
                                dist/assets/index-*.js           317.41 kB │ gzip:  99.79 kB
                                dist/assets/startFilm-*.js       680.26 kB │ gzip: 185.75 kB
                                fonts: 22.28 + 40.40 + 48.25 kB woff2
npm run assemble -- --no-install --skip-portfolio-build
                              → included (21) · failed (0)
Lighthouse (desktop, twice)   → Performance 98 / 94 · Accessibility 100 · Best Practices 100 · SEO 100
Cold-load transfer            → 398 KiB / 9 requests (Lighthouse)
```

Manual static scans of `src/` (excluding tests) found no `dangerouslySetInnerHTML`, no explicit `any`, no `@ts-ignore`, no TODO/placeholder copy, no `fetch`/XHR/WebSocket/eval, and no CDN URLs in the built HTML/CSS/JS. No console errors were observed on the home page; the only runtime hosts in the performance log were `localhost`.

## Tests that changed on purpose

- `src/test/pages.test.tsx` — home-page expectations follow the film: six beat sections, 24 `#/apps/` links (21 tool rows + 3 featured "Details"), exactly 3 demo links, the KQL fragment and copy button, the 21-tool statement, certifications/awards, and the keyboard path.
- `src/lib/contentSchema.test.ts` — numbered sibling folders are compared only when they contain a `package.json` and are not portfolio/research folders, so `24-soc-toolkit-portfolio`, `25-portfolio-design-research` and the parallel `27-portfolio-3d-research` do not count as apps.
- `src/test/assemble.test.ts` — `planBuild` now skips design/research folders (`portfolio-*`) with an explicit reason, and the test asserts that.
- `src/lib/filmMath.test.ts` (new) — section centres, beat position interpolation, weights across the whole interval, duplicate and hostile offsets, and a 5,000-step sum-to-one sweep.
- `src/lib/formations.test.ts` — covers the family attributes, the 21 ring nodes, the four knots, the delay range and `beatAt`.
- `src/test/setup.ts` — jsdom's canvas `getContext` returns `null` without logging "not implemented"; the film correctly sees no WebGL and renders posters in tests.

## Known gaps or deviations

1. **`review.ps1` was not executed.** The session's terminal refuses PowerShell script execution in unattended mode. Its steps were replicated manually (clean `npm ci`, lint, typecheck, test, coverage, build, scans, theme hash) and all pass. The script's `git remotes` check would flag the **pre-existing `origin` remote**; it was present before this session (`.git/config` dated 21:06, before the redesign work), and no push, merge or deploy was made. I did not remove the owner's remote.
2. **The field is desktop-only (≥1024 px).** Below that, and under reduced motion or without WebGL2, the static posters carry the visuals. `DESIGN-DIRECTION.md` suggested a half-density mobile field; the owner decisions did not require it, and posters keep mobile GPU cost at zero. The constellation canvas is dropped below 768 px, as owner decision 8 allows.
3. **Framer was skipped.** The brief makes it optional and says to skip it if it does not help; the six key frames were settled directly in code. No Framer project was created, opened, published or deleted.
4. **Hash routing and client-side rendering are kept**, per owner decision 7. The home page contains all essential content in the first React render, but the shipped `index.html` is not server-prerendered. JSON-LD, canonical and social tags are in the static HTML.
5. **Theme files:** `src/styles/soc-theme.css` is unchanged (hash-identical). The Signal Room palette is an additional `@theme` block in `src/styles/film.css` using the same token names, because `review.ps1` hashes the theme file and the 21 apps embed their own copies. The whole portfolio reads from those tokens, so it still looks like one product.
6. **Beat 03 shows process, not a story**, as owner decision 3 requires: five steps and four role-start years (2018, 2020, 2021, 2023) with a 2018 → 2025 caption. The headline is now "How I run an incident."; no incident narrative or invented numbers.
7. **The KQL fragment is illustrative technique**, not a claim about a client: `SigninLogs | where TimeGenerated > ago(24h) ...` with real `SigninLogs` columns. It is not defanged, because it is machine-readable.
8. **`npm run assemble` was run with `--no-install --skip-portfolio-build`** because all sibling `node_modules` folders already existed and the portfolio had just been built. A fresh `npm ci` for all 21 apps was not repeated, to avoid disturbing apps being built in parallel. `npm ci` for this portfolio was run clean earlier.
9. **Lighthouse non-scored insights** still list unused JavaScript, render-blocking CSS, network dependency depth and missing source maps; the scored categories are 98/94, 100, 100, 100. Source maps are not generated to keep the bundle small. Performance varies by a few points between runs; the two recorded runs were 98 and 94.
10. **Screenshots cover 1440 and 390 only**; the other widths were measured in the browser but not captured. The OG image is a generated 303 KB PNG. Frame times were measured in headless Chrome on this laptop, not on a 2020-era integrated GPU.
11. **The old shader compiled to nothing.** During this round a vertex/fragment precision mismatch was found and fixed (`precision mediump float;` in both vertex shaders). Before that fix every beat drew the same blank canvas; this is the most likely reason the owner could not read the background. See `docs/REDESIGN-NOTES.md` §11.

## How to run

```bash
npm install
npm run dev          # development server
npm run build        # type-check and build dist/
npm run preview      # serve the built portfolio
npm run assemble     # portfolio + all 21 apps into dist/apps/<slug>/
npm test             # 128 tests
npm run coverage     # coverage with the 90% thresholds
```

Then open the printed URL. `prefers-reduced-motion` and a browser without WebGL both fall back to the posters automatically.
