import type { AppEntry } from "./types";

/** Apps 09-15. Content is hand-written from each sibling BRIEF.md. */
export const APPS_09_15: AppEntry[] = [
  {
    number: "09",
    name: "Windows Event ID Quick Reference",
    slug: "windows-event-reference",
    icon: "BookOpenText",
    group: "core-workbench",
    problem:
      "Look up any Windows event ID and decode its fields without leaving the investigation.",
    audience:
      "Analysts reviewing Windows, Sysmon, PowerShell, RDP or Defender events who need meaning, not just an ID.",
    features: [
      "90+ events with fields, attacker abuse, normal vs suspicious and audit policy",
      "Decoders for logon types, failure codes, Kerberos types and access masks",
      "KQL and SPL for each event plus investigation recipes and cheat sheets",
      "Paste a raw event and get every code decoded inline",
    ],
    privacy:
      "The whole reference ships in the bundle and pasted events are decoded locally. Nothing is looked up online.",
    stack: ["React", "TypeScript", "KQL", "SPL"],
    demoUrl: "./apps/windows-event-reference/",
    sourceUrl: "https://github.com/notraceworm-dev/windows-event-reference",
  },
  {
    number: "10",
    name: "Incident Timeline Builder",
    slug: "incident-timeline-builder",
    icon: "GanttChart",
    group: "incident-response",
    problem:
      "Merge email, EDR, identity and firewall evidence into one normalised UTC attack timeline.",
    audience:
      "Investigators who receive mixed logs with different timestamp formats and time zones and must build the story.",
    features: [
      "Timestamp engine for ISO, RFC 2822, syslog, CLF, epoch and 10+ more formats",
      "Per-source time zones, DST-aware conversion and an unparsed-lines bin",
      "Keyword phase classification with analyst override and entity extraction",
      "50 MB worker parsing, filters, annotations and timeline export into the RCA",
    ],
    privacy:
      "Log files are parsed in a Web Worker on the analyst's machine; no event is ever sent to a server.",
    stack: ["React", "TypeScript", "Web Worker", "Intl time zones"],
    demoUrl: "./apps/incident-timeline-builder/",
    sourceUrl: "https://github.com/notraceworm-dev/incident-timeline-builder",
  },
  {
    number: "11",
    name: "P1/P2 Incident Commander Console",
    slug: "incident-commander-console",
    icon: "RadioTower",
    group: "incident-response",
    problem:
      "Run a major incident from one screen: owners, actions, decisions, SLA clocks and stakeholder updates.",
    audience:
      "Incident commanders and bridge leads who must keep a war room aligned while the clock runs against SLAs.",
    features: [
      "War-room dashboard with workstreams, owners and overdue actions",
      "Append-only event log, decision log and role assignments with timestamps",
      "Update cadence per priority plus acknowledgement and notification SLA clocks",
      "Presentation mode and ready-to-send updates for each audience",
    ],
    privacy:
      "Incident state is stored in the browser only; bridge details and updates are never transmitted by the app.",
    stack: ["React", "TypeScript", "localStorage"],
    demoUrl: "./apps/incident-commander-console/",
    sourceUrl: "https://github.com/notraceworm-dev/incident-commander-console",
  },
  {
    number: "12",
    name: "Ransomware & BEC First-Hour Checklists",
    slug: "first-hour-checklists",
    icon: "Timer",
    group: "incident-response",
    problem:
      "Give a 3 AM analyst a timed, printable first-hour plan that protects evidence and avoids panic mistakes.",
    audience:
      "L1 analysts and duty managers handling the first hour of ransomware, BEC or privileged-account compromise.",
    features: [
      "Six checklists with 0-5, 5-15, 15-30 and 30-60 minute stages",
      "Always-visible DO NOT list, decision points and who-to-call contacts",
      "Run timer with ticked steps, skips, annotations and stage warnings",
      "Print-ready pages for the SOC wall and resumable runs",
    ],
    privacy:
      "Contacts and runs are stored locally; printing happens through the browser's own print dialog.",
    stack: ["React", "TypeScript", "localStorage", "Print CSS"],
    demoUrl: "./apps/first-hour-checklists/",
    sourceUrl: "https://github.com/notraceworm-dev/first-hour-checklists",
  },
  {
    number: "13",
    name: "Lookalike & Typosquat Domain Checker",
    slug: "lookalike-domain-checker",
    icon: "Copy",
    group: "threat-intel-email",
    problem:
      "Find and pre-block the typosquats and homoglyph domains attackers will register against a client.",
    audience:
      "Threat-intel and email-security analysts protecting a brand, and investigators checking an observed domain.",
    features: [
      "14 generation techniques including homoglyphs, bitsquatting and punycode",
      "IDNA/punycode handling tested against known vectors, with the technique recorded",
      "Checks observed domains against protected ones with a similarity explanation",
      "Offline by design: no DNS or WHOIS lookups, only optional external links",
    ],
    privacy:
      "Generation and scoring run entirely in the browser; the protected domain list never leaves the page.",
    stack: ["React", "TypeScript", "IDNA", "Unicode confusables"],
    demoUrl: "./apps/lookalike-domain-checker/",
    sourceUrl: "https://github.com/notraceworm-dev/lookalike-domain-checker",
  },
  {
    number: "14",
    name: "SPF, DKIM & DMARC Checker and Builder",
    slug: "email-auth-record-checker",
    icon: "ShieldCheck",
    group: "threat-intel-email",
    problem:
      "Turn SPF, DKIM and DMARC records into a grade, plain-language fixes and a safe path to p=reject.",
    audience:
      "Email-security analysts and consultants auditing a client's domain before or after a spoofing incident.",
    features: [
      "RFC 7208/6376/7489 validators with severity, RFC reference and a fix",
      "SPF and DMARC builders with a live DNS-lookup meter",
      "DMARC journey planner from p=none through quarantine to reject",
      "Local DMARC aggregate-report parsing; live DNS-over-HTTPS is opt-in and off by default",
    ],
    privacy:
      "Works on pasted records by default. The optional live lookup is the only network call and stays off until enabled.",
    stack: ["React", "TypeScript", "SPF/DKIM/DMARC", "XML"],
    demoUrl: "./apps/email-auth-record-checker/",
    sourceUrl: "https://github.com/notraceworm-dev/email-auth-record-checker",
  },
  {
    number: "15",
    name: "Threat-Intel Digest Reader",
    slug: "threat-intel-digest",
    icon: "Newspaper",
    group: "threat-intel-email",
    problem:
      "Answer 'does this advisory affect my clients, and what do we hunt?' in minutes, not an afternoon.",
    audience:
      "Threat-intel and detection analysts processing CISA, Microsoft, Mandiant, CrowdStrike and CERT-In advisories.",
    features: [
      "Local PDF, HTML, text and STIX 2.1 extraction with false-positive control",
      "CVE/KEV, ATT&CK technique, actor and malware mapping from bundled data",
      "Matches affected products against each client's technology profile",
      "Hunting queries and a short, shareable weekly digest",
    ],
    privacy:
      "PDF text extraction runs locally with a bundled worker; advisories and client profiles are never uploaded.",
    stack: ["React", "TypeScript", "pdfjs-dist", "STIX 2.1"],
    demoUrl: "./apps/threat-intel-digest/",
    sourceUrl: "https://github.com/notraceworm-dev/threat-intel-digest",
  },
];
