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
}): string {
  const noun = options.shown === 1 ? "vendor" : "vendors";
  const verified = options.verifiedOnly ? "verified " : "";
  if (options.query) {
    return `${options.shown} ${verified}${noun} matching \u201C${options.query}\u201D`;
  }
  return `${options.shown} ${verified}vendor shop${options.shown === 1 ? "" : "s"} on EcoMarket`;
}
