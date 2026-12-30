# Architecture

EcoMarket (Ecomart) is a full-stack e-commerce marketplace built with
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and
Supabase. It is deployed on Vercel at
[ecomart.masfiqul.me](https://ecomart.masfiqul.me).

## Repository layout

| Path | What lives there |
| --- | --- |
| `app/` | Routes (App Router), page components, contexts, hooks |
| `app/components/` | UI components grouped by area (cart, checkout, products, vendor, account, deals, home, layout) |
| `app/context/` | Client state providers: auth, cart, wishlist, vendor |
| `app/hooks/` | Data and UI hooks (`useProducts`, `useProduct`, `useQuickView`, pagination, auth guard) |
| `app/api/` | Server route handlers (orders, order cancellation, account deletion, vendor signup) |
| `services/` | Data-access and domain services talking to Supabase (products, orders, vendors, wishlist, notifications) |
| `lib/` | Small pure helpers with unit tests (formatting, site URL, delivery estimates, cart totals, countdown, order timeline) |
| `data/` | Product/catalog types and seed-shaped data definitions |
| `supabase/migrations/` | Applied database migrations (never edit an applied migration; add a new one) |

## Request flow

- **Storefront pages** are a mix of server components (marketplace,
  vendor profiles, product pages with per-product metadata and JSON-LD)
  and client components for interactive areas (cart, checkout, deals).
- **Data access** goes through `services/*`, which use the Supabase
  clients from `lib/supabase.ts` (browser) and `lib/supabase/server.ts`
  / `lib/supabase-admin.ts` (server-only). Clients are created lazily so
  `next build` succeeds without credentials.
- **Orders** are created through `POST /api/orders`: the route checks
  same-origin, content type and payload size, validates every field,
  and requires a UUID idempotency key so a retried checkout cannot
  create a duplicate order. Prices are resolved server-side; the client
  only sends product ids and quantities.
- **Auth** uses Supabase Auth with cookie sessions via `@supabase/ssr`.
  Email OTP and Google OAuth both land on `/auth/callback`. New
  profiles default to the customer role; vendor role assignment happens
  only through the server-only vendor-signup endpoint. Redirect targets
  after login are sanitized by `lib/auth-redirect.ts` (open-redirect
  protection, unit-tested).

## Shareable filter links

- Marketplace and category pages read filters from the URL
  (`?sort=`, `?min=`/`?max=`, `?rating=`, `?vendor=`), so a filtered
  view can be shared and the back button restores it. Pure parsing
  and link-building helpers live in `lib/price-range-url.ts`,
  `lib/rating-filter-url.ts` and `lib/vendor-filter-url.ts`; unknown
  values fall back to defaults instead of seeding mystery state.
- Vendor quick-pick chips (category pages and marketplace) show each
  shop's active product count from `lib/vendor-options.ts`, fullest
  shops first, capped so the row stays scannable while always
  keeping the active vendor visible.
- The `/vendors` directory composes `?q=`, `?sort=`, `?verified=1`,
  `?minRating=` and `?minProducts=`; with two or more filters active
  it offers a clear-all link that keeps the chosen sort
  (`lib/vendor-directory.ts`).

## SEO

- `lib/site-url.ts` resolves the public base URL (explicit env, then
  Vercel production domain, then the canonical production domain).
  Localhost is development-only, so canonical tags, the sitemap and
  robots.txt can never leak localhost URLs in production.
- `app/sitemap.ts` emits static routes plus product and vendor URLs
  with a static fallback when the database is unreachable.
- Per-page metadata exists for products, marketplace (search/category
  aware), vendor profiles and deals; the root layout carries
  Organization + WebSite JSON-LD with a search action.

## Money rules (do not change casually)

- Cart totals (tax rate, shipping fee, free-shipping threshold) live in
  `lib/cart-totals.ts` and are unit-tested. Server-side order pricing
  is authoritative; the client numbers are display estimates.
- Stock is reserved at order time and restored on cancellation.

## Quality gates

- `npm run check` runs ESLint, `tsc --noEmit` and the Vitest suite.
- GitHub Actions runs the same checks plus `next build` on every push.
- Pure logic (formatting, totals, timelines, redirect safety, delivery
  estimates) is covered by unit tests in `lib/` and `services/`.

See `CONTRIBUTING.md` for setup and commit conventions, and
`docs/DEPLOYMENT.md` for the release checklist.
