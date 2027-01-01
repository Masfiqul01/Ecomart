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

export type MarketplaceFilterChip = {
  key: "search" | "category" | "price" | "rating" | "vendor";
  label: string;
  /** Link removing only this filter, keeping every other param. */
  href: string;
};

export type MarketplaceChipState = {
  search?: string;
  category?: string | null;
  min?: string | null;
  max?: string | null;
  priceLabel?: string;
  minRating?: number;
  vendorId?: string | null;
  sort?: string | null;
  defaultSort: string;
};

/**
 * Removable summary chips for the marketplace: each chip names one
 * active narrowing (search included) and links to the same page
 * without it, so shoppers can drop a single filter instead of
 * clearing everything. Sort is always preserved.
 */
export function marketplaceFilterChips(
  state: MarketplaceChipState
): MarketplaceFilterChip[] {
  const build = (omit: MarketplaceFilterChip["key"]): string => {
    const params = new URLSearchParams();
    if (omit !== "search" && state.search?.trim()) {
      params.set("search", state.search.trim());
    }
    if (omit !== "category" && state.category) {
      params.set("category", state.category);
    }
    if (omit !== "price") {
      if (state.min) params.set("min", state.min);
      if (state.max) params.set("max", state.max);
    }
    if (omit !== "rating" && state.minRating) {
      params.set("rating", String(state.minRating));
    }
    if (omit !== "vendor" && state.vendorId) {
      params.set("vendor", state.vendorId);
    }
    if (state.sort && state.sort !== state.defaultSort) {
      params.set("sort", state.sort);
    }
    const query = params.toString();
    return query ? `/marketplace?${query}` : "/marketplace";
  };

  const chips: MarketplaceFilterChip[] = [];
  if (state.search?.trim()) {
    chips.push({
      key: "search",
      label: `Search: "${state.search.trim()}"`,
      href: build("search"),
    });
  }
  if (state.category) {
    chips.push({
      key: "category",
      label: `Category: ${state.category}`,
      href: build("category"),
    });
  }
  if (state.min || state.max) {
    chips.push({
      key: "price",
      label: state.priceLabel ? `Price: ${state.priceLabel}` : "Price filter",
      href: build("price"),
    });
  }
  if (state.minRating) {
    chips.push({
      key: "rating",
      label: `Rated ${state.minRating}+`,
      href: build("rating"),
    });
  }
  if (state.vendorId) {
    chips.push({ key: "vendor", label: "One vendor", href: build("vendor") });
  }
  return chips;
}
