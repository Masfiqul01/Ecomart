import type { Metadata } from "next";
import { BadgeCheck, Star, Store } from "lucide-react";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import { fetchTopVendors, type TopVendor } from "@/services/public-vendor.service";
import {
  clearDirectoryFiltersHref,
  countActiveDirectoryFilters,
  countVendorsAtRating,
  countVendorsWithProducts,
  countVerifiedVendors,
  directoryFilterChips,
  DEFAULT_VENDOR_SORT,
  filterVerifiedVendors,
  filterVendorsByMinProducts,
  filterVendorsByMinRating,
  filterVendorsByQuery,
  parseMinProductsParam,
  parseMinRatingParam,
  parseVendorSortOption,
  parseVerifiedOnlyParam,
  sortVendors,
  vendorResultSummary,
  VENDOR_PRODUCT_OPTIONS,
  VENDOR_RATING_OPTIONS,
  VENDOR_SORT_OPTIONS,
} from "@/lib/vendor-directory";

export const metadata: Metadata = {
  title: "Our Vendors",
  description:
    "Meet the independent sellers on EcoMarket — browse verified vendor shops, ratings and product counts.",
  alternates: { canonical: "/vendors" },
  openGraph: {
    title: "Our Vendors | EcoMarket",
    description:
      "Meet the independent sellers on EcoMarket — browse verified vendor shops, ratings and product counts.",
    type: "website",
    url: "/vendors",
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Vendors | EcoMarket",
    description:
      "Meet the independent sellers on EcoMarket — browse verified vendor shops, ratings and product counts.",
  },
};

function VendorAvatar({ vendor }: { vendor: TopVendor }) {
  const imageUrl = vendor.logoUrl ?? vendor.coverImageUrl;
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={`${vendor.shopName}'s logo`}
        width={56}
        height={56}
        className="h-14 w-14 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-secondary-container text-lg font-semibold text-primary"
    >
      {vendor.shopName.charAt(0).toUpperCase()}
    </div>
  );
}

function VendorDirectoryCard({ vendor }: { vendor: TopVendor }) {
  return (
    <Link
      href={`/vendors/${vendor.slug}`}
      aria-label={`View ${vendor.shopName}'s shop`}
      className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-md transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="flex items-center gap-4">
        <VendorAvatar vendor={vendor} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-base font-semibold text-foreground">
              {vendor.shopName}
            </h2>
            {vendor.verificationStatus === "approved" && (
              <BadgeCheck aria-label="Verified vendor" className="h-4 w-4 shrink-0 text-primary" />
            )}
          </div>
          <p className="truncate text-sm text-on-surface-variant">
            {vendor.bio || "EcoMarket vendor"}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-on-surface-variant">
        <span className="flex items-center gap-1">
          <Star aria-hidden="true" className="h-4 w-4 fill-primary text-primary" />
          {vendor.avgRating.toFixed(1)} ({vendor.reviewCount} reviews)
        </span>
        <span>
          {vendor.productCount} product{vendor.productCount === 1 ? "" : "s"}
        </span>
      </div>
    </Link>
  );
}

type VendorsPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    sort?: string | string[];
    verified?: string | string[];
    minRating?: string | string[];
    minProducts?: string | string[];
  }>;
};

export default async function VendorsPage({ searchParams }: VendorsPageProps) {
  const params = await searchParams;
  const query = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim() ?? "";

  let allVendors: TopVendor[] = [];
  try {
    allVendors = await fetchTopVendors(48);
  } catch {
    // A data outage shows the empty state below instead of an error page.
    allVendors = [];
  }
  const sort = parseVendorSortOption(params.sort);
  const verifiedOnly = parseVerifiedOnlyParam(params.verified);
  const minRating = parseMinRatingParam(params.minRating);
  const minProducts = parseMinProductsParam(params.minProducts);
  const vendors = sortVendors(
    filterVendorsByMinProducts(
      filterVendorsByMinRating(
        filterVerifiedVendors(filterVendorsByQuery(allVendors, query), verifiedOnly),
        minRating
      ),
      minProducts
    ),
    sort
  );
  const ratingHref = (value: number) => {
    const ratingParams = new URLSearchParams();
    if (query) ratingParams.set("q", query);
    if (sort !== DEFAULT_VENDOR_SORT) ratingParams.set("sort", sort);
    if (verifiedOnly) ratingParams.set("verified", "1");
    if (minProducts) ratingParams.set("minProducts", String(minProducts));
    if (value) ratingParams.set("minRating", String(value));
    return ratingParams.toString() ? `/vendors?${ratingParams.toString()}` : "/vendors";
  };
  const productsHref = (value: number) => {
    const productParams = new URLSearchParams();
    if (query) productParams.set("q", query);
    if (sort !== DEFAULT_VENDOR_SORT) productParams.set("sort", sort);
    if (verifiedOnly) productParams.set("verified", "1");
    if (minRating) productParams.set("minRating", String(minRating));
    if (value) productParams.set("minProducts", String(value));
    return productParams.toString() ? `/vendors?${productParams.toString()}` : "/vendors";
  };
  const verifiedToggleParams = new URLSearchParams();
  if (query) verifiedToggleParams.set("q", query);
  if (sort !== DEFAULT_VENDOR_SORT) verifiedToggleParams.set("sort", sort);
  if (minRating) verifiedToggleParams.set("minRating", String(minRating));
  if (minProducts) verifiedToggleParams.set("minProducts", String(minProducts));
  if (!verifiedOnly) verifiedToggleParams.set("verified", "1");
  const verifiedCount = countVerifiedVendors(
    filterVendorsByQuery(allVendors, query)
  );
  const verifiedToggleHref = verifiedToggleParams.toString()
    ? `/vendors?${verifiedToggleParams.toString()}`
    : "/vendors";

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">EcoMarket</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Our vendors</h1>
          <p className="mt-2 max-w-2xl text-on-surface-variant">
            Independent sellers bringing sustainable products to EcoMarket. Open a shop to see
            everything they offer.
          </p>
        </header>

        <form method="get" role="search" className="mb-8 flex max-w-xl flex-wrap gap-2">
          {verifiedOnly ? <input type="hidden" name="verified" value="1" /> : null}
          {minRating ? <input type="hidden" name="minRating" value={minRating} /> : null}
          {minProducts ? <input type="hidden" name="minProducts" value={minProducts} /> : null}
          <label htmlFor="vendor-search" className="sr-only">
            Search vendors by name
          </label>
          <input
            id="vendor-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search vendors by name…"
            className="min-w-48 flex-1 rounded-full border border-outline-variant bg-white px-5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-2 focus:ring-secondary-container/40"
          />
          <label htmlFor="vendor-sort" className="sr-only">
            Sort vendors
          </label>
          <select
            id="vendor-sort"
            name="sort"
            defaultValue={sort}
            className="shrink-0 rounded-full border border-outline-variant bg-white px-4 py-2.5 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-secondary-container/40"
          >
            {VENDOR_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Search
          </button>
          {query || sort !== DEFAULT_VENDOR_SORT || verifiedOnly || minRating || minProducts ? (
            <Link
              href="/vendors"
              className="flex shrink-0 items-center rounded-full border border-outline-variant bg-white px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Clear
            </Link>
          ) : null}
        </form>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Link
            href={verifiedToggleHref}
            aria-pressed={verifiedOnly}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${verifiedOnly ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"}`}
          >
            <BadgeCheck aria-hidden="true" className="h-4 w-4" />
            Verified vendors only
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${verifiedOnly ? "bg-white text-primary" : "bg-secondary-container text-primary"}`}>
              {verifiedCount}
            </span>
          </Link>
          <span className="ml-2 flex flex-wrap items-center gap-2" role="group" aria-label="Minimum vendor rating">
            {VENDOR_RATING_OPTIONS.map((option) => (
              <Link
                key={option.value}
                href={ratingHref(option.value)}
                aria-pressed={minRating === option.value}
                className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${minRating === option.value ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"}`}
              >
                <Star aria-hidden="true" className="h-4 w-4" />
                {option.label}
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${minRating === option.value ? "bg-white text-primary" : "bg-secondary-container text-primary"}`}>
                  {countVendorsAtRating(filterVendorsByQuery(allVendors, query), option.value)}
                </span>
              </Link>
            ))}
          </span>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Minimum vendor product count">
          {VENDOR_PRODUCT_OPTIONS.map((option) => (
            <Link
              key={option.value}
              href={productsHref(option.value)}
              aria-pressed={minProducts === option.value}
              className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${minProducts === option.value ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"}`}
            >
              {option.label}
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${minProducts === option.value ? "bg-white text-primary" : "bg-secondary-container text-primary"}`}>
                {countVendorsWithProducts(filterVendorsByQuery(allVendors, query), option.value)}
              </span>
            </Link>
          ))}
        </div>

        {countActiveDirectoryFilters({ query, verifiedOnly, minRating, minProducts }) >= 2 ? (
          <p className="mb-4">
            <Link
              href={clearDirectoryFiltersHref(sort)}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Clear all filters (
              {countActiveDirectoryFilters({ query, verifiedOnly, minRating, minProducts })})
            </Link>
          </p>
        ) : null}

        {directoryFilterChips({ query, verifiedOnly, minRating, minProducts }, sort).length > 0 ? (
          <ul aria-label="Active filters" className="mb-4 flex flex-wrap items-center gap-2">
            {directoryFilterChips({ query, verifiedOnly, minRating, minProducts }, sort).map(
              (chip) => (
                <li key={chip.key}>
                  <Link
                    href={chip.clearHref}
                    aria-label={`Remove filter: ${chip.label}`}
                    className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {chip.label}
                    <span aria-hidden="true">×</span>
                  </Link>
                </li>
              )
            )}
          </ul>
        ) : null}

        <p className="mb-6 text-sm text-on-surface-variant" aria-live="polite">
          {vendorResultSummary({ shown: vendors.length, query, verifiedOnly, minRating, minProducts })}
        </p>

        {vendors.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center">
            <div
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container"
            >
              <Store className="h-8 w-8 text-primary" />
            </div>
            <p className="max-w-md text-base font-medium text-on-surface-variant">
              {query
                ? `No vendors match "${query}". Try a different name or browse the full directory.`
                : verifiedOnly || minRating || minProducts
                  ? "No vendors match these filters yet. Try a lower rating or browse the full directory."
                  : "No vendor shops are available right now. Browse the marketplace instead."}
            </p>
            <span className="flex flex-wrap items-center justify-center gap-3">
              {countActiveDirectoryFilters({ query, verifiedOnly, minRating, minProducts }) > 0 ? (
                <Link
                  href={clearDirectoryFiltersHref(sort)}
                  className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {query && countActiveDirectoryFilters({ query, verifiedOnly, minRating, minProducts }) === 1
                    ? "Clear search"
                    : "Clear all filters"}
                </Link>
              ) : null}
              <Link
                href="/marketplace"
                className="rounded-full border border-outline-variant bg-white px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Browse products
              </Link>
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((vendor) => (
              <VendorDirectoryCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
