import { access, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parsePostDocument } from "../src/lib/frontmatter.ts";
import { scanTextForLeaks } from "../src/lib/leak-scanner.ts";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LIVE_POSTS_DIR = path.join(ROOT_DIR, "src", "posts");
const STAGED_POSTS_DIR = path.join(ROOT_DIR, "staged-posts");
const STAGED_LINKEDIN_DIR = path.join(ROOT_DIR, "staged-linkedin");

function parseArgs(argv: readonly string[]): {
  dryRun: boolean;
  scarId: string | null;
  pubDate: string | null;
  minGapDays: number;
} {
  let dryRun = false;
  let scarId: string | null = null;
  let pubDate: string | null = null;
  let minGapDays = 0;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--scar" && argv[i + 1]) {
      scarId = argv[i + 1]!.trim().toUpperCase();
      i += 1;
    } else if (arg === "--date" && argv[i + 1]) {
      pubDate = argv[i + 1]!.trim();
      i += 1;
    } else if (arg === "--min-gap-days" && argv[i + 1]) {
      const parsedGap = Number(argv[i + 1]!.trim());
      if (!Number.isInteger(parsedGap) || parsedGap < 0 || parsedGap > 365) {
        throw new Error(`[publish-next-post] Invalid --min-gap-days value: ${argv[i + 1]}`);
      }
      minGapDays = parsedGap;
      i += 1;
    }
  }
  return { dryRun, scarId, pubDate, minGapDays };
}

function diffWholeDaysUtc(olderIso: string, newerIso: string): number {
  const olderMs = Date.parse(`${olderIso}T00:00:00Z`);
  const newerMs = Date.parse(`${newerIso}T00:00:00Z`);
  return Math.floor((newerMs - olderMs) / 86_400_000);
}

function todayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

async function fileExists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  if (!(await fileExists(STAGED_POSTS_DIR))) {
    console.log("[publish-next-post] No staged-posts/ directory present.");
    return;
  }

  const entries = await readdir(STAGED_POSTS_DIR, { withFileTypes: true });
  const mdFiles = entries
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => e.name)
    .sort();

  if (mdFiles.length === 0) {
    console.log("[publish-next-post] Queue empty — all staged essays have already been promoted.");
    return;
  }

  let chosenFile: string | null = null;
  let chosenRaw = "";

  for (const filename of mdFiles) {
    const raw = await readFile(path.join(STAGED_POSTS_DIR, filename), "utf8");
    const parsed = parsePostDocument(raw, `staged-posts/${filename}`);
    if (opts.scarId === null || parsed.frontmatter.scarId.toUpperCase() === opts.scarId) {
      chosenFile = filename;
      chosenRaw = raw;
      break;
    }
  }

  if (!chosenFile) {
    throw new Error(`[publish-next-post] Could not find staged post matching --scar ${opts.scarId}`);
  }

  const targetDate = opts.pubDate ?? todayIsoLocal();

  if (opts.minGapDays > 0 && (await fileExists(LIVE_POSTS_DIR))) {
    const liveEntries = await readdir(LIVE_POSTS_DIR, { withFileTypes: true });
    let latestPubDate: string | null = null;
    for (const entry of liveEntries) {
      if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
      const liveRaw = await readFile(path.join(LIVE_POSTS_DIR, entry.name), "utf8");
      const liveParsed = parsePostDocument(liveRaw, `src/posts/${entry.name}`);
      if (latestPubDate === null || liveParsed.frontmatter.pubDate > latestPubDate) {
        latestPubDate = liveParsed.frontmatter.pubDate;
      }
    }
    if (latestPubDate !== null) {
      const daysElapsed = diffWholeDaysUtc(latestPubDate, targetDate);
      if (daysElapsed < opts.minGapDays) {
        console.log(
          JSON.stringify(
            {
              promoted: false,
              skippedByCadenceGate: true,
              latestLivePubDate: latestPubDate,
              targetPubDate: targetDate,
              daysElapsed,
              requiredMinGapDays: opts.minGapDays,
              nextCandidateFile: chosenFile,
            },
            null,
            2,
          ),
        );
        return;
      }
    }
  }

  const updatedRaw = chosenRaw.replace(
    /^pubDate:\s*"[^"]*"/m,
    `pubDate: "${targetDate}"`,
  );

  const leaks = scanTextForLeaks(updatedRaw, chosenFile);
  if (leaks.length > 0) {
    throw new Error(
      `[publish-next-post] Refusing to promote ${chosenFile}; leak check failed: ${JSON.stringify(leaks)}`,
    );
  }
  const validated = parsePostDocument(updatedRaw, chosenFile);
  const destPath = path.join(LIVE_POSTS_DIR, chosenFile);
  if (await fileExists(destPath)) {
    throw new Error(`[publish-next-post] Destination already exists: src/posts/${chosenFile}`);
  }

  const linkedinPath = path.join(STAGED_LINKEDIN_DIR, `${validated.frontmatter.scarId}.md`);
  const hasLinkedin = await fileExists(linkedinPath);

  if (opts.dryRun) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          nextFile: chosenFile,
          scarId: validated.frontmatter.scarId,
          title: validated.frontmatter.title,
          slug: validated.frontmatter.slug,
          stampedPubDate: validated.frontmatter.pubDate,
          wordCount: validated.wordCount,
          linkedinCutPath: hasLinkedin ? `staged-linkedin/${validated.frontmatter.scarId}.md` : null,
          remainingAfterPromotion: mdFiles.length - 1,
        },
        null,
        2,
      ),
    );
    return;
  }

  const srcPath = path.join(STAGED_POSTS_DIR, chosenFile);
  await writeFile(srcPath, updatedRaw, "utf8");
  await rename(srcPath, destPath);

  console.log(
    JSON.stringify(
      {
        promoted: true,
        livePath: `src/posts/${chosenFile}`,
        urlPath: `/posts/${validated.frontmatter.slug}/`,
        scarId: validated.frontmatter.scarId,
        title: validated.frontmatter.title,
        pubDate: validated.frontmatter.pubDate,
        wordCount: validated.wordCount,
        linkedinCutPath: hasLinkedin ? `staged-linkedin/${validated.frontmatter.scarId}.md` : null,
        remainingStagedCount: mdFiles.length - 1,
      },
      null,
      2,
    ),
  );
}

await main();
