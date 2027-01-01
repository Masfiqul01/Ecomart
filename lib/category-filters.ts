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
