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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
