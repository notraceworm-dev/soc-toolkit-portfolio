/**
 * Deterministic point-field generation for the Signal Room film.
 *
 * Every formation is generated from one seeded PRNG, so the same build always
 * produces the same field (tests can assert exact values, and the poster SVGs
 * match the WebGL scene). Six formations, one set of points: the film re-forms
 * the same matter instead of adding or removing anything.
 */

export const FORMATIONS = ["noise", "clusters", "spine", "query", "ring", "point"] as const;
export type FormationId = (typeof FORMATIONS)[number];

export const DEFAULT_POINT_COUNT = 6000;
export const MOBILE_POINT_COUNT = 2000;
export const DEFAULT_SEED = 0x51_6e_41; // "QnA" in hex, arbitrary but fixed

/** Where each formation is fully formed, as film progress (0-1). */
export const FORMATION_ANCHORS = [0, 0.15, 0.35, 0.55, 0.72, 0.92] as const;

/** Width of the morph between two formations, in progress units. */
export const FORMATION_WINDOW = 0.06;

export interface FormationSet {
  count: number;
  positions: Record<FormationId, Float32Array>;
  /** 0 faint, 1 signal, 2 info, 3 amber, 4 critical. */
  kinds: Float32Array;
  /** 1 for points that the query beat selects. */
  matched: Float32Array;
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

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

const CLUSTER_CENTERS: ReadonlyArray<readonly [number, number]> = [
  [-3.2, 1.5],
  [3.2, 1.5],
  [-3.2, -1.5],
  [3.2, -1.5],
];

const RING_NODES = 21;

function ringNode(index: number): readonly [number, number] {
  const angle = -Math.PI / 2 + (index / RING_NODES) * Math.PI * 2;
  return [Math.cos(angle) * 5.1, Math.sin(angle) * 2.55];
}

/** Builds all six formations plus the per-point kind and query-match flags. */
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

  const gridCols = 80;
  const gridRows = Math.ceil(safeCount / gridCols);

  for (let i = 0; i < safeCount; i += 1) {
    const o = i * 3;

    // Kind mix: mostly faint marks, a few signal/info/amber accents. Rare critical.
    const roll = rand();
    kinds[i] = roll > 0.985 ? 4 : roll > 0.94 ? 3 : roll > 0.87 ? 2 : roll > 0.79 ? 1 : 0;
    matched[i] = rand() > 0.93 ? 1 : 0;

    // 01 noise: uniform box with a little depth, full bleed at 1440x900.
    positions.noise[o] = (rand() - 0.5) * 15;
    positions.noise[o + 1] = (rand() - 0.5) * 9.2;
    positions.noise[o + 2] = (rand() - 0.5) * 2;

    // 02 clusters: four Gaussian families; 4 % stay loose as texture.
    if (rand() < 0.04) {
      positions.clusters[o] = (rand() - 0.5) * 13;
      positions.clusters[o + 1] = (rand() - 0.5) * 7.4;
      positions.clusters[o + 2] = (rand() - 0.5) * 1.6;
    } else {
      const centre = CLUSTER_CENTERS[i % CLUSTER_CENTERS.length] ?? CLUSTER_CENTERS[0]!;
      positions.clusters[o] = centre[0] + gaussian(rand) * 0.85;
      positions.clusters[o + 1] = centre[1] + gaussian(rand) * 0.55;
      positions.clusters[o + 2] = gaussian(rand) * 0.18;
    }

    // 03 spine: one horizontal axis, points evenly spaced, tiny vertical jitter.
    const t = safeCount === 1 ? 0.5 : i / (safeCount - 1);
    positions.spine[o] = -6.4 + t * 12.8;
    positions.spine[o + 1] = -0.35 + gaussian(rand) * 0.09;
    positions.spine[o + 2] = gaussian(rand) * 0.06;

    // 04 query: a result grid; the matched subset lights when the query completes.
    const col = i % gridCols;
    const row = Math.floor(i / gridCols);
    positions.query[o] = -6.2 + (col / (gridCols - 1)) * 12.4;
    positions.query[o + 1] = 3 - (row / Math.max(1, gridRows - 1)) * 6;
    positions.query[o + 2] = (rand() - 0.5) * 0.05;

    // 05 ring: points belong to one of the 21 nodes; 12 % form a halo.
    if (rand() < 0.12) {
      const angle = rand() * Math.PI * 2;
      const radius = 1 + (rand() - 0.5) * 0.16;
      positions.ring[o] = Math.cos(angle) * 5.1 * radius;
      positions.ring[o + 1] = Math.sin(angle) * 2.55 * radius;
      positions.ring[o + 2] = (rand() - 0.5) * 0.4;
    } else {
      const node = ringNode(i % RING_NODES);
      positions.ring[o] = node[0] + gaussian(rand) * 0.16;
      positions.ring[o + 1] = node[1] + gaussian(rand) * 0.16;
      positions.ring[o + 2] = gaussian(rand) * 0.1;
    }

    // 06 point: everything collapses to the centre.
    positions.point[o] = gaussian(rand) * 0.035;
    positions.point[o + 1] = gaussian(rand) * 0.035;
    positions.point[o + 2] = 0;
  }

  return { count: safeCount, positions, kinds, matched };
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
      positions[o + end] = centre[0] + gaussian(rand) * 0.95;
      positions[o + end + 1] = centre[1] + gaussian(rand) * 0.7;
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
    const a = ringNode(i);
    const b = ringNode((i + 1) % RING_NODES);
    write(a[0], a[1], b[0], b[1]);
  }
  for (let i = 0; i < RING_NODES; i += 1) {
    const a = ringNode(i);
    const b = ringNode((i + 8) % RING_NODES);
    write(a[0], a[1], b[0], b[1]);
  }
  for (let i = 0; i < 220; i += 1) {
    const angle = rand() * Math.PI * 2;
    const radius = 1.12 + rand() * 0.1;
    const ax = Math.cos(angle) * 5.1 * radius;
    const ay = Math.sin(angle) * 2.55 * radius;
    const bx = ax + gaussian(rand) * 0.18;
    const by = ay + gaussian(rand) * 0.12;
    write(ax, ay, bx, by);
  }

  return { positions, reveal, segments };
}

/**
 * Weight of every formation at a given film progress. Weights always sum to 1.
 * The field holds a formation through its beat, then morphs over the last
 * `FORMATION_WINDOW` before the next anchor.
 */
export function formationWeights(progress: number): number[] {
  const p = clamp01(progress);
  const last = FORMATION_ANCHORS.length - 1;
  const weights = new Array<number>(last + 1).fill(0);

  for (let i = 0; i < last; i += 1) {
    const end = FORMATION_ANCHORS[i + 1]!;
    if (p < end - FORMATION_WINDOW) break;
    if (p <= end) {
      const t = smoothstep((p - (end - FORMATION_WINDOW)) / FORMATION_WINDOW);
      weights[i] = 1 - t;
      weights[i + 1] = t;
      return weights;
    }
  }

  // Fully formed in one formation: before the first morph, or after the last.
  const index = FORMATION_ANCHORS.findIndex((_anchor, i) => i < last && p < FORMATION_ANCHORS[i + 1]!);
  weights[index === -1 ? last : index] = 1;
  return weights;
}

/** Which beat (0-5) a progress value belongs to. */
export function beatAt(progress: number): number {
  const p = clamp01(progress);
  let beat = 0;
  for (let i = 1; i < FORMATION_ANCHORS.length; i += 1) {
    if (p >= FORMATION_ANCHORS[i]!) beat = i;
  }
  return beat;
}
