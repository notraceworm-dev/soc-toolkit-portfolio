import { EVIDENCE_FAMILIES } from "../../content/film";
import { BEATS } from "../beats";
import { BeatFrame } from "../BeatFrame";

export function TriageBeat() {
  return (
    <BeatFrame meta={BEATS[1]!}>
      <div className="family-grid mt-9">
        {EVIDENCE_FAMILIES.map((family) => (
          <div className="family-card" data-family={family.key} key={family.key}>
            <h3>{family.label}</h3>
            <ul aria-label={`${family.label} tools`}>
              {family.tools.split(" · ").map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted">
        Every case starts by lining up the same four surfaces before drawing a conclusion.
      </p>
    </BeatFrame>
  );
}
