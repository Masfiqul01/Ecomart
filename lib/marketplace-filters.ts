/**
 * Active-filter rules for the marketplace page.
 *
 * Category, price band, rating floor and vendor each live in the URL
 * as shareable params. When two or more stack up, shoppers need one
 * obvious way back to the full catalogue instead of clearing chips
 * one by one. Pure helpers so the counting and the clear-all link
 * are unit-testable without rendering the page.
 */

export type MarketplaceFilterState = {
  category?: string | null;
  hasPriceRange?: boolean;
  minRating?: number;
  vendorId?: string | null;
};

/** How many marketplace filters are narrowing the grid right now. */
export function countActiveMarketplaceFilters(
  state: MarketplaceFilterState
): number {
  return (
    (state.category ? 1 : 0) +
    (state.hasPriceRange ? 1 : 0) +
    (state.minRating ? 1 : 0) +
    (state.vendorId ? 1 : 0)
  );
}

/**
 * Marketplace link with every filter cleared. Search and sort are
 * kept: clearing filters should never throw away what the shopper
 * typed or silently reorder the grid.
 */
export function clearMarketplaceFiltersHref(options: {
  search?: string;
  sort?: string | null;
  defaultSort: string;
}): string {
  const params = new URLSearchParams();
  if (options.search?.trim()) params.set("search", options.search.trim());
  if (options.sort && options.sort !== options.defaultSort) {
    params.set("sort", options.sort);
  }
  const query = params.toString();
  return query ? `/marketplace?${query}` : "/marketplace";
}

export type MarketplaceFilterLabelState = MarketplaceFilterState & {
  /** Pre-formatted price band, e.g. from formatPriceRange. */
  priceLabel?: string;
};

/**
 * Human labels for each active marketplace filter, in the order the
 * controls appear on the page, so a summary chip row can name
 * exactly why the grid is short (mirrors the vendors directory).
 * The vendor id is never shown raw: the server does not know the
 * shop name here, so the chip just says one vendor is selected.
 */
export function marketplaceFilterLabels(
  state: MarketplaceFilterLabelState
): string[] {
  const labels: string[] = [];
  if (state.category) labels.push(`Category: ${state.category}`);
  if (state.hasPriceRange) {
    labels.push(state.priceLabel ? `Price: ${state.priceLabel}` : "Price filter");
  }
  if (state.minRating) labels.push(`Rated ${state.minRating}+`);
  if (state.vendorId) labels.push("One vendor");
  return labels;
}
