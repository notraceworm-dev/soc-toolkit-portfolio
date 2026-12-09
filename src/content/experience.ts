import type { Award, Certification, ExperienceEntry } from "./types";

/**
 * PLACEHOLDER — replace with your own role. Keep the shape and the site updates.
 * Nothing here describes a real employer, client or person.
 */
export const experience: ExperienceEntry[] = [
  {
    role: "Senior SOC Analyst — replace with your own",
    organisation: "Contoso Managed Security (fictional example)",
    location: "Remote / Your City",
    start: "2022-01",
    end: "Present",
    summary:
      "Technical lead for a pod of five analysts covering identity, email and endpoint investigations for enterprise clients. Placeholder text: replace with your own responsibilities and outcomes.",
    achievements: [
      "Led the response to multi-stage BEC and account-takeover cases, from triage through client recovery.",
      "Authored and tuned detections across Microsoft Sentinel and Splunk, cutting repeat false positives.",
      "Built offline analyst tooling and playbooks now used across the shift.",
      "Mentored L1 analysts through structured case reviews and interview preparation.",
    ],
    tags: ["Incident response", "Detection engineering", "Mentoring"],
  },
];

/** PLACEHOLDER — one example certification; replace with your own. */
export const certifications: Certification[] = [
  {
    name: "Microsoft Certified: Security Operations Analyst Associate (SC-200)",
    issuer: "Microsoft (placeholder example)",
    year: "2023",
    note: "Replace with your own certification, issuer and year.",
  },
];

/** PLACEHOLDER — replace or remove. Kept as a structure the owner can fill. */
export const awards: Award[] = [
  {
    name: "Analyst of the Year (placeholder example)",
    issuer: "Contoso Managed Security (fictional example)",
    year: "2023",
    note: "Replace with your own award, or remove this entry.",
  },
];
