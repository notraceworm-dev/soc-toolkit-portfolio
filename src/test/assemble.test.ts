// @vitest-environment node
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  copyDir,
  discoverSiblingApps,
  planBuild,
  slugFromFolder,
} from "../../scripts/assemble.mjs";

let root = "";

async function makeApp(folder: string, options: { pkg?: boolean; dist?: boolean } = {}) {
  const dir = path.join(root, folder);
  await mkdir(dir, { recursive: true });
  if (options.pkg) {
    await writeFile(
      path.join(dir, "package.json"),
      JSON.stringify({ name: folder, scripts: { build: "vite build" } }),
    );
  }
  if (options.dist) {
    await mkdir(path.join(dir, "dist"), { recursive: true });
    await writeFile(path.join(dir, "dist", "index.html"), `<h1>${folder}</h1>`);
  }
}

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "soc-assemble-"));
});

afterEach(async () => {
  if (root) await rm(root, { recursive: true, force: true });
});

describe("slugFromFolder", () => {
  it("extracts the number and slug", () => {
    expect(slugFromFolder("07-alert-triage-assistant")).toEqual({
      number: "07",
      slug: "alert-triage-assistant",
    });
    expect(slugFromFolder("21-soc-interview-bank")).toEqual({
      number: "21",
      slug: "soc-interview-bank",
    });
  });

  it("rejects folders that are not NN-<slug>", () => {
    expect(slugFromFolder("_shared")).toBeNull();
    expect(slugFromFolder("1-not-padded")).toBeNull();
    expect(slugFromFolder("24-")).toBeNull();
    expect(slugFromFolder("notes.md")).toBeNull();
  });
});

describe("discoverSiblingApps", () => {
  it("finds numbered app folders and flags buildability, sorted by number", async () => {
    await makeApp("02-ioc-extractor", { pkg: true, dist: true });
    await makeApp("01-email-header-analyzer", { pkg: true });
    await makeApp("03-incident-report-generator");
    await makeApp("24-soc-toolkit-portfolio", { pkg: true });
    await writeFile(path.join(root, "README.md"), "not an app");

    const apps = await discoverSiblingApps(root);
    expect(apps.map((app) => app.folder)).toEqual([
      "01-email-header-analyzer",
      "02-ioc-extractor",
      "03-incident-report-generator",
      "24-soc-toolkit-portfolio",
    ]);
    const ioc = apps.find((app) => app.slug === "ioc-extractor");
    expect(ioc?.hasPackageJson).toBe(true);
    expect(ioc?.hasDist).toBe(true);
    expect(apps.find((app) => app.folder === "03-incident-report-generator")?.hasPackageJson).toBe(false);
  });

  it("returns an empty list for a missing root", async () => {
    expect(await discoverSiblingApps(path.join(root, "does-not-exist"))).toEqual([]);
  });

  it("returns an empty list when the root has no numbered folders", async () => {
    await mkdir(path.join(root, "_shared"));
    expect(await discoverSiblingApps(root)).toEqual([]);
  });
});

describe("planBuild", () => {
  it("included apps get built; the portfolio, folders without a package.json and filtered apps are skipped with a reason", async () => {
    await makeApp("01-email-header-analyzer", { pkg: true });
    await makeApp("02-ioc-extractor", { pkg: true });
    await makeApp("03-incident-report-generator");
    await makeApp("24-soc-toolkit-portfolio", { pkg: true });
    await makeApp("27-portfolio-3d-research", { pkg: true });
    const apps = await discoverSiblingApps(root);

    const full = planBuild(apps);
    expect(full.included.map((app) => app.slug)).toEqual(["email-header-analyzer", "ioc-extractor"]);
    expect(full.skipped).toEqual([
      { folder: "03-incident-report-generator", reason: "no package.json" },
      { folder: "24-soc-toolkit-portfolio", reason: "this portfolio itself" },
      { folder: "27-portfolio-3d-research", reason: "design/research folder, not a toolkit app" },
    ]);

    const only = planBuild(apps, { only: ["ioc-extractor"] });
    expect(only.included.map((app) => app.slug)).toEqual(["ioc-extractor"]);
    expect(only.skipped.find((skip) => skip.folder === "01-email-header-analyzer")?.reason).toBe(
      "not selected by --only",
    );

    const byFolder = planBuild(apps, { only: ["01-email-header-analyzer"] });
    expect(byFolder.included.map((app) => app.slug)).toEqual(["email-header-analyzer"]);
  });
});

describe("copyDir", () => {
  it("copies nested files and replaces an existing destination", async () => {
    const source = path.join(root, "source");
    await mkdir(path.join(source, "assets"), { recursive: true });
    await writeFile(path.join(source, "index.html"), "new");
    await writeFile(path.join(source, "assets", "app.js"), "console.log(1)");

    const dest = path.join(root, "out", "apps", "demo");
    await mkdir(dest, { recursive: true });
    await writeFile(path.join(dest, "stale.txt"), "remove me");

    await copyDir(source, dest);

    expect(await readFile(path.join(dest, "index.html"), "utf8")).toBe("new");
    expect(await readFile(path.join(dest, "assets", "app.js"), "utf8")).toBe("console.log(1)");
    expect(existsSync(path.join(dest, "stale.txt"))).toBe(false);
  });
});
