import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { scanTextForLeaks } from "../src/lib/leak-scanner.ts";
import { DEFAULT_ANALYTICS_IDS, resolveAnalyticsConfig } from "../src/lib/site.ts";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_TS_PATH = path.join(ROOT_DIR, "src", "lib", "site.ts");
const ANALYTICS_HEAD_PATH = path.join(ROOT_DIR, "src", "components", "AnalyticsHead.astro");
const BASE_LAYOUT_PATH = path.join(ROOT_DIR, "src", "layouts", "BaseLayout.astro");
const BOOKS_PAGE_PATH = path.join(ROOT_DIR, "src", "pages", "books", "index.astro");
const HOME_PAGE_PATH = path.join(ROOT_DIR, "src", "pages", "index.astro");

describe("analytics configuration resolver", () => {
  it("returns safe defaults when env overrides are absent", () => {
    const cfg = resolveAnalyticsConfig({});
    assert.equal(cfg.openaiAdsPixelId, DEFAULT_ANALYTICS_IDS.openaiAdsPixelId);
    assert.equal(cfg.openaiAdsPixelId, "Qkxjp5egvrNzdumQAau7gE");
    assert.equal(cfg.clarityProjectId, "zx96tshgqy");
    assert.equal(cfg.posthogProjectKey, "phc_xAZempLV5V4eHfdd5bbBggnCwhS4VUzhPUtcMFWobiVm");
    assert.equal(cfg.posthogHost, "https://us.i.posthog.com");
  });

  it("applies trimmed env overrides and strips trailing slashes from PostHog host", () => {
    const cfg = resolveAnalyticsConfig({
      PUBLIC_CLARITY_PROJECT_ID: "  clr_test123 ",
      PUBLIC_POSTHOG_KEY: " phc_test456 ",
      PUBLIC_POSTHOG_HOST: "https://eu.i.posthog.com///",
    });
    assert.equal(cfg.clarityProjectId, "clr_test123");
    assert.equal(cfg.posthogProjectKey, "phc_test456");
    assert.equal(cfg.posthogHost, "https://eu.i.posthog.com");
    assert.equal(cfg.openaiAdsPixelId, DEFAULT_ANALYTICS_IDS.openaiAdsPixelId);
  });
});

describe("behavioral analytics head & zero-Gumroad funnel instrumentation", () => {
  it("places AnalyticsHead after meta charset in BaseLayout without hardcoded debug:true", async () => {
    const layout = await readFile(BASE_LAYOUT_PATH, "utf8");
    const charsetIdx = layout.indexOf('<meta charset="utf-8" />');
    const analyticsIdx = layout.indexOf("<AnalyticsHead />");

    assert.ok(charsetIdx !== -1, "missing meta charset");
    assert.ok(analyticsIdx !== -1, "missing <AnalyticsHead /> in BaseLayout");
    assert.ok(charsetIdx < analyticsIdx, "<meta charset> must precede <AnalyticsHead />");
    assert.doesNotMatch(layout, /debug\s*:\s*true/, "must not hardcode debug:true in BaseLayout");
  });

  it("wires Clarity, PostHog, OpenAI Ads events, low fetchPriority, localhost guard, and zero Gumroad tracking", async () => {
    const head = await readFile(ANALYTICS_HEAD_PATH, "utf8");

    assert.ok(head.includes("https://www.clarity.ms/tag/"), "missing Microsoft Clarity loader URL");
    assert.ok(head.includes('person_profiles: "identified_only"'), "missing PostHog person_profiles config");
    assert.ok(head.includes("contents_viewed"), "missing OpenAI Ads contents_viewed event");
    assert.ok(head.includes("checkout_started"), "missing OpenAI Ads checkout_started event");
    assert.ok(head.includes('fetchPriority = "low"'), "missing low fetchPriority for async scripts");
    assert.ok(head.includes("analytics_debug"), "missing analytics_debug preview/localhost override");
    assert.ok(head.includes("IntersectionObserver"), "missing section dwell IntersectionObserver");
    assert.ok(head.includes('pathname.startsWith("/bundles")'), "missing /bundles/ page_group classification");
    assert.ok(head.includes("free_sample_download"), "missing free-sample ZIP download tracking");
    assert.ok(head.includes("stripe_checkout_click"), "missing Stripe checkout CTA tracking");
    assert.ok(head.includes("stripe_checkout_returned"), "missing Stripe checkout return tracking");
    assert.doesNotMatch(head, /gumroad/i, "AnalyticsHead must have zero Gumroad coupling");
  });

  it("instruments Amazon CTAs and reading milestones on /books/ and / while leaving Gumroad untracked", async () => {
    const books = await readFile(BOOKS_PAGE_PATH, "utf8");
    const home = await readFile(HOME_PAGE_PATH, "utf8");

    for (const placement of [
      "books_hero_primary",
      "books_hero_url",
      "books_excerpt_bottom",
    ] as const) {
      assert.ok(
        books.includes(`data-track-amazon="${placement}"`),
        `missing /books/ Amazon tracking placement: ${placement}`,
      );
    }

    for (const section of [
      "books_1_hero",
      "books_2_mechanism",
      "books_3_contents",
      "books_4_excerpt_start",
      "books_5_excerpt_completed",
      "books_6_author",
    ] as const) {
      assert.ok(
        books.includes(`data-track-section="${section}"`),
        `missing /books/ section tracking milestone: ${section}`,
      );
    }

    assert.ok(
      books.includes('data-track-details="books_7_companion_packages"'),
      "missing progressive-disclosure tracking attribute on /books/",
    );

    // Ensure Gumroad links on /books/ have zero data-track-* attributes
    const gumroadAnchors = books.match(/<a\b[^>]*SITE_META\.gumroadBookUrl[^>]*>/g) ?? [];
    assert.ok(gumroadAnchors.length >= 1, "expected existing Gumroad links to remain untouched");
    for (const anchor of gumroadAnchors) {
      assert.doesNotMatch(
        anchor,
        /\bdata-track-/,
        `Gumroad link must not carry tracking attributes: ${anchor}`,
      );
    }

    assert.ok(
      home.includes('data-track-amazon="home_monograph_card"'),
      "missing homepage Amazon tracking placement",
    );
    assert.ok(
      home.includes('data-track-action="navigate_to_books"'),
      "missing homepage /books/ navigation tracking attribute",
    );
  });

  it("contains zero secret or local-path leaks across analytics and instrumented pages", async () => {
    for (const [label, filePath] of [
      ["src/lib/site.ts", SITE_TS_PATH],
      ["src/components/AnalyticsHead.astro", ANALYTICS_HEAD_PATH],
      ["src/layouts/BaseLayout.astro", BASE_LAYOUT_PATH],
      ["src/pages/books/index.astro", BOOKS_PAGE_PATH],
      ["src/pages/index.astro", HOME_PAGE_PATH],
    ] as const) {
      const text = await readFile(filePath, "utf8");
      assert.deepEqual(scanTextForLeaks(text, label), [], `leak detected in ${label}`);
    }
  });
});
