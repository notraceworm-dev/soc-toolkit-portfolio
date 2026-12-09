/**
 * Deterministic point-field generation for the Signal Room film.
 *
 * Every formation is generated from one seeded PRNG, so the same build always
 * produces the same field (tests can assert exact values, and the poster SVGs
 * match the WebGL scene). Six formations, one set of points: the film re-forms
 * the same matter instead of adding or removing anything.
 *
 * Dense formations sit in the right-hand visual zone (x > 1) so they stay clear
 * of the copy column; the shader dims them further where text overlaps.
 */

export const FORMATIONS = ["noise", "clusters", "spine", "query", "ring", "point"] as const;
export type FormationId = (typeof FORMATIONS)[number];

export const DEFAULT_POINT_COUNT = 6000;
export const MOBILE_POINT_COUNT = 2000;
export const DEFAULT_SEED = 0x51_6e_41; // "QnA" in hex, arbitrary but fixed

/** Two-by-two family layout, matching the DOM cards (identity, email, endpoint, cloud). */
export const CLUSTER_CENTERS: ReadonlyArray<readonly [number, number]> = [
  [1.6, 1.3],
  [5.4, 1.3],
  [1.6, -1.3],
  [5.4, -1.3],
];

/** Horizontal role spine in the right-hand visual zone. */
export const SPINE_AXIS = { x0: 1.4, x1: 6.9, y: -1.9 } as const;

/** Four knots, in the same 2018 → 2023 order as the DOM timeline. */
export const SPINE_KNOTS = [1.7, 3.35, 5.0, 6.65] as const;
export const SPINE_KNOT_POINTS = 32;

/** Query result grid in the right-hand visual zone. */
export const QUERY_BOX = { x0: 1.2, x1: 7.2, y0: -2.5, y1: 2.5 } as const;

/** 21-node ring, wholly in the right-hand visual zone so text stays clear. */
export const RING = { cx: 3.6, cy: 0.1, rx: 2.8, ry: 2.35 } as const;
export const RING_NODES = 21;

/** Final collapsed point: one clear signal in the empty right-hand space. */
export const POINT_CENTRE = { x: 4.6, y: 0 } as const;

export const MAX_DELAY = 0.35;

export interface FormationSet {
  count: number;
  positions: Record<FormationId, Float32Array>;
  /** 0 faint, 1 signal, 2 info, 3 amber, 4 critical. */
  kinds: Float32Array;
  /** 1 for points that the query selects. */
  matched: Float32Array;
  /** Per-point stagger, 0..MAX_DELAY. */
  delay: Float32Array;
  /** Evidence family 0..3 for the cluster beat. */
  family: Float32Array;
  /** 1 for points on a ring node (evenly bright at beat 05). */
  ringNode: Float32Array;
  /** 1 for the four timeline knots at beat 03. */
  spineKnot: Float32Array;
}

export interface EdgeSet {
  positions: Float32Array;
  /** Per-vertex draw-on value in 0-1. */
  reveal: Float32Array;
  segments: number;
}

/** Clamps to 0-1 and turns NaN/Infinity into 0. */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** Small, fast, deterministic PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number): number {
  const u = Math.max(rand(), Number.EPSILON);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function ringNodePosition(index: number): readonly [number, number] {
  const angle = -Math.PI / 2 + (index / RING_NODES) * Math.PI * 2;
  return [RING.cx + Math.cos(angle) * RING.rx, RING.cy + Math.sin(angle) * RING.ry];
}

/** Builds all six formations plus the per-point attributes. */
export function generateFormations(
  count: number = DEFAULT_POINT_COUNT,
  seed: number = DEFAULT_SEED,
): FormationSet {
  const safeCount = Math.max(1, Math.floor(count));
  const rand = mulberry32(seed);
  const positions = Object.fromEntries(
    FORMATIONS.map((id) => [id, new Float32Array(safeCount * 3)]),
  ) as Record<FormationId, Float32Array>;
  const kinds = new Float32Array(safeCount);
  const matched = new Float32Array(safeCount);
  const delay = new Float32Array(safeCount);
  const family = new Float32Array(safeCount);
  const ringNode = new Float32Array(safeCount);
  const spineKnot = new Float32Array(safeCount);

  const gridCols = 80;
  const gridRows = Math.ceil(safeCount / gridCols);
  const knotPoints = SPINE_KNOTS.length * SPINE_KNOT_POINTS;

  for (let i = 0; i < safeCount; i += 1) {
    const o = i * 3;

    // Kind mix: mostly faint marks, a few accents. Ring nodes and knots are
    // recoloured by the shader, so their base kind does not matter.
    const roll = rand();
    kinds[i] = roll > 0.985 ? 4 : roll > 0.94 ? 3 : roll > 0.87 ? 2 : roll > 0.79 ? 1 : 0;
    matched[i] = rand() > 0.92 ? 1 : 0;
    delay[i] = rand() * MAX_DELAY;
    family[i] = i % CLUSTER_CENTERS.length;

    // 01 noise: uniform box with a little depth, full bleed at 1440x900.
    positions.noise[o] = (rand() - 0.5) * 15;
    positions.noise[o + 1] = (rand() - 0.5) * 9.2;
    positions.noise[o + 2] = (rand() - 0.5) * 2;

    // 02 clusters: four Gaussian families in the 2x2 card arrangement, on the
    // right-hand side; 4 % stay loose as texture.
    if (rand() < 0.04) {
      positions.clusters[o] = 1 + rand() * 6.2;
      positions.clusters[o + 1] = (rand() - 0.5) * 6.4;
      positions.clusters[o + 2] = (rand() - 0.5) * 1.4;
    } else {
      const centre = CLUSTER_CENTERS[i % CLUSTER_CENTERS.length] ?? CLUSTER_CENTERS[0]!;
      positions.clusters[o] = centre[0] + gaussian(rand) * 0.72;
      positions.clusters[o + 1] = centre[1] + gaussian(rand) * 0.46;
      positions.clusters[o + 2] = gaussian(rand) * 0.18;
    }

    // 03 spine: a horizontal axis with four brighter knots in role order.
    if (i < knotPoints) {
      const knotIndex = Math.floor(i / SPINE_KNOT_POINTS);
      const knotX = SPINE_KNOTS[knotIndex] ?? SPINE_KNOTS[0]!;
      spineKnot[i] = 1;
      positions.spine[o] = knotX + gaussian(rand) * 0.055;
      positions.spine[o + 1] = SPINE_AXIS.y + gaussian(rand) * 0.018;
      positions.spine[o + 2] = 0.08;
    } else {
      const t = safeCount <= knotPoints ? 0 : (i - knotPoints) / (safeCount - knotPoints);
      positions.spine[o] = SPINE_AXIS.x0 + t * (SPINE_AXIS.x1 - SPINE_AXIS.x0);
      positions.spine[o + 1] = SPINE_AXIS.y + gaussian(rand) * 0.05;
      positions.spine[o + 2] = gaussian(rand) * 0.04;
    }

    // 04 query: a result grid; the scan lights matches in left-to-right order.
    const col = i % gridCols;
    const row = Math.floor(i / gridCols);
    positions.query[o] = QUERY_BOX.x0 + (col / (gridCols - 1)) * (QUERY_BOX.x1 - QUERY_BOX.x0);
    positions.query[o + 1] =
      QUERY_BOX.y1 - (row / Math.max(1, gridRows - 1)) * (QUERY_BOX.y1 - QUERY_BOX.y0);
    positions.query[o + 2] = (rand() - 0.5) * 0.04;

    // 05 ring: 21 evenly bright nodes plus a 3 % halo.
    if (rand() < 0.03) {
      const angle = rand() * Math.PI * 2;
      const radius = 1 + (rand() - 0.5) * 0.14;
      positions.ring[o] = RING.cx + Math.cos(angle) * RING.rx * radius;
      positions.ring[o + 1] = RING.cy + Math.sin(angle) * RING.ry * radius;
      positions.ring[o + 2] = (rand() - 0.5) * 0.35;
    } else {
      const node = ringNodePosition(i % RING_NODES);
      ringNode[i] = 1;
      positions.ring[o] = node[0] + gaussian(rand) * 0.07;
      positions.ring[o + 1] = node[1] + gaussian(rand) * 0.07;
      positions.ring[o + 2] = gaussian(rand) * 0.08;
    }

    // 06 point: everything collapses to one signal on the right.
    positions.point[o] = POINT_CENTRE.x + gaussian(rand) * 0.03;
    positions.point[o + 1] = POINT_CENTRE.y + gaussian(rand) * 0.03;
    positions.point[o + 2] = 0;
  }

  return { count: safeCount, positions, kinds, matched, delay, family, ringNode, spineKnot };
}

/** Short edges between points inside the same cluster (beat 02). */
export function generateClusterEdges(
  segments: number = 900,
  seed: number = DEFAULT_SEED ^ 0x2222,
): EdgeSet {
  const safe = Math.max(0, Math.floor(segments));
  const rand = mulberry32(seed);
  const positions = new Float32Array(safe * 6);
  const reveal = new Float32Array(safe * 2);
  for (let i = 0; i < safe; i += 1) {
    const centre = CLUSTER_CENTERS[i % CLUSTER_CENTERS.length] ?? CLUSTER_CENTERS[0]!;
    const o = i * 6;
    for (const end of [0, 3]) {
      positions[o + end] = centre[0] + gaussian(rand) * 0.8;
      positions[o + end + 1] = centre[1] + gaussian(rand) * 0.55;
      positions[o + end + 2] = gaussian(rand) * 0.12;
    }
    reveal[i * 2] = safe === 0 ? 0 : i / safe;
    reveal[i * 2 + 1] = safe === 0 ? 0 : (i + 1) / safe;
  }
  return { positions, reveal, segments: safe };
}

/** Ring connectors for the 21 satellites (beat 05). */
export function generateRingEdges(seed: number = DEFAULT_SEED ^ 0x3333): EdgeSet {
  const rand = mulberry32(seed);
  const segments = RING_NODES + RING_NODES + 220;
  const positions = new Float32Array(segments * 6);
  const reveal = new Float32Array(segments * 2);
  let segment = 0;

  const write = (ax: number, ay: number, bx: number, by: number) => {
    const o = segment * 6;
    positions[o] = ax;
    positions[o + 1] = ay;
    positions[o + 2] = 0;
    positions[o + 3] = bx;
    positions[o + 4] = by;
    positions[o + 5] = 0;
    reveal[segment * 2] = segment / segments;
    reveal[segment * 2 + 1] = (segment + 1) / segments;
    segment += 1;
  };

  for (let i = 0; i < RING_NODES; i += 1) {
    const a = ringNodePosition(i);
    const b = ringNodePosition((i + 1) % RING_NODES);
    write(a[0], a[1], b[0], b[1]);
  }
  for (let i = 0; i < RING_NODES; i += 1) {
    const a = ringNodePosition(i);
    const b = ringNodePosition((i + 8) % RING_NODES);
    write(a[0], a[1], b[0], b[1]);
  }
  for (let i = 0; i < 220; i += 1) {
    const angle = rand() * Math.PI * 2;
    const radius = 1.1 + rand() * 0.1;
    const ax = RING.cx + Math.cos(angle) * RING.rx * radius;
    const ay = RING.cy + Math.sin(angle) * RING.ry * radius;
    const bx = ax + gaussian(rand) * 0.16;
    const by = ay + gaussian(rand) * 0.1;
    write(ax, ay, bx, by);
  }

  return { positions, reveal, segments };
}

/** Active beat index (0-5) for a continuous beat position. */
export function beatAt(beatPosition: number): number {
  if (!Number.isFinite(beatPosition)) return 0;
  return Math.min(FORMATIONS.length - 1, Math.max(0, Math.round(beatPosition)));
}
