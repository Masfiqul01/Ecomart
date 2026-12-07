# Ecomart

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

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
