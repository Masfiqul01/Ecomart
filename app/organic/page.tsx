"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import ProductFilters from "@/app/components/products/ProductFilters";
import ProductGrid from "@/app/components/products/ProductGrid";
import { PriceRangeChips } from "@/app/components/products/PriceRangeChips";
import { RatingFilterChips } from "@/app/components/products/RatingFilterChips";
import { VendorFilterChips } from "@/app/components/products/VendorFilterChips";
import { CategoryClearAllLink } from "@/app/components/products/CategoryClearAllLink";
import { CategoryFilterSummary } from "@/app/components/products/CategoryFilterSummary";
import { clearCategoryFiltersHref, countActiveCategoryFilters } from "@/lib/category-filters";
import { parseRatingFilterParam, toFilterRatings } from "@/lib/rating-filter-url";
import { hasPriceRange, parsePriceRangeParams, toFilterPriceRange } from "@/lib/price-range-url";
import { parseVendorFilterParam, toFilterVendors } from "@/lib/vendor-filter-url";
import { DEFAULT_PRODUCT_FILTERS } from "@/app/hooks/useProductFilters";
import { getVendorsForCategory, DEFAULT_SORT, parseSortOption } from "@/services/product.service";
import type { ProductFiltersState, VendorOption } from "@/app/components/products/filters/types";

function OrganicPageContent() {
  const searchParams = useSearchParams();
  const initialSort = parseSortOption(searchParams.get("sort") ?? undefined);
  const priceRange = parsePriceRangeParams(searchParams.get("min"), searchParams.get("max"));
  const minRating = parseRatingFilterParam(searchParams.get("rating"));
  const vendorId = parseVendorFilterParam(searchParams.get("vendor"));
  const initialFilters: ProductFiltersState = {
    ...DEFAULT_PRODUCT_FILTERS,
    price: toFilterPriceRange(priceRange, DEFAULT_PRODUCT_FILTERS.price),
    ratings: toFilterRatings(minRating),
    vendors: toFilterVendors(vendorId),
  };
  const [filters, setFilters] = useState<ProductFiltersState>(initialFilters);
  const [vendorOptions, setVendorOptions] = useState<VendorOption[]>([]);

  useEffect(() => {
    let cancelled = false;
    getVendorsForCategory("Fresh Produce").then((options) => {
      if (!cancelled) setVendorOptions(options);
    }).catch((error: unknown) => {
      if (!cancelled) console.warn("Could not load organic vendor filters.", error);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Navbar />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:items-start">
        <ProductFilters vendorOptions={vendorOptions} initialFilters={initialFilters} onChange={setFilters} />

        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold text-primary sm:text-4xl">Organic Groceries</h1>
          <p className="mt-2 mb-6 text-base text-on-surface-variant">
            Certified organic produce and pantry staples from vendors we trust.
          </p>

          <PriceRangeChips pathname="/organic" activeRange={priceRange} sort={searchParams.get("sort")} rating={minRating} vendor={vendorId} />
            <VendorFilterChips pathname="/organic" options={vendorOptions} activeVendor={vendorId} sort={searchParams.get("sort")} min={searchParams.get("min")} max={searchParams.get("max")} rating={minRating} />
            <RatingFilterChips pathname="/organic" activeRating={minRating} sort={searchParams.get("sort")} min={searchParams.get("min")} max={searchParams.get("max")} vendor={vendorId} />

          <CategoryFilterSummary pathname="/organic" sort={searchParams.get("sort")} min={searchParams.get("min")} max={searchParams.get("max")} minRating={minRating} vendorId={vendorId} />
            <CategoryClearAllLink pathname="/organic" sort={searchParams.get("sort")} hasPriceRange={hasPriceRange(priceRange)} minRating={minRating} vendorId={vendorId} />
          <ProductGrid
            category="Fresh Produce"
            filters={filters}
            itemsPerPage={6}
            initialSort={initialSort}
            syncSortToUrl
            emptyClearHref={
              countActiveCategoryFilters({
                hasPriceRange: hasPriceRange(priceRange),
                minRating,
                vendorId,
              }) >= 2
                ? clearCategoryFiltersHref({
                    pathname: "/organic",
                    sort: searchParams.get("sort"),
                    defaultSort: DEFAULT_SORT,
                  })
                : undefined
            }
          />
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function OrganicPage() {
  return (
    <Suspense>
      <OrganicPageKeyed />
    </Suspense>
  );
}

function OrganicPageKeyed() {
  const searchParams = useSearchParams();
  const bandKey = `${searchParams.get("min") ?? ""}-${searchParams.get("max") ?? ""}-${searchParams.get("rating") ?? ""}-${searchParams.get("vendor") ?? ""}`;
  return <OrganicPageContent key={bandKey} />;
}
