import { DETECTION_QUERY, DETECTION_STATS } from "../../content/film";
import { CopyButton } from "../../components/CopyButton";
import { BEATS } from "../beats";
import { BeatFrame } from "../BeatFrame";

export function DetectionBeat() {
  return (
    <BeatFrame meta={BEATS[3]!}>
      <div className="mt-9">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="readout-label">KQL · Microsoft Sentinel · SigninLogs</p>
          <CopyButton
            value={DETECTION_QUERY}
            label="Copy query"
            buttonText="Copy query"
            className="btn !px-2.5 !py-1 text-signal"
          />
        </div>
        <pre className="query-block" aria-label="Detection query">
          <code>{DETECTION_QUERY}</code>
        </pre>
      </div>

      <div className="stat-row mt-8">
        {DETECTION_STATS.map((stat) => (
          <div className="stat" key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </BeatFrame>
  );
}
