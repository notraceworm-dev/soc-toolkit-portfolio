#!/usr/bin/env node
/**
 * Assembles the portfolio plus every sibling SOC Toolkit app into one static
 * folder: dist/apps/<slug>/.
 *
 * For each sibling folder NN-<slug>/ that has a package.json it runs
 * `npm ci` (or `npm install` when there is no lockfile) and `npm run build`,
 * then copies that app's dist/ into dist/apps/<slug>/.
 *
 * Usage:
 *   node scripts/assemble.mjs                 # full build, faithful to the brief
 *   node scripts/assemble.mjs --no-install    # reuse existing node_modules
 *   node scripts/assemble.mjs --only=ioc-extractor,playbook-runner
 *   node scripts/assemble.mjs --dry-run       # show the plan, build nothing
 *   node scripts/assemble.mjs --skip-portfolio-build
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const SELF_FOLDER = "24-soc-toolkit-portfolio";
const APP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** "07-alert-triage-assistant" -> { number: "07", slug: "alert-triage-assistant" }. */
export function slugFromFolder(folder) {
  const match = /^(\d{2})-(.+)$/.exec(folder);
  if (!match) return null;
  return { number: match[1], slug: match[2] };
}

/** Lists numbered sibling folders and whether they look buildable. Sorted by number. */
export async function discoverSiblingApps(rootDir) {
  let entries;
  try {
    entries = await readdir(rootDir, { withFileTypes: true });
  } catch {
    return [];
  }
  const apps = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const parsed = slugFromFolder(entry.name);
    if (!parsed) continue;
    const dir = path.join(rootDir, entry.name);
    apps.push({
      folder: entry.name,
      number: parsed.number,
      slug: parsed.slug,
      dir,
      hasPackageJson: existsSync(path.join(dir, "package.json")),
      hasDist: existsSync(path.join(dir, "dist")),
    });
  }
  return apps.sort((a, b) => a.folder.localeCompare(b.folder));
}

/** Separates the apps to build from the ones to skip, with a human reason. */
export function planBuild(apps, options = {}) {
  const only = options.only ?? [];
  const included = [];
  const skipped = [];
  for (const app of apps) {
    if (app.folder === SELF_FOLDER) {
      skipped.push({ folder: app.folder, reason: "this portfolio itself" });
    } else if (app.slug.startsWith("portfolio-")) {
      skipped.push({ folder: app.folder, reason: "design/research folder, not a toolkit app" });
    } else if (!app.hasPackageJson) {
      skipped.push({ folder: app.folder, reason: "no package.json" });
    } else if (only.length > 0 && !only.includes(app.slug) && !only.includes(app.folder)) {
      skipped.push({ folder: app.folder, reason: "not selected by --only" });
    } else {
      included.push(app);
    }
  }
  return { included, skipped };
}

export function parseArgs(argv) {
  const options = {
    install: true,
    portfolioBuild: true,
    dryRun: false,
    only: [],
    root: process.env.SOC_TOOLKIT_ROOT ? path.resolve(process.env.SOC_TOOLKIT_ROOT) : path.resolve(APP_DIR, ".."),
  };
  for (const arg of argv) {
    if (arg === "--no-install") options.install = false;
    else if (arg === "--skip-portfolio-build") options.portfolioBuild = false;
    else if (arg === "--dry-run") options.dryRun = true;
    else if (arg.startsWith("--only=")) {
      options.only = arg
        .slice("--only=".length)
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);
    } else if (arg.startsWith("--root=")) {
      options.root = path.resolve(arg.slice("--root=".length));
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return options;
}

function run(command, args, cwd) {
  // A single fixed command line avoids Node's DEP0190 warning about passing
  // argument arrays together with shell: true. No user input is involved.
  const line = [command, ...args].join(" ");
  const result = spawnSync(line, { cwd, encoding: "utf8", shell: true });
  if (result.status !== 0) {
    const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.trim();
    throw new Error(output.split(/\r?\n/).slice(-12).join("\n") || `${command} exited ${result.status}`);
  }
}

export async function copyDir(src, dest) {
  await rm(dest, { recursive: true, force: true });
  await mkdir(path.dirname(dest), { recursive: true });
  await cp(src, dest, { recursive: true });
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log("Usage: npm run assemble [-- --no-install] [--only=slug] [--dry-run] [--root=DIR]");
    return 0;
  }

  console.log(`SOC Toolkit assemble`);
  console.log(`  portfolio: ${APP_DIR}`);
  console.log(`  siblings : ${options.root}`);

  const distDir = path.join(APP_DIR, "dist");
  if (!options.dryRun && options.portfolioBuild) {
    console.log("\n[1/2] Building the portfolio");
    run("npm", ["run", "build"], APP_DIR);
  }

  const discovered = await discoverSiblingApps(options.root);
  const { included, skipped } = planBuild(discovered, options);

  console.log(`\n[2/2] ${options.dryRun ? "Planning" : "Building"} ${included.length} sibling app(s)`);
  for (const app of included) {
    console.log(`  • ${app.folder} -> dist/apps/${app.slug}/`);
  }
  for (const skip of skipped) {
    console.log(`  - skipped ${skip.folder}: ${skip.reason}`);
  }
  if (options.dryRun) {
    console.log(`\nDry run: ${included.length} would be built, ${skipped.length} skipped.`);
    return 0;
  }

  const failed = [];
  const bundled = [];
  for (const app of included) {
    process.stdout.write(`\n==> ${app.folder}\n`);
    try {
      if (options.install) {
        const hasLock = existsSync(path.join(app.dir, "package-lock.json"));
        run("npm", [hasLock ? "ci" : "install", "--no-audit", "--no-fund"], app.dir);
      }
      run("npm", ["run", "build"], app.dir);
      const appDist = path.join(app.dir, "dist");
      if (!existsSync(appDist)) throw new Error("build finished but dist/ was not created");
      await copyDir(appDist, path.join(distDir, "apps", app.slug));
      bundled.push(app.slug);
      console.log(`   bundled -> dist/apps/${app.slug}/`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failed.push({ folder: app.folder, message });
      console.error(`   FAILED ${app.folder}: ${message}`);
    }
  }

  console.log("\n=== assemble report ===");
  console.log(`included (${bundled.length}): ${bundled.join(", ") || "none"}`);
  console.log(`skipped  (${skipped.length}): ${skipped.map((skip) => `${skip.folder} (${skip.reason})`).join(", ") || "none"}`);
  console.log(`failed   (${failed.length}): ${failed.map((entry) => entry.folder).join(", ") || "none"}`);
  if (failed.length > 0) {
    console.error("\nOne or more sibling apps failed to build. Fix them and re-run.");
    return 1;
  }
  console.log("\nDone. Serve dist/ as a static folder (any sub-path works).");
  return 0;
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (invokedDirectly) {
  main().then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    },
  );
}
