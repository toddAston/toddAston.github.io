// Fail-closed Stripe Payment Link registry & origin validator for /bundles/.
// Only public https://buy.stripe.com/... URLs belong in this file — NEVER place sk_live_, rk_live_, or whsec_ secrets here.

export type LicenseTier = "internal" | "agency";

export interface SkuStripeLinks {
  readonly internalUrl: string | null;
  readonly agencyUrl: string | null;
}

export interface ResolvedSkuCheckout {
  readonly hasLiveStripe: boolean;
  readonly internalUrl: string | null;
  readonly agencyUrl: string | null;
}

export const ACTIVE_LAUNCH_DISCOUNT = {
  enabled: true,
  percentOff: 50,
  promoCode: "LAUNCH50",
  badgeLabel: "50% Launch Discount",
} as const;

export function computeDiscountedUsd(regularUsd: number): number {
  if (!ACTIVE_LAUNCH_DISCOUNT.enabled) return regularUsd;
  return Math.round(regularUsd * 100 * (1 - ACTIVE_LAUNCH_DISCOUNT.percentOff / 100)) / 100;
}

export function formatUsd(amountUsd: number): string {
  return Number.isInteger(amountUsd) ? `$${amountUsd}` : `$${amountUsd.toFixed(2)}`;
}

const TRUSTED_STRIPE_CHECKOUT_URL = "https://buy.stripe.com";

interface OriginLike {
  readonly opaque: boolean;
  isSameOrigin(other: OriginLike): boolean;
}

interface OriginConstructorLike {
  from(value: unknown): OriginLike;
}

/**
 * Validates that a candidate string is an exact https://buy.stripe.com/<id> Payment Link URL.
 * Uses the platform Origin API when available (Modern Web Guidance validate-origins) with a
 * strict new URL() tuple-origin fallback so prefix spoofing (https://buy.stripe.com.evil.tld)
 * and scheme downgrades (http://) are rejected fail-closed.
 */
export function isValidStripePaymentLink(candidate: string | null | undefined): candidate is string {
  if (typeof candidate !== "string") return false;
  const trimmed = candidate.trim();
  if (trimmed.length === 0) return false;

  try {
    const parsed = new URL(trimmed);
    const originCtor = (globalThis as unknown as { Origin?: OriginConstructorLike }).Origin;
    const sameOrigin =
      typeof originCtor?.from === "function"
        ? (() => {
            const candidateOrigin = originCtor.from(trimmed);
            const trustedOrigin = originCtor.from(TRUSTED_STRIPE_CHECKOUT_URL);
            return !candidateOrigin.opaque && candidateOrigin.isSameOrigin(trustedOrigin);
          })()
        : parsed.origin !== "null" &&
          parsed.protocol === "https:" &&
          parsed.origin === TRUSTED_STRIPE_CHECKOUT_URL;

    if (!sameOrigin) return false;

    // Require a non-empty payment-link slug segment (e.g. /aEU... or /test_...) with safe URL chars
    const slugPath = parsed.pathname.replace(/^\/+/, "");
    if (!/^(?:test_)?[A-Za-z0-9]{6,64}$/.test(slugPath)) {
      return false;
    }

    // Allow only empty query string or a safe prefilled_promo_code parameter
    for (const [key, val] of parsed.searchParams.entries()) {
      if (key !== "prefilled_promo_code" || !/^[A-Za-z0-9_-]{3,40}$/.test(val)) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Populated automatically by G:/Agent_Knowledge_Bundles/public_storefront/sync_stripe_links.mjs
 * once Stripe Payment Links are minted via the Stripe MCP plugin.
 * Any SKU with null URLs gracefully falls back to mailto: license inquiry on /bundles/.
 */
export const STRIPE_PAYMENT_LINKS: Readonly<Record<string, SkuStripeLinks>> = {
  C01: { internalUrl: "https://buy.stripe.com/14A3cwaNJ50Q3Xk3Hu5wI00", agencyUrl: "https://buy.stripe.com/14AbJ29JFgJy1Pca5S5wI01" },
  C02: { internalUrl: "https://buy.stripe.com/6oU5kE9JF0KA9hEgug5wI02", agencyUrl: "https://buy.stripe.com/6oU8wQdZValaalIem85wI03" },
  C03: { internalUrl: "https://buy.stripe.com/5kQ4gAbRN0KAalIem85wI04", agencyUrl: "https://buy.stripe.com/eVq4gA4plfFu79w5PC5wI05" },
  C04: { internalUrl: "https://buy.stripe.com/7sYaEY7Bxbpe65s1zm5wI06", agencyUrl: "https://buy.stripe.com/bJe6oIg83eBq51o91O5wI07" },
  C05: { internalUrl: "https://buy.stripe.com/dRm14o9JF64U0L86TG5wI08", agencyUrl: "https://buy.stripe.com/6oU9AU095eBq79wgug5wI09" },
  B01: { internalUrl: "https://buy.stripe.com/6oU6oIf3ZalactQ91O5wI0a", agencyUrl: "https://buy.stripe.com/8x228s8FB78Y8dA3Hu5wI0b" },
  B02: { internalUrl: "https://buy.stripe.com/5kQcN62hd8d28dA91O5wI0c", agencyUrl: "https://buy.stripe.com/5kQ7sM2hdbpe0L80vi5wI0d" },
  B03: { internalUrl: "https://buy.stripe.com/9B6dRa8FB3WMctQ4Ly5wI0e", agencyUrl: "https://buy.stripe.com/3cI7sM9JFcti0L8b9W5wI0f" },
  B04: { internalUrl: "https://buy.stripe.com/4gM8wQ9JFdxm51o3Hu5wI0g", agencyUrl: "https://buy.stripe.com/5kQ5kEbRN64U8dA6TG5wI0h" },
  B05: { internalUrl: "https://buy.stripe.com/6oUdRag83dxmgK62Dq5wI0i", agencyUrl: "https://buy.stripe.com/8x2eVe8FB3WM8dAfqc5wI0j" },
  B06: { internalUrl: "https://buy.stripe.com/3cIaEY4pl78Y0L8gug5wI0k", agencyUrl: "https://buy.stripe.com/aFafZi095eBqfG2di45wI0l" },
  B07: { internalUrl: "https://buy.stripe.com/fZu8wQ2hdfFu3Xk2Dq5wI0m", agencyUrl: "https://buy.stripe.com/4gMeVe0951OE1Pcb9W5wI0n" },
  B08: { internalUrl: "https://buy.stripe.com/cNieVeg8350Q3Xk0vi5wI0o", agencyUrl: "https://buy.stripe.com/6oU14o0959h61Pc3Hu5wI0p" },
  B09: { internalUrl: "https://buy.stripe.com/7sY3cw8FB0KA1Pc4Ly5wI0q", agencyUrl: "https://buy.stripe.com/dRm3cw8FBdxm8dA5PC5wI0r" },
  B10: { internalUrl: "https://buy.stripe.com/8x2bJ2dZVeBqctQgug5wI0s", agencyUrl: "https://buy.stripe.com/00w3cw6xt0KAfG2di45wI0t" },
  B11: { internalUrl: "https://buy.stripe.com/dRm6oIbRN2SIdxU0vi5wI0u", agencyUrl: "https://buy.stripe.com/28E00k2hdgJy79w91O5wI0v" },
  B12: { internalUrl: "https://buy.stripe.com/6oUdRa9JFcti2Tg4Ly5wI0w", agencyUrl: "https://buy.stripe.com/aFaaEY9JFbpe2Tg1zm5wI0x" },
  B13: { internalUrl: "https://buy.stripe.com/3cIaEYcVR1OEeBYb9W5wI0y", agencyUrl: "https://buy.stripe.com/4gM28sdZV8d2gK64Ly5wI0z" },
  B14: { internalUrl: "https://buy.stripe.com/fZu8wQ7Bx50QgK64Ly5wI0A", agencyUrl: "https://buy.stripe.com/14A14of3Z64UfG20vi5wI0B" },
  B15: { internalUrl: "https://buy.stripe.com/6oU28s09564U65s2Dq5wI0C", agencyUrl: "https://buy.stripe.com/00w9AUbRNcti3Xk4Ly5wI0D" },
  B16: { internalUrl: "https://buy.stripe.com/00w6oIdZV3WM9hE5PC5wI0E", agencyUrl: "https://buy.stripe.com/00w6oIbRNctialI2Dq5wI0F" },
  B17: { internalUrl: "https://buy.stripe.com/6oU28s4plbpe0L87XK5wI0G", agencyUrl: "https://buy.stripe.com/4gM00kdZV1OEgK6b9W5wI0H" },
  B18: { internalUrl: "https://buy.stripe.com/00w6oIdZVfFufG2di45wI0I", agencyUrl: "https://buy.stripe.com/28EcN69JFctibpMce05wI0J" },
  B19: { internalUrl: "https://buy.stripe.com/fZueVe8FB64UeBY2Dq5wI0K", agencyUrl: "https://buy.stripe.com/dRm14oaNJfFu3Xkb9W5wI0L" },
  B20: { internalUrl: "https://buy.stripe.com/5kQ4gAg833WM8dA4Ly5wI0M", agencyUrl: "https://buy.stripe.com/eVq5kE9JFdxmbpMem85wI0N" },
  B21: { internalUrl: "https://buy.stripe.com/8x27sM3lhbpeeBY7XK5wI0O", agencyUrl: "https://buy.stripe.com/9B614o9JFeBqeBYfqc5wI0P" },
  B22: { internalUrl: "https://buy.stripe.com/3cI14o9JFfFudxU3Hu5wI0Q", agencyUrl: "https://buy.stripe.com/8x26oI4pl0KA51oa5S5wI0R" },
  B23: { internalUrl: "https://buy.stripe.com/5kQ6oI2hd3WMctQdi45wI0S", agencyUrl: "https://buy.stripe.com/28EaEY4plfFufG291O5wI0T" },
  B24: { internalUrl: "https://buy.stripe.com/28EfZi6xt1OEctQ6TG5wI0U", agencyUrl: "https://buy.stripe.com/3cI28sf3ZeBqgK66TG5wI0V" },
};

function attachLaunchPromo(url: string | null): string | null {
  if (!url) return null;
  if (!ACTIVE_LAUNCH_DISCOUNT.enabled) return url;
  const parsed = new URL(url);
  parsed.searchParams.set("prefilled_promo_code", ACTIVE_LAUNCH_DISCOUNT.promoCode);
  return parsed.toString();
}

export function resolveSkuStripeCheckout(skuId: string): ResolvedSkuCheckout {
  const entry = STRIPE_PAYMENT_LINKS[skuId];
  const rawInternal =
    entry && isValidStripePaymentLink(entry.internalUrl) ? entry.internalUrl.trim() : null;
  const rawAgency =
    entry && isValidStripePaymentLink(entry.agencyUrl) ? entry.agencyUrl.trim() : null;
  const internalUrl = attachLaunchPromo(rawInternal);
  const agencyUrl = attachLaunchPromo(rawAgency);
  return {
    hasLiveStripe: internalUrl !== null || agencyUrl !== null,
    internalUrl,
    agencyUrl,
  };
}

/**
 * Cloudflare Worker origin for instant post-checkout download verification (/claim & /download).
 * Automatically populated by cloudflare_fulfillment/deploy_r2_and_worker.ps1 on deployment.
 */
export const FULFILLMENT_WORKER_ORIGIN: string | null = "https://akb-bundle-fulfillment.toddaston.workers.dev";

const STRIPE_SESSION_ID_RE = /^cs_(?:live|test)_[A-Za-z0-9_]{8,140}$/;

export function isValidFulfillmentWorkerOrigin(candidate: string | null | undefined): candidate is string {
  if (typeof candidate !== "string") return false;
  const trimmed = candidate.trim();
  if (trimmed.length === 0) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.origin !== "null" &&
      parsed.protocol === "https:" &&
      parsed.pathname === "/" &&
      parsed.search === "" &&
      parsed.hash === "" &&
      parsed.origin === trimmed.replace(/\/+$/, "")
    );
  } catch {
    return false;
  }
}

export function buildFulfillmentClaimUrl(
  workerOrigin: string | null | undefined,
  sessionId: string | null | undefined,
): string | null {
  if (!isValidFulfillmentWorkerOrigin(workerOrigin)) return null;
  if (typeof sessionId !== "string") return null;
  const cleanSession = sessionId.trim();
  if (!STRIPE_SESSION_ID_RE.test(cleanSession)) return null;
  const claimUrl = new URL("/claim", workerOrigin.trim());
  claimUrl.searchParams.set("session_id", cleanSession);
  return claimUrl.toString();
}

export const POST_PURCHASE_QUICKSTART_STEPS: readonly string[] = [
  "Save your .zip now: Click Download Your Bundle (.zip) above and save it to your computer (your download window stays active right here on this page for 72 hours; no license activation key is needed).",
  "Unzip & open HOSTS.md first: Extract the .zip into a regular folder and open HOSTS.md (or PORTABLE_EDITION.md) for 2-minute setup steps in Claude Code, Cursor, Codex, Antigravity, or Claude Projects. (Note: SKILL.md is written as instructions for your AI assistant to read!)",
  "Optional 10-second self-test: With Python 3.10+ installed, open Terminal or PowerShell inside the unzipped folder and run python -B evals/run_evals.py to confirm the built-in test cases pass on your machine.",
  "Run on a copy of your files: Point your AI workspace (or the offline Python scripts) at a copy of your spreadsheets or docs, then review holds.csv and decisions.csv before signing off.",
];
