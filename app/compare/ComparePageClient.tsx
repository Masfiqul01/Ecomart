"use client";

import { Award, Check, Link2, Scale, ShoppingCart, Star, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Product } from "@/data/products";
import {
  clearCompareProducts,
  getCompareIds,
  getServerCompareIds,
  removeCompareProduct,
  setCompareProducts,
  subscribeToCompareList,
} from "@/services/compare.service";
import {
  buildComparePath,
  buildCompareShareUrl,
  COMPARE_DIFF_PARAM,
  COMPARE_IDS_PARAM,
  parseCompareDiffParam,
  parseCompareUrlParam,
} from "@/lib/compare-url";
import { pickBestValueId } from "@/lib/compare-value";
import { buildCompareShareText, buildCompareWhatsAppShareUrl } from "@/lib/compare-share-text";
import { differingRowLabels } from "@/lib/compare-diff";
import { getEffectivePrice, getProductsByIds, getStockStatus } from "@/services/product.service";
import { getStockUrgency } from "@/lib/stock-urgency";
import {
  cheapestPerUnitSavings,
  pickCheapestPricePerUnitIds,
  pricePerStandardUnit,
} from "@/lib/pack-size";
import { useCart } from "@/app/context/CartContext";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; products: Product[] }
  | { status: "error" };

function stockLabel(product: Product): string {
  return getStockUrgency(product.stock).label;
}

export function ComparePageClient() {
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState<string | null>(null);
  const compareIds = useSyncExternalStore(
    subscribeToCompareList,
    getCompareIds,
    getServerCompareIds
  );
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [linkCopied, setLinkCopied] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);
  // Initialise from the shared link (?diff=1); the toggle only renders
  // after products load, so this cannot cause a hydration mismatch.
  const [differencesOnly, setDifferencesOnly] = useState(
    () =>
      typeof window !== "undefined" &&
      parseCompareDiffParam(new URLSearchParams(window.location.search).get(COMPARE_DIFF_PARAM))
  );
  const idsKey = compareIds.join(",");

  // Opening a shared /compare?ids=... link loads that selection.
  useEffect(() => {
    const shared = parseCompareUrlParam(
      new URLSearchParams(window.location.search).get(COMPARE_IDS_PARAM)
    );
    if (shared.length > 0 && shared.join(",") !== getCompareIds().join(",")) {
      setCompareProducts(shared);
    }
  }, []);

  // Keep the URL shareable as the selection changes.
  useEffect(() => {
    const next = buildComparePath(compareIds, differencesOnly);
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [idsKey, compareIds, differencesOnly]);

  useEffect(() => {
    if (compareIds.length === 0) return;
    let cancelled = false;
    getProductsByIds(compareIds)
      .then((fetched) => {
        if (cancelled) return;
        const byId = new Map(fetched.map((product) => [product.id, product]));
        setState({
          status: "ready",
          products: compareIds
            .map((id) => byId.get(id))
            .filter((product): product is Product => Boolean(product)),
        });
      })
      .catch((error: unknown) => {
        console.warn("Could not load products for comparison.", error);
        if (!cancelled) setState({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  if (compareIds.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center">
        <div
          aria-hidden="true"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container"
        >
          <Scale className="h-8 w-8 text-primary" />
        </div>
        <p className="max-w-md text-base font-medium text-on-surface-variant">
          No products selected yet. Use the compare button on any product page to add up to three
          products here.
        </p>
        <Link
          href="/marketplace"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Browse products
        </Link>
      </div>
    );
  }

  if (state.status === "loading") {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3" aria-hidden="true">
        {compareIds.map((id) => (
          <div key={id} className="overflow-hidden rounded-2xl bg-white shadow-md">
            <div className="aspect-square animate-pulse bg-surface" />
            <div className="flex flex-col gap-2 p-4">
              <div className="h-4 w-4/5 animate-pulse rounded-full bg-surface" />
              <div className="h-4 w-1/2 animate-pulse rounded-full bg-surface" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <p
        role="alert"
        className="rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center text-on-surface-variant"
      >
        The comparison could not be loaded. Check your connection and try again.
      </p>
    );
  }

  const products = state.products;
  const bestValueId = pickBestValueId(
    products.map((product) => ({
      id: product.id,
      price: getEffectivePrice(product),
      rating: product.rating,
    }))
  );
  const lowestPrice = Math.min(...products.map(getEffectivePrice));
  const highestRating = Math.max(...products.map((product) => product.rating));
  // A per-unit hint is only comparable when at least two compared
  // products parse to the same measure (both volume, both weight...).
  const unitHints = new Map(
    products.map((product) => [
      product.id,
      pricePerStandardUnit(getEffectivePrice(product), product.unit),
    ])
  );
  const comparableMeasures = new Set(
    [...unitHints.values()]
      .filter((hint) => hint !== null)
      .map((hint) => hint.measure)
      .filter(
        (measure, _index, all) =>
          all.filter((candidate) => candidate === measure).length > 1
      )
  );
  const cheapestUnitIds = new Set(
    pickCheapestPricePerUnitIds(
      products.map((product) => ({ id: product.id, hint: unitHints.get(product.id) ?? null }))
    )
  );
  const unitSavings = cheapestPerUnitSavings(
    products.map((product) => ({ id: product.id, hint: unitHints.get(product.id) ?? null }))
  );
  const unitHintLabel = (product: Product): string => {
    const hint = unitHints.get(product.id);
    if (!hint || !comparableMeasures.has(hint.measure)) return "—";
    return `৳${hint.amount.toLocaleString("en-BD", { maximumFractionDigits: 2 })} ${hint.perLabel}`;
  };

  const rows: {
    label: string;
    value: (product: Product) => string;
    render: (product: Product) => React.ReactNode;
  }[] = [
    {
      label: "Price",
      value: (product) => String(getEffectivePrice(product)),
      render: (product) => (
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-foreground">
            ৳{getEffectivePrice(product).toLocaleString("en-BD")}
          </span>
          {product.salePrice !== null && product.salePrice < product.price && (
            <span className="text-on-surface-variant line-through">
              ৳{product.price.toLocaleString("en-BD")}
            </span>
          )}
          {products.length > 1 && getEffectivePrice(product) === lowestPrice && (
            <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-bold text-primary">
              Lowest price
            </span>
          )}
        </span>
      ),
    },
    {
      label: "Rating",
      value: (product) => `${product.rating} (${product.reviews})`,
      render: (product) => (
        <span className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1">
            <Star aria-hidden="true" className="h-4 w-4 fill-primary text-primary" />
            {product.rating.toFixed(1)} ({product.reviews})
          </span>
          {products.length > 1 && product.rating === highestRating && (
            <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-bold text-primary">
              Top rated
            </span>
          )}
        </span>
      ),
    },
    { label: "Availability", value: stockLabel, render: stockLabel },
    { label: "Vendor", value: (product) => product.vendor, render: (product) => product.vendor },
    { label: "Category", value: (product) => product.category, render: (product) => product.category },
    { label: "Subcategory", value: (product) => product.subcategory, render: (product) => product.subcategory },
    {
      label: "Brand",
      value: (product) => product.brand ?? "—",
      render: (product) => product.brand ?? "—",
    },
    {
      // Pack size is free text in the catalogue ("500ml bottle",
      // "3-pack"), so it is shown as-is rather than turned into a
      // price-per-unit figure that would not be comparable.
      label: "Pack size",
      value: (product) => product.unit ?? "—",
      render: (product) => product.unit ?? "—",
    },
    {
      label: "Price per unit",
      value: unitHintLabel,
      render: (product) => (
        <span className="flex flex-wrap items-center gap-2">
          <span>{unitHintLabel(product)}</span>
          {cheapestUnitIds.has(product.id) && (
            <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-bold text-primary">
              Cheapest per unit
              {unitSavings.get(product.id)
                ? ` · saves ৳${unitSavings.get(product.id)!.saved.toLocaleString("en-BD", { maximumFractionDigits: 2 })} ${unitSavings.get(product.id)!.perLabel} (${unitSavings.get(product.id)!.percent}% less)`
                : ""}
            </span>
          )}
        </span>
      ),
    },
    {
      label: "Discount",
      value: (product) => String(product.discount),
      render: (product) => (product.discount > 0 ? `${product.discount}% off` : "—"),
    },
  ];

  const differingLabels = differingRowLabels(rows, products);
  const visibleRows =
    differencesOnly && products.length > 1
      ? rows.filter((row) => differingLabels.has(row.label))
      : rows;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-on-surface-variant" aria-live="polite">
          Comparing {products.length} of {compareIds.length} selected product
          {compareIds.length === 1 ? "" : "s"}
          {compareIds.length < 2 ? " — add one more product to compare side by side." : "."}
        </p>
        <span className="flex flex-wrap items-center gap-2">
        {products.length > 1 ? (
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-outline-variant bg-white px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary">
            <input
              type="checkbox"
              checked={differencesOnly}
              onChange={(event) => setDifferencesOnly(event.target.checked)}
              className="h-3.5 w-3.5 accent-primary"
            />
            Differences only
          </label>
        ) : null}
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                buildCompareShareUrl(window.location.origin, compareIds, differencesOnly)
              );
              setLinkCopied(true);
              window.setTimeout(() => setLinkCopied(false), 2000);
            } catch (error) {
              console.warn("Could not copy the comparison link.", error);
            }
          }}
          className="flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {linkCopied ? (
            <Check aria-hidden="true" className="h-3.5 w-3.5" />
          ) : (
            <Link2 aria-hidden="true" className="h-3.5 w-3.5" />
          )}
          {linkCopied ? "Link copied" : "Copy share link"}
        </button>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                buildCompareShareText(
                  products.map((product) => {
                    const savings = unitSavings.get(product.id);
                    return {
                      title: product.title,
                      priceLabel: `৳${getEffectivePrice(product).toLocaleString("en-BD")}`,
                      savingsLabel: savings
                        ? `cheapest per unit, saves ৳${savings.saved.toLocaleString("en-BD", { maximumFractionDigits: 2 })} ${savings.perLabel} (${savings.percent}% less)`
                        : null,
                    };
                  }),
                  buildCompareShareUrl(window.location.origin, compareIds, differencesOnly)
                )
              );
              setSummaryCopied(true);
              window.setTimeout(() => setSummaryCopied(false), 2000);
            } catch (error) {
              console.warn("Could not copy the comparison summary.", error);
            }
          }}
          className="flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {summaryCopied ? (
            <Check aria-hidden="true" className="h-3.5 w-3.5" />
          ) : (
            <Link2 aria-hidden="true" className="h-3.5 w-3.5" />
          )}
          {summaryCopied ? "Summary copied" : "Copy summary"}
        </button>
        <button
          type="button"
          onClick={() => {
            window.open(
              buildCompareWhatsAppShareUrl(
                products.map((product) => {
                  const savings = unitSavings.get(product.id);
                  return {
                    title: product.title,
                    priceLabel: `৳${getEffectivePrice(product).toLocaleString("en-BD")}`,
                    savingsLabel: savings
                      ? `cheapest per unit, saves ৳${savings.saved.toLocaleString("en-BD", { maximumFractionDigits: 2 })} ${savings.perLabel} (${savings.percent}% less)`
                      : null,
                  };
                }),
                buildCompareShareUrl(window.location.origin, compareIds, differencesOnly)
              ),
              "_blank",
              "noopener,noreferrer"
            );
          }}
          className="flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Link2 aria-hidden="true" className="h-3.5 w-3.5" />
          Share on WhatsApp
        </button>
        <button
          type="button"
          onClick={clearCompareProducts}
          className="flex items-center gap-1.5 rounded-full border border-outline-variant bg-white px-4 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
          Clear all
        </button>
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-md">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <caption className="sr-only">Side-by-side product comparison</caption>
          <thead>
            <tr className="border-b border-outline-variant">
              <th scope="col" className="w-36 p-4 align-top font-semibold text-on-surface-variant">
                Product
              </th>
              {products.map((product) => (
                <th key={product.id} scope="col" className="p-4 align-top">
                  <div className="flex flex-col gap-3">
                    <div className="relative aspect-square w-full max-w-44 overflow-hidden rounded-xl bg-surface">
                      <Image
                        src={product.images[0]}
                        alt={product.title}
                        fill
                        sizes="(min-width: 640px) 176px, 50vw"
                        className="object-cover"
                      />
                    </div>
                    <Link
                      href={`/product/${product.slug}`}
                      className="font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      {product.title}
                    </Link>
                    {product.id === bestValueId && (
                      <span className="flex w-fit items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-white">
                        <Award aria-hidden="true" className="h-3.5 w-3.5" />
                        Best value
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={getStockStatus(product) === "out-of-stock"}
                      onClick={() => {
                        addItem(product, 1);
                        setAddedId(product.id);
                        window.setTimeout(() => setAddedId(null), 2000);
                      }}
                      className="flex w-fit items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:bg-surface disabled:text-on-surface-variant"
                    >
                      {addedId === product.id ? (
                        <Check aria-hidden="true" className="h-3.5 w-3.5" />
                      ) : (
                        <ShoppingCart aria-hidden="true" className="h-3.5 w-3.5" />
                      )}
                      {getStockStatus(product) === "out-of-stock"
                        ? "Out of stock"
                        : addedId === product.id
                          ? "Added to cart"
                          : "Add to cart"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCompareProduct(product.id)}
                      className="flex w-fit items-center gap-1 rounded-full border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.label} className="border-b border-outline-variant last:border-b-0">
                <th scope="row" className="p-4 font-semibold text-on-surface-variant">
                  {row.label}
                </th>
                {products.map((product) => (
                  <td key={product.id} className="p-4 text-foreground">
                    {row.render(product)}
                  </td>
                ))}
              </tr>
            ))}
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={products.length + 1}
                  className="p-4 text-center text-on-surface-variant"
                >
                  These products match on every compared detail.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
