import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanTextForLeaks } from "../src/lib/leak-scanner.ts";
import { loadAllPostsFromDisk } from "../src/lib/posts-fs.ts";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");

async function walkFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function resolveDistTarget(hrefPath: string): Promise<boolean> {
  const clean = decodeURIComponent(hrefPath.split("#")[0]?.split("?")[0] ?? "");
  if (clean === "" || clean === "/") {
    return fileExists(path.join(DIST_DIR, "index.html"));
  }
  const relative = clean.replace(/^\/+/, "");
  const directFile = path.join(DIST_DIR, relative);
  if (await fileExists(directFile)) {
    const htmlIndex = path.join(directFile, "index.html");
    if (clean.endsWith("/")) {
      return fileExists(htmlIndex);
    }
    return true;
  }
  return fileExists(path.join(DIST_DIR, relative, "index.html"));
}

async function main(): Promise<void> {
  const posts = await loadAllPostsFromDisk();
  const builtFiles = await walkFiles(DIST_DIR);
  const inspectable = builtFiles.filter(
    (f) => f.endsWith(".html") || f.endsWith(".xml") || f.endsWith(".txt"),
  );

  if (inspectable.length === 0) {
    throw new Error(`No built output files found in ${DIST_DIR}`);
  }

  const errors: string[] = [];
  let checkedInternalLinks = 0;

  for (const filePath of inspectable) {
    const relLabel = path.relative(DIST_DIR, filePath).replace(/\\/g, "/");
    const content = await readFile(filePath, "utf8");

    const leaks = scanTextForLeaks(content, relLabel);
    for (const leak of leaks) {
      errors.push(`[LEAK:${leak.ruleId}] ${leak.file} -> "${leak.excerpt}"`);
    }

    if (filePath.endsWith(".html")) {
      const hrefRegex = /\bhref="(\/[^"]*)"/g;
      let match: RegExpExecArray | null = null;
      while ((match = hrefRegex.exec(content)) !== null) {
        const href = match[1];
        if (!href || href.startsWith("//")) continue;
        checkedInternalLinks += 1;
        const ok = await resolveDistTarget(href);
        if (!ok) {
          errors.push(`[BROKEN_LINK] ${relLabel} references missing target "${href}"`);
        }
      }
    }
  }

  const rssPath = path.join(DIST_DIR, "rss.xml");
  const sitemapPath = path.join(DIST_DIR, "sitemap.xml");
  if (!(await fileExists(rssPath))) {
    errors.push("[MISSING_ARTIFACT] dist/rss.xml was not generated");
  } else {
    const rssXml = await readFile(rssPath, "utf8");
    const itemCount = (rssXml.match(/<item>/g) ?? []).length;
    if (itemCount !== posts.length) {
      errors.push(`[RSS_COUNT] expected ${posts.length} <item> tags, found ${itemCount}`);
    }
  }

  if (!(await fileExists(sitemapPath))) {
    errors.push("[MISSING_ARTIFACT] dist/sitemap.xml was not generated");
  }

  if (errors.length > 0) {
    console.error("Post-build verification failed:");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[verify-build] OK — scanned ${inspectable.length} built files, verified ${checkedInternalLinks} internal links, ${posts.length} RSS items, 0 leaks.`,
  );
}

await main();
