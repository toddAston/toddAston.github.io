import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  escapeXml,
  estimateReadingStats,
  parsePostDocument,
} from "../src/lib/frontmatter.ts";
import { scanTextForLeaks } from "../src/lib/leak-scanner.ts";
import {
  buildRssXml,
  buildSitemapXml,
  loadAllPostsFromDisk,
} from "../src/lib/posts-fs.ts";

const VALID_SAMPLE = `---
title: "Sample Post: Checking Edge Cases"
slug: "sample-post"
scarId: "SCAR-99"
pubDate: "2026-12-10"
kind: "field-note"
pillar: "Postgres, POSIX & State"
summary: "Short summary of a real failure."
headlineMetric: "0 regressions across 30 runs"
provenance: "commit deadbeef"
featured: false
---

Here is a sample post body with \`inline code\` and enough words to compute reading stats cleanly.
`;

describe("frontmatter parser (fail-closed)", () => {
  it("parses valid post frontmatter and computes reading time", () => {
    const parsed = parsePostDocument(VALID_SAMPLE, "sample.md");
    assert.equal(parsed.frontmatter.slug, "sample-post");
    assert.equal(parsed.frontmatter.kind, "field-note");
    assert.equal(parsed.frontmatter.featured, false);
    assert.ok(parsed.readingMinutes >= 1);
    assert.ok(parsed.wordCount >= 10);
  });

  it("rejects unknown frontmatter keys fail-closed", () => {
    const withUnknown = VALID_SAMPLE.replace("featured: false", "featured: false\ndraftMode: true");
    assert.throws(() => parsePostDocument(withUnknown, "bad.md"), /unknown frontmatter key "draftMode"/);
  });

  it("rejects invalid pillar names and malformed dates", () => {
    const badPillar = VALID_SAMPLE.replace("Postgres, POSIX & State", "AI Hype");
    assert.throws(() => parsePostDocument(badPillar, "pillar.md"), /invalid pillar/);

    const badDate = VALID_SAMPLE.replace("2026-12-10", "12/10/2026");
    assert.throws(() => parsePostDocument(badDate, "date.md"), /invalid ISO date/);
  });

  it("escapes XML special characters cleanly", () => {
    assert.equal(escapeXml('a < b & c > "d" \'e\''), "a &lt; b &amp; c &gt; &quot;d&quot; &apos;e&apos;");
    const stats = estimateReadingStats("word ".repeat(420));
    assert.equal(stats.readingMinutes, 2);
  });
});

describe("seeded production posts & XML feeds", () => {
  it("loads all seeded posts in reverse-chronological order with zero leaks", async () => {
    const posts = await loadAllPostsFromDisk();
    assert.ok(posts.length >= 2, `expected at least 2 published posts, got ${posts.length}`);

    for (let i = 1; i < posts.length; i += 1) {
      const prev = posts[i - 1]!;
      const curr = posts[i]!;
      assert.ok(
        prev.frontmatter.pubDate >= curr.frontmatter.pubDate,
        `posts out of date order: ${prev.frontmatter.slug} vs ${curr.frontmatter.slug}`,
      );
    }

    for (const post of posts) {
      const leaks = scanTextForLeaks(post.body, post.frontmatter.slug);
      assert.deepEqual(leaks, [], `unexpected leak in ${post.frontmatter.slug}`);
    }
  });

  it("builds valid RSS 2.0 and Sitemap XML covering every post", async () => {
    const posts = await loadAllPostsFromDisk();
    const rss = buildRssXml(posts, "https://toddaston.dev");
    assert.match(rss, /<rss version="2\.0"/);
    assert.equal((rss.match(/<item>/g) ?? []).length, posts.length);

    const sitemap = buildSitemapXml(posts, "https://toddaston.dev");
    assert.match(sitemap, /<loc>https:\/\/toddaston\.dev\/work\/<\/loc>/);
    assert.match(sitemap, /<loc>https:\/\/toddaston\.dev\/books\/<\/loc>/);
    for (const post of posts) {
      assert.ok(
        sitemap.includes(`https://toddaston.dev/posts/${post.frontmatter.slug}/`),
        `missing ${post.frontmatter.slug} in sitemap`,
      );
    }
  });
});

describe("leak scanner", () => {
  it("flags Windows paths, Tailscale CGNAT IPs, and AWS keys while allowing IMDSv2 docs IP", () => {
    const dirty = "Path G:\\toadspond-backup\\srv and host 100.92.14.8 plus AKIAIOSFODNN7EXAMPLE";
    const findings = scanTextForLeaks(dirty, "dirty.html");
    const rules = findings.map((f) => f.ruleId);
    assert.ok(rules.includes("local-windows-path"));
    assert.ok(rules.includes("tailscale-cgnat-ip"));
    assert.ok(rules.includes("aws-access-key"));

    const cleanAppSecNote = "IMDSv2 metadata endpoint 169.254.169.254 must bypass HTTP_PROXY.";
    assert.deepEqual(scanTextForLeaks(cleanAppSecNote, "clean.html"), []);
  });
});
