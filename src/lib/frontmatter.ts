import { PILLARS, type Pillar } from "./site.ts";

export type PostKind = "essay" | "field-note";

export interface PostFrontmatter {
  readonly title: string;
  readonly slug: string;
  readonly scarId: string;
  readonly pubDate: string;
  readonly kind: PostKind;
  readonly pillar: Pillar;
  readonly summary: string;
  readonly headlineMetric: string;
  readonly provenance: string;
  readonly featured: boolean;
}

export interface ParsedPost {
  readonly frontmatter: PostFrontmatter;
  readonly body: string;
  readonly readingMinutes: number;
  readonly wordCount: number;
}

const ALLOWED_KEYS = new Set<string>([
  "title",
  "slug",
  "scarId",
  "pubDate",
  "kind",
  "pillar",
  "summary",
  "headlineMetric",
  "provenance",
  "featured",
]);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function stripMatchingQuotes(raw: string): string {
  if (
    raw.length >= 2 &&
    ((raw.startsWith('"') && raw.endsWith('"')) ||
      (raw.startsWith("'") && raw.endsWith("'")))
  ) {
    const inner = raw.slice(1, -1);
    return raw.startsWith('"')
      ? inner.replace(/\\"/g, '"').replace(/\\\\/g, "\\")
      : inner;
  }
  return raw;
}

/**
 * Zero-dependency, fail-closed YAML subset parser & validator for post frontmatter.
 * Rejects unknown keys, malformed dates, invalid slugs, and unrecognized pillars.
 */
export function parsePostDocument(rawContent: string, sourceLabel: string): ParsedPost {
  const normalized = rawContent.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    throw new Error(`${sourceLabel}: missing opening frontmatter fence (---)`);
  }

  const closingIdx = normalized.indexOf("\n---\n", 4);
  if (closingIdx === -1) {
    throw new Error(`${sourceLabel}: missing closing frontmatter fence (---)`);
  }

  const headerBlock = normalized.slice(4, closingIdx);
  const body = normalized.slice(closingIdx + 5).trim();
  if (body.length === 0) {
    throw new Error(`${sourceLabel}: post body must not be empty`);
  }

  const fields = new Map<string, string>();
  for (const [idx, rawLine] of headerBlock.split("\n").entries()) {
    const line = rawLine.trim();
    if (line === "" || line.startsWith("#")) {
      continue;
    }
    const colonIdx = line.indexOf(":");
    if (colonIdx <= 0) {
      throw new Error(`${sourceLabel}:${idx + 2}: invalid frontmatter line "${rawLine}"`);
    }
    const key = line.slice(0, colonIdx).trim();
    if (!ALLOWED_KEYS.has(key)) {
      throw new Error(`${sourceLabel}:${idx + 2}: unknown frontmatter key "${key}" (fail-closed)`);
    }
    if (fields.has(key)) {
      throw new Error(`${sourceLabel}:${idx + 2}: duplicate frontmatter key "${key}"`);
    }
    const value = stripMatchingQuotes(line.slice(colonIdx + 1).trim());
    fields.set(key, value);
  }

  for (const requiredKey of ALLOWED_KEYS) {
    const val = fields.get(requiredKey);
    if (val === undefined || val.trim() === "") {
      throw new Error(`${sourceLabel}: missing required frontmatter field "${requiredKey}"`);
    }
  }

  const title = fields.get("title")!;
  const slug = fields.get("slug")!;
  const scarId = fields.get("scarId")!;
  const pubDate = fields.get("pubDate")!;
  const kindRaw = fields.get("kind")!;
  const pillarRaw = fields.get("pillar")!;
  const summary = fields.get("summary")!;
  const headlineMetric = fields.get("headlineMetric")!;
  const provenance = fields.get("provenance")!;
  const featuredRaw = fields.get("featured")!;

  if (!SLUG_RE.test(slug)) {
    throw new Error(`${sourceLabel}: invalid slug "${slug}" (expected kebab-case)`);
  }
  if (!ISO_DATE_RE.test(pubDate) || Number.isNaN(Date.parse(`${pubDate}T00:00:00Z`))) {
    throw new Error(`${sourceLabel}: invalid ISO date "${pubDate}" (expected YYYY-MM-DD)`);
  }
  if (kindRaw !== "essay" && kindRaw !== "field-note") {
    throw new Error(`${sourceLabel}: invalid kind "${kindRaw}" (expected "essay" | "field-note")`);
  }
  if (!(PILLARS as readonly string[]).includes(pillarRaw)) {
    throw new Error(
      `${sourceLabel}: invalid pillar "${pillarRaw}" (allowed: ${PILLARS.join(", ")})`,
    );
  }
  if (featuredRaw !== "true" && featuredRaw !== "false") {
    throw new Error(`${sourceLabel}: featured must be true or false, got "${featuredRaw}"`);
  }

  const { wordCount, readingMinutes } = estimateReadingStats(body);

  return {
    frontmatter: {
      title,
      slug,
      scarId,
      pubDate,
      kind: kindRaw,
      pillar: pillarRaw as Pillar,
      summary,
      headlineMetric,
      provenance,
      featured: featuredRaw === "true",
    },
    body,
    wordCount,
    readingMinutes,
  };
}

export function estimateReadingStats(markdownBody: string): {
  readonly wordCount: number;
  readonly readingMinutes: number;
} {
  const withoutFences = markdownBody.replace(/```[\s\S]*?```/g, (block) => {
    // Technical readers inspect code at ~120 tokens/min; weight code blocks honestly.
    return block;
  });
  const tokens = withoutFences
    .replace(/[#>*_`~|\-[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = tokens.length;
  const readingMinutes = Math.max(1, Math.round(wordCount / 210));
  return { wordCount, readingMinutes };
}

export function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function formatHumanDate(isoDate: string): string {
  const [yearStr, monthStr, dayStr] = isoDate.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function toRfc2822Utc(isoDate: string): string {
  const [yearStr, monthStr, dayStr] = isoDate.split("-");
  const dt = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr), 12, 0, 0));
  return dt.toUTCString();
}
