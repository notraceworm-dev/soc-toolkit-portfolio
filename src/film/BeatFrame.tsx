import type { ReactNode } from "react";
import type { BeatMeta } from "./beats";
import type { FormationId } from "../lib/formations";
import { BeatPoster } from "./BeatPoster";

const POSTER_FOR: Record<BeatMeta["id"], FormationId> = {
  noise: "noise",
  triage: "clusters",
  incident: "spine",
  detection: "query",
  toolkit: "ring",
  "hand-off": "point",
};

export function BeatFrame({
  meta,
  headingLevel = 2,
  variant = "lg",
  children,
}: {
  meta: BeatMeta;
  headingLevel?: 1 | 2;
  variant?: "xl" | "lg";
  children?: ReactNode;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const headingId = `beat-${meta.id}-heading`;
  return (
    <section id={`beat-${meta.id}`} className="beat" aria-labelledby={headingId}>
      <BeatPoster id={POSTER_FOR[meta.id]} />
      <div className="beat-scrim" aria-hidden="true" />
      <div className="beat-inner">
        <div className="beat-copy">
          <div className="beat-meta">
            <p className="eyebrow">
              {meta.number} / {meta.eyebrow}
            </p>
          </div>
          <Heading id={headingId} className={variant === "xl" ? "display-xl" : "display-lg"}>
            {meta.headline}
          </Heading>
          <p className="lead mt-5 max-w-2xl">{meta.body}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
