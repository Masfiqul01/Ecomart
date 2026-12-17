import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

const publicRoutes = ["/", "/marketplace", "/deals", "/organic", "/electronics", "/groceries", "/collections", "/about", "/support", "/policies"];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/" || route === "/deals" ? ("daily" as const) : ("weekly" as const),
    priority: route === "/" ? 1 : route === "/deals" ? 0.9 : 0.7,
  }));
}
