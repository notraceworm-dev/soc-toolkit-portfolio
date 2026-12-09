import { existsSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { APPS } from "../content/apps";
import { ICONS } from "../components/iconMap";
import { profile } from "../content/profile";
import { skillGroups } from "../content/skills";
import { awards, certifications, experience } from "../content/experience";
import {
  appCollectionIssues,
  appSchema,
  awardSchema,
  certificationSchema,
  experienceSchema,
  profileSchema,
  parseContentList,
  skillGroupSchema,
  validateContent,
} from "./contentSchema";

describe("shipped content", () => {
  it("passes every schema and cross-entry rule", () => {
    const result = validateContent();
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("contains all 21 apps numbered 01 to 21", () => {
    expect(APPS).toHaveLength(21);
    expect(APPS.map((app) => app.number)).toEqual(
      Array.from({ length: 21 }, (_, index) => String(index + 1).padStart(2, "0")),
    );
  });

  it("has unique slugs that match the sibling folder naming pattern", () => {
    const slugs = APPS.map((app) => app.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);

    const here = dirname(fileURLToPath(import.meta.url));
    const parent = resolve(here, "../../..");
    let siblingSlugs: string[];
    try {
      siblingSlugs = readdirSync(parent, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && /^\d{2}-/.test(entry.name))
        .filter((entry) => {
          const slug = entry.name.replace(/^\d{2}-/, "");
          return (
            slug !== "soc-toolkit-portfolio" &&
            !slug.startsWith("portfolio-") &&
            existsSync(resolve(parent, entry.name, "package.json"))
          );
        })
        .map((entry) => entry.name.replace(/^\d{2}-/, ""));
    } catch {
      siblingSlugs = [];
    }
    if (siblingSlugs.length > 0) expect([...slugs].sort()).toEqual([...siblingSlugs].sort());
  });

  it("gives every app a distinct problem, at least three features and a demo URL", () => {
    expect(new Set(APPS.map((app) => app.problem)).size).toBe(21);
    for (const app of APPS) {
      expect(appSchema.safeParse(app).success).toBe(true);
      expect(app.features.length).toBeGreaterThanOrEqual(3);
      expect(app.demoUrl).toBe(`./apps/${app.slug}/`);
      expect(app.sourceUrl).toBe(`https://github.com/notraceworm-dev/${app.slug}`);
      expect(app.icon in ICONS).toBe(true);
      expect(app.problem.toLowerCase()).not.toContain("todo");
    }
  });

  it("ships the owner's real details, with no placeholder left", () => {
    expect(profile.isPlaceholder).toBe(false);
    expect(profile.name).toBe("Ajay Kumar Balam");
    expect(profile.contacts.email).toBe("ajaykumarbalam.soc@gmail.com");
    expect(profileSchema.safeParse(profile).success).toBe(true);
    const { isPlaceholder: _flag, ...details } = profile;
    const text = JSON.stringify({ details, experience, certifications, awards, skillGroups });
    expect(text).not.toMatch(/placeholder|your name|you@example|replace with your own|contoso/i);
  });

  it("accepts an empty GitHub link but rejects a non-https one", () => {
    expect(profileSchema.safeParse({ ...profile, contacts: { ...profile.contacts, github: "" } }).success).toBe(true);
    expect(
      profileSchema.safeParse({ ...profile, contacts: { ...profile.contacts, github: "http://github.com/x" } }).success,
    ).toBe(false);
  });

  it("validates the skills, experience and certifications", () => {
    expect(skillGroups.length).toBeGreaterThanOrEqual(6);
    expect(experience.map((entry) => entry.organisation)).toContain("Accenture");
    expect(certifications.map((cert) => cert.name)).toContain("CompTIA Security+");
    for (const group of skillGroups) expect(skillGroupSchema.safeParse(group).success).toBe(true);
    for (const entry of experience) expect(experienceSchema.safeParse(entry).success).toBe(true);
    for (const cert of certifications) expect(certificationSchema.safeParse(cert).success).toBe(true);
    for (const award of awards) expect(awardSchema.safeParse(award).success).toBe(true);
  });
});

describe("schema rejections", () => {
  const validApp = APPS[0]!;

  it("rejects an uppercase or underscore slug", () => {
    expect(appSchema.safeParse({ ...validApp, slug: "IOC_Extractor" }).success).toBe(false);
  });

  it("rejects too few features", () => {
    expect(appSchema.safeParse({ ...validApp, features: ["one", "two"] }).success).toBe(false);
  });

  it("rejects a demo URL that does not match the slug", () => {
    expect(appSchema.safeParse({ ...validApp, demoUrl: "./apps/other/" }).success).toBe(false);
  });

  it("rejects an unknown group and unknown extra fields", () => {
    expect(appSchema.safeParse({ ...validApp, group: "misc" }).success).toBe(false);
    expect(appSchema.safeParse({ ...validApp, extra: true }).success).toBe(false);
  });

  it("rejects an invalid contact email or non-https profile link", () => {
    const contacts = { ...profile.contacts };
    expect(profileSchema.safeParse({ ...profile, contacts: { ...contacts, email: "not-an-email" } }).success).toBe(
      false,
    );
    expect(
      profileSchema.safeParse({
        ...profile,
        contacts: { ...contacts, linkedin: "http://linkedin.com/in/x" },
      }).success,
    ).toBe(false);
  });

  it("rejects a malformed experience date", () => {
    const entry = experience[0]!;
    expect(experienceSchema.safeParse({ ...entry, start: "2022-13" }).success).toBe(false);
    expect(experienceSchema.safeParse({ ...entry, end: "Someday" }).success).toBe(false);
  });
});

describe("parseContentList", () => {
  it("returns no issues for valid content", () => {
    expect(parseContentList("ok", z.array(z.string()), ["a", "b"])).toEqual([]);
  });

  it("maps issues with the source and the field path", () => {
    const issues = parseContentList("apps", z.array(z.string().min(2)), ["a"]);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.source).toBe("apps");
    expect(issues[0]?.message.startsWith("0:")).toBe(true);
  });

  it("labels root-level issues as (root)", () => {
    const issues = parseContentList("profile", z.string().min(2), "a");
    expect(issues[0]?.message.startsWith("(root):")).toBe(true);
  });
});

describe("appCollectionIssues", () => {
  it("flags duplicates, missing numbers and a wrong count", () => {
    const issues = appCollectionIssues([APPS[0]!, APPS[0]!], 3);
    const messages = issues.map((issue) => issue.message);
    expect(messages).toContain("duplicate slug");
    expect(messages).toContain("duplicate number");
    expect(messages).toContain("missing app number 02");
    expect(messages).toContain("expected 3 apps, found 2");
  });

  it("reports no issues for the shipped set", () => {
    expect(appCollectionIssues(APPS)).toEqual([]);
  });
});
