/**
 * Shareable ?vendor= links for category pages, mirroring the price
 * and rating bands: a plain link a shopper can send, with the vendor
 * seeded into the existing sidebar vendor filter on load.
 */

/**
 * Parses ?vendor=. The sidebar vendor filter is single-select, so
 * only one id is honoured. Ids are vendor UUIDs from the catalogue;
 * anything with characters outside that shape (or absurdly long) is
 * dropped so a hand-edited link cannot seed a mystery filter state.
 */
export function parseVendorFilterParam(
  value: string | string[] | null | undefined
): string | null {
  const candidate = (Array.isArray(value) ? value[0] : value)?.trim();
  if (!candidate || candidate.length > 64) return null;
  return /^[A-Za-z0-9-]+$/.test(candidate) ? candidate : null;
}

/** Sidebar filter state for a URL vendor id. */
export function toFilterVendors(vendorId: string | null): string[] {
  return vendorId ? [vendorId] : [];
}

/**
 * Category link carrying a vendor filter while preserving the
 * current sort, price band and rating floor, so filters compose
 * instead of resetting each other.
 */
export function buildCategoryVendorHref(
  pathname: string,
  vendorId: string | null,
  current: {
    sort?: string | null;
    min?: string | null;
    max?: string | null;
    rating?: number;
  },
  defaultSort?: string
): string {
  const params = new URLSearchParams();
  if (current.sort && current.sort !== defaultSort) params.set("sort", current.sort);
  if (current.min) params.set("min", current.min);
  if (current.max) params.set("max", current.max);
  if (current.rating) params.set("rating", String(current.rating));
  if (vendorId) params.set("vendor", vendorId);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * Marketplace link carrying a vendor filter while preserving the
 * current search, category, sort, price band and rating floor, so
 * a vendor link shared from a category page keeps working there.
 * Passing null clears the vendor and keeps everything else.
 */
export function buildMarketplaceVendorHref(
  vendorId: string | null,
  current: {
    search?: string;
    category?: string;
    sort?: string | null;
    min?: string | null;
    max?: string | null;
    rating?: number;
  },
  defaultSort?: string
): string {
  const params = new URLSearchParams();
  if (current.search) params.set("search", current.search);
  if (current.category) params.set("category", current.category);
  if (current.sort && current.sort !== defaultSort) params.set("sort", current.sort);
  if (current.min) params.set("min", current.min);
  if (current.max) params.set("max", current.max);
  if (current.rating) params.set("rating", String(current.rating));
  if (vendorId) params.set("vendor", vendorId);
  const query = params.toString();
  return query ? `/marketplace?${query}` : "/marketplace";
}
