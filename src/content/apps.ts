import { APPS_01_08 } from "./apps-01-08";
import { APPS_09_15 } from "./apps-09-15";
import { APPS_16_21 } from "./apps-16-21";
import type { AppEntry, GroupKey } from "./types";

/**
 * Every SOC Toolkit app, hand-written from the sibling BRIEF.md files.
 * Demo URLs point at the copies produced by `npm run assemble`.
 */
export const APPS: AppEntry[] = [...APPS_01_08, ...APPS_09_15, ...APPS_16_21];

export function findApp(slug: string): AppEntry | undefined {
  return APPS.find((app) => app.slug === slug);
}

export function appsByGroup(group: GroupKey): AppEntry[] {
  return APPS.filter((app) => app.group === group);
}

export function allTags(): string[] {
  return [...new Set(APPS.flatMap((app) => app.stack))].sort((a, b) =>
    a.localeCompare(b, "en", { sensitivity: "base" }),
  );
}
