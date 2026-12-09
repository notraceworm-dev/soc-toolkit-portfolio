import { experience } from "../../content/experience";
import { INCIDENT_PROCESS } from "../../content/film";
import { BEATS } from "../beats";
import { BeatFrame } from "../BeatFrame";

function shortOrganisation(organisation: string): string {
  return (organisation.split(" (")[0] ?? organisation).replace(" Consulting", "");
}

function shortRole(role: string): string {
  return role.split(" - ")[0] ?? role;
}

export function IncidentBeat() {
  const nodes = [...experience].reverse();

  return (
    <BeatFrame meta={BEATS[2]!}>
      <ol className="process-list mt-9" aria-label="Incident process">
        {INCIDENT_PROCESS.map((step) => (
          <li className="process-step" key={step.label}>
            <div>
              <h3>{step.label}</h3>
              <p>{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>

      <ol className="spine" aria-label="Roles, 2018 to 2025">
        {nodes.map((entry, index) => (
          <li
            className="spine-node"
            key={`${entry.role}-${entry.start}`}
            data-current={index === nodes.length - 1 ? "true" : undefined}
          >
            <time dateTime={entry.start.slice(0, 4)}>{entry.start.slice(0, 4)}</time>
            <strong>{shortOrganisation(entry.organisation)}</strong>
            <span>{shortRole(entry.role)}</span>
          </li>
        ))}
      </ol>
      <p className="spine-caption">2018 → 2025 · four roles</p>
    </BeatFrame>
  );
}
