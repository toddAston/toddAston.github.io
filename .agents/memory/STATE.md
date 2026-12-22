# Portfolio Site Working Memory (`c:\Users\Toadx\portfolio-site`)

## Active Goal & Branch
- **Branch:** `main` (`HEAD` & `origin/main` at `b4c7cba`; uncommitted Clarity + PostHog + `oaiq` behavioral telemetry changes cleanly re-applied on working tree).
- **Goal:** Run **Microsoft Clarity** + **PostHog** alongside **OpenAI Ads (`oaiq`)** on `toddaston.github.io` (now serving 6 live essays + `/books/` + `/bundles/` 29-SKU storefront, with 30 essays staged in `staged-posts/`).

## Current Truth
- Pushed `b4c7cba` live to `origin/main`: 6 live essays (`01`–`06`), `/bundles/` interactive 29-SKU storefront (`4` held-record exercises + `29` SHA-256 `-FREE-SAMPLE.zip` downloads), and `30` pre-verified essays in `staged-posts/` + `staged-linkedin/`.
- Preserved uncommitted telemetry edits on `main` working tree (`src/components/AnalyticsHead.astro`, `src/layouts/BaseLayout.astro`, `src/lib/site.ts`, `src/pages/books/index.astro`, `src/pages/index.astro`, `tests/analytics.test.ts`, `.gitignore`) with `{ label: "Bundles", href: "/bundles/" }` and `/bundles/` author link cleanly merged (`17/17` tests pass).

## Decisions & Dead Ends
- **Zero Gumroad coupling (User Directive 2026-12-22):** Do NOT add Gumroad UTM forwarding, click tracking, or Gumroad analytics integration.
- **No npm analytics packages:** Preserves zero-runtime-dependency Astro policy (`README.md`) via lightweight inline async snippets.

## Immediate Next Steps
1. Receive Todd's public **Microsoft Clarity Project ID** and **PostHog Project API Key** (`phc_...`, plus US vs EU host), populate `DEFAULT_ANALYTICS_IDS` in `src/lib/site.ts`, run `npm run publish:pages`, commit, and push `origin/main`.
2. Drip 1 staged essay per day via `npm run stage:publish-next && npm run publish:pages`.
