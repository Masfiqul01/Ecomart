import Link from "next/link";
import { Store } from "lucide-react";
import { buildCategoryVendorHref } from "@/lib/vendor-filter-url";
import { DEFAULT_SORT } from "@/services/product.service";
import type { VendorOption } from "./filters/types";

type VendorFilterChipsProps = {
  /** Category page the chips link back to, e.g. "/groceries". */
  pathname: string;
  /** Vendors selling in this category, from the sidebar options. */
  options: VendorOption[];
  /** Vendor id currently in the URL, if any. */
  activeVendor?: string | null;
  /** Current URL params preserved across chip links. */
  sort?: string | null;
  min?: string | null;
  max?: string | null;
  rating?: number;
};

/**
 * Quick-pick vendor chips for category pages: plain links to
 * shareable ?vendor= URLs (the seed the sidebar filter already
 * honours), so a shopper can jump to one seller without opening
 * the filter drawer. Hidden until at least two vendors are known,
 * since a single-vendor row would offer no real choice.
 */
export function VendorFilterChips({
  pathname,
  options,
  activeVendor,
  sort,
  min,
  max,
  rating,
}: VendorFilterChipsProps) {
  if (options.length < 2 && !activeVendor) return null;
  // Long chip rows push products down the page; cap at the fullest
  // shops (options arrive count-ordered) but always keep the active
  // one visible. The sidebar filter still lists every vendor.
  const capped = options.slice(0, 8);
  if (activeVendor && !capped.some((option) => option.id === activeVendor)) {
    const active = options.find((option) => option.id === activeVendor);
    if (active) capped.push(active);
  }
  const hiddenCount = options.length - capped.length;
  const current = { sort, min, max, rating };
  const chipClass = (active: boolean) =>
    `inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
      active ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"
    }`;
  return (
    <div className="mb-6">
      <nav aria-label="Shop by vendor" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-on-surface-variant">Vendor:</span>
        <Link
          href={buildCategoryVendorHref(pathname, null, current, DEFAULT_SORT)}
          aria-current={!activeVendor ? "page" : undefined}
          className={chipClass(!activeVendor)}
        >
          All vendors
        </Link>
        {capped.map((option) => {
          const active = activeVendor === option.id;
          return (
            <Link
              key={option.id}
              href={buildCategoryVendorHref(pathname, option.id, current, DEFAULT_SORT)}
              aria-current={active ? "page" : undefined}
              className={chipClass(active)}
            >
              <Store aria-hidden="true" className="h-3.5 w-3.5" />
              {option.label}
              {typeof option.count === "number" ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${active ? "bg-white text-primary" : "bg-secondary-container text-primary"}`}
                  aria-label={`${option.count} products`}
                >
                  {option.count}
                </span>
              ) : null}
            </Link>
          );
        })}
        {hiddenCount > 0 ? (
          <span className="text-sm text-on-surface-variant">
            +{hiddenCount} more in the vendor filter
          </span>
        ) : null}
      </nav>
    </div>
  );
}
