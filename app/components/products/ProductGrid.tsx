"use client";

import { PackageSearch } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import dynamic from "next/dynamic";
import type { ProductCategory } from "@/data/products";
import Pagination from "@/app/components/common/Pagination";
import { useProducts, type ProductQueryFilters } from "@/app/hooks/useProducts";
import { DEFAULT_SORT, type SortOption } from "@/services/product.service";
import { useQuickView } from "@/app/hooks/useQuickView";
import { suggestSearchCorrection } from "@/lib/search-correction";
import { ProductCard } from "./ProductCard";
import { ProductToolbar } from "./ProductToolbar";
// The modal is only needed after a Quick View tap, so keep it out of the
// initial grid bundle.
const QuickViewModal = dynamic(
  () => import("./QuickViewModal").then((mod) => mod.QuickViewModal),
  { ssr: false }
);
import type { ProductFiltersState } from "./filters/types";

const CATEGORY_FILTER_TO_SUBCATEGORY: Record<string, string> = {
  vegetables: "Vegetables",
  fruits: "Fruits",
  grains: "Grains",
  dairy: "Dairy",
  "oils-vinegars": "Oils & Vinegars",
  "nuts-seeds": "Nuts & Seeds",
  "pantry-staples": "Pantry Staples",
};

type ProductGridProps = {
  category?: ProductCategory;
  filters?: ProductFiltersState;
  search?: string;
  itemsPerPage?: number;
  initialSort?: SortOption;
  /** Mirror sort changes into the ?sort= URL param so views are shareable. */
  syncSortToUrl?: boolean;
  /** Clear-all link offered in the empty state when filters stack up. */
  emptyClearHref?: string;
};

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-md">
          <div className="aspect-square animate-pulse bg-surface" />
          <div className="flex flex-col gap-2 p-4">
            <div className="h-3 w-1/3 animate-pulse rounded-full bg-surface" />
            <div className="h-4 w-4/5 animate-pulse rounded-full bg-surface" />
            <div className="h-8 w-full animate-pulse rounded-full bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProductGrid({
  category,
  filters,
  search,
  itemsPerPage = 8,
  initialSort,
  syncSortToUrl = false,
  emptyClearHref,
}: ProductGridProps) {
  const quickView = useQuickView();
  const subcategoriesKey = filters?.categories.join(",") ?? "";
  const subcategories = useMemo(
    () =>
      (filters?.categories ?? [])
        .map((id) => CATEGORY_FILTER_TO_SUBCATEGORY[id])
        .filter((value): value is string => Boolean(value)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [subcategoriesKey]
  );

  const vendorId = filters?.vendors[0];
  const minRating = filters && filters.ratings.length > 0 ? Math.min(...filters.ratings) : undefined;
  const minPrice = filters?.price.min;
  const maxPrice = filters?.price.max;

  const queryFilters = useMemo<ProductQueryFilters>(
    () => ({ subcategories, vendorId, minRating, minPrice, maxPrice }),
    [subcategories, vendorId, minRating, minPrice, maxPrice]
  );

  const {
    products,
    total,
    page,
    setPage,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    sort,
    setSort,
    isLoading,
    loadError,
  } = useProducts({ category, filters: queryFilters, search, itemsPerPage, initialSort });

  const handleSortChange = (nextSort: SortOption) => {
    setSort(nextSort);
    if (!syncSortToUrl || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (nextSort === DEFAULT_SORT) {
      url.searchParams.delete("sort");
    } else {
      url.searchParams.set("sort", nextSort);
    }
    window.history.replaceState(null, "", url);
  };

  return (
    <div>
      <ProductToolbar shown={products.length} total={total} sort={sort} onSortChange={handleSortChange} />

      {isLoading ? (
        <ProductGridSkeleton />
      ) : loadError ? (
        <p role="alert" className="rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center text-on-surface-variant">
          Products are temporarily unavailable. Check your connection and try again.
        </p>
      ) : products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={quickView.open} />
            ))}
          </div>

          <div className="mt-10">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              hasNextPage={hasNextPage}
              hasPreviousPage={hasPreviousPage}
            />
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container"
          >
            <PackageSearch className="h-8 w-8 text-primary" />
          </div>
          <p className="text-base font-medium text-on-surface-variant">
            {search
              ? `No products match "${search}". Try a different search or browse the full marketplace.`
              : "No products found. Try adjusting your filters."}
          </p>
          {search && suggestSearchCorrection(search) ? (
            <p className="text-sm text-on-surface-variant">
              Did you mean{" "}
              <Link
                href={`/marketplace?search=${encodeURIComponent(suggestSearchCorrection(search) ?? "")}`}
                className="font-semibold text-primary underline-offset-2 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {suggestSearchCorrection(search)}
              </Link>
              ?
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {emptyClearHref ? (
              <Link
                href={emptyClearHref}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-300 ease-out hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Clear all filters
              </Link>
            ) : null}
            <Link
              href="/marketplace"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-300 ease-out hover:bg-on-surface-variant"
            >
              Browse all products
            </Link>
            <Link
              href="/deals"
              className="rounded-full border border-outline-variant bg-white px-5 py-2.5 text-sm font-semibold text-foreground transition-colors duration-300 ease-out hover:bg-surface"
            >
              See flash deals
            </Link>
          </div>
        </div>
      )}

      <QuickViewModal product={quickView.product} onClose={quickView.close} />
    </div>
  );
}
