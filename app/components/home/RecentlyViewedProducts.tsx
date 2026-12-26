"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { useQuickView } from "@/app/hooks/useQuickView";
import {
  clearRecentlyViewedProducts,
  getRecentlyViewedProducts,
  getServerRecentlyViewedProducts,
  subscribeToRecentlyViewed,
} from "@/services/recently-viewed.service";
import { ProductCard } from "@/app/components/products/ProductCard";
// Only needed after a Quick View tap; keep it out of the home bundle.
const QuickViewModal = dynamic(
  () => import("@/app/components/products/QuickViewModal").then((mod) => mod.QuickViewModal),
  { ssr: false }
);

type RecentlyViewedProductsProps = {
  /** Hide this product from the rail (e.g. the one being viewed). */
  excludeProductId?: string;
};

export default function RecentlyViewedProducts({
  excludeProductId,
}: RecentlyViewedProductsProps = {}) {
  const products = useSyncExternalStore(
    subscribeToRecentlyViewed,
    getRecentlyViewedProducts,
    getServerRecentlyViewedProducts
  );
  const quickView = useQuickView();

  const visibleProducts = excludeProductId
    ? products.filter((product) => product.id !== excludeProductId)
    : products;

  if (visibleProducts.length === 0) return null;

  return (
    <section aria-labelledby="recently-viewed-heading" className="w-full py-16">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 2xl:px-12">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 id="recently-viewed-heading" className="text-2xl font-bold text-primary sm:text-3xl">
            Recently Viewed
          </h2>
          <button
            type="button"
            onClick={clearRecentlyViewedProducts}
            className="text-sm font-semibold text-on-surface-variant transition-colors hover:text-primary"
          >
            Clear history
          </button>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={quickView.open} />
          ))}
        </div>
      </div>
      <QuickViewModal product={quickView.product} onClose={quickView.close} />
    </section>
  );
}
