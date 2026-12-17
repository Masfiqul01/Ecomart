const PRODUCTION_SITE_URL = "https://ecomart.masfiqul.me";

/**
 * Resolve the public base URL of the site.
 *
 * Order: explicit NEXT_PUBLIC_SITE_URL, then the Vercel production
 * domain, then the canonical production domain in production builds.
 * Localhost is only ever used during local development, so a missing
 * env var on the host can never leak localhost URLs into canonical
 * tags, the sitemap, robots.txt, or structured data.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) {
    return `https://${vercelProduction.replace(/\/$/, "")}`;
  }

  if (process.env.NODE_ENV === "production") {
    return PRODUCTION_SITE_URL;
  }

  return "http://localhost:3000";
}
