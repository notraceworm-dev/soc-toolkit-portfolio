/**
 * Pure maths for the film's scroll conductor.
 *
 * The field is driven by a continuous beat position `f` (0..5), measured from
 * the real section offsets: f = i when section i's centre is at the viewport
 * centre, and linear between neighbours. Every scroll pixel therefore changes
 * the mix. The DOM measurement lives in src/film/conductor.ts; this module is
 * pure and unit-tested.
 */

export const BEAT_COUNT = 6;
export const MAX_BEAT = BEAT_COUNT - 1;

export interface SectionRect {
  /** Document offset of the section top. */
  top: number;
  height: number;
}

export interface FormationMix {
  /** Six weights; always sum to 1. */
  weights: number[];
  /** Index of the formation being left. */
  from: number;
  /** Index of the formation being entered. */
  to: number;
  /** Raw transition fraction 0..1 between from and to. */
  t: number;
  /** Eased transition fraction 0..1. */
  eased: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/**
 * Scroll positions at which each section's centre sits at the viewport centre.
 * Clamped to [0, maxScroll] and forced non-decreasing so a short last section
 * still reaches the final beat at the bottom of the document.
 */
export function sectionScrollCentres(
  sections: SectionRect[],
  viewportHeight: number,
  maxScroll: number,
): number[] {
  const limit = Math.max(0, maxScroll);
  const centres: number[] = [];
  let previous = 0;
  for (const section of sections) {
    const raw = section.top + section.height / 2 - viewportHeight / 2;
    const centre = Math.max(previous, clamp(raw, 0, limit));
    centres.push(centre);
    previous = centre;
  }
  return centres;
}

/** Continuous beat position for a scroll offset. */
export function beatPosition(scrollY: number, centres: number[]): number {
  if (centres.length === 0) return 0;
  const y = Number.isFinite(scrollY) ? scrollY : 0;
  const first = centres[0] ?? 0;
  if (y <= first) return 0;
  for (let i = 1; i < centres.length; i += 1) {
    const previous = centres[i - 1] ?? 0;
    const current = centres[i] ?? previous;
    if (y <= current) {
      const span = current - previous;
      const t = span <= 0 ? 1 : (y - previous) / span;
      return i - 1 + clamp(t, 0, 1);
    }
  }
  return centres.length - 1;
}

/** Formation mix at a beat position. The whole interval is used, with an ease. */
export function formationMixAt(beat: number): FormationMix {
  const f = clamp(beat, 0, MAX_BEAT);
  const from = Math.min(MAX_BEAT, Math.floor(f));
  const to = Math.min(MAX_BEAT, from + 1);
  const t = to === from ? 0 : clamp(f - from, 0, 1);
  const eased = smoothstep(t);
  const weights = new Array<number>(BEAT_COUNT).fill(0);
  weights[from] = 1 - eased;
  weights[to] = (weights[to] ?? 0) + eased;
  return { weights, from, to, t, eased };
}

/** Section-local progress within beat i (0 at its centre, 1 at the next). */
export function beatProgress(beat: number, index: number): number {
  return clamp(beat - index, 0, 1);
}
