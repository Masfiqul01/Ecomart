"use client";

import Link from "next/link";
import { Store } from "lucide-react";
import { useEffect, useState } from "react";
import { buildMarketplaceVendorHref } from "@/lib/vendor-filter-url";
import {
  capVendorOptions,
  vendorOptionLabel,
  type VendorOptionWithCount,
} from "@/lib/vendor-options";
import { DEFAULT_SORT, getVendorOptions } from "@/services/product.service";
import type { ProductCategory } from "@/data/products";

type MarketplaceVendorChipsProps = {
  /** Vendor id currently in the URL, if any. */
  activeVendor?: string | null;
  /** Current marketplace params preserved across chip links. */
  search?: string;
  category?: ProductCategory;
  sort?: string | null;
  min?: string | null;
  max?: string | null;
  rating?: number;
};

/**
 * Vendor quick-pick chips for the marketplace, matching the category
 * pages: plain links to shareable ?vendor= URLs with product counts,
 * fullest shops first. Options load client-side like the category
 * vendor filter, so the page shell never waits on the catalogue;
 * until at least two vendors are known the row stays hidden, since a
 * single-vendor row would offer no real choice. When a vendor filter
 * is active the shop is named in words, not just highlighted.
 */
export function MarketplaceVendorChips({
  activeVendor,
  search,
  category,
  sort,
  min,
  max,
  rating,
}: MarketplaceVendorChipsProps) {
  const [options, setOptions] = useState<VendorOptionWithCount[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getVendorOptions(category)
      .then((loaded) => {
        if (!cancelled) setOptions(loaded);
      })
      .catch(() => {
        if (!cancelled) setOptions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [category]);

  if (options.length < 2 && !activeVendor) return null;
  const current = { search, category, sort, min, max, rating };
  const capped = capVendorOptions(options, 8, activeVendor);
  const visible = expanded ? options : capped;
  const hiddenCount = options.length - capped.length;
  const activeLabel = vendorOptionLabel(options, activeVendor);
  const chipClass = (active: boolean) =>
    `inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
      active ? "bg-primary text-white" : "bg-white text-foreground hover:bg-surface"
    }`;

  return (
    <div className="mb-6">
      <nav aria-label="Shop by vendor" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-on-surface-variant">Vendor:</span>
        <Link
          href={buildMarketplaceVendorHref(null, current, DEFAULT_SORT)}
          aria-current={!activeVendor ? "page" : undefined}
          className={chipClass(!activeVendor)}
        >
          All vendors
        </Link>
        {visible.map((option) => {
          const active = activeVendor === option.id;
          return (
            <Link
              key={option.id}
              href={buildMarketplaceVendorHref(option.id, current, DEFAULT_SORT)}
              aria-current={active ? "page" : undefined}
              className={chipClass(active)}
            >
              <Store aria-hidden="true" className="h-3.5 w-3.5" />
              {option.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${active ? "bg-white text-primary" : "bg-secondary-container text-primary"}`}
                aria-label={`${option.count} products`}
              >
                {option.count}
              </span>
            </Link>
          );
        })}
        {hiddenCount > 0 ? (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className={chipClass(false)}
          >
            {expanded ? "Show fewer vendors" : `Show all ${options.length} vendors`}
          </button>
        ) : null}
      </nav>
      {activeVendor && activeLabel ? (
        <p className="mt-2 text-sm text-on-surface-variant" aria-live="polite">
          Showing products from{" "}
          <span className="font-semibold text-foreground">{activeLabel}</span>.
        </p>
      ) : null}
    </div>
  );
}
