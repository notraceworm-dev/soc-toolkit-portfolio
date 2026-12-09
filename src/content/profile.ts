import type { Profile } from "./types";

/**
 * PLACEHOLDER CONTENT — replace every value below with your own details.
 * Nothing here describes a real person, employer or client. While
 * `isPlaceholder` is true the site shows a small "demo content" notice.
 */
export const profile: Profile = {
  name: "Your Name",
  title: "Senior SOC Analyst",
  location: "Your City, Country",
  bio: "Senior security operations analyst with experience across managed detection and response, phishing and BEC investigations, detection engineering and incident command. I build small, offline tools that remove repetitive work from the analyst's day and leave a clean audit trail behind.",
  valueProposition:
    "I run investigations end to end and turn what I learn into detections, playbooks and tooling the whole SOC can use.",
  availability: "Open to senior SOC, detection engineering and incident response roles.",
  contacts: {
    email: "you@example.com",
    linkedin: "https://www.linkedin.com/in/your-profile",
    github: "https://github.com/your-username",
  },
  // PLACEHOLDER: replace these numbers with your own, verifiable figures.
  highlights: [
    { value: "6+ yrs", label: "in security operations and incident response" },
    { value: "21", label: "offline analyst tools designed and built" },
    { value: "5", label: "enterprise clients supported concurrently" },
    { value: "40+", label: "detections authored and tuned" },
  ],
  isPlaceholder: true,
};
