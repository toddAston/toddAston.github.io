import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { parsePostDocument } from "../src/lib/frontmatter.ts";
import { PUBLIC_BUNDLE_SKUS } from "../src/lib/bundles-data.ts";
import { scanTextForLeaks } from "../src/lib/leak-scanner.ts";
import { loadAllPostsFromDisk } from "../src/lib/posts-fs.ts";
import { SITE_META } from "../src/lib/site.ts";
import {
  FULFILLMENT_WORKER_ORIGIN,
  STRIPE_PAYMENT_LINKS,
  buildFulfillmentClaimUrl,
  isValidFulfillmentWorkerOrigin,
  isValidStripePaymentLink,
  resolveSkuStripeCheckout,
} from "../src/lib/stripe-checkout.ts";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STAGED_POSTS_DIR = path.join(ROOT_DIR, "staged-posts");
const STAGED_LINKEDIN_DIR = path.join(ROOT_DIR, "staged-linkedin");
const HOME_PAGE_PATH = path.join(ROOT_DIR, "src", "pages", "index.astro");
const POST_PAGE_PATH = path.join(ROOT_DIR, "src", "pages", "posts", "[slug].astro");
const BUNDLES_PAGE_PATH = path.join(ROOT_DIR, "src", "pages", "bundles", "index.astro");
const DIST_BUNDLES_HTML_PATH = path.join(ROOT_DIR, "dist", "bundles", "index.html");
const SAMPLES_DIR = path.join(ROOT_DIR, "public", "samples");

describe("pre-built 30-essay staging backlog & 6 live posts", () => {
  it("validates all live and staged Production Scar posts with zero collisions or leaks", async () => {
    const livePosts = await loadAllPostsFromDisk();
    assert.ok(livePosts.length >= 6, `expected >= 6 live posts, found ${livePosts.length}`);

    const seenSlugs = new Set(livePosts.map((p) => p.frontmatter.slug));
    const seenScars = new Set(livePosts.map((p) => p.frontmatter.scarId));

    const stagedFiles = (await readdir(STAGED_POSTS_DIR)).filter((f) => f.endsWith(".md")).sort();
    assert.ok(livePosts.length + stagedFiles.length >= 36, "expected >= 36 total Production Scar posts");

    for (const filename of stagedFiles) {
      const raw = await readFile(path.join(STAGED_POSTS_DIR, filename), "utf8");
      assert.deepEqual(scanTextForLeaks(raw, `staged-posts/${filename}`), []);
      const parsed = parsePostDocument(raw, `staged-posts/${filename}`);
      assert.equal(seenSlugs.has(parsed.frontmatter.slug), false, `duplicate slug ${parsed.frontmatter.slug}`);
      assert.equal(seenScars.has(parsed.frontmatter.scarId), false, `duplicate scarId ${parsed.frontmatter.scarId}`);
      seenSlugs.add(parsed.frontmatter.slug);
      seenScars.add(parsed.frontmatter.scarId);
    }

    const linkedinFiles = (await readdir(STAGED_LINKEDIN_DIR))
      .filter((f) => /^SCAR-\d+\.md$/.test(f))
      .sort();
    assert.ok(linkedinFiles.length >= 30, "expected >= 30 staged LinkedIn cuts");
    for (const filename of linkedinFiles) {
      const raw = await readFile(path.join(STAGED_LINKEDIN_DIR, filename), "utf8");
      assert.deepEqual(scanTextForLeaks(raw, `staged-linkedin/${filename}`), []);
    }
  });
});

describe("/bundles/ storefront & public allowlist boundary", () => {
  it("ships 29 free evaluation sample ZIPs, zero RELEASE archives, and clean dialog markup", async () => {
    const sampleFiles = await readdir(SAMPLES_DIR);
    const freeZips = sampleFiles.filter((f) => f.endsWith("-FREE-SAMPLE.zip"));
    const paidZips = sampleFiles.filter((f) => f.endsWith("-RELEASE.zip"));

    assert.equal(freeZips.length, 29, "expected 29 public -FREE-SAMPLE.zip archives");
    assert.equal(paidZips.length, 0, "paid -RELEASE.zip archives must never be placed in public/");

    const pageSource = await readFile(BUNDLES_PAGE_PATH, "utf8");
    const dataSource = await readFile(path.join(ROOT_DIR, "src", "lib", "bundles-data.ts"), "utf8");
    assert.ok(pageSource.includes('closedby="any"'), "expected light-dismiss native dialog");
    assert.ok(pageSource.includes("See What&rsquo;s Inside"), "expected plain-English details CTA");
    assert.ok(pageSource.includes("Try Free Sample"), "expected plain-English free sample CTA");
    assert.equal(pageSource.includes("Free ZIP ("), false, "cryptic Free ZIP CTA must not remain");
    assert.equal(pageSource.includes("CC BY-SA 4.0 ref"), false, "cryptic badge must not remain");

    assert.equal(PUBLIC_BUNDLE_SKUS.length, 29, "expected 29 public products");
    for (const sku of PUBLIC_BUNDLE_SKUS) {
      assert.ok(sku.cardHighlightsLabel.length > 0, `${sku.id} missing cardHighlightsLabel`);
      assert.ok(sku.cardHighlights.length >= 4, `${sku.id} expected >= 4 cardHighlights`);
      assert.ok(sku.cardSampleTeaser.length >= 25, `${sku.id} missing plain-English sample teaser`);
      for (const pill of sku.cardHighlights) {
        assert.equal(
          /\.(csv|json|md)$/i.test(pill),
          false,
          `${sku.id} card highlight "${pill}" must be plain English, not a raw filename`,
        );
      }
    }

    for (const banned of [
      "unproven ROI",
      "model_inference_tested",
      "PACK_AS_EACH",
      "HUMAN_ATTESTATION_REQUIRED",
      "Spec & SHA-256",
      "29-SKU",
    ]) {
      assert.equal(
        pageSource.toLowerCase().includes(banned.toLowerCase()),
        false,
        `banned anti-sales/jargon phrase "${banned}" in bundles/index.astro`,
      );
      assert.equal(
        dataSource.toLowerCase().includes(banned.toLowerCase()),
        false,
        `banned anti-sales/jargon phrase "${banned}" in bundles-data.ts`,
      );
    }
    assert.deepEqual(scanTextForLeaks(pageSource, "src/pages/bundles/index.astro"), []);
  });

  it("validates Stripe Payment Link origins, 50% LAUNCH50 prefill, and Worker fulfillment fail-closed", async () => {
    assert.equal(isValidStripePaymentLink("https://buy.stripe.com/aEU5kM8zN123456789"), true);
    assert.equal(
      isValidStripePaymentLink(
        "https://buy.stripe.com/aEU5kM8zN123456789?prefilled_promo_code=LAUNCH50",
      ),
      true,
    );
    assert.equal(
      isValidStripePaymentLink("https://buy.stripe.com/aEU5kM8zN123456789?evil=1"),
      false,
    );
    assert.equal(isValidStripePaymentLink("https://buy.stripe.com/test_aEU5kM8zN123456"), true);
    assert.equal(isValidStripePaymentLink("https://buy.stripe.com.evil.example/aEU5kM8zN"), false);
    assert.equal(isValidStripePaymentLink("http://buy.stripe.com/aEU5kM8zN123456789"), false);
    assert.equal(isValidStripePaymentLink("https://toadxaston.gumroad.com/l/anything"), false);
    assert.equal(isValidStripePaymentLink("https://buy.stripe.com/"), false);
    assert.equal(isValidStripePaymentLink(null), false);
    assert.equal(isValidStripePaymentLink(""), false);

    const seenStripeUrls = new Set<string>();
    for (const sku of PUBLIC_BUNDLE_SKUS) {
      assert.ok(sku.id in STRIPE_PAYMENT_LINKS, `missing STRIPE_PAYMENT_LINKS entry for ${sku.id}`);
      const resolved = resolveSkuStripeCheckout(sku.id);
      assert.equal(resolved.hasLiveStripe, true, `expected live Stripe links for ${sku.id}`);
      assert.ok(
        resolved.internalUrl && isValidStripePaymentLink(resolved.internalUrl),
        `invalid internalUrl on ${sku.id}`,
      );
      assert.ok(
        resolved.agencyUrl && isValidStripePaymentLink(resolved.agencyUrl),
        `invalid agencyUrl on ${sku.id}`,
      );
      assert.equal(
        resolved.internalUrl.includes("/test_"),
        false,
        `expected live-mode internalUrl on ${sku.id}`,
      );
      assert.equal(
        resolved.agencyUrl.includes("/test_"),
        false,
        `expected live-mode agencyUrl on ${sku.id}`,
      );
      assert.ok(
        resolved.internalUrl.includes("prefilled_promo_code=LAUNCH50"),
        `expected 50% LAUNCH50 prefilled promo on ${sku.id} internalUrl`,
      );
      assert.ok(
        resolved.agencyUrl.includes("prefilled_promo_code=LAUNCH50"),
        `expected 50% LAUNCH50 prefilled promo on ${sku.id} agencyUrl`,
      );
      assert.equal(
        seenStripeUrls.has(resolved.internalUrl),
        false,
        `duplicate Stripe URL ${resolved.internalUrl}`,
      );
      seenStripeUrls.add(resolved.internalUrl);
      assert.equal(
        seenStripeUrls.has(resolved.agencyUrl),
        false,
        `duplicate Stripe URL ${resolved.agencyUrl}`,
      );
      seenStripeUrls.add(resolved.agencyUrl);
    }
    assert.equal(seenStripeUrls.size, 58, "expected 58 unique live Stripe Payment Links");

    const stripeSrc = await readFile(
      path.join(ROOT_DIR, "src", "lib", "stripe-checkout.ts"),
      "utf8",
    );
    assert.deepEqual(scanTextForLeaks(stripeSrc, "src/lib/stripe-checkout.ts"), []);

    assert.equal(
      FULFILLMENT_WORKER_ORIGIN,
      "https://akb-bundle-fulfillment.toddaston.workers.dev",
    );
    assert.equal(
      isValidFulfillmentWorkerOrigin(FULFILLMENT_WORKER_ORIGIN),
      true,
    );
    assert.equal(
      isValidFulfillmentWorkerOrigin("http://akb-bundle-fulfillment.toddaston.workers.dev"),
      false,
    );
    assert.equal(
      isValidFulfillmentWorkerOrigin("https://akb-bundle-fulfillment.toddaston.workers.dev/claim"),
      false,
    );
    assert.equal(
      buildFulfillmentClaimUrl(
        "https://akb-bundle-fulfillment.toddaston.workers.dev",
        "cs_live_a1B2c3D4e5F6g7H8",
      ),
      "https://akb-bundle-fulfillment.toddaston.workers.dev/claim?session_id=cs_live_a1B2c3D4e5F6g7H8",
    );
    assert.equal(
      buildFulfillmentClaimUrl(
        "https://akb-bundle-fulfillment.toddaston.workers.dev",
        "javascript:alert(1)",
      ),
      null,
    );
  });

  it("enforces WCAG AA button contrast and zero high-specificity anchor overrides in bundles.css", async () => {
    const bundlesCss = await readFile(path.join(ROOT_DIR, "src", "styles", "bundles.css"), "utf8");
    const booksCss = await readFile(path.join(ROOT_DIR, "src", "styles", "books.css"), "utf8");

    // Guard against high-specificity .page a:not(...):not(...) rules overriding button text color
    assert.equal(
      /\.bundles-page\s+a:not\(/.test(bundlesCss),
      false,
      "bundles.css must use :where(a:not(...)) so button classes are never overridden by link specificity",
    );
    assert.equal(
      /\.books-page\s+a:not\(/.test(booksCss),
      false,
      "books.css must use :where(a:not(...)) so component link classes are never overridden",
    );
    assert.ok(
      bundlesCss.includes("grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr))"),
      "expected 3-column pack grid in bundles.css",
    );
    assert.ok(
      bundlesCss.includes('[data-license-ready="true"][data-license-view="internal"]'),
      "expected CSS dual-anchor license toggle in bundles.css",
    );

    const chan = (hex: string, idx: number): number => {
      const c = Number.parseInt(hex.slice(idx, idx + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const lum = (hex: string): number =>
      0.2126 * chan(hex, 1) + 0.7152 * chan(hex, 3) + 0.0722 * chan(hex, 5);
    const contrast = (fg: string, bg: string): number => {
      const l1 = lum(fg);
      const l2 = lum(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const extractToken = (name: string): string => {
      const m = bundlesCss.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
      const val = m?.[1];
      assert.ok(val, `missing token ${name} in bundles.css`);
      return val;
    };

    for (const token of [
      "--bnd-primary-light",
      "--bnd-primary-hover-light",
      "--bnd-primary-dark",
      "--bnd-primary-hover-dark",
    ]) {
      const bg = extractToken(token);
      const ratio = contrast("#ffffff", bg);
      assert.ok(
        ratio >= 4.5,
        `expected >= 4.5:1 WCAG AA white text contrast on ${token} (${bg}), got ${ratio.toFixed(2)}:1`,
      );
    }
  });

  it("wires homepage and post colophon funnel links and emits valid 29-item Product JSON-LD", async () => {
    const homeSource = await readFile(HOME_PAGE_PATH, "utf8");
    assert.ok(homeSource.includes('href="/bundles/"'), "index.astro missing /bundles/ CTA link");
    assert.ok(
      homeSource.includes('data-track-action="navigate_to_bundles"'),
      "index.astro missing navigate_to_bundles tracking action",
    );
    assert.ok(
      homeSource.includes('data-track-placement="home_bundles_card"'),
      "index.astro missing home_bundles_card tracking placement",
    );
    assert.deepEqual(scanTextForLeaks(homeSource, "src/pages/index.astro"), []);

    const postSource = await readFile(POST_PAGE_PATH, "utf8");
    const postAnchorTags = postSource.match(/<a\b[^>]*>/g) ?? [];
    const postBundlesAnchor = postAnchorTags.find(
      (tag) =>
        tag.includes('href="/bundles/"') &&
        tag.includes('data-track-action="navigate_to_bundles"') &&
        tag.includes('data-track-placement="post_colophon_bundles"'),
    );
    assert.ok(
      postBundlesAnchor,
      'posts/[slug].astro must include an <a> tag with href="/bundles/", data-track-action="navigate_to_bundles", and data-track-placement="post_colophon_bundles"',
    );
    assert.deepEqual(scanTextForLeaks(postSource, "src/pages/posts/[slug].astro"), []);

    const bundlesSource = await readFile(BUNDLES_PAGE_PATH, "utf8");
    assert.ok(
      bundlesSource.includes("application/ld+json"),
      "bundles/index.astro missing application/ld+json script",
    );
    assert.ok(
      bundlesSource.includes('.replace(/</g, "\\\\u003c")'),
      'bundles/index.astro must escape "<" as "\\u003c" in JSON-LD script output',
    );
    assert.ok(
      bundlesSource.includes('"CollectionPage"'),
      "bundles/index.astro missing CollectionPage JSON-LD schema",
    );
    assert.ok(
      bundlesSource.includes('"ItemList"'),
      "bundles/index.astro missing ItemList JSON-LD schema",
    );
    assert.ok(
      bundlesSource.includes('"AggregateOffer"'),
      "bundles/index.astro missing AggregateOffer JSON-LD schema",
    );
    assert.equal(PUBLIC_BUNDLE_SKUS.length, 29, "expected 29 public catalog items for JSON-LD");

    let distHtml: string;
    try {
      distHtml = await readFile(DIST_BUNDLES_HTML_PATH, "utf8");
    } catch {
      assert.fail(
        `Built storefront missing at ${DIST_BUNDLES_HTML_PATH}; run "npm run build" before running tests`,
      );
    }

    const jsonLdMatch = distHtml.match(
      /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i,
    );
    assert.ok(jsonLdMatch?.[1], "dist/bundles/index.html missing application/ld+json payload");
    const rawJsonLd = jsonLdMatch[1];
    assert.equal(
      rawJsonLd.includes("<"),
      false,
      "emitted application/ld+json payload must not contain raw '<' characters",
    );
    assert.deepEqual(
      scanTextForLeaks(rawJsonLd, "dist/bundles/index.html#json-ld"),
      [],
      "emitted application/ld+json payload must pass scanTextForLeaks",
    );
    assert.equal(
      rawJsonLd.includes("-RELEASE.zip"),
      false,
      "JSON-LD must never include paid -RELEASE.zip references",
    );

    const domIds = new Set<string>();
    for (const match of distHtml.matchAll(/\bid="([^"]+)"/g)) {
      if (match[1]) domIds.add(match[1]);
    }

    const parsed = JSON.parse(rawJsonLd) as {
      "@context"?: string;
      "@type"?: string;
      name?: string;
      url?: string;
      mainEntity?: {
        "@type"?: string;
        numberOfItems?: number;
        itemListElement?: Array<{
          "@type"?: string;
          position?: number;
          item?: {
            "@type"?: string;
            sku?: string;
            name?: string;
            description?: string;
            url?: string;
            offers?: {
              "@type"?: string;
              priceCurrency?: string;
              lowPrice?: number;
              highPrice?: number;
              offerCount?: number;
            };
          };
        }>;
      };
    };

    assert.equal(parsed["@context"], "https://schema.org");
    assert.equal(parsed["@type"], "CollectionPage");
    assert.equal(parsed.name, "Agent Knowledge Bundles — Todd Aston");
    assert.equal(parsed.url, `${SITE_META.siteUrl}/bundles/`);
    assert.equal(parsed.mainEntity?.["@type"], "ItemList");
    assert.equal(parsed.mainEntity?.numberOfItems, 29);
    assert.equal(parsed.mainEntity?.itemListElement?.length, 29);

    for (const [idx, entry] of (parsed.mainEntity?.itemListElement ?? []).entries()) {
      const expectedSku = PUBLIC_BUNDLE_SKUS[idx];
      assert.ok(expectedSku, `missing PUBLIC_BUNDLE_SKUS entry at index ${idx}`);
      assert.equal(entry["@type"], "ListItem");
      assert.equal(entry.position, idx + 1);
      assert.equal(entry.item?.["@type"], "Product");
      assert.equal(entry.item?.sku, expectedSku.id);
      assert.equal(entry.item?.name, expectedSku.title);
      const expectedUrl = `${SITE_META.siteUrl}/bundles/#${expectedSku.slug}`;
      assert.equal(entry.item?.url, expectedUrl);
      const fragment = entry.item?.url?.split("#")[1];
      assert.ok(fragment, `JSON-LD item #${idx + 1} (${expectedSku.id}) missing #fragment`);
      assert.ok(
        domIds.has(fragment),
        `JSON-LD item #${idx + 1} (${expectedSku.id}) fragment "#${fragment}" does not match any id="..." in dist/bundles/index.html`,
      );
      assert.equal(entry.item?.offers?.["@type"], "AggregateOffer");
      assert.equal(entry.item?.offers?.priceCurrency, "USD");
      assert.equal(entry.item?.offers?.offerCount, 2);
      assert.equal(typeof entry.item?.offers?.lowPrice, "number");
      assert.equal(typeof entry.item?.offers?.highPrice, "number");
      assert.ok((entry.item?.offers?.lowPrice ?? 0) > 0);
      assert.ok((entry.item?.offers?.lowPrice ?? 0) <= (entry.item?.offers?.highPrice ?? 0));
    }
  });
});
