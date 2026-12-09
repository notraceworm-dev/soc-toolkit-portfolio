import { useEffect, useMemo, useState } from "react";
import type { FormationId } from "../lib/formations";
import {
  QUERY_BOX,
  SPINE_AXIS,
  generateClusterEdges,
  generateFormations,
  generateRingEdges,
} from "../lib/formations";

const WIDTH = 1440;
const HEIGHT = 900;
const SCAN = 0.62;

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

const FAMILY_COLOURS = [
  "var(--color-info)",
  "var(--color-signal)",
  "var(--color-amber)",
  "var(--color-muted)",
] as const;

const toX = (x: number) => ((x + 8) / 16) * WIDTH;
const toY = (y: number) => ((4.5 - y) / 9) * HEIGHT;

interface Dot {
  x: number;
  y: number;
  r: number;
  fill: string;
  opacity: number;
}

/** Static SVG poster for one formation, used for reduced motion, WebGL failure and mobile. */
export function BeatPoster({ id }: { id: FormationId }) {
  const [narrow, setNarrow] = useState(
    () => typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767px)").matches,
  );

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 767px)");
    const onChange = () => setNarrow(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const dots = useMemo<Dot[]>(() => {
    const set = generateFormations(300, SEEDS[id]);
    const positions = set.positions[id];
    const result: Dot[] = [];
    const scanX = QUERY_BOX.x0 + SCAN * (QUERY_BOX.x1 - QUERY_BOX.x0);

    for (let i = 0; i < set.count; i += 1) {
      const x = positions[i * 3] ?? 0;
      const y = positions[i * 3 + 1] ?? 0;
      const kind = set.kinds[i] ?? 0;
      let fill: string = KIND_COLOURS[kind] ?? KIND_COLOURS[0];
      let opacity = kind === 0 ? 0.5 : 0.85;
      let r = kind === 0 ? 1.6 : 2.4;

      if (id === "clusters") {
        fill = FAMILY_COLOURS[set.family[i] ?? 0] ?? FAMILY_COLOURS[0];
        opacity = 0.85;
        r = 2.1;
      } else if (id === "spine") {
        const knot = set.spineKnot[i] === 1;
        fill = knot ? "var(--color-amber)" : "var(--color-muted)";
        opacity = knot ? 1 : 0.38;
        r = knot ? 2.4 : 1.4;
      } else if (id === "query") {
        const matched = set.matched[i] === 1 && x <= scanX;
        fill = matched ? "var(--color-signal)" : "var(--color-faint)";
        opacity = matched ? 0.95 : 0.3;
        r = matched ? 2.4 : 1.3;
      } else if (id === "ring") {
        const node = set.ringNode[i] === 1;
        fill = node ? "var(--color-signal)" : "var(--color-faint)";
        opacity = node ? 0.95 : 0.4;
        r = node ? 2.2 : 1.4;
      }

      result.push({ x: toX(x), y: toY(y), r, fill, opacity });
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

  const scanX = toX(QUERY_BOX.x0 + SCAN * (QUERY_BOX.x1 - QUERY_BOX.x0));

  const renderSvg = (viewBox: string, className: string) => (
    <svg
      className={className}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid slice"
      role="presentation"
    >
      <rect width={WIDTH} height={HEIGHT} fill="transparent" />

      {id === "spine" ? (
        <line
          x1={toX(SPINE_AXIS.x0)}
          y1={toY(SPINE_AXIS.y)}
          x2={toX(SPINE_AXIS.x1)}
          y2={toY(SPINE_AXIS.y)}
          stroke="var(--color-line)"
        />
      ) : null}

      <g
        stroke={id === "ring" ? "var(--color-signal)" : "var(--color-line)"}
        strokeWidth="1"
        opacity={id === "ring" ? "0.35" : "0.55"}
      >
        {lines.map((line, index) => (
          <line key={index} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
        ))}
      </g>

      {id === "query" ? (
        <line
          x1={scanX}
          y1={toY(QUERY_BOX.y0)}
          x2={scanX}
          y2={toY(QUERY_BOX.y1)}
          stroke="var(--color-signal)"
          strokeWidth="1.5"
          opacity="0.85"
        />
      ) : null}

      {id === "point" ? (
        <circle cx={toX(4.6)} cy={toY(0)} r="120" fill="none" stroke="var(--color-line)" />
      ) : null}

      <g>
        {dots.map((dot, index) => (
          <circle
            key={index}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill={dot.fill}
            opacity={dot.opacity}
          />
        ))}
      </g>
    </svg>
  );

  return (
    <div className="beat-poster" aria-hidden="true">
      {renderSvg(narrow ? `720 0 720 ${HEIGHT}` : `0 0 ${WIDTH} ${HEIGHT}`, "beat-poster-svg")}
    </div>
  );
}
