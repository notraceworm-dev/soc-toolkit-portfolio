/**
 * Copy for the home-page film. Every line restates something that already
 * exists in `src/content/*.ts` (profile, experience, skills, apps, featured).
 * No incident narrative, no invented metrics, no personal details beyond the
 * content modules.
 */

export type FamilyKey = "identity" | "email" | "endpoint" | "cloud";

export interface EvidenceFamily {
  key: FamilyKey;
  label: string;
  tools: string;
}

/** Tools come from the skill groups in `skills.ts` and the role achievements. */
export const EVIDENCE_FAMILIES: EvidenceFamily[] = [
  {
    key: "identity",
    label: "Identity",
    tools: "Entra ID · Microsoft 365 · Active Directory",
  },
  {
    key: "email",
    label: "Email",
    tools: "Proofpoint TAP / TRAP / EFD · SPF / DKIM / DMARC",
  },
  {
    key: "endpoint",
    label: "Endpoint",
    tools: "CrowdStrike Falcon · Microsoft Defender XDR · EDR/XDR",
  },
  {
    key: "cloud",
    label: "Cloud",
    tools: "Azure · AWS monitoring · Kubernetes monitoring / RBAC",
  },
];

export interface IncidentStep {
  label: string;
  detail: string;
}

/** The loop described in `experience.ts` (incident command, RCA, improvement). */
export const INCIDENT_PROCESS: IncidentStep[] = [
  {
    label: "Triage",
    detail: "Validated severity and escalated suspicious activity across a 24x7 SOC.",
  },
  {
    label: "Correlate",
    detail: "Correlated SIEM, endpoint, identity, email and cloud evidence.",
  },
  {
    label: "Contain",
    detail: "Ran cross-functional containment as incident commander for P1/P2 events.",
  },
  {
    label: "Root cause",
    detail: "Produced root cause analysis and remediation recommendations for client CISOs.",
  },
  {
    label: "Improve",
    detail: "Turned findings into detections, 25+ playbooks and analyst training.",
  },
];

/**
 * A real KQL fragment against the Microsoft Sentinel SigninLogs table. It is an
 * illustration of the question asked, not an incident or a claim about a client.
 * Columns used: TimeGenerated, ResultType, UserPrincipalName, IPAddress.
 */
export const DETECTION_QUERY = [
  "SigninLogs",
  "| where TimeGenerated > ago(24h)",
  "| where ResultType != 0",
  "| summarize Failures = count() by UserPrincipalName, IPAddress",
  "| where Failures >= 5",
  "| order by Failures desc",
].join("\n");

/** Short readout rows for beat 01, restating the profile highlights. */
export const HOME_READOUT = [
  { value: "7+ yrs", label: "in IT and cybersecurity" },
  { value: "5", label: "concurrent Fortune 500 clients" },
  { value: "25+", label: "SOC playbooks authored" },
  { value: "21", label: "SOC tools built with AI agents" },
] as const;

/** Numbers from `experience[0].achievements[6]` and the profile highlights. */
export const DETECTION_STATS = [
  { value: "25+", label: "SOC playbooks authored" },
  { value: "8+", label: "L1/L2 analysts mentored" },
  { value: "15+", label: "analysts trained" },
] as const;

export const HANDOFF_HEADLINE = "The signal is clear.";
