import type { AppEntry, GroupKey } from "../content/types";
import { GROUP_KEYS } from "../content/types";

export interface FilterState {
  query: string;
  groups: GroupKey[];
  tags: string[];
}

export const EMPTY_FILTER: FilterState = { query: "", groups: [], tags: [] };

export interface Facet {
  key: string;
  label: string;
  count: number;
}

export function normaliseQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Searchable text for one app, including the number so "07" finds the app. */
export function appHaystack(app: AppEntry): string {
  return [
    app.number,
    app.name,
    app.slug,
    app.problem,
    app.audience,
    app.privacy,
    ...app.features,
    ...app.stack,
    app.group,
  ]
    .join(" ")
    .toLowerCase();
}

/**
 * All query tokens must appear somewhere in the entry (AND), which keeps
 * "email dmarc" narrow while a single token stays broad.
 */
export function matchesQuery(app: AppEntry, query: string): boolean {
  const tokens = normaliseQuery(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = appHaystack(app);
  return tokens.every((token) => haystack.includes(token));
}

export function filterApps(apps: AppEntry[], state: FilterState): AppEntry[] {
  return apps.filter((app) => {
    if (!matchesQuery(app, state.query)) return false;
    if (state.groups.length > 0 && !state.groups.includes(app.group)) return false;
    if (state.tags.length > 0 && !state.tags.some((tag) => app.stack.includes(tag))) return false;
    return true;
  });
}

function countBy<T extends string>(values: T[]): Map<T, number> {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

/** Group counts reflect the text search and tag selection, but not the group filter itself. */
export function groupFacets(apps: AppEntry[], state: FilterState): Facet[] {
  const subset = filterApps(apps, { ...state, groups: [] });
  const counts = countBy(subset.map((app) => app.group));
  return GROUP_KEYS.map((key) => ({
    key,
    label: key,
    count: counts.get(key) ?? 0,
  }));
}

/** Tag counts reflect the text search and group selection, but not the tag filter itself. */
export function tagFacets(apps: AppEntry[], state: FilterState): Facet[] {
  const subset = filterApps(apps, { ...state, tags: [] });
  const counts = countBy(subset.flatMap((app) => app.stack));
  return [...counts.entries()]
    .map(([key, count]) => ({ key, label: key, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "en"));
}

export function hasActiveFilters(state: FilterState): boolean {
  return normaliseQuery(state.query) !== "" || state.groups.length > 0 || state.tags.length > 0;
}

export function toggleValue<T>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export function summariseFilters(state: FilterState): string {
  const parts: string[] = [];
  const query = normaliseQuery(state.query);
  if (query) parts.push(`"${query}"`);
  if (state.groups.length) parts.push(`${state.groups.length} group${state.groups.length === 1 ? "" : "s"}`);
  if (state.tags.length) parts.push(`${state.tags.length} tag${state.tags.length === 1 ? "" : "s"}`);
  return parts.length ? parts.join(" · ") : "all apps";
}
