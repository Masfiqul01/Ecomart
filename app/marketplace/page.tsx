import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import ProductGrid from "@/app/components/products/ProductGrid";
import { MarketplaceVendorChips } from "@/app/components/products/MarketplaceVendorChips";
import { CATEGORIES, type ProductCategory } from "@/data/products";
import { DEFAULT_SORT, parseSortOption } from "@/services/product.service";
import {
  buildPriceRangeQuery,
  formatPriceRange,
  hasPriceRange,
  isPriceRangeChipActive,
  parsePriceRangeParams,
  PRICE_RANGE_CHIPS,
} from "@/lib/price-range-url";
import {
  buildMarketplaceRatingHref,
  parseRatingFilterParam,
  RATING_FILTER_OPTIONS,
  toFilterRatings,
} from "@/lib/rating-filter-url";
import {
  buildMarketplaceVendorHref,
  parseVendorFilterParam,
  toFilterVendors,
} from "@/lib/vendor-filter-url";
import {
  clearMarketplaceFiltersHref,
  countActiveMarketplaceFilters,
  marketplaceFilterChips,
} from "@/lib/marketplace-filters";

type MarketplacePageProps = {
  searchParams: Promise<{
    search?: string | string[];
    category?: string | string[];
    sort?: string | string[];
    min?: string | string[];
    max?: string | string[];
    rating?: string | string[];
    vendor?: string | string[];
  }>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ searchParams }: MarketplacePageProps): Promise<Metadata> {
  const params = await searchParams;
  const search = firstValue(params.search)?.trim() ?? "";
  const requestedCategory = firstValue(params.category);
  const category: ProductCategory | undefined = CATEGORIES.find((item) => item === requestedCategory);

  const title = search
    ? `Search results for "${search}"`
    : category
      ? `${category} - Shop Sustainable Products`
      : "Explore the Marketplace";
  const description = search
    ? `Browse EcoMarket results for "${search}" from trusted sustainable sellers.`
    : category
      ? `Shop ${category} products from trusted independent vendors on EcoMarket.`
      : "Discover thoughtful, sustainable products from trusted independent sellers on EcoMarket.";
  const canonical = category ? `/marketplace?category=${encodeURIComponent(category)}` : "/marketplace";

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title: `${title} | EcoMarket`, description, type: "website", url: canonical },
    twitter: { card: "summary_large_image", title: `${title} | EcoMarket`, description },
    robots: search ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function MarketplacePage({ searchParams }: MarketplacePageProps) {
  const params = await searchParams;
  const search = firstValue(params.search)?.trim() ?? "";
  const requestedCategory = firstValue(params.category);
  const category: ProductCategory | undefined = CATEGORIES.find((item) => item === requestedCategory);
  const sort = parseSortOption(params.sort);
  const priceRange = parsePriceRangeParams(params.min, params.max);
  const minRating = parseRatingFilterParam(params.rating);
  const vendorId = parseVendorFilterParam(params.vendor);
  const priceFilters =
    hasPriceRange(priceRange) || minRating || vendorId
      ? {
          categories: [],
          vendors: toFilterVendors(vendorId),
          ratings: toFilterRatings(minRating),
          price: { min: priceRange.min ?? 0, max: priceRange.max ?? 999999999 },
        }
      : undefined;
  const sortSuffix = sort === DEFAULT_SORT ? "" : `&sort=${sort}`;
  const priceQuery = buildPriceRangeQuery(priceRange);
  const priceSuffix = priceQuery ? `&${priceQuery}` : "";
  const ratingSuffix = minRating ? `&rating=${minRating}` : "";
  const vendorSuffix = vendorId ? `&vendor=${vendorId}` : "";
  const allProductsParams = [
    ...(sort === DEFAULT_SORT ? [] : [`sort=${sort}`]),
    ...(priceQuery ? [priceQuery] : []),
    ...(minRating ? [`rating=${minRating}`] : []),
    ...(vendorId ? [`vendor=${vendorId}`] : []),
  ].join("&");

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">EcoMarket</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
            {search ? `Search results for "${search}"` : category ?? "Explore the Marketplace"}
          </h1>
          <p className="mt-2 max-w-2xl text-on-surface-variant">
            Discover thoughtful products from trusted sustainable sellers.
          </p>
        </header>

        <nav aria-label="Shop by category" className="mb-8 flex flex-wrap gap-2">
          <Link
            href={allProductsParams ? `/marketplace?${allProductsParams}` : "/marketplace"}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${!category ? "bg-primary text-white" : "bg-white text-foreground"}`}
          >
            All products
          </Link>
          {CATEGORIES.map((item) => (
            <Link
              key={item}
              href={`/marketplace?category=${encodeURIComponent(item)}${sortSuffix}${priceSuffix}${ratingSuffix}${vendorSuffix}`}
              aria-current={category === item ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${category === item ? "bg-primary text-white" : "bg-white text-foreground"}`}
            >
              {item}
            </Link>
          ))}
        </nav>

        <nav aria-label="Shop by price" className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-on-surface-variant">Price:</span>
          {PRICE_RANGE_CHIPS.map((chip) => {
            const active = isPriceRangeChipActive(chip.range, priceRange);
            const chipQuery = buildPriceRangeQuery(chip.range);
            const href = `/marketplace?${[
              ...(category ? [`category=${encodeURIComponent(category)}`] : []),
              ...(sort === DEFAULT_SORT ? [] : [`sort=${sort}`]),
              ...(minRating ? [`rating=${minRating}`] : []),
              ...(vendorId ? [`vendor=${vendorId}`] : []),
              chipQuery,
            ].join("&")}`;
            return (
              <Link
                key={chip.label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"}`}
              >
                {chip.label}
              </Link>
            );
          })}
        </nav>

        <nav aria-label="Shop by rating" className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-on-surface-variant">Rating:</span>
          {RATING_FILTER_OPTIONS.map((option) => {
            const active = minRating === option.value;
            return (
              <Link
                key={option.value}
                href={buildMarketplaceRatingHref(
                  option.value,
                  {
                    search: search || undefined,
                    category,
                    sort,
                    min: firstValue(params.min),
                    max: firstValue(params.max),
                    vendor: vendorId,
                  },
                  DEFAULT_SORT
                )}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"}`}
              >
                {option.label}
              </Link>
            );
          })}
        </nav>

        <MarketplaceVendorChips
          activeVendor={vendorId}
          search={search || undefined}
          category={category}
          sort={sort}
          min={firstValue(params.min)}
          max={firstValue(params.max)}
          rating={minRating}
        />

        {hasPriceRange(priceRange) ? (
          <p className="mb-6 flex flex-wrap items-center gap-3 text-sm text-on-surface-variant" aria-live="polite">
            <span>
              Showing products priced{" "}
              <span className="font-semibold text-foreground">{formatPriceRange(priceRange)}</span>
            </span>
            <Link
              href={buildMarketplaceRatingHref(minRating, { search: search || undefined, category, sort, vendor: vendorId }, DEFAULT_SORT)}
              className="font-semibold text-primary underline-offset-2 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Clear price filter
            </Link>
          </p>
        ) : null}

        {vendorId ? (
          <p className="mb-6 flex flex-wrap items-center gap-3 text-sm text-on-surface-variant" aria-live="polite">
            <span>
              Showing products from <span className="font-semibold text-foreground">one vendor</span>
            </span>
            <Link
              href={buildMarketplaceVendorHref(
                null,
                {
                  search: search || undefined,
                  category,
                  sort,
                  min: firstValue(params.min),
                  max: firstValue(params.max),
                  rating: minRating,
                },
                DEFAULT_SORT
              )}
              className="font-semibold text-primary underline-offset-2 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Clear vendor filter
            </Link>
          </p>
        ) : null}

        {marketplaceFilterChips({
          search: search || undefined,
          category,
          min: firstValue(params.min),
          max: firstValue(params.max),
          priceLabel: formatPriceRange(priceRange),
          minRating,
          vendorId,
          sort,
          defaultSort: DEFAULT_SORT,
        }).length > 0 ? (
          <ul aria-label="Active filters" className="mb-6 flex flex-wrap items-center gap-2">
            {marketplaceFilterChips({
              search: search || undefined,
              category,
              min: firstValue(params.min),
              max: firstValue(params.max),
              priceLabel: formatPriceRange(priceRange),
              minRating,
              vendorId,
              sort,
              defaultSort: DEFAULT_SORT,
            }).map((chip) => (
              <li key={chip.key}>
                <Link
                  href={chip.href}
                  aria-label={`Remove filter: ${chip.label}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {chip.label}
                  <span aria-hidden="true">×</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        {countActiveMarketplaceFilters({
          category,
          hasPriceRange: hasPriceRange(priceRange),
          minRating,
          vendorId,
        }) >= 2 ? (
          <p className="mb-6">
            <Link
              href={clearMarketplaceFiltersHref({
                search: search || undefined,
                sort,
                defaultSort: DEFAULT_SORT,
              })}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Clear all filters (
              {countActiveMarketplaceFilters({
                category,
                hasPriceRange: hasPriceRange(priceRange),
                minRating,
                vendorId,
              })}
              )
            </Link>
          </p>
        ) : null}

        <ProductGrid
          category={category}
          filters={priceFilters}
          search={search || undefined}
          itemsPerPage={12}
          initialSort={sort}
          syncSortToUrl
          emptyClearHref={
            countActiveMarketplaceFilters({
              category,
              hasPriceRange: hasPriceRange(priceRange),
              minRating,
              vendorId,
            }) >= 2
              ? clearMarketplaceFiltersHref({
                  search: search || undefined,
                  sort,
                  defaultSort: DEFAULT_SORT,
                })
              : undefined
          }
        />
      </main>
      <Footer />
    </>
  );
}
