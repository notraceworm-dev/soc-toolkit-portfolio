import { describe, expect, it } from "vitest";
import { isActiveNav, normalisePath, parseRoute, routeToHash, type Route } from "./route";

describe("parseRoute", () => {
  it("treats empty and root hashes as home", () => {
    expect(parseRoute("")).toEqual({ name: "home" });
    expect(parseRoute("#")).toEqual({ name: "home" });
    expect(parseRoute("#/")).toEqual({ name: "home" });
  });

  it("parses static routes", () => {
    expect(parseRoute("#/toolkit")).toEqual({ name: "toolkit" });
    expect(parseRoute("#/experience")).toEqual({ name: "experience" });
    expect(parseRoute("#/contact")).toEqual({ name: "contact" });
  });

  it("tolerates trailing and duplicate slashes", () => {
    expect(parseRoute("#/toolkit/")).toEqual({ name: "toolkit" });
    expect(parseRoute("#//toolkit")).toEqual({ name: "toolkit" });
  });

  it("parses app routes with and without a trailing slash", () => {
    expect(parseRoute("#/apps/ioc-extractor")).toEqual({ name: "app", slug: "ioc-extractor" });
    expect(parseRoute("#/apps/ioc-extractor/")).toEqual({ name: "app", slug: "ioc-extractor" });
  });

  it("decodes percent-encoded slugs", () => {
    expect(parseRoute("#/apps/soc%2Dinterview%2Dbank")).toEqual({
      name: "app",
      slug: "soc-interview-bank",
    });
  });

  it("ignores query strings", () => {
    expect(parseRoute("#/toolkit?tag=KQL")).toEqual({ name: "toolkit" });
    expect(parseRoute("#/apps/ioc-extractor?x=1")).toEqual({ name: "app", slug: "ioc-extractor" });
  });

  it("returns not-found for unknown paths", () => {
    expect(parseRoute("#/nope")).toEqual({ name: "not-found", path: "/nope" });
    expect(parseRoute("#/apps/")).toEqual({ name: "not-found", path: "/apps" });
    expect(parseRoute("#/apps")).toEqual({ name: "not-found", path: "/apps" });
  });

  it("rejects malformed slugs instead of guessing", () => {
    expect(parseRoute("#/apps/ioc_extractor").name).toBe("not-found");
    expect(parseRoute("#/apps/../secret").name).toBe("not-found");
    expect(parseRoute("#/apps/%E0%A4%A").name).toBe("not-found");
  });
});

describe("normalisePath", () => {
  it("collapses duplicate slashes and strips one trailing slash", () => {
    expect(normalisePath("//apps///foo/")).toBe("/apps/foo");
    expect(normalisePath("/")).toBe("/");
    expect(normalisePath("")).toBe("");
  });
});

describe("routeToHash", () => {
  it("round-trips every route", () => {
    const routes: Route[] = [
      { name: "home" },
      { name: "toolkit" },
      { name: "app", slug: "ioc-extractor" },
      { name: "experience" },
      { name: "contact" },
      { name: "not-found", path: "/x" },
    ];
    const hashes = routes.map(routeToHash);
    expect(hashes).toEqual([
      "#/",
      "#/toolkit",
      "#/apps/ioc-extractor",
      "#/experience",
      "#/contact",
      "#/",
    ]);
    expect(parseRoute(hashes[2] ?? "")).toEqual({ name: "app", slug: "ioc-extractor" });
  });
});

describe("isActiveNav", () => {
  it("keeps Toolkit active on app pages", () => {
    expect(isActiveNav({ name: "app", slug: "ioc-extractor" }, "toolkit")).toBe(true);
    expect(isActiveNav({ name: "toolkit" }, "toolkit")).toBe(true);
    expect(isActiveNav({ name: "home" }, "toolkit")).toBe(false);
    expect(isActiveNav({ name: "experience" }, "experience")).toBe(true);
    expect(isActiveNav({ name: "contact" }, "home")).toBe(false);
  });
});
