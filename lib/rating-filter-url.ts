/**
 * Shareable ?rating= links for category pages, mirroring the price
 * bands: plain links a shopper can send, with the floor seeded into
 * the existing sidebar rating filter on load.
 */

/** Rating floors offered as chips; 0 means any rating. */
export const RATING_FILTER_OPTIONS = [
  { value: 0, label: "Any rating" },
  { value: 3, label: "3 stars & up" },
  { value: 4, label: "4 stars & up" },
] as const;

/**
 * Parses ?rating=. Only the offered floors are honoured, so a
 * hand-edited link cannot seed a filter state the chips cannot show.
 */
export function parseRatingFilterParam(
  value: string | string[] | null | undefined
): number {
  const candidate = Number(Array.isArray(value) ? value[0] : value);
  return RATING_FILTER_OPTIONS.some((option) => option.value === candidate)
    ? candidate
    : 0;
}

/** Sidebar filter state for a URL rating floor. */
export function toFilterRatings(minRating: number): number[] {
  return minRating ? [minRating] : [];
}

/**
 * Category link carrying a rating floor while preserving the current
 * sort and price band, so chips compose instead of resetting each
 * other.
 */
export function buildCategoryRatingHref(
  pathname: string,
  minRating: number,
  current: { sort?: string | null; min?: string | null; max?: string | null; vendor?: string | null },
  defaultSort?: string
): string {
  const params = new URLSearchParams();
  if (current.sort && current.sort !== defaultSort) params.set("sort", current.sort);
  if (current.min) params.set("min", current.min);
  if (current.max) params.set("max", current.max);
  if (current.vendor) params.set("vendor", current.vendor);
  if (minRating) params.set("rating", String(minRating));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * Marketplace link carrying a rating floor while preserving the
 * current search, category, sort and price band, so the rating
 * chips compose with the category and price links already there.
 */
export function buildMarketplaceRatingHref(
  minRating: number,
  current: {
    search?: string;
    category?: string;
    sort?: string | null;
    min?: string | null;
    max?: string | null;
    vendor?: string | null;
  },
  defaultSort?: string
): string {
  const params = new URLSearchParams();
  if (current.search) params.set("search", current.search);
  if (current.category) params.set("category", current.category);
  if (current.sort && current.sort !== defaultSort) params.set("sort", current.sort);
  if (current.min) params.set("min", current.min);
  if (current.max) params.set("max", current.max);
  if (current.vendor) params.set("vendor", current.vendor);
  if (minRating) params.set("rating", String(minRating));
  const query = params.toString();
  return query ? `/marketplace?${query}` : "/marketplace";
}
