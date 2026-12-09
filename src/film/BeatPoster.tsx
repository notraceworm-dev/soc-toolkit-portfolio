import { useMemo } from "react";
import type { FormationId } from "../lib/formations";
import {
  generateClusterEdges,
  generateFormations,
  generateRingEdges,
} from "../lib/formations";

const WIDTH = 1440;
const HEIGHT = 900;

const SEEDS: Record<FormationId, number> = {
  noise: 0x101,
  clusters: 0x202,
  spine: 0x303,
  query: 0x404,
  ring: 0x505,
  point: 0x606,
};

const KIND_COLOURS = [
  "var(--color-faint)",
  "var(--color-signal)",
  "var(--color-info)",
  "var(--color-amber)",
  "var(--color-critical)",
] as const;

const KIND_OPACITY = [0.5, 0.9, 0.75, 0.8, 0.7] as const;

const toX = (x: number) => ((x + 8) / 16) * WIDTH;
const toY = (y: number) => ((4.5 - y) / 9) * HEIGHT;

interface Dot {
  x: number;
  y: number;
  kind: number;
  r: number;
}

/** Static SVG poster for one formation, used for reduced motion and WebGL failure. */
export function BeatPoster({ id }: { id: FormationId }) {
  const dots = useMemo<Dot[]>(() => {
    const set = generateFormations(260, SEEDS[id]);
    const array = set.positions[id];
    const result: Dot[] = [];
    for (let i = 0; i < set.count; i += 1) {
      const kind = set.kinds[i] ?? 0;
      result.push({
        x: toX(array[i * 3] ?? 0),
        y: toY(array[i * 3 + 1] ?? 0),
        kind,
        r: kind === 0 ? 1.6 : 2.4,
      });
    }
    return result;
  }, [id]);

  const lines = useMemo(() => {
    if (id !== "clusters" && id !== "ring") return [];
    const edges = id === "clusters" ? generateClusterEdges(70, 0x707) : generateRingEdges(0x808);
    const result: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let i = 0; i < edges.segments; i += 1) {
      const o = i * 6;
      result.push({
        x1: toX(edges.positions[o] ?? 0),
        y1: toY(edges.positions[o + 1] ?? 0),
        x2: toX(edges.positions[o + 3] ?? 0),
        y2: toY(edges.positions[o + 4] ?? 0),
      });
    }
    return result;
  }, [id]);

  return (
    <div className="beat-poster" aria-hidden="true">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice" role="presentation">
        <rect width={WIDTH} height={HEIGHT} fill="transparent" />
        <g stroke="var(--color-line)" strokeWidth="1" opacity="0.55">
          {lines.map((line, index) => (
            <line key={index} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
          ))}
        </g>
        {id === "point" ? (
          <g>
            <circle cx={WIDTH / 2} cy={HEIGHT / 2} r="120" fill="none" stroke="var(--color-line)" />
            <circle cx={WIDTH / 2} cy={HEIGHT / 2} r="4" fill="var(--color-signal)" opacity="0.85" />
          </g>
        ) : null}
        <g>
          {dots.map((dot, index) => (
            <circle
              key={index}
              cx={dot.x}
              cy={dot.y}
              r={dot.r}
              fill={KIND_COLOURS[dot.kind] ?? KIND_COLOURS[0]}
              opacity={KIND_OPACITY[dot.kind] ?? KIND_OPACITY[0]}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
