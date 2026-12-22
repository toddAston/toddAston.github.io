import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  escapeXml,
  parsePostDocument,
  toRfc2822Utc,
  type ParsedPost,
} from "./frontmatter.ts";
import { SITE_META } from "./site.ts";

export const POSTS_DIR = path.resolve(process.cwd(), "src", "posts");

export async function loadAllPostsFromDisk(postsDir: string = POSTS_DIR): Promise<ParsedPost[]> {
  const entries = await readdir(postsDir, { withFileTypes: true });
  const mdFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();

  const seenSlugs = new Set<string>();
  const seenScarIds = new Set<string>();
  const parsed: ParsedPost[] = [];

  for (const filename of mdFiles) {
    const fullPath = path.join(postsDir, filename);
    const raw = await readFile(fullPath, "utf8");
    const post = parsePostDocument(raw, filename);

    if (seenSlugs.has(post.frontmatter.slug)) {
      throw new Error(`Duplicate post slug "${post.frontmatter.slug}" in ${filename}`);
    }
    if (seenScarIds.has(post.frontmatter.scarId)) {
      throw new Error(`Duplicate scarId "${post.frontmatter.scarId}" in ${filename}`);
    }
    seenSlugs.add(post.frontmatter.slug);
    seenScarIds.add(post.frontmatter.scarId);
    parsed.push(post);
  }

  return parsed.sort((a, b) => {
    const byDate = b.frontmatter.pubDate.localeCompare(a.frontmatter.pubDate);
    if (byDate !== 0) {
      return byDate;
    }
    return a.frontmatter.scarId.localeCompare(b.frontmatter.scarId);
  });
}

export function buildRssXml(posts: readonly ParsedPost[], siteUrl: string = SITE_META.siteUrl): string {
  const base = siteUrl.replace(/\/+$/, "");
  const itemsXml = posts
    .map((post) => {
      const url = `${base}/posts/${post.frontmatter.slug}/`;
      return [
        "    <item>",
        `      <title>${escapeXml(post.frontmatter.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${escapeXml(toRfc2822Utc(post.frontmatter.pubDate))}</pubDate>`,
        `      <category>${escapeXml(post.frontmatter.pillar)}</category>`,
        `      <description>${escapeXml(`${post.frontmatter.summary} [${post.frontmatter.headlineMetric}]`)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const latestDate = posts[0]?.frontmatter.pubDate ?? "2026-12-10";

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(SITE_META.title)}</title>`,
    `    <link>${escapeXml(`${base}/`)}</link>`,
    `    <description>${escapeXml(SITE_META.description)}</description>`,
    "    <language>en-us</language>",
    `    <lastBuildDate>${escapeXml(toRfc2822Utc(latestDate))}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(`${base}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

export function buildSitemapXml(
  posts: readonly ParsedPost[],
  siteUrl: string = SITE_META.siteUrl,
): string {
  const base = siteUrl.replace(/\/+$/, "");
  const staticPaths = ["/", "/work/", "/books/", "/bundles/", "/about/"];
  const urls = [
    ...staticPaths.map((route) => ({ loc: `${base}${route}`, lastmod: "2026-12-10" })),
    ...posts.map((p) => ({
      loc: `${base}/posts/${p.frontmatter.slug}/`,
      lastmod: p.frontmatter.pubDate,
    })),
  ];

  const entriesXml = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n  </url>`,
    )
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entriesXml,
    "</urlset>",
    "",
  ].join("\n");
}
