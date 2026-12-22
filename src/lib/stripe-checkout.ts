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
  C01: { internalUrl: null, agencyUrl: null },
  C02: { internalUrl: null, agencyUrl: null },
  C03: { internalUrl: null, agencyUrl: null },
  C04: { internalUrl: null, agencyUrl: null },
  C05: { internalUrl: null, agencyUrl: null },
  B01: { internalUrl: null, agencyUrl: null },
  B02: { internalUrl: null, agencyUrl: null },
  B03: { internalUrl: null, agencyUrl: null },
  B04: { internalUrl: null, agencyUrl: null },
  B05: { internalUrl: null, agencyUrl: null },
  B06: { internalUrl: null, agencyUrl: null },
  B07: { internalUrl: null, agencyUrl: null },
  B08: { internalUrl: null, agencyUrl: null },
  B09: { internalUrl: null, agencyUrl: null },
  B10: { internalUrl: null, agencyUrl: null },
  B11: { internalUrl: null, agencyUrl: null },
  B12: { internalUrl: null, agencyUrl: null },
  B13: { internalUrl: null, agencyUrl: null },
  B14: { internalUrl: null, agencyUrl: null },
  B15: { internalUrl: null, agencyUrl: null },
  B16: { internalUrl: null, agencyUrl: null },
  B17: { internalUrl: null, agencyUrl: null },
  B18: { internalUrl: null, agencyUrl: null },
  B19: { internalUrl: null, agencyUrl: null },
  B20: { internalUrl: null, agencyUrl: null },
  B21: { internalUrl: null, agencyUrl: null },
  B22: { internalUrl: null, agencyUrl: null },
  B23: { internalUrl: null, agencyUrl: null },
  B24: { internalUrl: null, agencyUrl: null },
};

export function resolveSkuStripeCheckout(skuId: string): ResolvedSkuCheckout {
  const entry = STRIPE_PAYMENT_LINKS[skuId];
  const internalUrl = entry && isValidStripePaymentLink(entry.internalUrl) ? entry.internalUrl.trim() : null;
  const agencyUrl = entry && isValidStripePaymentLink(entry.agencyUrl) ? entry.agencyUrl.trim() : null;
  return {
    hasLiveStripe: internalUrl !== null || agencyUrl !== null,
    internalUrl,
    agencyUrl,
  };
}

export const POST_PURCHASE_QUICKSTART_STEPS: readonly string[] = [
  "Keep your Stripe email receipt and PDF invoice recording your edition (1.0.0) and license tier (Internal or Agency).",
  "Once your private release archive arrives, extract it into a fresh folder and open SKILL.md and HOSTS.md to pick your AI tool setup.",
  "Run python -B evals/run_evals.py from the extracted package root (Python 3.10+) to verify the built-in test cases locally before running on your own files.",
];
