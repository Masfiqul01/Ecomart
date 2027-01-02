# Ecomart

[![CI](https://github.com/Masfiqul01/Ecomart/actions/workflows/ci.yml/badge.svg)](https://github.com/Masfiqul01/Ecomart/actions/workflows/ci.yml)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-green?logo=supabase)](https://supabase.com)
[![Deployed on Vercel](https://img.shields.io/badge/Vercel-live-black?logo=vercel)](https://ecomart.masfiqul.me)

A full-stack e-commerce marketplace for sustainable products, built with Next.js and Supabase. Customers can browse, search, and order products from independent vendors; vendors get their own dashboard for products, inventory, orders, and payouts. Live at [ecomart.masfiqul.me](https://ecomart.masfiqul.me).

## Features

- **Storefront** — home page with flash sales and curated collections, category browsing, product filters and shareable sort URLs, product detail pages with variants, quick view, related products, recently viewed items, side-by-side product comparison with shareable links, live search suggestions with recent searches, a district delivery-charge estimator, a deals page with per-category counts and a live in-stock summary, and shareable wishlist links with an in-stock total
- **Cart & checkout** — persistent cart and wishlist, free-shipping progress, promo-code validation, server-priced orders with stock reservation and idempotent checkout, order cancellation with stock restore, and an order tracking timeline
- **Accounts** — customer and vendor signup with email OTP and Google OAuth, address book, order history, wishlist, and account settings
- **Vendor portal** — multi-step registration, product and inventory management, order handling, promotions, customer views, analytics, and payout settings
- **Admin** — control center for platform oversight
- **Catalog** — real food catalog with estimated BDT pricing plus a clearly marked synthetic showcase catalog (Electronics, Eco-Home, Personal Care)

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) with React 19 and TypeScript
- [Supabase](https://supabase.com) — Postgres, Auth (email OTP + Google), and Row Level Security
- Tailwind CSS 4, Framer Motion, GSAP, Lucide icons
- Vitest for unit tests (350+ tests), ESLint + TypeScript checks in GitHub Actions CI, Dependabot for weekly updates
- Deployed on Vercel

## Getting Started

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You will need a `.env.local` with the Supabase values described below (see `.env.example`). Without them the app still builds — Supabase clients initialize lazily — but data-backed pages need a real project.

Useful scripts:

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
npm test           # Vitest unit tests
npm run build      # production build
```

## Supabase Authentication

The app uses Supabase Auth with cookie-based sessions through `@supabase/ssr`. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` and in the production deployment environment. Vendor signup also requires `SUPABASE_SERVICE_ROLE_KEY` as a server-only deployment variable; never prefix it with `NEXT_PUBLIC_` or expose it to browser code.

Apply the latest Supabase migration before deploying. It makes new profiles customers by default and prevents users from changing their own database role. Vendor registration assigns the vendor role through a server-only endpoint.

In the Supabase Dashboard:

1. Enable the Email provider and **Confirm email**. The customer and vendor signup forms use the email confirmation OTP.
2. Configure production SMTP so verification and password-recovery messages are delivered reliably.
3. Enable Google under **Authentication → Sign In / Providers** and enter the Google OAuth client ID and secret there. Do not put provider secrets in this repository or a `NEXT_PUBLIC_` variable.
4. Set the Site URL to `https://ecomart.masfiqul.me` and allow `http://localhost:3000/**` plus `https://ecomart.masfiqul.me/auth/callback`.

In Google Cloud, authorize the app's local origin and `https://ecomart.masfiqul.me` and use `https://rbceiygbegotvuqvhjor.supabase.co/auth/v1/callback` as the OAuth redirect URI. The app exchanges OAuth and password-recovery codes at `/auth/callback`.

The login and signup screens already include the Google button and the app callback creates a normal customer session. If Google returns an error, verify that the provider is enabled in Supabase and that the redirect URLs match exactly; provider credentials must stay in Supabase/Google Cloud and are not stored in this repository.

## Production deployment checklist

1. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, and the server-only `SUPABASE_SERVICE_ROLE_KEY` in the hosting provider. Never expose the service-role key with a `NEXT_PUBLIC_` prefix.
2. Apply every SQL migration in `supabase/migrations` to the production Supabase project before deploying the app.
3. Configure Supabase Auth Site URL and redirect URLs for the production domain, then enable Google with credentials in Supabase Dashboard.
4. Configure production SMTP for email OTP and password reset messages.
5. Run `npm run lint` and `npm run build` before release, then smoke-test login, Google auth, cart, checkout, order cancellation, vendor login, and flash-sale links.

## Orders and Payments

The checkout does not integrate a payment gateway. Customer orders are created by the server using current database prices and stock, with an idempotency key to make retries safe. New orders use the `manual` payment method and remain `pending`; no payment is marked as paid by checkout. Customers can cancel an order only while it is still pending and unpaid, which restores reserved stock and records the cancellation in order history.

Apply the migrations in `supabase/migrations` before deploying these order changes. The migrations in the repository are not applied automatically by the application.

## Synthetic Catalog

Run `node --env-file=.env.local scripts/import-synthetic-catalog.mjs` to add the Electronics, Eco-Home, and Personal Care showcase catalog. These generated listings are marked as demos, use estimated BDT prices, and have zero stock; they are visible for browsing but cannot be purchased.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
