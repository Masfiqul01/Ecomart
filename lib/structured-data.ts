/**
 * Builders for schema.org JSON-LD blocks.
 *
 * Pure helpers so the shape search engines consume is unit-testable and
 * pages stay thin: they pass names/URLs in and render the returned
 * object inside an application/ld+json script tag.
 */

export type BreadcrumbItem = {
  name: string;
  /** Absolute URL of the crumb; omit for the current page (last item). */
  url?: string;
};

/**
 * Builds a BreadcrumbList for a page trail such as
 * Home -> Marketplace -> Product title. Items with blank names are
 * dropped, positions are renumbered from 1, and an empty trail returns
 * null so callers can skip rendering the script tag entirely.
 */
export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  const usable = items.filter((item) => item.name.trim().length > 0);
  if (usable.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: usable.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name.trim(),
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}
