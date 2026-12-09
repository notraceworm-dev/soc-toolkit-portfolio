import { describe, expect, it } from "vitest";
import { APPS } from "../content/apps";
import {
  EMPTY_FILTER,
  appHaystack,
  filterApps,
  groupFacets,
  hasActiveFilters,
  matchesQuery,
  normaliseQuery,
  summariseFilters,
  tagFacets,
  toggleValue,
} from "./filter";

const bySlug = (slug: string) => {
  const app = APPS.find((entry) => entry.slug === slug);
  if (!app) throw new Error(`missing fixture app ${slug}`);
  return app;
};

describe("query matching", () => {
  it("normalises case and whitespace", () => {
    expect(normaliseQuery("  DMARC   Journey ")).toBe("dmarc journey");
  });

  it("matches everything for an empty query", () => {
    expect(matchesQuery(bySlug("ioc-extractor"), "   ")).toBe(true);
  });

  it("searches names, problems, stack and numbers", () => {
    expect(matchesQuery(bySlug("email-auth-record-checker"), "dmarc")).toBe(true);
    expect(matchesQuery(bySlug("email-auth-record-checker"), "07")).toBe(false);
    expect(matchesQuery(bySlug("alert-triage-assistant"), "07")).toBe(true);
    expect(matchesQuery(bySlug("detection-query-library"), "kql")).toBe(true);
    expect(matchesQuery(bySlug("ioc-extractor"), "stix")).toBe(true);
    expect(matchesQuery(bySlug("signin-log-analyzer"), "okta")).toBe(true);
  });

  it("requires every token (AND)", () => {
    expect(matchesQuery(bySlug("ioc-extractor"), "ioc stix")).toBe(true);
    expect(matchesQuery(bySlug("ioc-extractor"), "ioc ransomware")).toBe(false);
  });

  it("includes the audience and privacy text in the haystack", () => {
    expect(appHaystack(bySlug("playbook-runner"))).toContain("analyst");
    expect(matchesQuery(bySlug("playbook-runner"), "servicenow")).toBe(true);
  });
});

describe("filterApps", () => {
  it("returns all apps for the empty filter", () => {
    expect(filterApps(APPS, EMPTY_FILTER)).toHaveLength(21);
  });

  it("filters by group", () => {
    const result = filterApps(APPS, { ...EMPTY_FILTER, groups: ["team-mentoring"] });
    expect(result.map((app) => app.slug)).toEqual(["soc-training-simulator", "soc-interview-bank"]);
  });

  it("filters by tag, matching any selected tag", () => {
    const result = filterApps(APPS, { ...EMPTY_FILTER, tags: ["STIX 2.1", "Web Worker"] });
    expect(result.map((app) => app.slug)).toContain("ioc-extractor");
    expect(result.map((app) => app.slug)).toContain("signin-log-analyzer");
    expect(result.map((app) => app.slug)).not.toContain("soc-interview-bank");
  });

  it("combines query, group and tag filters", () => {
    const result = filterApps(APPS, {
      query: "email",
      groups: ["threat-intel-email"],
      tags: ["React"],
    });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((app) => app.group === "threat-intel-email")).toBe(true);
    expect(result.every((app) => app.stack.includes("React"))).toBe(true);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterApps(APPS, { ...EMPTY_FILTER, query: "zzzz-no-match" })).toEqual([]);
  });
});

describe("facet counts", () => {
  it("counts groups within the current query", () => {
    const facets = groupFacets(APPS, { ...EMPTY_FILTER, query: "email" });
    const total = facets.reduce((sum, facet) => sum + facet.count, 0);
    expect(total).toBe(filterApps(APPS, { ...EMPTY_FILTER, query: "email" }).length);
    expect(facets.some((facet) => facet.count === 0)).toBe(true);
  });

  it("ignores the group filter when counting groups so users can widen the filter", () => {
    const state = { ...EMPTY_FILTER, groups: ["core-workbench" as const] };
    const facets = groupFacets(APPS, state);
    const team = facets.find((facet) => facet.key === "team-mentoring");
    expect(team?.count).toBe(2);
  });

  it("counts tags and sorts by count then label", () => {
    const facets = tagFacets(APPS, EMPTY_FILTER);
    expect(facets[0]?.count).toBeGreaterThanOrEqual(facets[facets.length - 1]?.count ?? 0);
    expect(facets.find((facet) => facet.key === "KQL")?.count).toBeGreaterThan(1);
  });
});

describe("helpers", () => {
  it("detects active filters", () => {
    expect(hasActiveFilters(EMPTY_FILTER)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTER, query: "  " })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTER, query: "kql" })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTER, groups: ["daily-operations"] })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTER, tags: ["KQL"] })).toBe(true);
  });

  it("toggles values without mutating the input", () => {
    const input = ["KQL"];
    expect(toggleValue(input, "SPL")).toEqual(["KQL", "SPL"]);
    expect(toggleValue(input, "KQL")).toEqual([]);
    expect(input).toEqual(["KQL"]);
  });

  it("summarises the filter state", () => {
    expect(summariseFilters(EMPTY_FILTER)).toBe("all apps");
    expect(summariseFilters({ query: "IAM", groups: ["core-workbench"], tags: ["KQL", "SPL"] })).toBe(
      '"iam" · 1 group · 2 tags',
    );
    expect(summariseFilters({ ...EMPTY_FILTER, tags: ["KQL"] })).toBe("1 tag");
  });
});
