import { profile } from "../content/profile";
import { TOOLKIT_STATEMENT } from "../content/featured";

export interface BeatMeta {
  id: "noise" | "triage" | "incident" | "detection" | "toolkit" | "hand-off";
  number: string;
  eyebrow: string;
  headline: string;
  body: string;
  /** Start of the beat, as film progress (0-1). */
  start: number;
}

/**
 * The six beats, in order. `start` matches FORMATION_ANCHORS in
 * src/lib/formations.ts; the scroll conductor maps progress onto this list.
 */
export const BEATS: BeatMeta[] = [
  {
    id: "noise",
    number: "01",
    eyebrow: "Signal",
    headline: profile.name,
    body: profile.valueProposition,
    start: 0,
  },
  {
    id: "triage",
    number: "02",
    eyebrow: "Triage",
    headline: "Four surfaces, one picture.",
    body: "The evidence families I correlate on every case: identity, email, endpoint and cloud.",
    start: 0.15,
  },
  {
    id: "incident",
    number: "03",
    eyebrow: "Incident",
    headline: "Process, not a story.",
    body: "Triage, correlate, contain, root cause, improve — the loop I ran as incident commander for P1/P2 events.",
    start: 0.35,
  },
  {
    id: "detection",
    number: "04",
    eyebrow: "Detection",
    headline: "The query is the evidence.",
    body: "A detection question I ask a tenant when an identity looks wrong, and the query that answers it.",
    start: 0.55,
  },
  {
    id: "toolkit",
    number: "05",
    eyebrow: "Toolkit",
    headline: TOOLKIT_STATEMENT.title,
    body: TOOLKIT_STATEMENT.body,
    start: 0.72,
  },
  {
    id: "hand-off",
    number: "06",
    eyebrow: "Hand-off",
    headline: "The signal is clear.",
    body: "Certifications, recognition and three ways to reach me.",
    start: 0.92,
  },
];
