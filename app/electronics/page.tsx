"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import { ProductBreadcrumb } from "@/app/components/products/ProductBreadcrumb";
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
import type { ProductFiltersState, VendorOption } from "@/app/components/products/filters/types";
import { DEFAULT_PRODUCT_FILTERS } from "@/app/hooks/useProductFilters";
import { getVendorsForCategory, DEFAULT_SORT, parseSortOption } from "@/services/product.service";

const CATEGORY_OPTIONS = [
  { id: "solar-power", label: "Solar Power" },
  { id: "energy-efficient", label: "Energy Efficient" },
  { id: "recycled-materials", label: "Recycled Materials" },
];

// Electronics run well past the $100 grocery-catalog default (the refurbished
// laptop is $499), so this page seeds a wider starting price range.
const INITIAL_FILTERS: ProductFiltersState = { ...DEFAULT_PRODUCT_FILTERS, price: { min: 0, max: 1000 } };

function ElectronicsPageContent() {
  const searchParams = useSearchParams();
  const initialSort = parseSortOption(searchParams.get("sort") ?? undefined);
  const priceRange = parsePriceRangeParams(searchParams.get("min"), searchParams.get("max"));
  const minRating = parseRatingFilterParam(searchParams.get("rating"));
  const vendorId = parseVendorFilterParam(searchParams.get("vendor"));
  const initialFilters: ProductFiltersState = {
    ...INITIAL_FILTERS,
    price: toFilterPriceRange(priceRange, INITIAL_FILTERS.price),
    ratings: toFilterRatings(minRating),
    vendors: toFilterVendors(vendorId),
  };
  const [filters, setFilters] = useState<ProductFiltersState>(initialFilters);
  const [vendorOptions, setVendorOptions] = useState<VendorOption[]>([]);

  useEffect(() => {
    let cancelled = false;
    getVendorsForCategory("Electronics").then((options) => {
      if (!cancelled) setVendorOptions(options);
    }).catch((error: unknown) => {
      if (!cancelled) console.warn("Could not load electronics vendor filters.", error);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Navbar />

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        <ProductBreadcrumb
          items={[{ label: "Home", href: "/" }, { label: "Shop" }, { label: "Sustainable Electronics" }]}
        />

        <header className="mb-8 mt-4">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Sustainable Electronics</h1>
          <p className="mt-2 max-w-2xl text-base text-on-surface-variant">
            Modern technology built for a better tomorrow. Discover gadgets made from recycled materials, powered by
            the sun, and designed for longevity.
          </p>
        </header>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <ProductFilters
            categoryOptions={CATEGORY_OPTIONS}
            vendorOptions={vendorOptions}
            initialFilters={initialFilters}
            onChange={setFilters}
          />

          <div className="min-w-0 flex-1">
            <PriceRangeChips pathname="/electronics" activeRange={priceRange} sort={searchParams.get("sort")} rating={minRating} vendor={vendorId} />
            <VendorFilterChips pathname="/electronics" options={vendorOptions} activeVendor={vendorId} sort={searchParams.get("sort")} min={searchParams.get("min")} max={searchParams.get("max")} rating={minRating} />
            <RatingFilterChips pathname="/electronics" activeRating={minRating} sort={searchParams.get("sort")} min={searchParams.get("min")} max={searchParams.get("max")} vendor={vendorId} />
            <CategoryFilterSummary pathname="/electronics" sort={searchParams.get("sort")} min={searchParams.get("min")} max={searchParams.get("max")} minRating={minRating} vendorId={vendorId} />
            <CategoryClearAllLink pathname="/electronics" sort={searchParams.get("sort")} hasPriceRange={hasPriceRange(priceRange)} minRating={minRating} vendorId={vendorId} />
            <ProductGrid category="Electronics" filters={filters} itemsPerPage={4}
              initialSort={initialSort}
              syncSortToUrl
              emptyClearHref={
                countActiveCategoryFilters({
                  hasPriceRange: hasPriceRange(priceRange),
                  minRating,
                  vendorId,
                }) >= 2
                  ? clearCategoryFiltersHref({
                      pathname: "/electronics",
                      sort: searchParams.get("sort"),
                      defaultSort: DEFAULT_SORT,
                    })
                  : undefined
              }
            />
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function ElectronicsPage() {
  return (
    <Suspense>
      <ElectronicsPageKeyed />
    </Suspense>
  );
}

function ElectronicsPageKeyed() {
  const searchParams = useSearchParams();
  const bandKey = `${searchParams.get("min") ?? ""}-${searchParams.get("max") ?? ""}-${searchParams.get("rating") ?? ""}-${searchParams.get("vendor") ?? ""}`;
  return <ElectronicsPageContent key={bandKey} />;
}
