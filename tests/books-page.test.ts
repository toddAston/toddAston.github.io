import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { scanTextForLeaks } from "../src/lib/leak-scanner.ts";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BOOKS_PAGE_PATH = path.join(ROOT_DIR, "src", "pages", "books", "index.astro");
const FOOTER_PATH = path.join(ROOT_DIR, "src", "components", "Footer.astro");
const BOOKS_IMG_DIR = path.join(ROOT_DIR, "public", "images", "books");

describe("/books/ landing page integrity", () => {
  it("prioritizes the book with verified Amazon link, JSON-LD metadata, free excerpt, and quiet tooling", async () => {
    const source = await readFile(BOOKS_PAGE_PATH, "utf8");
    const footer = await readFile(FOOTER_PATH, "utf8");

    assert.ok(
      source.includes("https://www.amazon.com/dp/B0HX48LQYJ"),
      "missing verified Amazon paperback URL",
    );
    assert.ok(source.includes('type="application/ld+json"'), "missing JSON-LD Book metadata");
    assert.ok(source.includes('value: "B0HX48LQYJ"'), "missing ASIN in JSON-LD metadata");
    assert.ok(source.includes('bookEdition: "First Edition 1.0.0"'), "missing edition in JSON-LD");
    assert.ok(source.includes('id="excerpt"'), "missing #excerpt anchor target");
    assert.ok(source.includes("SITE_META.briefGuardRepoUrl"), "missing brief-guard GitHub link");
    assert.ok(source.includes("SITE_META.gumroadBookUrl"), "missing Gumroad companion link");
    assert.ok(source.includes("PRODUCTION_KITS"), "missing companion kits table data");

    // Ensure the book heading appears before the quiet open-source disclosure
    const bookHeadingIdx = source.indexOf('<h1 id="book-title">Engineering Long-Horizon AI Agents</h1>');
    const ossSectionIdx = source.indexOf('id="open-source"');
    assert.ok(bookHeadingIdx !== -1, "missing book H1");
    assert.ok(ossSectionIdx !== -1, "missing companion code section");
    assert.ok(bookHeadingIdx < ossSectionIdx, "book H1 must precede companion code section");

    // Ensure removed clutter stays removed from visible markup
    const markupStart = source.indexOf("<div class=\"books-page\">");
    assert.ok(markupStart !== -1, "missing .books-page container");
    const visibleMarkup = source.slice(markupStart);
    assert.doesNotMatch(visibleMarkup, /\b85[\s-]pages?\b/i, "avoid visible 85-page boast");
    assert.doesNotMatch(visibleMarkup, /&mdash;|—/, "avoid AI-coded em-dashes in copy");
    assert.doesNotMatch(source, /\$\s?(?:49|129|399)\b/, "found stale hard-coded price");
    assert.doesNotMatch(footer, /Built with TypeScript/i, "removed footer runtime bloat text");

    // Accessibility: never nest heading tags inside <summary>
    const summaries = source.match(/<summary[\s\S]*?<\/summary>/gi) ?? [];
    assert.ok(summaries.length >= 1, "expected progressive-disclosure summary");
    for (const summary of summaries) {
      assert.doesNotMatch(summary, /<h[1-6]\b/i, "headings must not be nested inside <summary>");
    }

    assert.deepEqual(scanTextForLeaks(source, "src/pages/books/index.astro"), []);
  });

  it("ships optimized cover and metadata-stripped author portrait assets", async () => {
    const coverPng = await readFile(
      path.join(BOOKS_IMG_DIR, "engineering-long-horizon-ai-agents-cover.png"),
    );
    const coverWebp = await readFile(
      path.join(BOOKS_IMG_DIR, "engineering-long-horizon-ai-agents-cover.webp"),
    );
    const portraitJpg = await readFile(path.join(BOOKS_IMG_DIR, "todd-aston-portrait.jpg"));
    const portraitWebp = await readFile(path.join(BOOKS_IMG_DIR, "todd-aston-portrait.webp"));

    for (const [label, buf] of [
      ["cover.png", coverPng],
      ["cover.webp", coverWebp],
      ["portrait.jpg", portraitJpg],
      ["portrait.webp", portraitWebp],
    ] as const) {
      assert.ok(buf.byteLength > 1000, `${label} unexpectedly small`);
      assert.equal(buf.includes(Buffer.from("Exif\0\0")), false, `${label} contains EXIF header`);
      assert.equal(
        buf.includes(Buffer.from("http://ns.adobe.com/xap")),
        false,
        `${label} contains XMP metadata`,
      );
      assert.equal(buf.includes(Buffer.from("8BIM")), false, `${label} contains Photoshop metadata`);
    }
  });
});
