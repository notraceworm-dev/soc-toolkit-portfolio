import type { SkillGroup } from "./types";

/**
 * PLACEHOLDER GROUPINGS — typical of a senior SOC analyst. Review, prune and
 * reword everything here before publishing; do not claim a tool you have not used.
 */
export const skillGroups: SkillGroup[] = [
  {
    name: "SIEM & detection",
    summary: "Writing, tuning and explaining detections that survive contact with production.",
    skills: [
      "Microsoft Sentinel",
      "KQL",
      "Splunk Enterprise Security",
      "SPL",
      "Microsoft Defender XDR",
      "Detection as code",
      "Alert tuning",
    ],
  },
  {
    name: "Incident response & EDR",
    summary: "Running cases from triage to containment and writing the record afterwards.",
    skills: [
      "CrowdStrike Falcon",
      "Microsoft Defender for Endpoint",
      "NIST SP 800-61",
      "Evidence handling",
      "Containment and eradication",
      "Incident command",
    ],
  },
  {
    name: "Email security",
    summary: "Phishing and BEC forensics, authentication and the controls that stop the next one.",
    skills: [
      "Proofpoint",
      "Microsoft Defender for Office 365",
      "SPF / DKIM / DMARC",
      "Header forensics",
      "URL defence bypass",
      "BEC investigation",
    ],
  },
  {
    name: "Cloud & identity",
    summary: "Following identities and control-plane activity across cloud tenants.",
    skills: [
      "Microsoft Entra ID",
      "Conditional Access",
      "Azure",
      "AWS CloudTrail",
      "Okta",
      "OAuth consent abuse",
      "MFA and session hygiene",
    ],
  },
  {
    name: "Network & governance",
    summary: "Network evidence, ATT&CK mapping and the frameworks audits ask about.",
    skills: [
      "Palo Alto PAN-OS",
      "Proxy and DNS logs",
      "MITRE ATT&CK",
      "PCI DSS",
      "SOC 2",
      "Cyber kill chain",
      "Threat hunting",
    ],
  },
  {
    name: "Scripting & automation",
    summary: "Small tools that remove repetitive work without adding risk.",
    skills: ["Python", "PowerShell", "TypeScript", "REST APIs", "SOAR playbooks", "Regex", "Git"],
  },
  {
    name: "AI in security operations",
    summary: "Using models where they help, with data-handling rules that hold up.",
    skills: [
      "Prompt design for triage",
      "Local / offline analysis",
      "Detection content review",
      "Data classification",
      "Hallucination checks",
    ],
  },
];
