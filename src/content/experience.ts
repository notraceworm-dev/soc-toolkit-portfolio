import type { Award, Certification, ExperienceEntry } from "./types";

/** Roles, newest first, taken from the owner's resume. */
export const experience: ExperienceEntry[] = [
  {
    role: "Senior Analyst - Security Operations Center",
    organisation: "MorganFranklin Consulting (contract via Vaco / Zfinity Global LLP)",
    location: "Remote",
    start: "2023-06",
    end: "2025-09",
    summary:
      "Delivered SOC services to five concurrent Fortune 500 clients across banking and financial services, credit, healthcare and technology, prioritising cases against each client's escalation requirements.",
    achievements: [
      "Served as incident commander for P1/P2 events: on-call rotations, investigation, cross-functional containment, remediation handoff and senior stakeholder updates.",
      "Investigated phishing/BEC, malware, account compromise, persistence, lateral movement and potential exfiltration by correlating SIEM, endpoint, identity, email and cloud evidence.",
      "Developed and tuned KQL/SPL investigations, SIEM use cases and correlation searches; proactive threat hunts uncovered previously undetected suspicious activity.",
      "Facilitated Microsoft Sentinel and Splunk client onboarding, validating log-source integration, parsing, detection coverage and monitoring readiness.",
      "Administered Proofpoint TAP, TRAP and EFD; investigated malicious email campaigns and managed SPF, DKIM, DMARC and email security policies.",
      "Coordinated vulnerability remediation follow-up and PCI DSS / SOC 2 audit evidence; supported SOAR playbooks, integrations and IOC enrichment.",
      "Authored 25+ SOC playbooks, mentored 8+ L1/L2 analysts and trained 15+; delivered incident RCAs and remediation recommendations to client CISOs.",
    ],
    tags: ["Incident command", "MSSP", "Threat hunting", "Sentinel & Splunk", "Proofpoint", "Mentoring"],
  },
  {
    role: "SOC Analyst L2",
    organisation: "Accenture",
    location: "Bengaluru, India",
    start: "2021-06",
    end: "2023-01",
    summary:
      "Analysed 50-60 security alerts daily and handled 300+ incidents monthly across enterprise and banking/financial services environments, including phishing, malware and unauthorised access.",
    achievements: [
      "Examined 50+ phishing cases and campaigns monthly using email headers, malicious URLs, attachments, threat intelligence and Microsoft 365 security telemetry.",
      "Developed KQL queries for malicious URL clicks, suspicious inbox rules, sharing anomalies and persistence, correlating Microsoft Sentinel, endpoint and identity evidence.",
      "Built and tuned lateral-movement detection rules using Windows Event Logs and network telemetry, improving SIEM correlation and investigation playbooks.",
      "Documented evidence and containment recommendations, contributed to tabletop exercises and mentored 5+ junior analysts.",
    ],
    tags: ["Phishing", "KQL", "Microsoft Sentinel", "Detection engineering"],
  },
  {
    role: "Security Analyst (SOC L1)",
    organisation: "Quess Corp",
    location: "Hyderabad, India",
    start: "2020-04",
    end: "2021-06",
    summary:
      "Monitored and triaged 200-300 security alerts daily in a 24x7 SOC, validating severity and escalating suspicious activity using SIEM, endpoint and network telemetry.",
    achievements: [
      "Performed initial investigations of phishing, malware, unusual authentication and network anomalies using Windows logs, firewall events, IOCs and threat intelligence.",
      "Recorded investigation evidence, incident classification and escalation details in case tickets, following SOC playbooks and shift handover procedures.",
    ],
    tags: ["24x7 SOC", "Alert triage", "Escalation"],
  },
  {
    role: "IT Support Engineer",
    organisation: "Quess Corp",
    location: "Hyderabad, India",
    start: "2018-01",
    end: "2020-03",
    summary:
      "Resolved 40-50 IT service tickets daily for 500+ users, troubleshooting Windows devices, applications, account access, VPN and connectivity issues.",
    achievements: [
      "Maintained 300+ endpoints with software deployment, patching, security updates and access troubleshooting.",
      "Coordinated complex incidents with infrastructure and security teams.",
    ],
    tags: ["Endpoint support", "Patching", "Windows"],
  },
];

/** Certifications from the owner's resume (years not listed there, so not shown). */
export const certifications: Certification[] = [
  { name: "Microsoft Certified: Security Operations Analyst Associate (SC-200)", issuer: "Microsoft" },
  { name: "Microsoft Certified: Azure Fundamentals (AZ-900)", issuer: "Microsoft" },
  { name: "CompTIA Security+", issuer: "CompTIA" },
];

/** Awards from the owner's resume. */
export const awards: Award[] = [
  {
    name: "Vaco Star of the Year Award",
    issuer: "Vaco",
    year: "2024",
    note: "MorganFranklin Consulting engagement",
  },
  {
    name: "APAC Support Star Award",
    issuer: "MFZ Partnership, Cyber Fusion Center",
    year: "2025",
    note: "May 2025",
  },
];
