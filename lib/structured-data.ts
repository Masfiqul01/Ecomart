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

export type ItemListEntry = {
  name: string;
  /** Absolute URL of the listed item. */
  url: string;
};

/**
 * Builds an ItemList for a collection page (e.g. a vendor's products).
 * Entries missing a name or URL are dropped, duplicates by URL keep
 * only their first occurrence, and an empty list returns null so
 * callers can skip rendering the script tag entirely.
 */
export function buildItemListJsonLd(name: string, entries: ItemListEntry[]) {
  const seen = new Set<string>();
  const usable = entries.filter((entry) => {
    if (!entry.name.trim() || !entry.url.trim() || seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
  if (usable.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: name.trim(),
    numberOfItems: usable.length,
    itemListElement: usable.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name.trim(),
      url: entry.url,
    })),
  };
}
