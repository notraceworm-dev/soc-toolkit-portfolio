import { describe, expect, it } from "vitest";
import {
  DEFAULT_POINT_COUNT,
  FORMATIONS,
  FORMATION_ANCHORS,
  beatAt,
  clamp01,
  formationWeights,
  generateClusterEdges,
  generateFormations,
  generateRingEdges,
  mulberry32,
} from "./formations";

describe("seeded generation", () => {
  it("is deterministic for a seed and differs across seeds", () => {
    const a = generateFormations(200, 42);
    const b = generateFormations(200, 42);
    const c = generateFormations(200, 43);
    expect(a.positions.noise).toEqual(b.positions.noise);
    expect(a.positions.ring).toEqual(b.positions.ring);
    expect(a.positions.noise).not.toEqual(c.positions.noise);
  });

  it("builds every formation with finite values and a valid kind", () => {
    const set = generateFormations(600, 7);
    expect(set.count).toBe(600);
    for (const id of FORMATIONS) {
      const array = set.positions[id];
      expect(array).toHaveLength(600 * 3);
      for (const value of array) expect(Number.isFinite(value)).toBe(true);
    }
    for (let i = 0; i < set.count; i += 1) {
      const kind = set.kinds[i]!;
      expect(Number.isInteger(kind)).toBe(true);
      expect(kind).toBeGreaterThanOrEqual(0);
      expect(kind).toBeLessThanOrEqual(4);
      expect([0, 1]).toContain(set.matched[i]);
    }
  });

  it("keeps the default field at 6,000 points and tolerates a tiny count", () => {
    const set = generateFormations();
    expect(set.count).toBe(DEFAULT_POINT_COUNT);
    const tiny = generateFormations(1, 1);
    expect(tiny.positions.spine).toHaveLength(3);
    expect(tiny.positions.spine[0]).toBeCloseTo(0, 5);
  });

  it("shapes the spine as a horizontal axis with little vertical spread", () => {
    const set = generateFormations(400, 9);
    const y = Array.from({ length: 400 }, (_, i) => set.positions.spine[i * 3 + 1]!);
    expect(Math.min(...y)).toBeGreaterThan(-1);
    expect(Math.max(...y)).toBeLessThan(0.5);
    const first = set.positions.spine[0]!;
    const last = set.positions.spine[(400 - 1) * 3]!;
    expect(first).toBeLessThan(-6);
    expect(last).toBeGreaterThan(6);
  });

  it("collapses the point formation near the origin", () => {
    const set = generateFormations(400, 11);
    for (let i = 0; i < 400; i += 1) {
      expect(Math.abs(set.positions.point[i * 3]!)).toBeLessThan(0.3);
      expect(Math.abs(set.positions.point[i * 3 + 1]!)).toBeLessThan(0.3);
    }
  });

  it("keeps the ring inside its halo", () => {
    const set = generateFormations(500, 13);
    for (let i = 0; i < 500; i += 1) {
      const x = set.positions.ring[i * 3]!;
      const y = set.positions.ring[i * 3 + 1]!;
      expect(Math.abs(x)).toBeLessThan(6.5);
      expect(Math.abs(y)).toBeLessThan(3.5);
    }
  });
});

describe("formationWeights", () => {
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

  it("returns one formation at each anchor", () => {
    FORMATION_ANCHORS.forEach((anchor, index) => {
      const weights = formationWeights(anchor);
      expect(weights[index]).toBeCloseTo(1, 5);
      expect(sum(weights)).toBeCloseTo(1, 5);
    });
  });

  it("holds a formation through the middle of its beat", () => {
    const weights = formationWeights(0.55);
    expect(weights[3]).toBe(1);
    expect(sum(weights)).toBe(1);
    const mid = formationWeights(0.62);
    expect(mid[3]).toBe(1);
  });

  it("blends only inside the transition window", () => {
    const before = formationWeights(0.1);
    expect(before[0]).toBeGreaterThan(0);
    expect(before[1]).toBeGreaterThan(0);
    expect(sum(before)).toBeCloseTo(1, 5);

    const held = formationWeights(0.08);
    expect(held[0]).toBe(1);
  });

  it("always sums to one and stays in range for a full sweep", () => {
    for (let step = 0; step <= 1000; step += 1) {
      const weights = formationWeights(step / 1000);
      expect(weights).toHaveLength(6);
      expect(sum(weights)).toBeCloseTo(1, 5);
      for (const weight of weights) {
        expect(weight).toBeGreaterThanOrEqual(0);
        expect(weight).toBeLessThanOrEqual(1);
      }
    }
  });

  it("clamps hostile progress values", () => {
    expect(formationWeights(Number.NaN)[0]).toBe(1);
    expect(formationWeights(-5)[0]).toBe(1);
    expect(formationWeights(99)[5]).toBe(1);
  });
});

describe("beatAt", () => {
  it("maps the anchors to their beat", () => {
    FORMATION_ANCHORS.forEach((anchor, index) => expect(beatAt(anchor)).toBe(index));
    expect(beatAt(0.2)).toBe(1);
    expect(beatAt(0.45)).toBe(2);
    expect(beatAt(0.99)).toBe(5);
  });

  it("clamps hostile values", () => {
    expect(beatAt(-1)).toBe(0);
    expect(beatAt(Number.NaN)).toBe(0);
    expect(beatAt(4)).toBe(5);
  });
});

describe("edge buffers", () => {
  it("builds cluster edges with a draw-on ramp", () => {
    const edges = generateClusterEdges(120, 5);
    expect(edges.segments).toBe(120);
    expect(edges.positions).toHaveLength(120 * 6);
    expect(edges.reveal[0]).toBe(0);
    expect(edges.reveal[edges.reveal.length - 1]).toBe(1);
    expect(Array.from(edges.positions).every(Number.isFinite)).toBe(true);
  });

  it("builds ring connectors including the halo", () => {
    const edges = generateRingEdges(5);
    expect(edges.segments).toBe(21 + 21 + 220);
    expect(edges.positions).toHaveLength(edges.segments * 6);
    expect(edges.reveal).toHaveLength(edges.segments * 2);
  });

  it("returns an empty buffer for zero segments", () => {
    const edges = generateClusterEdges(0, 5);
    expect(edges.segments).toBe(0);
    expect(edges.positions).toHaveLength(0);
  });
});

describe("helpers", () => {
  it("clamps numbers and rejects non-finite input", () => {
    expect(clamp01(0.5)).toBe(0.5);
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(Number.POSITIVE_INFINITY)).toBe(0);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("produces a uniform PRNG in [0, 1)", () => {
    const rand = mulberry32(123);
    for (let i = 0; i < 200; i += 1) {
      const value = rand();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
