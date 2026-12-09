import { profile } from "../content/profile";
import { TOOLKIT_STATEMENT } from "../content/featured";

export interface BeatMeta {
  id: "noise" | "triage" | "incident" | "detection" | "toolkit" | "hand-off";
  number: string;
  eyebrow: string;
  headline: string;
  body: string;
  /** Plain-language explanation of the decoration behind this section. */
  caption: string;
}

/**
 * The six beats, in order. The conductor maps the measured section centres to
 * beat positions 0..5; this list only holds copy.
 */
export const BEATS: BeatMeta[] = [
  {
    id: "noise",
    number: "01",
    eyebrow: "Signal",
    headline: profile.name,
    body: profile.valueProposition,
    caption: "Background · raw alerts arriving as noise",
  },
  {
    id: "triage",
    number: "02",
    eyebrow: "Triage",
    headline: "Four surfaces, one picture.",
    body: "The evidence families I correlate on every case: identity, email, endpoint and cloud.",
    caption: "Background · the same alerts grouped by evidence family",
  },
  {
    id: "incident",
    number: "03",
    eyebrow: "Incident",
    headline: "How I run an incident.",
    body: "Triage, correlate, contain, root cause, improve — the loop I ran as incident commander for P1/P2 events.",
    caption: "Background · grouped evidence lined up in time order",
  },
  {
    id: "detection",
    number: "04",
    eyebrow: "Detection",
    headline: "The query is the evidence.",
    body: "A detection question I ask a tenant when an identity looks wrong, and the query that answers it.",
    caption: "Background · the query lights only the matching events",
  },
  {
    id: "toolkit",
    number: "05",
    eyebrow: "Toolkit",
    headline: TOOLKIT_STATEMENT.title,
    body: TOOLKIT_STATEMENT.body,
    caption: "Background · the 21 tools as one connected set",
  },
  {
    id: "hand-off",
    number: "06",
    eyebrow: "Hand-off",
    headline: "The signal is clear.",
    body: "Certifications, recognition and three ways to reach me.",
    caption: "Background · everything resolved to one clear signal",
  },
];
