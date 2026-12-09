import type { Profile } from "./types";

/**
 * Owner details, taken from the owner's resume. Edit here; the whole site updates.
 * If `github` is set to an empty string, the GitHub button and contact card are hidden.
 */
export const profile: Profile = {
  name: "Ajay Kumar Balam",
  title: "Senior SOC Analyst",
  location: "Visakhapatnam, India",
  bio: "Senior SOC analyst with 7+ years in IT and cybersecurity, including 5+ years in enterprise and MSSP SOC operations. I have led P1/P2 incident response, containment coordination and root cause analysis, and I work across threat hunting, detection tuning, SIEM onboarding and email security for financial services, healthcare and technology clients, combining endpoint, identity, email and cloud evidence to investigate threats and guide remediation. I also designed and delivered the 21-tool SOC Toolkit with AI coding agents.",
  valueProposition:
    "I run investigations end to end and turn what I learn into detections, playbooks and tooling the whole SOC can use.",
  availability:
    "Available to join immediately. Open to senior SOC analyst, incident response and detection engineering roles.",
  contacts: {
    email: "ajaykumarbalam.soc@gmail.com",
    linkedin: "https://www.linkedin.com/in/ajay-kumar-balam",
    github: "https://github.com/notraceworm-dev",
  },
  highlights: [
    { value: "7+ yrs", label: "in IT and cybersecurity, 5+ in enterprise and MSSP SOC operations" },
    { value: "5", label: "concurrent Fortune 500 clients supported" },
    { value: "25+", label: "SOC playbooks authored" },
    { value: "21", label: "SOC tools designed and delivered with AI coding agents" },
  ],
  isPlaceholder: false,
};
