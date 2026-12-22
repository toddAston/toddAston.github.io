import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parsePostDocument, type ParsedPost } from "../src/lib/frontmatter.ts";
import { scanTextForLeaks } from "../src/lib/leak-scanner.ts";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIVE_POSTS_DIR = path.join(ROOT_DIR, "src", "posts");
const STAGED_POSTS_DIR = path.join(ROOT_DIR, "staged-posts");
const STAGED_LINKEDIN_DIR = path.join(ROOT_DIR, "staged-linkedin");

async function dirExists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

async function listMarkdownFiles(dirPath: string): Promise<string[]> {
  if (!(await dirExists(dirPath))) {
    return [];
  }
  const entries = await readdir(dirPath, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => e.name)
    .sort();
}

async function main(): Promise<void> {
  const errors: string[] = [];
  const seenSlugs = new Map<string, string>();
  const seenScarIds = new Map<string, string>();

  const liveFiles = await listMarkdownFiles(LIVE_POSTS_DIR);
  const stagedFiles = await listMarkdownFiles(STAGED_POSTS_DIR);
  const linkedinFiles = await listMarkdownFiles(STAGED_LINKEDIN_DIR);

  const parsedLive: ParsedPost[] = [];
  const parsedStaged: ParsedPost[] = [];

  for (const [groupLabel, baseDir, files, bucket] of [
    ["src/posts", LIVE_POSTS_DIR, liveFiles, parsedLive],
    ["staged-posts", STAGED_POSTS_DIR, stagedFiles, parsedStaged],
  ] as const) {
    for (const filename of files) {
      const relLabel = `${groupLabel}/${filename}`;
      const fullPath = path.join(baseDir, filename);
      const raw = await readFile(fullPath, "utf8");

      const leaks = scanTextForLeaks(raw, relLabel);
      for (const leak of leaks) {
        errors.push(`[LEAK:${leak.ruleId}] ${leak.file} -> "${leak.excerpt}"`);
      }

      try {
        const parsed = parsePostDocument(raw, relLabel);
        const prevSlugOwner = seenSlugs.get(parsed.frontmatter.slug);
        if (prevSlugOwner) {
          errors.push(
            `[DUPLICATE_SLUG] "${parsed.frontmatter.slug}" in ${relLabel} collides with ${prevSlugOwner}`,
          );
        } else {
          seenSlugs.set(parsed.frontmatter.slug, relLabel);
        }

        const prevScarOwner = seenScarIds.get(parsed.frontmatter.scarId);
        if (prevScarOwner) {
          errors.push(
            `[DUPLICATE_SCAR_ID] "${parsed.frontmatter.scarId}" in ${relLabel} collides with ${prevScarOwner}`,
          );
        } else {
          seenScarIds.set(parsed.frontmatter.scarId, relLabel);
        }

        bucket.push(parsed);
      } catch (err) {
        errors.push(`[PARSE_ERROR] ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  for (const filename of linkedinFiles) {
    const relLabel = `staged-linkedin/${filename}`;
    const raw = await readFile(path.join(STAGED_LINKEDIN_DIR, filename), "utf8");
    if (raw.trim().length < 80) {
      errors.push(`[SHORT_LINKEDIN] ${relLabel} is shorter than 80 characters`);
    }
    const leaks = scanTextForLeaks(raw, relLabel);
    for (const leak of leaks) {
      errors.push(`[LEAK:${leak.ruleId}] ${leak.file} -> "${leak.excerpt}"`);
    }
  }

  if (errors.length > 0) {
    console.error(`[verify-staged-posts] FAILED (${errors.length} error(s)):`);
    for (const e of errors) {
      console.error(`  - ${e}`);
    }
    process.exit(1);
  }

  const totalWords =
    parsedLive.reduce((acc, p) => acc + p.wordCount, 0) +
    parsedStaged.reduce((acc, p) => acc + p.wordCount, 0);

  console.log(
    `[verify-staged-posts] OK — ${parsedLive.length} live post(s), ${parsedStaged.length} staged post(s), ${linkedinFiles.length} LinkedIn cut(s), ${totalWords.toLocaleString("en-US")} total words, 0 leaks, 0 collisions.`,
  );
}

await main();
