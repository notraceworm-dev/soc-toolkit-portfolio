import { describe, expect, it } from "vitest";
import {
  BEAT_COUNT,
  MAX_BEAT,
  beatPosition,
  beatProgress,
  clamp,
  formationMixAt,
  sectionScrollCentres,
  smoothstep,
} from "./filmMath";

describe("sectionScrollCentres", () => {
  it("computes the scroll offset where each section centre meets the viewport centre", () => {
    const centres = sectionScrollCentres(
      [
        { top: 0, height: 900 },
        { top: 900, height: 900 },
        { top: 1800, height: 600 },
      ],
      900,
      5000,
    );
    expect(centres).toEqual([0, 900, 1650]);
  });

  it("clamps to the document and keeps centres non-decreasing", () => {
    const centres = sectionScrollCentres(
      [
        { top: 0, height: 400 },
        { top: 100, height: 200 },
        { top: 5000, height: 900 },
      ],
      900,
      2000,
    );
    expect(centres[0]).toBe(0);
    expect(centres[1] ?? 0).toBeGreaterThanOrEqual(centres[0] ?? 0);
    expect(centres[2]).toBe(2000);
  });

  it("returns an empty list for no sections", () => {
    expect(sectionScrollCentres([], 900, 1000)).toEqual([]);
  });
});

describe("beatPosition", () => {
  const centres = [0, 100, 250, 400, 600, 800];

  it("returns the integer beat at a section centre", () => {
    centres.forEach((centre, index) => expect(beatPosition(centre, centres)).toBe(index));
  });

  it("interpolates linearly between neighbours", () => {
    expect(beatPosition(50, centres)).toBe(0.5);
    expect(beatPosition(175, centres)).toBe(1.5);
    expect(beatPosition(500, centres)).toBe(3.5);
  });

  it("clamps before the first and after the last centre", () => {
    expect(beatPosition(-20, centres)).toBe(0);
    expect(beatPosition(0, centres)).toBe(0);
    expect(beatPosition(99999, centres)).toBe(5);
  });

  it("handles duplicate centres and hostile values", () => {
    expect(beatPosition(10, [10, 10, 20])).toBe(0);
    expect(beatPosition(Number.NaN, centres)).toBe(0);
    expect(beatPosition(50, [])).toBe(0);
  });

  it("moves for every small scroll step", () => {
    let previous = beatPosition(0, centres);
    for (let y = 1; y <= 800; y += 1) {
      const current = beatPosition(y, centres);
      expect(current).toBeGreaterThan(previous);
      previous = current;
    }
  });
});

describe("formationMixAt", () => {
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  it("is one formation at every integer beat", () => {
    for (let beat = 0; beat <= MAX_BEAT; beat += 1) {
      const mix = formationMixAt(beat);
      expect(mix.weights[beat]).toBeCloseTo(1, 6);
      expect(sum(mix.weights)).toBeCloseTo(1, 6);
      expect(mix.from).toBe(beat);
      expect(mix.t).toBe(0);
    }
  });

  it("blends exactly two neighbours in between", () => {
    const mix = formationMixAt(2.25);
    expect(mix.from).toBe(2);
    expect(mix.to).toBe(3);
    expect(mix.t).toBeCloseTo(0.25, 6);
    expect(mix.eased).toBeCloseTo(smoothstep(0.25), 6);
    expect(mix.weights[2]).toBeCloseTo(1 - mix.eased, 6);
    expect(mix.weights[3]).toBeCloseTo(mix.eased, 6);
    expect(mix.weights.filter((w) => w > 0)).toHaveLength(2);
  });

  it("always sums to one across a fine sweep", () => {
    for (let step = 0; step <= 5000; step += 1) {
      const mix = formationMixAt((step / 5000) * MAX_BEAT);
      expect(mix.weights).toHaveLength(BEAT_COUNT);
      expect(sum(mix.weights)).toBeCloseTo(1, 6);
      for (const weight of mix.weights) {
        expect(weight).toBeGreaterThanOrEqual(0);
        expect(weight).toBeLessThanOrEqual(1);
      }
    }
  });

  it("clamps hostile input", () => {
    expect(formationMixAt(Number.NaN).weights[0]).toBe(1);
    expect(formationMixAt(-3).weights[0]).toBe(1);
    expect(formationMixAt(99).weights[MAX_BEAT]).toBe(1);
  });

  it("changes continuously at a boundary", () => {
    const before = formationMixAt(2.999999);
    const after = formationMixAt(3);
    for (let i = 0; i < BEAT_COUNT; i += 1) {
      expect(Math.abs((before.weights[i] ?? 0) - (after.weights[i] ?? 0))).toBeLessThan(0.001);
    }
  });
});

describe("helpers", () => {
  it("clamps and eases", () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-5, 0, 1)).toBe(0);
    expect(clamp(Number.NaN, 0, 1)).toBe(0);
    expect(smoothstep(0)).toBe(0);
    expect(smoothstep(0.5)).toBe(0.5);
    expect(smoothstep(1)).toBe(1);
  });

  it("reports section-local progress", () => {
    expect(beatProgress(3, 3)).toBe(0);
    expect(beatProgress(3.4, 3)).toBeCloseTo(0.4, 6);
    expect(beatProgress(4.2, 3)).toBe(1);
    expect(beatProgress(2.5, 3)).toBe(0);
  });
});
