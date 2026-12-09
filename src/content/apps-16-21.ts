import type { AppEntry } from "./types";

/** Apps 16-21. Content is hand-written from each sibling BRIEF.md. */
export const APPS_16_21: AppEntry[] = [
  {
    number: "16",
    name: "Multi-Client SOC Dashboard",
    slug: "multi-client-soc-dashboard",
    icon: "LayoutDashboard",
    group: "mssp-client",
    problem:
      "See each MSSP client's tools, contacts, log-source health and SLA deadlines in under ten seconds.",
    audience:
      "MSSP analysts juggling five or more enterprise clients who need the right console and the right phone number fast.",
    features: [
      "Client cards with the SIEM, consoles, tools and login destinations",
      "Log-source health and silent-source warnings per client",
      "P1 call tree with escalation order and SLA countdowns",
      "Fast search across clients, tools, contacts and alerts",
    ],
    privacy:
      "Client profiles and contacts are stored locally in the browser; no credentials are collected or transmitted.",
    stack: ["React", "TypeScript", "localStorage"],
    demoUrl: "./apps/multi-client-soc-dashboard/",
    sourceUrl: "https://github.com/notraceworm-dev/multi-client-soc-dashboard",
  },
  {
    number: "17",
    name: "Log Source Onboarding Tracker",
    slug: "log-onboarding-tracker",
    icon: "PlugZap",
    group: "mssp-client",
    problem:
      "Track every log source from request to validated and prove when monitoring is actually ready.",
    audience:
      "Onboarding engineers and SOC managers bringing a new client onto Sentinel or Splunk.",
    features: [
      "Bundled onboarding templates for M365 E5, hybrid Splunk and cloud-native SaaS",
      "Eight-stage pipeline per source with owners, blockers and dates",
      "Detection coverage computed only from validated sources",
      "Readiness report for the client and the SOC manager",
    ],
    privacy:
      "All onboarding data is kept in the browser; the readiness report is exported as a local file.",
    stack: ["React", "TypeScript", "zod", "localStorage"],
    demoUrl: "./apps/log-onboarding-tracker/",
    sourceUrl: "https://github.com/notraceworm-dev/log-onboarding-tracker",
  },
  {
    number: "18",
    name: "SOC SLA & Metrics Report Generator",
    slug: "soc-metrics-report",
    icon: "ChartColumn",
    group: "mssp-client",
    problem:
      "Compute MTTD, MTTA and MTTR correctly from raw case exports and publish the monthly service review.",
    audience:
      "MSSP service managers and SOC leads who currently rebuild the monthly client report by hand in Excel.",
    features: [
      "ServiceNow, Jira, Sentinel and generic CSV/XLSX import with column mapping",
      "Mean, median and P90 per severity with excluded cases listed as data-quality issues",
      "SLA compliance, true/false-positive rates and top attack types",
      "Polished, chart-rich monthly report with stated metric definitions",
    ],
    privacy:
      "Case exports are parsed in the browser; the report is generated and downloaded locally.",
    stack: ["React", "TypeScript", "XLSX", "Charts"],
    demoUrl: "./apps/soc-metrics-report/",
    sourceUrl: "https://github.com/notraceworm-dev/soc-metrics-report",
  },
  {
    number: "19",
    name: "Audit Evidence Organizer (PCI DSS & SOC 2)",
    slug: "audit-evidence-organizer",
    icon: "FolderCheck",
    group: "mssp-client",
    problem:
      "Keep PCI DSS and SOC 2 evidence attached to controls and hand the auditor one indexed package.",
    audience:
      "Security and compliance teams preparing for an audit who are tired of chasing screenshots the week before.",
    features: [
      "60+ PCI DSS v4.0.1 requirements and 40+ SOC 2 criteria with cross-mapping",
      "Evidence stored in IndexedDB as blobs with SHA-256 and period covered",
      "Storage meter, persistent-storage request and previews",
      "ZIP evidence package with an index for the auditor",
    ],
    privacy:
      "Files are stored in the browser's IndexedDB with a locally computed hash and are never uploaded.",
    stack: ["React", "TypeScript", "IndexedDB", "crypto.subtle"],
    demoUrl: "./apps/audit-evidence-organizer/",
    sourceUrl: "https://github.com/notraceworm-dev/audit-evidence-organizer",
  },
  {
    number: "20",
    name: "SOC Analyst Training Simulator",
    slug: "soc-training-simulator",
    icon: "GraduationCap",
    group: "team-mentoring",
    problem:
      "Let junior analysts practise realistic investigations and get scored, explained feedback offline.",
    audience:
      "New L1/L2 analysts and the seniors mentoring them, without needing a lab or a live tenant.",
    features: [
      "Ten scenarios built from realistic fictional logs and alerts",
      "Find-the-evidence, indicator and timeline-ordering tasks",
      "Hints that cost points and feedback that explains why an answer was wrong",
      "Scored debrief with references back to the evidence",
    ],
    privacy:
      "Scenarios ship with the app and progress stays local; training never touches a real tenant.",
    stack: ["React", "TypeScript", "zod"],
    demoUrl: "./apps/soc-training-simulator/",
    sourceUrl: "https://github.com/notraceworm-dev/soc-training-simulator",
  },
  {
    number: "21",
    name: "SOC Interview Question Bank",
    slug: "soc-interview-bank",
    icon: "MessagesSquare",
    group: "team-mentoring",
    problem:
      "Run structured SOC interviews and prepare for them from the same 180-question bank.",
    audience:
      "Hiring managers who need consistent scoring, and analysts preparing for L1-L3 interviews.",
    features: [
      "180+ questions with model answers, key points, follow-ups and red flags",
      "Flashcards with a tested SM-2 spaced-repetition schedule",
      "Timed mock interviews with a balanced question mix",
      "Interview kit with a scored sheet, candidate comparison and CSV/print export",
    ],
    privacy:
      "Practice progress and candidate sessions are stored locally; no answer or score is sent anywhere.",
    stack: ["React", "TypeScript", "SM-2", "localStorage"],
    demoUrl: "./apps/soc-interview-bank/",
    sourceUrl: "https://github.com/notraceworm-dev/soc-interview-bank",
  },
];
