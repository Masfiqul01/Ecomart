import Link from "next/link";
import {
  buildCategoryPriceHref,
  formatPriceRange,
  hasPriceRange,
  isPriceRangeChipActive,
  PRICE_RANGE_CHIPS,
  type PriceRangeParam,
} from "@/lib/price-range-url";
import { DEFAULT_SORT } from "@/services/product.service";

type PriceRangeChipsProps = {
  /** Category page the chips link back to, e.g. "/groceries". */
  pathname: string;
  /** Price band currently in the URL, if any. */
  activeRange: PriceRangeParam;
  /** Current ?sort= value, preserved across chip links. */
  sort?: string | null;
  /** Current ?rating= floor, preserved across chip links. */
  rating?: number;
  /** Current ?vendor= id, preserved across chip links. */
  vendor?: string | null;
};

/**
 * Quick-pick price bands for category pages, mirroring the marketplace
 * chips: plain links to shareable ?min=&max= URLs, with the active
 * band highlighted and a clear action while a band is applied.
 */
export function PriceRangeChips({ pathname, activeRange, sort, rating, vendor }: PriceRangeChipsProps) {
  return (
    <div className="mb-6">
      <nav aria-label="Shop by price" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-on-surface-variant">Price:</span>
        {PRICE_RANGE_CHIPS.map((chip) => {
          const active = isPriceRangeChipActive(chip.range, activeRange);
          return (
            <Link
              key={chip.label}
              href={buildCategoryPriceHref(pathname, chip.range, sort, DEFAULT_SORT, rating, vendor)}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                active ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"
              }`}
            >
              {chip.label}
            </Link>
          );
        })}
      </nav>

      {hasPriceRange(activeRange) ? (
        <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-on-surface-variant" aria-live="polite">
          <span>
            Showing products priced{" "}
            <span className="font-semibold text-foreground">{formatPriceRange(activeRange)}</span>
          </span>
          <Link
            href={buildCategoryPriceHref(pathname, {}, sort, DEFAULT_SORT, rating, vendor)}
            className="font-semibold text-primary underline-offset-2 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Clear price filter
          </Link>
        </p>
      ) : null}
    </div>
  );
}
