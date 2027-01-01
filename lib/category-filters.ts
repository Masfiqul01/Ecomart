/**
 * Active-filter rules for the category pages (groceries, organic,
 * electronics). Price band, rating floor and vendor each live in the
 * URL as shareable params; when two or more stack up, shoppers need
 * one obvious way back to the full category instead of clearing
 * chips one by one. Pure helpers, mirroring the marketplace rules,
 * so the counting and the clear-all link are unit-testable.
 */

export type CategoryFilterState = {
  hasPriceRange?: boolean;
  minRating?: number;
  vendorId?: string | null;
};

/** How many category filters are narrowing the grid right now. */
export function countActiveCategoryFilters(state: CategoryFilterState): number {
  return (
    (state.hasPriceRange ? 1 : 0) +
    (state.minRating ? 1 : 0) +
    (state.vendorId ? 1 : 0)
  );
}

/**
 * Category link with every filter cleared. A non-default sort is
 * kept: clearing filters should never silently reorder the grid.
 */
export function clearCategoryFiltersHref(options: {
  pathname: string;
  sort?: string | null;
  defaultSort: string;
}): string {
  if (!options.sort || options.sort === options.defaultSort) {
    return options.pathname;
  }
  return `${options.pathname}?sort=${encodeURIComponent(options.sort)}`;
}

export type CategoryFilterChip = {
  key: "price" | "rating" | "vendor";
  label: string;
  /** Link removing only this filter, keeping the rest and sort. */
  href: string;
};

export type CategoryChipState = {
  pathname: string;
  min?: string | null;
  max?: string | null;
  priceLabel?: string;
  minRating?: number;
  vendorId?: string | null;
  sort?: string | null;
  defaultSort: string;
};

/**
 * Removable summary chips for category pages, mirroring the
 * marketplace: each chip names why the grid is short and removes
 * only its own filter.
 */
export function categoryFilterChips(
  state: CategoryChipState
): CategoryFilterChip[] {
  const build = (omit: CategoryFilterChip["key"]): string => {
    const params = new URLSearchParams();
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
    return query ? `${state.pathname}?${query}` : state.pathname;
  };

  const chips: CategoryFilterChip[] = [];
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
