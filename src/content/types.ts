export const GROUP_KEYS = [
  "core-workbench",
  "daily-operations",
  "incident-response",
  "threat-intel-email",
  "mssp-client",
  "team-mentoring",
] as const;

export type GroupKey = (typeof GROUP_KEYS)[number];

export interface AppEntry {
  /** Two-digit toolkit number, for example "01". */
  number: string;
  name: string;
  slug: string;
  /** lucide-react export name. */
  icon: string;
  group: GroupKey;
  /** One-line problem statement used on cards. */
  problem: string;
  /** Who uses it and when, shown on the app detail page. */
  audience: string;
  features: string[];
  /** Short, honest statement of how the app keeps data local. */
  privacy: string;
  stack: string[];
  demoUrl: string;
  sourceUrl: string;
}

export interface Highlight {
  value: string;
  label: string;
}

export interface ContactLinks {
  email: string;
  linkedin: string;
  github: string;
}

export interface Profile {
  name: string;
  title: string;
  location: string;
  bio: string;
  valueProposition: string;
  availability: string;
  contacts: ContactLinks;
  highlights: Highlight[];
  /** True while the shipped placeholder content has not been replaced. */
  isPlaceholder: boolean;
}

export interface SkillGroup {
  name: string;
  summary: string;
  skills: string[];
}

export interface ExperienceEntry {
  role: string;
  organisation: string;
  location: string;
  start: string;
  end: string;
  summary: string;
  achievements: string[];
  tags: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  /** Four-digit year, when known. */
  year?: string;
  note?: string;
}

export interface Award {
  name: string;
  issuer: string;
  /** Four-digit year, when known. */
  year?: string;
  note?: string;
}
