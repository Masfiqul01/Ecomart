import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { getProducts } from "@/services/product.service";
import { fetchTopVendors } from "@/services/public-vendor.service";

const publicRoutes = ["/", "/marketplace", "/deals", "/organic", "/electronics", "/groceries", "/collections", "/vendors", "/about", "/support", "/policies"];

// Bounds build-time work while covering the catalogue: 20 pages x 60
// products per page. Raise alongside generateSitemaps if the catalogue
// ever outgrows a single sitemap file (50,000 URL protocol limit).
const MAX_PRODUCT_PAGES = 20;
const PRODUCTS_PER_PAGE = 60;
const MAX_VENDORS = 100;

async function productEntries(baseUrl: string): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  try {
    for (let page = 1; page <= MAX_PRODUCT_PAGES; page += 1) {
      const result = await getProducts({ page, limit: PRODUCTS_PER_PAGE });
      for (const product of result.products) {
        const updatedAt = new Date(product.updatedAt);
        entries.push({
          url: `${baseUrl}/product/${product.slug}`,
          // Real catalogue timestamps help crawlers revisit changed
          // products first; skip the field if a row has a bad date.
          ...(Number.isNaN(updatedAt.getTime())
            ? {}
            : { lastModified: updatedAt }),
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }
      if (!result.hasNextPage) break;
    }
  } catch {
    // A data outage must never fail the build or empty the sitemap:
    // fall back to the static routes below.
    return [];
  }
  return entries;
}

async function vendorEntries(baseUrl: string): Promise<MetadataRoute.Sitemap> {
  try {
    const vendors = await fetchTopVendors(MAX_VENDORS);
    return vendors.map((vendor) => ({
      url: `${baseUrl}/vendors/${vendor.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticEntries: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/" || route === "/deals" ? ("daily" as const) : ("weekly" as const),
    priority: route === "/" ? 1 : route === "/deals" ? 0.9 : 0.7,
  }));

  const [products, vendors] = await Promise.all([productEntries(baseUrl), vendorEntries(baseUrl)]);
  return [...staticEntries, ...products, ...vendors];
}
