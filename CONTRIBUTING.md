# Contributing to EcoMarket

Thanks for helping improve EcoMarket. This project is a Next.js 16 + React 19 storefront backed by Supabase, deployed on Vercel. The live site is https://ecomart.masfiqul.me.

## Before you write code

- This is Next.js 16 — APIs and conventions differ from older versions. Read the relevant guide in `node_modules/next/dist/docs/` before using an unfamiliar API (see `AGENTS.md`).
- Keep changes small and atomic: one clear behaviour per commit.
- Additive work (new features, fixes, tests, perf, SEO, docs) is welcome. Do not delete or replace an existing feature without the owner's approval first — open an issue or ask in the PR description.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in your own Supabase values; never commit real secrets
npm run dev
```

The app builds without Supabase credentials (clients are created lazily), but data-backed pages need a real Supabase project to show live data.

## Checks

Run these before every commit:

```bash
npm run check   # lint + typecheck + unit tests
npm run build   # production build
```

All three must pass. If a change breaks a check and cannot be fixed within the same commit, drop the commit and pick a smaller change — never push a red state.

## Commit style

Conventional commits, English, imperative mood:

```
feat: show estimated delivery date range on in-stock products
fix: skip out-of-stock items in wishlist add-all and report the result
test: cover safe-redirect rules against open-redirect tricks
```

Common prefixes: `feat`, `fix`, `test`, `perf`, `a11y`, `seo`, `docs`, `ci`, `chore`.

## Guardrails

- Do not edit applied Supabase migrations, `.env` files, or secrets.
- Do not change order/payment money semantics or auth role logic without tests covering the change and owner approval.
- Add or update unit tests (Vitest, next to the code as `*.test.ts`) for new logic in `lib/` and `services/`.
- Verify on the deployed site after merge: GitHub Actions CI and the Vercel deployment must both be green.

## Pull requests

Use the PR template: say what changed, tick the checks you ran, and note anything intentionally left out. Small PRs get reviewed faster.
