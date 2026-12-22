import { cp, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");

const MANAGED_ROOT_DIRS = ["_astro", "about", "books", "bundles", "posts", "samples", "work"] as const;

async function main(): Promise<void> {
  for (const dirName of MANAGED_ROOT_DIRS) {
    await rm(path.join(ROOT_DIR, dirName), { recursive: true, force: true });
  }

  const distEntries = await readdir(DIST_DIR, { withFileTypes: true });
  for (const entry of distEntries) {
    const srcPath = path.join(DIST_DIR, entry.name);
    const destPath = path.join(ROOT_DIR, entry.name);
    await cp(srcPath, destPath, { recursive: true, force: true });
  }

  console.log(
    `[sync-pages-root] Synced ${distEntries.length} top-level artifact(s) from dist/ to repo root for GitHub Pages.`,
  );
}

await main();
