# BRIEF: Portfolio redesign — "Signal Room" (SOC Toolkit 26)

**Repo:** `24-soc-toolkit-portfolio` · **Branch:** `redesign/signal-room` (already checked out) · **Never touch `main`, never push.**

The owner, Ajay Kumar Balam, approved **Concept A "Signal Room"** from `../25-portfolio-design-research/DESIGN-DIRECTION.md`. Read that file completely (§2.1, §3, §4.1, §5) and `../25-portfolio-design-research/research/REPORT.md` §5 and §12 before you write code. That spec is your design source of truth, **with the owner's decisions below overriding it** where they differ.

## Owner's decisions (final)
1. **Concept A, built in code** in this repo (React 19 + Vite + TypeScript strict + Tailwind v4, as now). The 21 demo apps stay at `./apps/<slug>/` exactly as today (`npm run assemble` must keep working).
2. **Framer is for sketches only.** Optional: before coding the film, you may use the Framer MCP to create **one** new project named `Ajay Portfolio – Signal Room sketches` and lay out the 6 key frames (§2.1 key frames) as static desktop and mobile frames, to settle composition and type scale. Do not edit, publish or delete any other Framer project, do not publish this one, and do not buy anything. Record the project name and what you learned in `docs/REDESIGN-NOTES.md`. Skip it if it does not help.
3. **Beat 03 (Incident) shows process, not a story:** triage → correlate → contain → root cause → improve, using only facts already in `src/content/*.ts`. **No incident narrative, no invented numbers** (no "contained in 41 minutes", no MTTR, no counts that are not in the content files). The "200–300 alerts / day" readout may only appear if that figure is in `src/content/`; otherwise use the four existing highlights.
4. **No sound.** Drop the audio feature entirely.
5. **One theme:** express the Signal Room palette as tokens in the existing theme so the portfolio and the 21 apps still look like one product (DESIGN-DIRECTION §3.11 "open design decision" → fold in). Contrast must stay WCAG AA (check with a unit test).
6. **No 3D models or textures.** One procedural point field + line segments only (§3.6). 0 KB of 3D assets.
7. **Routing:** keep the current hash routing for this release (GitHub Pages). Instead of prerendering: the home page must contain all essential content as real DOM text in the initial render, add JSON-LD `Person` in `index.html`, and add canonical / og:url / og:image / twitter tags for `https://notraceworm-dev.github.io/soc-toolkit-portfolio/` (generate the 1200×630 OG image yourself, own work).
8. **Constellation:** keep it (decorative canvas, `aria-hidden`) **plus** the real DOM list of all 21 tools; the canvas is dropped on mobile.
9. Phone number, career-break reason and anything not in `src/content/*.ts` stay off the site. Don't invent personal details. The existing AI-built highlight wording stays as written in `src/content/featured.ts`.

## Skills to load (installed for you)
| Skill | Use it for | When |
|---|---|---|
| `scroll-world-storytelling` | The method: beat ledger, style bible, one scroll conductor, native reversible scrolling, reduced-motion version, the verification pass. Use **Mode 2 (Three.js world)** for the field, with all copy as DOM (its "shared page contract"). | Load first; write the beat ledger and style bible into `docs/REDESIGN-NOTES.md` before any code |
| `threejs` | Renderer setup, `Points` + `ShaderMaterial`, DPR caps, disposal, pausing when hidden | When you build `src/film/field/*` |
| `claude-design` / `popular-web-designs` (built in) | Typography, spacing, hierarchy review of each section | While styling each beat |
| `dogfood` (built in) | Click through the finished site like a visitor: desktop, 390/768/1024/1440, keyboard only, reduced motion | Before you report |
| `requesting-code-review` (built in) | Self-review of the diff | Last step before you report |

There is no GSAP skill installed (the registry copy failed a security scan). Use the official docs at gsap.com/docs if you need them.

## Libraries (pin exact versions in package.json)
- `three` (current release) — raw three.js, **no** React Three Fiber, **no** drei (bundle budget; §4.1 "drop drei").
- `gsap` with `ScrollTrigger` — one master timeline, `scrub`, as in §3.5. GSAP is free under its standard licence; record the licence in `docs/REDESIGN-NOTES.md`.
- `lenis` — smooth wheel scrolling on desktop only; off for touch and for `prefers-reduced-motion`. Never hijack scrolling; native scrollbar and keyboard scrolling must keep working.
- Fonts: Space Grotesk, Inter, JetBrains Mono via `@fontsource` packages (OFL), latin subset only, self-hosted. No CDN.
- Load `three` + the film code with a dynamic `import()` so the first paint is the DOM hero.

## Architecture
- `src/film/` — the home-page film: `Film.tsx` (sections + scroll conductor), `beats.ts` (beat ledger as data, content pulled from `src/content/*`), `field/` (renderer, shaders, formations), `useReducedMotion`, `poster/` (static SVG posters per beat for reduced motion / WebGL failure).
- `src/lib/formations.ts` — pure, seeded (deterministic) generation of the six formations; unit-tested ≥ 90 % like other `lib/` code.
- Toolkit, Experience and Contact pages keep their content and become plain, fast DOM pages styled with the new tokens. No 3D on those pages.
- Keep all existing tests passing; update the ones whose expectations change on purpose, and say which in your report.

## Acceptance (the supervisor checks every line)
1. `_shared/review.ps1` passes (lint, typecheck, tests, coverage, build, scans), and `npm run assemble` still produces all 21 apps.
2. Lighthouse desktop: Performance ≥ 90, Accessibility 100, Best Practices ≥ 95, SEO ≥ 95. Report the numbers.
3. Initial transfer ≤ 1 MB on a cold load of the home page (excluding the 21 apps), measured and reported.
4. Smooth on this laptop (report frame times); the render loop pauses when the tab is hidden or the canvas is off-screen.
5. With `prefers-reduced-motion: reduce`: no scroll smoothing, no scrubbing, static posters, nothing longer than 200 ms.
6. With WebGL unavailable: the posters show and every piece of content still reads.
7. Keyboard only: skip link, visible focus everywhere, reach the email link in ≤ 12 Tabs; no focus traps.
8. No horizontal scroll at 320 px; checked at 390, 768, 1024, 1440, 2560.
9. All text is DOM text; the canvas is `aria-hidden`. Every fact on the page traces to `src/content/*.ts`.
10. Screenshots of each beat at desktop and mobile saved in `docs/redesign/` (these are of Ajay's own site, so they may be committed).

## Finish
Commit in small, meaningful steps on `redesign/signal-room` (local only; do not push, do not merge, do not deploy). Then stop and report: what you built, the measurements above, deviations from the spec and why, and open questions.
