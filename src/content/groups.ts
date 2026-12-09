import type { GroupKey } from "./types";

export interface GroupDefinition {
  key: GroupKey;
  label: string;
  description: string;
}

/** Order here drives the order of groups on the home page and toolkit filters. */
export const GROUPS: GroupDefinition[] = [
  {
    key: "core-workbench",
    label: "Core Workbench",
    description: "The everyday reference and conversion tools an analyst keeps open all shift.",
  },
  {
    key: "daily-operations",
    label: "Daily operations",
    description: "Triage, sign-in review and the shift handover that keeps a 24x7 SOC honest.",
  },
  {
    key: "incident-response",
    label: "Incident response",
    description: "From the first hour to the RCA: playbooks, timelines, command and reporting.",
  },
  {
    key: "threat-intel-email",
    label: "Threat intel & email security",
    description:
      "Phishing forensics, email authentication, lookalike domains and advisory digestion.",
  },
  {
    key: "mssp-client",
    label: "MSSP & client management",
    description: "Multi-client visibility, onboarding, service reporting and audit evidence.",
  },
  {
    key: "team-mentoring",
    label: "Team & mentoring",
    description: "Training scenarios and a structured interview bank for growing the team.",
  },
];

export function groupLabel(key: GroupKey): string {
  return GROUPS.find((group) => group.key === key)?.label ?? key;
}

const SHORT_LABELS: Record<GroupKey, string> = {
  "core-workbench": "Core",
  "daily-operations": "Ops",
  "incident-response": "IR",
  "threat-intel-email": "Email",
  "mssp-client": "MSSP",
  "team-mentoring": "Team",
};

/** Compact label for dense lists; the full label stays available to assistive tech. */
export function groupShortLabel(key: GroupKey): string {
  return SHORT_LABELS[key];
}
