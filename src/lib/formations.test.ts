import { describe, expect, it } from "vitest";
import {
  CLUSTER_CENTERS,
  DEFAULT_POINT_COUNT,
  FORMATIONS,
  MAX_DELAY,
  POINT_CENTRE,
  QUERY_BOX,
  RING,
  SPINE_AXIS,
  SPINE_KNOTS,
  SPINE_KNOT_POINTS,
  beatAt,
  clamp01,
  generateClusterEdges,
  generateFormations,
  generateRingEdges,
  mulberry32,
  ringNodePosition,
} from "./formations";

describe("seeded generation", () => {
  it("is deterministic for a seed and differs across seeds", () => {
    const a = generateFormations(200, 42);
    const b = generateFormations(200, 42);
    const c = generateFormations(200, 43);
    expect(a.positions.noise).toEqual(b.positions.noise);
    expect(a.positions.ring).toEqual(b.positions.ring);
    expect(a.delay).toEqual(b.delay);
    expect(a.positions.noise).not.toEqual(c.positions.noise);
  });

  it("builds every formation with finite values and valid attributes", () => {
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
      expect(set.delay[i]).toBeGreaterThanOrEqual(0);
      expect(set.delay[i]).toBeLessThanOrEqual(MAX_DELAY);
      expect(set.family[i]).toBeGreaterThanOrEqual(0);
      expect(set.family[i]).toBeLessThanOrEqual(3);
      expect([0, 1]).toContain(set.ringNode[i]);
      expect([0, 1]).toContain(set.spineKnot[i]);
    }
  });

  it("keeps the default field at 6,000 points and tolerates a tiny count", () => {
    expect(generateFormations().count).toBe(DEFAULT_POINT_COUNT);
    const tiny = generateFormations(1, 1);
    expect(tiny.positions.spine).toHaveLength(3);
    expect(Number.isFinite(tiny.positions.spine[0])).toBe(true);
  });

  it("puts the four cluster families on the right in the card order", () => {
    const set = generateFormations(4000, 9);
    const sums = [0, 0, 0, 0];
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < set.count; i += 1) {
      const family = set.family[i]!;
      sums[family] = (sums[family] ?? 0) + (set.positions.clusters[i * 3] ?? 0);
      counts[family] = (counts[family] ?? 0) + 1;
    }
    for (let family = 0; family < 4; family += 1) {
      const mean = sums[family]! / Math.max(1, counts[family]!);
      const expected = CLUSTER_CENTERS[family]![0];
      expect(Math.abs(mean - expected)).toBeLessThan(0.15);
    }
    expect(CLUSTER_CENTERS[2]![0]).toBeLessThan(CLUSTER_CENTERS[0]![0] + 0.01);
  });

  it("lays the spine out left to right with four knots in role order", () => {
    const set = generateFormations(2000, 11);
    const perKnot = SPINE_KNOT_POINTS;
    const knotCentres: number[] = [];
    for (let knot = 0; knot < SPINE_KNOTS.length; knot += 1) {
      let sum = 0;
      for (let i = knot * perKnot; i < (knot + 1) * perKnot; i += 1) {
        sum += set.positions.spine[i * 3]!;
        expect(set.spineKnot[i]).toBe(1);
      }
      knotCentres.push(sum / perKnot);
    }
    knotCentres.forEach((centre, index) => {
      expect(Math.abs(centre - SPINE_KNOTS[index]!)).toBeLessThan(0.04);
    });
    expect(knotCentres).toEqual([...knotCentres].sort((a, b) => a - b));

    for (let i = SPINE_KNOTS.length * perKnot; i < set.count; i += 1) {
      expect(set.positions.spine[i * 3]!).toBeGreaterThanOrEqual(SPINE_AXIS.x0 - 0.4);
      expect(set.positions.spine[i * 3]!).toBeLessThanOrEqual(SPINE_AXIS.x1 + 0.4);
    }
  });

  it("keeps the query grid inside its right-hand box", () => {
    const set = generateFormations(800, 13);
    for (let i = 0; i < 800; i += 1) {
      const x = set.positions.query[i * 3]!;
      const y = set.positions.query[i * 3 + 1]!;
      expect(x).toBeGreaterThanOrEqual(QUERY_BOX.x0 - 0.01);
      expect(x).toBeLessThanOrEqual(QUERY_BOX.x1 + 0.01);
      expect(y).toBeGreaterThanOrEqual(QUERY_BOX.y0 - 0.01);
      expect(y).toBeLessThanOrEqual(QUERY_BOX.y1 + 0.01);
    }
  });

  it("keeps the ring inside its halo and marks node points", () => {
    const set = generateFormations(1000, 17);
    let nodes = 0;
    for (let i = 0; i < 1000; i += 1) {
      const x = set.positions.ring[i * 3]!;
      const y = set.positions.ring[i * 3 + 1]!;
      expect(Math.abs(x - RING.cx)).toBeLessThan(RING.rx * 1.2);
      expect(Math.abs(y - RING.cy)).toBeLessThan(RING.ry * 1.2);
      if (set.ringNode[i] === 1) nodes += 1;
    }
    expect(nodes).toBeGreaterThan(700);
    const node = ringNodePosition(0);
    expect(node[0]).toBeCloseTo(RING.cx, 5);
    expect(node[1]).toBeCloseTo(RING.cy - RING.ry, 5);
  });

  it("collapses the final point on the right", () => {
    const set = generateFormations(400, 19);
    for (let i = 0; i < 400; i += 1) {
      expect(Math.abs(set.positions.point[i * 3]! - POINT_CENTRE.x)).toBeLessThan(0.3);
      expect(Math.abs(set.positions.point[i * 3 + 1]!)).toBeLessThan(0.3);
    }
  });
});

describe("beatAt", () => {
  it("rounds a continuous beat position to the active beat", () => {
    expect(beatAt(0)).toBe(0);
    expect(beatAt(1.49)).toBe(1);
    expect(beatAt(1.5)).toBe(2);
    expect(beatAt(3.2)).toBe(3);
    expect(beatAt(4.8)).toBe(5);
  });

  it("clamps hostile values", () => {
    expect(beatAt(-1)).toBe(0);
    expect(beatAt(Number.NaN)).toBe(0);
    expect(beatAt(99)).toBe(5);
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
