import Link from "next/link";
import { categoryFilterChips } from "@/lib/category-filters";
import { formatPriceRange, parsePriceRangeParams } from "@/lib/price-range-url";
import { DEFAULT_SORT } from "@/services/product.service";

type CategoryFilterSummaryProps = {
  pathname: string;
  sort?: string | null;
  min?: string | null;
  max?: string | null;
  minRating?: number;
  vendorId?: string | null;
};

/**
 * Active-filter summary for category pages: each chip names one
 * narrowing and removes only itself, keeping the rest and sort.
 */
export function CategoryFilterSummary({
  pathname,
  sort,
  min,
  max,
  minRating,
  vendorId,
}: CategoryFilterSummaryProps) {
  const chips = categoryFilterChips({
    pathname,
    min,
    max,
    priceLabel: formatPriceRange(parsePriceRangeParams(min, max)),
    minRating,
    vendorId,
    sort,
    defaultSort: DEFAULT_SORT,
  });
  if (chips.length === 0) return null;
  return (
    <ul aria-label="Active filters" className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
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
  );
}
