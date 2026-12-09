# Signal Room — redesign notes

Working notes for the `redesign/signal-room` branch. Written before any code, per the
`scroll-world-storytelling` method. Sources of truth, in order: `REDESIGN-BRIEF.md`
(owner decisions win), `AGENTS.md`, `../25-portfolio-design-research/DESIGN-DIRECTION.md`
(Concept A §2.1 / §3 / §4.1 / §5) and `../25-portfolio-design-research/research/REPORT.md`
§5 and §12.

## 1. Goal

Turn the portfolio into a one-page journey with six memorable beats and one final action.
A first-time visitor should understand the thesis (noise → decision), the tension (a P1
at 03:00), the mechanism (correlate four surfaces, contain, RCA, improve), the proof
(21 tools, 25+ playbooks) and the payoff (contact) without reading the source. Every
sentence must trace to `src/content/*.ts`.

## 2. Mode and why

**Mode 2 — Three.js world**, per the brief. One procedural point field (no models, no
textures, 0 KB of 3D assets) carries the metaphor: the same points are *re-formed*, never
added or removed. All copy is DOM text; the canvas is `aria-hidden` and decorative.
The three-mode skill's "shared page contract" is implemented as `src/film/beats.ts`
(data) + `Film.tsx` (renderer) + `src/film/field/*` (world).

## 3. Beat ledger

Scroll weights are fractions of the film's total scroll length (six sections, each
roughly one viewport). The runtime no longer uses these fractions: the Conductor measures
the real section centres and drives a continuous beat position `f` 0..5 (see §11). All copy
below is derived from `src/content/profile.ts`,
`experience.ts`, `skills.ts`, `featured.ts`, `apps.ts` and `groups.ts`; nothing is invented.

| # | id | scene (field) | eyebrow | headline | body | evidence (source) | motion | scroll | CTA |
|---|---|---|---|---|---|---|---|---|---|
| 01 | `noise` | 6,000 uncorrelated marks drift; a readout ticks the four highlights | `01 / Signal` | **Ajay Kumar Balam** | `I run investigations end to end and turn what I learn into detections, playbooks and tooling the whole SOC can use.` | `profile.title`, `profile.valueProposition`, `profile.availability`, four `profile.highlights` (7+ yrs, 5 clients, 25+ playbooks, 21 tools) | field drifts without structure; hairline scanline sweeps once | 0–0.15 | View the toolkit · Email me |
| 02 | `triage` | marks fall into four labelled clusters; hairline edges appear between them | `02 / Triage` | **Four surfaces, one picture.** | The evidence families I correlate on every case: identity, email, endpoint and cloud. | `skillGroups` (Entra ID, sign-in logs; Proofpoint TAP/TRAP/EFD, SPF/DKIM/DMARC; CrowdStrike Falcon, Defender XDR; Microsoft 365, Azure, AWS); `experience[0].achievements[1]` (correlating SIEM, endpoint, identity, email and cloud evidence) | points resolve into four Gaussian clusters; 1 px edges draw on | 0.15–0.35 | — |
| 03 | `incident` | clusters collapse onto a horizontal spine; four role knots light in role order | `03 / Incident` | **How I run an incident.** | Triage → correlate → contain → root cause → improve, the loop I ran as incident commander for P1/P2 events. | `experience` (four roles 2018→2025); `experience[0].achievements[0]` (incident command, containment, stakeholder updates), `[1]` (correlation), `[2]` (detections/hunts), `[6]` (playbooks, mentoring) | points snap to the axis; four amber knots at 2018, 2020, 2021, 2023; no narrative, no invented numbers | 0.35–0.55 | — |
| 04 | `detection` | a result grid with a scan line driven by the scroll; matched points light only after it passes | `04 / Detection` | **The query is the evidence.** | A real KQL fragment against `SigninLogs`, the kind of question I ask a tenant when an identity looks wrong. | `profile.bio` (KQL/SPL investigations, detection tuning); `experience[0].achievements[2]`; `experience[2].achievements[1]`; `profile.highlights` 25+ playbooks, 8+ analysts mentored, 15+ trained (from `experience[0].achievements[6]`) | scan sweeps left→right as f moves 2.85→4; matches turn signal-cyan behind it; other points dim | 0.55–0.72 | — |
| 05 | `toolkit` | 21 satellites ignite on a ring, 24 ms apart; labels lift on hover/focus | `05 / Toolkit` | **21 tools, built to be used.** (statement title from `featured.ts` stays as written) | `TOOLKIT_STATEMENT.body` (verbatim) | all `APPS` (21, ordered 01–21), `FEATURED_SLUGS`, `TOOLKIT_STATEMENT` | ring forms; nodes ignite in order; the DOM list is the source of truth | 0.72–0.92 | Open demo (featured) |
| 06 | `hand-off` | ring contracts to a single point; field fades to near-black | `06 / Hand-off` | **The signal is clear.** | Three links, three certifications, two awards, and an availability statement. | `certifications`, `awards`, `profile.contacts`, `profile.availability` | ring collapses; field settles almost still | 0.92–1.0 | Email · LinkedIn · GitHub |

Beat 03 deliberately shows **process, not a story** (owner decision 3): five steps, four
roles, no incident narrative and no numbers that are not in `src/content/`.

## 4. Style bible

- **Mood:** instrumented, resolved, calm.
- **World metaphor:** a receiver in an operations room at 03:00 — static on the glass that
  resolves into a spectrum, then a timeline, then a graph, then a constellation.
- **Palette (named):** `ink #070B10` (page), `panel #0C1219` (panels), `hairline #17212C`
  (rules), `paper #E8EEF6` (text), `slate #8C9AAB` (muted), `signal #3BE0C0` (resolved
  state, links, focus), `amber #F5B54A` (human decision), `critical #FF5D5D` (used twice:
  the P1 marker and the alert readout), `info #7FB2FF` (cool secondary data). One dominant
  field (ink) and one accent (signal). Status is always text plus colour.
- **Typography:** display **Space Grotesk** 500/700; reading **Inter** 400/500; data
  **JetBrains Mono** 400/500. Scale 12 / 14 / 16 / 20 / 28 / 44 / 72 /
  `clamp(88px, 10vw, 140px)`; body line-height 1.55, display 1.02; display tracking
  −0.02em; mono labels uppercase, +0.06em. All latin-subset, self-hosted via
  `@fontsource-variable` (OFL).
- **Material language:** unlit phosphor points, hairlines, 2 % grain (shader, disabled
  under reduced motion and on mobile) — no glass, no textures, no 3D models.
- **Motion grammar:** forward glide with staged re-formation. Scroll is the only
  conductor; ambient drift is subtle; one decisive change per beat.
- **Pacing:** long holds in 01 and 05 (readable), quick crossfades in 03 and 04.
  `0.6 s` to commit, `0.9 s` to retreat; the field's formation mix is `scrub: 0.8`.
- **Exclusions:** no world-map threat arcs, no glowing blue planet in space, no parallax
  on text, no custom cursor, no sound (owner decision 4).

## 5. One theme (owner decision 5)

`src/styles/soc-theme.css` stays **byte-identical** to `../_shared/soc-theme.css`:
`_shared/review.ps1` hashes it, and the 21 apps embed their own copy. The Signal Room
palette is therefore expressed as an additional `@theme` block in
`src/styles/film.css` — the same Tailwind token names (`--color-bg`, `--color-surface`,
`--color-line`, `--color-fg`, `--color-muted`, `--color-accent`, …), re-pointed to the
Signal Room values, plus `--color-signal`, `--color-amber`, `--color-critical` and
`--color-info` for the film. The whole portfolio (film and plain pages) reads from those
tokens, so the site and the toolkit share one dark instrument language. Contrast is
asserted by a unit test (`src/lib/contrast.test.ts`, WCAG AA at 4.5:1 for text and 3:1
for large text/UI).

## 6. Libraries and licences

| Package | Version | Licence | Notes |
|---|---|---|---|
| `three` | pinned exact | MIT | raw three.js; no React Three Fiber, no drei |
| `gsap` | pinned exact | GSAP standard licence ("no charge" licence, free including ScrollTrigger since 2025) | one master timeline + `ScrollTrigger`, `scrub: 0.8`; recorded here as required |
| `lenis` | pinned exact | MIT | desktop wheel smoothing only; off for touch and reduced motion |
| `@fontsource-variable/space-grotesk`, `inter`, `jetbrains-mono` | pinned exact | SIL OFL 1.1 | latin subset, self-hosted, no CDN |

## 7. Framer

Skipped. The brief makes it optional and says to skip it if it does not help; the six
key frames are simple enough to settle directly in code and that keeps one source of
truth. No Framer project was created, opened, published or deleted.

## 8. Accessibility and fallbacks

- Reduced motion (`prefers-reduced-motion: reduce`): no Lenis, no GSAP/ScrollTrigger, no
  WebGL, static SVG poster per beat, no transitions longer than 200 ms (opacity only).
- WebGL unavailable or renderer init fails: the same posters show and all content reads.
- Mobile (< 768 px): no constellation canvas, no field; posters carry the visuals; the
  21-tool list and every fact remain DOM text.
- Keyboard: skip link first; a "Skip the film" link jumps to the toolkit beat; email is
  reachable in ≤ 12 Tabs; visible focus from the theme.
- Canvas is `aria-hidden="true"` and `pointer-events: none`; no text is drawn in WebGL.

## 9. Verification plan

`_shared/review.ps1`, Lighthouse desktop, cold-load transfer, frame times with the field
animating, pause on `document.hidden` and when the canvas is off-screen, reduced motion,
WebGL-off, keyboard-only tab order, widths 320/390/768/1024/1440/2560, and screenshots of
each beat at desktop and mobile in `docs/redesign/`.

## 10. Verification results (fix round 1, final)

- Lighthouse 12.8.2 desktop (two runs): Performance 98 / 94, Accessibility 100,
  Best Practices 100, SEO 100. FCP 0.5 s, LCP 0.5 s, TBT 120/190 ms, CLS 0.004,
  Speed Index 0.6/0.8 s, 398 KiB over 9 requests.
- Cold-load transfer: 398 KiB (the lazy `three`/GSAP/Lenis chunk is included).
- Field while animating: 142 fps, average frame interval 7.03 ms at 1440×900.
  Scroll sweep (40 positions, 0→bottom): smallest weight L1 change 0.0259, smallest
  canvas pixel difference 0.0185 (0–255 scale), zero unchanged pairs. Ambient motion at
  rest: mean pixel delta 0.312 over 1.2 s. Frames stop on `document.hidden` and when the
  canvas is off-screen.
- Section centres vs beat position: noise 0.000, triage 1.000, incident 2.000,
  detection 3.000, toolkit 4.000, hand-off 5.000 (all within 0.05).
- `prefers-reduced-motion: reduce`: six posters in the DOM, stage `display:none`,
  no `startFilm` request, longest transition 1 ms.
- WebGL2 forced unavailable: poster mode, `h1` readable, 24 app links and 44 links total.
- Keyboard: skip link first (hash unchanged), first `mailto:` on Tab 10, 2 px signal focus
  ring on every stop, no trap.
- Widths: no horizontal scroll at 320, 390, 768, 1024, 1440 or 2560 px.
- `npm run assemble -- --no-install --skip-portfolio-build`: 21 apps, 0 failed;
  the parallel `27-portfolio-3d-research` folder is excluded as a research folder.
- Tests: 128 passing in 12 files; `src/lib/` coverage 100 % statements/lines,
  90.96 % branches (filmMath 77 % branches, offset by 100 % in the other lib files).
- Screenshots: `docs/redesign/01-noise` … `06-hand-off` at 1440×900 (live field) and
  390×844 (posters, section top so the caption is in frame).

## 11. Fix round 1 — what changed and why

The owner watched the first film and said the background did not make sense and that it
stopped moving during scroll. Both were reproduced in code and in the browser.

**Continuity.** The old runtime used ScrollTrigger progress against hard-coded anchors
`[0, .15, .35, .55, .72, .92]`, and each formation was held at weight 1 for most of its
beat. That made ~70 % of the scroll a no-op and put the collapse to a point while the
toolkit list was still on screen. The new path is:

- `src/film/conductor.ts` measures every `.beat` section's document offset and height on
  load, on resize, on `ScrollTrigger.refresh` and when fonts finish loading.
- `src/lib/filmMath.ts` turns those offsets into scroll centres and a continuous beat
  position `f`: `f = i` when section i's centre is at the viewport centre, linearly
  interpolated in between. `sectionScrollCentres`, `beatPosition`, `formationMixAt`,
  `beatProgress` and the helpers are pure and unit-tested.
- `formationMixAt` uses the **whole** interval between neighbours with a smoothstep, so
  `f = 2.25` is 25 % of the way from spine to query, not a 6 % window.
- Each point has a seeded `aDelay` in 0..0.35; the vertex shader computes its own
  `localT = clamp((t - aDelay) / 0.65, 0, 1)`, so points flow instead of snapping in
  lockstep.
- `uTime` adds a seeded 0.04-world-unit drift at 0.32/0.27 rad/s, so the field keeps
  breathing when scroll stops. The field is off under reduced motion, and the loop pauses
  when the tab is hidden or the canvas is out of view.

**Meaning.** The field was technically moving but visually unexplained. Each section now
carries a real DOM caption beginning `Background ·` (exact strings in `beats.ts`), and the
formations match the DOM beside them:

- 02: four Gaussian families in a 2×2 layout on the right, each using the same accent as
  its card (info blue, signal teal, amber, muted slate). Points take the family colour;
  the cluster edges were dimmed to muted so they no longer washed the hue to green.
- 03: a horizontal spine with four larger amber knots at the 2018/2020/2021/2023 role
  positions; the knots are applied after the cool line tint so they stay amber.
- 04: a result grid with a scroll-driven scan line. Points light only once the line has
  passed them; unmatched points dim to 35 %.
- 05: 21 evenly bright nodes. The left Constellation canvas was also changed so all 21
  nodes are equally bright and countable; the field ring is the background echo.
- 06: the ring contracts to one clear point at the hand-off centre.
- The ring was moved wholly into the right-hand zone, and the tool-list panel keeps its
  60 % background so field brightness never sits directly under body copy. At 1440 and
  1024 the left text zone samples zero field pixels at every beat.

**Copy.** Beat 03's headline is now "How I run an incident." (the old "Process, not a
story." addressed the brief, not a visitor). No other builder-facing copy was found.

**Posters.** Posters now use the same family colours, amber knots, scan line and lit
matches as the live field. On a narrow viewport they switch to the right-hand half of the
composition (and a 58 % top band) so the shapes are visible instead of being cropped
away; on wide screens the full 1440×900 composition is used. Posters are only mounted in
poster mode, which keeps the live DOM and Lighthouse DOM size down.

**Shader bug found during the fix.** The vertex shaders declared `varying vec3 vColor`
without a precision qualifier while the fragment shader used `mediump`, which made
`THREE.WebGLProgram` fail to validate (`Precisions of uniform 'uColorSignal' differ…`).
Before the fix every beat rendered the same blank canvas; the field was effectively
invisible. Adding `precision mediump float;` to both vertex shaders fixed the compile and
is why each beat now has a distinct image.


