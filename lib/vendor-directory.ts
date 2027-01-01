/**
 * Search and sort rules for the /vendors directory.
 *
 * Pure helpers over the vendor fields the directory shows, so the
 * ordering is unit-testable and the page stays a thin shell that reads
 * ?q= and ?sort= from the URL (shareable, back-button friendly).
 */

export const VENDOR_SORT_OPTIONS = [
  { value: "sales", label: "Top selling" },
  { value: "rating", label: "Highest rated" },
  { value: "products", label: "Most products" },
  { value: "name", label: "Name A–Z" },
] as const;

export type VendorSortOption = (typeof VENDOR_SORT_OPTIONS)[number]["value"];

/** Matches the directory's existing order: fetchTopVendors ranks by sales. */
export const DEFAULT_VENDOR_SORT: VendorSortOption = "sales";

export function isVendorSortOption(value: unknown): value is VendorSortOption {
  return VENDOR_SORT_OPTIONS.some((option) => option.value === value);
}

export function parseVendorSortOption(
  value: string | string[] | undefined
): VendorSortOption {
  const candidate = Array.isArray(value) ? value[0] : value;
  return isVendorSortOption(candidate) ? candidate : DEFAULT_VENDOR_SORT;
}

export type DirectoryVendor = {
  shopName: string;
  bio: string;
  totalSales: number;
  productCount: number;
  avgRating: number;
  reviewCount: number;
};

/** Case-insensitive match on shop name or bio; blank query keeps everyone. */
export function filterVendorsByQuery<T extends DirectoryVendor>(
  vendors: T[],
  query: string
): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return vendors;
  return vendors.filter(
    (vendor) =>
      vendor.shopName.toLowerCase().includes(needle) ||
      vendor.bio.toLowerCase().includes(needle)
  );
}

const SORTERS: Record<VendorSortOption, (a: DirectoryVendor, b: DirectoryVendor) => number> = {
  sales: (a, b) => b.totalSales - a.totalSales || b.productCount - a.productCount,
  rating: (a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount,
  products: (a, b) => b.productCount - a.productCount || b.totalSales - a.totalSales,
  name: (a, b) => a.shopName.localeCompare(b.shopName),
};

/** Returns a sorted copy; the input order is never mutated. */
export function sortVendors<T extends DirectoryVendor>(
  vendors: T[],
  sort: VendorSortOption
): T[] {
  return [...vendors].sort(
    (a, b) => SORTERS[sort](a, b) || a.shopName.localeCompare(b.shopName)
  );
}

/** Parses the ?verified=1 directory filter; anything else means off. */
export function parseVerifiedOnlyParam(
  value: string | string[] | undefined
): boolean {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate === "1" || candidate === "true";
}

export type VerifiableVendor = { verificationStatus: string };

/** Keeps only approved vendors when the verified-only filter is on. */
export function filterVerifiedVendors<T extends VerifiableVendor>(
  vendors: T[],
  verifiedOnly: boolean
): T[] {
  if (!verifiedOnly) return vendors;
  return vendors.filter((vendor) => vendor.verificationStatus === "approved");
}

/** How many of these vendors carry the approved (verified) badge. */
export function countVerifiedVendors<T extends VerifiableVendor>(vendors: T[]): number {
  return vendors.filter((vendor) => vendor.verificationStatus === "approved").length;
}

/**
 * Result line above the directory grid. When the verified-only toggle
 * is on it says so in words, so a short list never looks like vendors
 * silently went missing.
 */
export function vendorResultSummary(options: {
  shown: number;
  query: string;
  verifiedOnly: boolean;
  minRating?: number;
  minProducts?: number;
}): string {
  const noun = options.shown === 1 ? "vendor" : "vendors";
  const verified = options.verifiedOnly ? "verified " : "";
  const rated = options.minRating ? ` rated ${options.minRating.toFixed(1)}+` : "";
  const stocked = options.minProducts ? ` with ${options.minProducts}+ products` : "";
  if (options.query) {
    return `${options.shown} ${verified}${noun}${rated}${stocked} matching \u201C${options.query}\u201D`;
  }
  return `${options.shown} ${verified}vendor shop${options.shown === 1 ? "" : "s"}${rated}${stocked} on EcoMarket`;
}

/** Rating floors offered as directory filter pills; 0 means any rating. */
export const VENDOR_RATING_OPTIONS = [
  { value: 0, label: "Any rating" },
  { value: 4, label: "4.0 & up" },
  { value: 4.5, label: "4.5 & up" },
] as const;

/**
 * Parses the ?minRating= directory filter. Only the offered floors are
 * honoured, so a hand-edited link can never produce a mystery filter
 * state the pills cannot show or clear.
 */
export function parseMinRatingParam(
  value: string | string[] | undefined
): number {
  const candidate = Number(Array.isArray(value) ? value[0] : value);
  return VENDOR_RATING_OPTIONS.some((option) => option.value === candidate)
    ? candidate
    : 0;
}

/** Keeps vendors whose average rating meets the floor (0 keeps all). */
export function filterVendorsByMinRating<T extends { avgRating: number }>(
  vendors: T[],
  minRating: number
): T[] {
  if (!minRating) return vendors;
  return vendors.filter((vendor) => vendor.avgRating >= minRating);
}

/**
 * How many vendors meet a rating floor, for the count badge on each
 * rating pill — same query-scoped basis as the verified count, so
 * the pills never promise more vendors than the search can show.
 */
export function countVendorsAtRating<T extends { avgRating: number }>(
  vendors: T[],
  minRating: number
): number {
  if (!minRating) return vendors.length;
  return vendors.filter((vendor) => vendor.avgRating >= minRating).length;
}

/** Product-count floors offered as directory pills; 0 means any size. */
export const VENDOR_PRODUCT_OPTIONS = [
  { value: 0, label: "Any size" },
  { value: 10, label: "10+ products" },
  { value: 50, label: "50+ products" },
] as const;

/**
 * Parses the ?minProducts= directory filter. Only the offered floors
 * are honoured, mirroring the rating pills, so a hand-edited link
 * cannot seed a filter state the pills cannot show or clear.
 */
export function parseMinProductsParam(
  value: string | string[] | undefined
): number {
  const candidate = Number(Array.isArray(value) ? value[0] : value);
  return VENDOR_PRODUCT_OPTIONS.some((option) => option.value === candidate)
    ? candidate
    : 0;
}

/** Keeps vendors listing at least the floor of products (0 keeps all). */
export function filterVendorsByMinProducts<T extends { productCount: number }>(
  vendors: T[],
  minProducts: number
): T[] {
  if (!minProducts) return vendors;
  return vendors.filter((vendor) => vendor.productCount >= minProducts);
}

/**
 * How many vendors meet a product-count floor, for the count badge
 * on each size pill — same query-scoped basis as the rating counts.
 */
export function countVendorsWithProducts<T extends { productCount: number }>(
  vendors: T[],
  minProducts: number
): number {
  if (!minProducts) return vendors.length;
  return vendors.filter((vendor) => vendor.productCount >= minProducts).length;
}

export type DirectoryFilterState = {
  query?: string;
  verifiedOnly?: boolean;
  minRating?: number;
  minProducts?: number;
};

/**
 * How many directory filters are narrowing the list right now. Search
 * counts as a filter: a name plus a rating floor is two reasons the
 * grid is short, and clearing should drop both.
 */
export function countActiveDirectoryFilters(state: DirectoryFilterState): number {
  return (
    (state.query?.trim() ? 1 : 0) +
    (state.verifiedOnly ? 1 : 0) +
    (state.minRating ? 1 : 0) +
    (state.minProducts ? 1 : 0)
  );
}

/**
 * Directory link with every filter cleared but the chosen sort kept,
 * so "clear all" never silently reorders the shops either.
 */
export function clearDirectoryFiltersHref(sort: VendorSortOption): string {
  return sort === DEFAULT_VENDOR_SORT
    ? "/vendors"
    : `/vendors?sort=${sort}`;
}

/**
 * Human labels for each active directory filter, in the order the
 * controls appear on the page, so a summary chip row can name
 * exactly why the grid is short.
 */
export function directoryFilterLabels(state: DirectoryFilterState): string[] {
  const labels: string[] = [];
  if (state.query?.trim()) labels.push(`Search: “${state.query.trim()}”`);
  if (state.verifiedOnly) labels.push("Verified only");
  if (state.minRating) labels.push(`Rated ${state.minRating.toFixed(1)}+`);
  if (state.minProducts) labels.push(`${state.minProducts}+ products`);
  return labels;
}

export type DirectoryFilterKey = "query" | "verifiedOnly" | "minRating" | "minProducts";

export type DirectoryFilterChip = {
  key: DirectoryFilterKey;
  label: string;
  /** Link that removes only this filter, keeping the rest and sort. */
  clearHref: string;
};

/**
 * Directory link with one filter removed and every other filter (and
 * the chosen sort) kept, so summary chips can each clear themselves
 * without throwing away the rest of the shopper's narrowing.
 */
export function removeDirectoryFilterHref(
  state: DirectoryFilterState,
  sort: VendorSortOption,
  remove: DirectoryFilterKey
): string {
  const params = new URLSearchParams();
  if (remove !== "query" && state.query?.trim()) params.set("q", state.query.trim());
  if (sort !== DEFAULT_VENDOR_SORT) params.set("sort", sort);
  if (remove !== "verifiedOnly" && state.verifiedOnly) params.set("verified", "1");
  if (remove !== "minRating" && state.minRating) {
    params.set("minRating", String(state.minRating));
  }
  if (remove !== "minProducts" && state.minProducts) {
    params.set("minProducts", String(state.minProducts));
  }
  const query = params.toString();
  return query ? `/vendors?${query}` : "/vendors";
}

/** Active-filter summary chips, each with its own clear link. */
export function directoryFilterChips(
  state: DirectoryFilterState,
  sort: VendorSortOption
): DirectoryFilterChip[] {
  const chips: DirectoryFilterChip[] = [];
  const add = (key: DirectoryFilterKey, label: string) =>
    chips.push({ key, label, clearHref: removeDirectoryFilterHref(state, sort, key) });
  if (state.query?.trim()) add("query", `Search: “${state.query.trim()}”`);
  if (state.verifiedOnly) add("verifiedOnly", "Verified only");
  if (state.minRating) add("minRating", `Rated ${state.minRating.toFixed(1)}+`);
  if (state.minProducts) add("minProducts", `${state.minProducts}+ products`);
  return chips;
}
