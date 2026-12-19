# Deployment

EcoMarket deploys to Vercel from the `main` branch of
[Masfiqul01/Ecomart](https://github.com/Masfiqul01/Ecomart). Every push
to `main` triggers a Vercel production deployment and the GitHub
Actions CI workflow (lint, typecheck, tests, build).

## Environment variables

Set these in Vercel (Production) and in `.env.local` for local work.
`.env.example` documents every variable with placeholders.

| Variable | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel + local | Public Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Vercel + local | Publishable (anon) key; safe in browser code |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel only (server) | Required for vendor signup. Never prefix with `NEXT_PUBLIC_`, never commit it |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical site URL. When unset, production builds fall back to `https://ecomart.masfiqul.me` via `lib/site-url.ts` |

The app builds without Supabase credentials (clients initialize
lazily), but data-backed pages need a real project at runtime.

## Supabase checklist

1. Apply the latest migration in `supabase/migrations/` before
   deploying code that depends on it. Never edit an applied migration.
2. Auth → Email provider: enable **Confirm email** (signup uses the
   email OTP flow).
3. Configure production SMTP for confirmation and password-recovery
   mail.
4. Auth → Providers → Google: enable with the Google OAuth client ID
   and secret stored in Supabase only.
5. Auth URL configuration: Site URL `https://ecomart.masfiqul.me`;
   redirect allow-list includes
   `https://ecomart.masfiqul.me/auth/callback` and
   `http://localhost:3000/**` for local development.
6. In Google Cloud, authorize the app origins and use the Supabase
   callback `https://<project-ref>.supabase.co/auth/v1/callback` as
   the OAuth redirect URI.

## Release checklist

1. `npm run check` passes (lint, typecheck, unit tests).
2. `npm run build` passes locally.
3. Push to `main`; confirm the GitHub Actions run is green.
4. Confirm the Vercel deployment for the head commit succeeds.
5. Spot-check the live site: home page loads, a product page renders
   with correct title/OG tags, `https://ecomart.masfiqul.me/sitemap.xml`
   and `/robots.txt` use the production domain (never localhost).

## Rollback

Vercel keeps previous deployments: use "Promote to Production" on the
last known-good deployment, then fix forward with a new commit. Do not
force-push `main`.
