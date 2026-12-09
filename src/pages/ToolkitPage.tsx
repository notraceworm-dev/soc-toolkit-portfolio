import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { APPS } from "../content/apps";
import { groupLabel } from "../content/groups";
import type { GroupKey } from "../content/types";
import {
  EMPTY_FILTER,
  filterApps,
  groupFacets,
  hasActiveFilters,
  tagFacets,
  toggleValue,
  type FilterState,
} from "../lib/filter";
import { AppCard } from "../components/AppCard";

export function ToolkitPage() {
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTER);
  const [showAllTags, setShowAllTags] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const results = filterApps(APPS, filters);
  const groups = groupFacets(APPS, filters);
  const tags = tagFacets(APPS, filters);
  const visibleTags = showAllTags ? tags : tags.slice(0, 14);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable === true;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape" && target === searchRef.current) {
        setFilters((current) => ({ ...current, query: "" }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const setGroup = (key: GroupKey) =>
    setFilters((current) => ({ ...current, groups: toggleValue(current.groups, key) }));
  const setTag = (tag: string) =>
    setFilters((current) => ({ ...current, tags: toggleValue(current.tags, tag) }));

  return (
    <div>
      <div className="mb-8 max-w-3xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          The toolkit
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">21 apps for the analyst's day</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Search by problem, tool or technique, or narrow by group and tech tag. Every app runs
          locally in the browser and every card opens a page explaining what it solves, who uses
          it and how it protects the data.
        </p>
      </div>

      <div className="card mb-8">
        <label className="label" htmlFor="toolkit-search">
          Search apps
        </label>
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
            aria-hidden="true"
          />
          <input
            id="toolkit-search"
            ref={searchRef}
            type="search"
            className="input !pl-9"
            placeholder="Try 'dmarc', 'impossible travel', 'KQL' or '07'"
            value={filters.query}
            onChange={(event) =>
              setFilters((current) => ({ ...current, query: event.target.value }))
            }
            autoComplete="off"
          />
        </div>
        <p className="mt-2 text-xs text-faint">
          Press <kbd className="kbd">/</kbd> to focus the search, <kbd className="kbd">Esc</kbd> to
          clear it.
        </p>

        <fieldset className="mt-5">
          <legend className="label !mb-2">Group</legend>
          <div className="flex flex-wrap gap-2">
            {groups.map((facet) => {
              const checked = filters.groups.includes(facet.key as GroupKey);
              return (
                <label
                  key={facet.key}
                  className={`facet badge cursor-pointer select-none ${
                    checked ? "badge-info" : "badge-neutral"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() => setGroup(facet.key as GroupKey)}
                  />
                  {groupLabel(facet.key as GroupKey)} ({facet.count})
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="label !mb-2">Tech tag</legend>
          <div className="flex flex-wrap gap-2">
            {visibleTags.map((facet) => {
              const checked = filters.tags.includes(facet.key);
              return (
                <label
                  key={facet.key}
                  className={`facet badge cursor-pointer select-none ${
                    checked ? "badge-info" : "badge-neutral"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={checked}
                    onChange={() => setTag(facet.key)}
                  />
                  {facet.key} ({facet.count})
                </label>
              );
            })}
            {tags.length > 14 ? (
              <button
                type="button"
                className="btn btn-ghost !px-2 !py-0.5 !text-xs"
                onClick={() => setShowAllTags((value) => !value)}
                aria-expanded={showAllTags}
              >
                {showAllTags ? "Show fewer tags" : `Show ${tags.length - 14} more tags`}
              </button>
            ) : null}
          </div>
        </fieldset>

        {hasActiveFilters(filters) ? (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setFilters(EMPTY_FILTER)}
            >
              <X size={14} aria-hidden="true" /> Clear filters
            </button>
            <span className="text-xs text-muted" role="status">
              {results.length} of {APPS.length} apps match
            </span>
          </div>
        ) : (
          <p className="mt-5 border-t border-line pt-4 text-xs text-muted" role="status">
            Showing all {APPS.length} apps.
          </p>
        )}
      </div>

      <h2 className="sr-only">Results</h2>
      {results.length === 0 ? (
        <div className="card py-14 text-center">
          <p className="text-sm font-medium text-fg">No apps match that combination.</p>
          <p className="mt-1 text-sm text-muted">
            Try a broader term, or clear the group and tag filters.
          </p>
          <button type="button" className="btn mt-4" onClick={() => setFilters(EMPTY_FILTER)}>
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((app) => (
            <li key={app.slug}>
              <AppCard app={app} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
