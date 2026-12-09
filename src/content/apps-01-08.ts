import type { AppEntry } from "./types";

/** Apps 01-08. Content is hand-written from each sibling BRIEF.md. */
export const APPS_01_08: AppEntry[] = [
  {
    number: "01",
    name: "Phishing & Email Header Analyzer",
    slug: "email-header-analyzer",
    icon: "MailSearch",
    group: "threat-intel-email",
    problem:
      "Decode a reported phishing email's real origin, authentication results and dangerous links in seconds.",
    audience:
      "Phishing triage analysts working a reported or user-flagged email who need a ticket-ready verdict, not a header dump.",
    features: [
      "RFC 5322 unfolding, encoded words, address parsing and the full Received chain",
      "SPF, DKIM and DMARC alignment with lookalike-domain and Reply-To checks",
      "Microsoft 365, Google and Proofpoint vendor verdicts decoded into plain language",
      "Link and attachment analysis, defanged IOCs and a ticket summary export",
    ],
    privacy:
      "The .eml is parsed in a Web Worker inside the tab. Attachments are hashed with the local crypto API and nothing is uploaded.",
    stack: ["React", "TypeScript", "Web Worker", "MIME"],
    demoUrl: "./apps/email-header-analyzer/",
    sourceUrl: "https://github.com/notraceworm-dev/email-header-analyzer",
  },
  {
    number: "02",
    name: "IOC Extractor & Converter",
    slug: "ioc-extractor",
    icon: "ScanSearch",
    group: "core-workbench",
    problem:
      "Turn messy reports, alerts and logs into a clean, deduplicated, correctly classified IOC list.",
    audience:
      "Analysts who have a threat report or alert in front of them and need blockable, huntable indicators without false positives.",
    features: [
      "Refanging plus validation for IPs, domains, URLs, hashes, CVEs, ATT&CK IDs and more",
      "Private/reserved and known-benign noise control with explainable tags",
      "STIX 2.1 bundle, Sentinel watchlist, Splunk lookup and CSV/JSON exports",
      "Ready-to-run KQL and SPL hunting queries built from the selected indicators",
    ],
    privacy:
      "Files are read with the browser FileReader, and extraction, hashing and STIX generation all run locally in a Web Worker.",
    stack: ["React", "TypeScript", "Web Worker", "STIX 2.1"],
    demoUrl: "./apps/ioc-extractor/",
    sourceUrl: "https://github.com/notraceworm-dev/ioc-extractor",
  },
  {
    number: "03",
    name: "Incident Report & RCA Generator",
    slug: "incident-report-generator",
    icon: "FileText",
    group: "incident-response",
    problem:
      "Produce a consistent RCA, CISO summary and status updates after every P1/P2 incident.",
    audience:
      "Incident leads and analysts who must brief the client's security team, the CISO and management from the same facts.",
    features: [
      "Structured incident model with dwell time, MTTA, MTTN and MTTC metrics",
      "MITRE ATT&CK kill-chain mapping and a phase-coloured timeline",
      "Full RCA, one-page executive summary and 4 x 3 status-update templates",
      "Redaction toggle, Markdown/HTML export and a clean print-to-PDF layout",
    ],
    privacy:
      "Case data stays in localStorage on the analyst's machine; every report and download is generated in the browser.",
    stack: ["React", "TypeScript", "localStorage", "Print CSS"],
    demoUrl: "./apps/incident-report-generator/",
    sourceUrl: "https://github.com/notraceworm-dev/incident-report-generator",
  },
  {
    number: "04",
    name: "Detection & Hunt Query Library",
    slug: "detection-query-library",
    icon: "LibraryBig",
    group: "core-workbench",
    problem:
      "Find a working, MITRE-mapped KQL or SPL query during an incident instead of digging through wikis.",
    audience:
      "Detection engineers and L2/L3 analysts who need a vetted query fast and want to see where coverage is thin.",
    features: [
      "40+ starter queries with KQL and SPL, false positives, tuning and next steps",
      "Search across titles, tags, technique IDs and inside the query text",
      "ATT&CK coverage heatmap that shows and explains the gaps",
      "Sentinel ARM template and Splunk savedsearches.conf export",
    ],
    privacy:
      "The library lives in IndexedDB and every query, edit and export is handled in the page. No telemetry.",
    stack: ["React", "TypeScript", "KQL", "SPL"],
    demoUrl: "./apps/detection-query-library/",
    sourceUrl: "https://github.com/notraceworm-dev/detection-query-library",
  },
  {
    number: "05",
    name: "Interactive Playbook Runner",
    slug: "playbook-runner",
    icon: "ListChecks",
    group: "incident-response",
    problem:
      "Make analysts actually follow the playbook under pressure and leave a timestamped case log behind.",
    audience:
      "L1 and L2 analysts running a live case, and team leads who want the steps and timings to be reviewable.",
    features: [
      "Six expert playbooks with phases, decision branches and evidence steps",
      "Guided runner with SLA hints, queries, notes and Ctrl+Enter / Ctrl+Z",
      "Required steps cannot be skipped without a reason; path is tracked",
      "Autosaved runs and a clean case log ready for ServiceNow or Jira",
    ],
    privacy:
      "Runs and notes are stored locally in the browser; the case log is only shared when the analyst exports it.",
    stack: ["React", "TypeScript", "localStorage"],
    demoUrl: "./apps/playbook-runner/",
    sourceUrl: "https://github.com/notraceworm-dev/playbook-runner",
  },
  {
    number: "06",
    name: "Shift Handover Board",
    slug: "shift-handover-board",
    icon: "ArrowRightLeft",
    group: "daily-operations",
    problem:
      "Stop open cases, watch items and client actions from falling through the shift change.",
    audience:
      "24x7 SOC analysts and shift leads who need the incoming shift to know exactly what is open and what is due.",
    features: [
      "Status board with drag-and-drop plus a keyboard-accessible move menu",
      "Live due countdowns, overdue flags and stale-item detection",
      "Shift templates including night shifts that cross midnight and DST",
      "One-click handover summary with acknowledgement and searchable history",
    ],
    privacy:
      "The board is stored in localStorage; handover summaries are copied or downloaded, never sent anywhere.",
    stack: ["React", "TypeScript", "localStorage", "Intl time zones"],
    demoUrl: "./apps/shift-handover-board/",
    sourceUrl: "https://github.com/notraceworm-dev/shift-handover-board",
  },
  {
    number: "07",
    name: "Alert Triage Assistant",
    slug: "alert-triage-assistant",
    icon: "Siren",
    group: "daily-operations",
    problem:
      "Give every alert a consistent triage path, ready queries and a defensible escalation note.",
    audience:
      "L1/L2 analysts facing alerts from Sentinel, Defender, CrowdStrike, Splunk ES or Proofpoint TAP.",
    features: [
      "Auto-detects six alert formats and normalises the entities",
      "15+ alert-specific guides with questions, TP/FP indicators and containment",
      "Evidence queries filled with the alert's own users, hosts, IPs and hashes",
      "Suggested disposition with reasoning, override and escalation/closure notes",
    ],
    privacy:
      "Alert text is parsed in the page and triage history is local; no AI service and no network calls.",
    stack: ["React", "TypeScript", "KQL", "SPL"],
    demoUrl: "./apps/alert-triage-assistant/",
    sourceUrl: "https://github.com/notraceworm-dev/alert-triage-assistant",
  },
  {
    number: "08",
    name: "Sign-in Log Analyzer",
    slug: "signin-log-analyzer",
    icon: "Fingerprint",
    group: "daily-operations",
    problem:
      "Read a 100 MB sign-in export and find impossible travel, MFA fatigue and password spray quickly.",
    audience:
      "Account-compromise investigators who have an Entra ID, Okta or generic CSV export and a user to explain.",
    features: [
      "Five input formats plus a saved column-mapping dialog for generic CSV",
      "Web Worker parsing with progress, skipped-row reporting and a per-user timeline",
      "Configurable detections with trusted-IP and VPN-aware handling",
      "Map, session drill-down and exportable investigation findings",
    ],
    privacy:
      "Exports are parsed in a Web Worker and kept in memory; the logs never leave the analyst's browser.",
    stack: ["React", "TypeScript", "Web Worker", "CSV"],
    demoUrl: "./apps/signin-log-analyzer/",
    sourceUrl: "https://github.com/notraceworm-dev/signin-log-analyzer",
  },
];
