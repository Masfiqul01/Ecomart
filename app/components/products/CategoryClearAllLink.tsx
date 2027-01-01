import Link from "next/link";
import {
  clearCategoryFiltersHref,
  countActiveCategoryFilters,
  type CategoryFilterState,
} from "@/lib/category-filters";
import { DEFAULT_SORT } from "@/services/product.service";

type CategoryClearAllLinkProps = CategoryFilterState & {
  pathname: string;
  sort?: string | null;
};

/**
 * "Clear all filters" for category pages, shown only when two or
 * more of price, rating and vendor stack up — one tap back to the
 * full category, keeping the chosen sort.
 */
export function CategoryClearAllLink({
  pathname,
  sort,
  ...state
}: CategoryClearAllLinkProps) {
  const count = countActiveCategoryFilters(state);
  if (count < 2) return null;
  return (
    <p className="mb-6">
      <Link
        href={clearCategoryFiltersHref({
          pathname,
          sort,
          defaultSort: DEFAULT_SORT,
        })}
        className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        Clear all filters ({count})
      </Link>
    </p>
  );
}
