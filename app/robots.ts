import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/account/", "/vendor/", "/api/", "/auth/", "/cart", "/checkout/"] },
    sitemap: `${baseUrl.replace(/\/$/, "")}/sitemap.xml`,
  };
}
