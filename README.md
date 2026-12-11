# Todd Aston — Personal Engineering Blog & Systems Portfolio

A blog-first personal engineering site built with **strict TypeScript**, **Node.js 22+**, and **Astro 5**—using **zero runtime client bloat** and **zero npm helper dependencies** outside the Astro component compiler.

## Architecture

- **Routes:**
  - `/` — Blog-first engineering log (filterable by technical pillar) + symmetrical 50/50 links to `/work/` and `/books/`.
  - `/posts/[slug]/` — Long-form essays and field notes with build-time Shiki dual-theme syntax highlighting and a monospaced `ProvenanceBar`.
  - `/work/` — Four architecture case studies (`Crucible & DGM`, `Hermit Sandbox`, `PG17 & POSIX Outbox`, `Zero-Bloat Ops & Diffusion`).
  - `/books/` — MIT open-source `brief-guard` (`v1.0.0`) and *Engineering Long-Horizon AI Agents* (with a full Chapter 5 excerpt inline).
  - `/about/` — Background, engineering principles, and contact links.
  - `/rss.xml` & `/sitemap.xml` — Generated via zero-dependency TypeScript (`src/lib/posts-fs.ts`).
- **Zero-Dependency Node.js Core (`src/lib/` & `scripts/`):**
  - `src/lib/frontmatter.ts` — Fail-closed frontmatter parser/validator (rejects unknown keys), reading-time estimator, and XML escaper.
  - `src/lib/leak-scanner.ts` — Static secret, local Windows path, RFC1918, and Tailscale CGNAT IP leak detector.
  - `scripts/verify-build.ts` — Post-build gate checking internal links, RSS/sitemap completeness, and zero-leak output across `dist/`.
  - `tests/portfolio.test.ts` — Native `node --test` unit suite (`node:test` + `node:assert/strict`).

## Commands

```powershell
# Run native Node.js TypeScript unit tests (< 150ms)
npm test

# Typecheck, run tests, build static HTML/XML, and run post-build link + leak gate
npm run verify

# Start local dev server
npm run dev
```

## Updating Your Custom Domain

Edit `siteUrl` in `src/lib/site.ts`, `site` in `astro.config.mjs`, and `Sitemap:` in `public/robots.txt`, then run `npm run verify`.
