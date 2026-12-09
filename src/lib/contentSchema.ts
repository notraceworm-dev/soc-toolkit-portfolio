import { z } from "zod";
import { GROUP_KEYS } from "../content/types";
import type { AppEntry, Award, Certification, ExperienceEntry, Profile, SkillGroup } from "../content/types";
import { APPS } from "../content/apps";
import { profile } from "../content/profile";
import { skillGroups } from "../content/skills";
import { awards, certifications, experience } from "../content/experience";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const NUMBER_PATTERN = /^[0-9]{2}$/;

const nonEmpty = z.string().trim().min(1);

export const appSchema = z
  .object({
    number: z.string().regex(NUMBER_PATTERN, "must be two digits"),
    name: nonEmpty,
    slug: z.string().regex(SLUG_PATTERN, "must be a lowercase hyphenated slug"),
    icon: nonEmpty,
    group: z.enum(GROUP_KEYS),
    problem: z.string().min(20, "problem statement is too short"),
    audience: z.string().min(20, "audience text is too short"),
    features: z.array(z.string().min(5)).min(3, "at least three features").max(6),
    privacy: z.string().min(20),
    stack: z.array(nonEmpty).min(2),
    demoUrl: nonEmpty,
    sourceUrl: nonEmpty,
  })
  .strict()
  .refine((app) => app.demoUrl === `./apps/${app.slug}/`, {
    message: "demoUrl must be ./apps/<slug>/",
    path: ["demoUrl"],
  })
  .refine((app) => app.sourceUrl === "#" || /^https:\/\//.test(app.sourceUrl), {
    message: "sourceUrl must be a placeholder (#) or https URL",
    path: ["sourceUrl"],
  });

export const highlightSchema = z.object({
  value: z.string().trim().min(1),
  label: z.string().trim().min(1),
});

export const profileSchema = z
  .object({
    name: nonEmpty,
    title: nonEmpty,
    location: nonEmpty,
    bio: z.string().min(40),
    valueProposition: z.string().min(20),
    availability: nonEmpty,
    contacts: z.object({
      email: z.string().email(),
      linkedin: z.url().startsWith("https://"),
      // Empty until the owner has a public GitHub profile; the GitHub links are then hidden.
    github: z.union([z.literal(""), z.url().startsWith("https://")]),
    }),
    highlights: z.array(highlightSchema).min(1).max(6),
    isPlaceholder: z.boolean(),
  })
  .strict();

export const skillGroupSchema = z
  .object({
    name: nonEmpty,
    summary: nonEmpty,
    skills: z.array(nonEmpty).min(2),
  })
  .strict();

export const experienceSchema = z
  .object({
    role: nonEmpty,
    organisation: nonEmpty,
    location: nonEmpty,
    start: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "start must be YYYY-MM"),
    end: z.union([z.literal("Present"), z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "end must be YYYY-MM or Present")]),
    summary: z.string().min(20),
    achievements: z.array(z.string().min(5)).min(1),
    tags: z.array(nonEmpty).min(1),
  })
  .strict();

export const certificationSchema = z
  .object({
    name: nonEmpty,
    issuer: nonEmpty,
    year: z.string().regex(/^\d{4}$/).optional(),
    note: z.string().optional(),
  })
  .strict();

export const awardSchema = certificationSchema;

export interface ContentIssue {
  source: string;
  message: string;
}

export function parseContentList<T>(source: string, schema: z.ZodType<T>, value: unknown): ContentIssue[] {
  const result = schema.safeParse(value);
  if (result.success) return [];
  return result.error.issues.map((issue) => ({
    source,
    message: `${issue.path.join(".") || "(root)"}: ${issue.message}`,
  }));
}

/** Cross-entry rules the single-object schemas cannot express. */
export function appCollectionIssues(apps: AppEntry[], expectedCount = 21): ContentIssue[] {
  const issues: ContentIssue[] = [];
  if (apps.length !== expectedCount) {
    issues.push({ source: "apps", message: `expected ${expectedCount} apps, found ${apps.length}` });
  }
  const seenSlugs = new Set<string>();
  const seenNumbers = new Set<string>();
  for (const app of apps) {
    if (seenSlugs.has(app.slug)) issues.push({ source: app.slug, message: "duplicate slug" });
    if (seenNumbers.has(app.number)) issues.push({ source: app.slug, message: "duplicate number" });
    seenSlugs.add(app.slug);
    seenNumbers.add(app.number);
  }
  for (let index = 1; index <= expectedCount; index += 1) {
    const number = String(index).padStart(2, "0");
    if (!seenNumbers.has(number)) {
      issues.push({ source: "apps", message: `missing app number ${number}` });
    }
  }
  return issues;
}

export interface ContentValidation {
  ok: boolean;
  issues: ContentIssue[];
}

/** Validates every content export. Used by tests and by `npm run check` style CI. */
export function validateContent(): ContentValidation {
  const issues: ContentIssue[] = [
    ...parseContentList("profile", profileSchema, profile),
    ...parseContentList("skills", z.array(skillGroupSchema), skillGroups),
    ...parseContentList("experience", z.array(experienceSchema), experience),
    ...parseContentList("certifications", z.array(certificationSchema), certifications),
    ...parseContentList("awards", z.array(awardSchema), awards),
    ...parseContentList("apps", z.array(appSchema), APPS),
    ...appCollectionIssues(APPS),
  ];
  return { ok: issues.length === 0, issues };
}

export const content: {
  profile: Profile;
  apps: AppEntry[];
  skills: SkillGroup[];
  experience: ExperienceEntry[];
  certifications: Certification[];
  awards: Award[];
} = { profile, apps: APPS, skills: skillGroups, experience, certifications, awards };

export type { ExperienceEntry, Profile, SkillGroup, Certification, Award };
