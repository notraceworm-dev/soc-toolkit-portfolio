export type Route =
  | { name: "home" }
  | { name: "toolkit" }
  | { name: "app"; slug: string }
  | { name: "experience" }
  | { name: "contact" }
  | { name: "not-found"; path: string };

const STATIC_ROUTES: Record<string, Route> = {
  "": { name: "home" },
  "/": { name: "home" },
  "/toolkit": { name: "toolkit" },
  "/experience": { name: "experience" },
  "/contact": { name: "contact" },
};

/**
 * Parses a location.hash value such as "#/apps/ioc-extractor/" into a route.
 * Unknown paths and unknown app slugs both end up as a friendly not-found.
 */
export function parseRoute(hash: string): Route {
  const raw = (hash.startsWith("#") ? hash.slice(1) : hash).split("?")[0] ?? "";
  const path = normalisePath(raw);
  const staticRoute = STATIC_ROUTES[path];
  if (staticRoute) return staticRoute;

  const appMatch = /^\/apps\/([^/]+)$/.exec(path);
  if (appMatch?.[1]) {
    let slug = appMatch[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      return { name: "not-found", path };
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { name: "not-found", path };
    return { name: "app", slug };
  }

  return { name: "not-found", path };
}

/** Collapses duplicate slashes and removes a trailing slash (except the root). */
export function normalisePath(raw: string): string {
  const collapsed = raw.replace(/\/{2,}/g, "/");
  if (collapsed.length > 1 && collapsed.endsWith("/")) return collapsed.replace(/\/+$/, "");
  return collapsed;
}

export function routeToHash(route: Route): string {
  switch (route.name) {
    case "home":
      return "#/";
    case "toolkit":
      return "#/toolkit";
    case "app":
      return `#/apps/${route.slug}`;
    case "experience":
      return "#/experience";
    case "contact":
      return "#/contact";
    default:
      return "#/";
  }
}

export function isActiveNav(route: Route, target: "home" | "toolkit" | "experience" | "contact"): boolean {
  if (target === "toolkit") return route.name === "app" || route.name === "toolkit";
  return route.name === target;
}
