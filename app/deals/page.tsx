"use client";

import { Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import { CountdownTimer } from "@/app/components/deals/CountdownTimer";
import { DealCategoryTabs } from "@/app/components/deals/DealCategoryTabs";
import { FlashDealCard } from "@/app/components/deals/FlashDealCard";
import { PromoCodeBanner } from "@/app/components/deals/PromoCodeBanner";
import { CATEGORIES, type Product } from "@/data/products";
import { getProducts } from "@/services/product.service";
import {
  countSoldOutDeals,
  filterFlashDeals,
  sortFlashDeals,
} from "@/lib/flash-deal-sort";
import { countDealsByCategory, summarizeDeals } from "@/lib/deal-category-counts";

const ALL_DEALS = "All Deals";
const CATEGORY_TABS = [ALL_DEALS, ...CATEGORIES];

export default function DealsPage() {
  const [activeCategory, setActiveCategory] = useState(ALL_DEALS);
  const [dealProducts, setDealProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [hideSoldOut, setHideSoldOut] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getProducts({ limit: 500 }).then((result) => {
      if (cancelled) return;
      // Sold-out deals stay visible (sorted last) so shoppers can see
      // what just sold through; the toggle below hides them on request.
      setDealProducts(
        sortFlashDeals(result.products.filter((product) => product.discount > 0))
      );
    }).catch((error: unknown) => {
      if (!cancelled) {
        console.warn("Could not load active deals.", error);
        setLoadError(true);
      }
    }).finally(() => {
      if (!cancelled) setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const retryLoadDeals = () => {
    setIsLoading(true);
    setLoadError(false);
    setReloadCount((count) => count + 1);
  };

  const categoryDeals = useMemo(
    () =>
      activeCategory === ALL_DEALS
        ? dealProducts
        : dealProducts.filter((product) => product.category === activeCategory),
    [dealProducts, activeCategory]
  );
  const soldOutCount = countSoldOutDeals(categoryDeals);
  const categoryCounts = useMemo(
    () => ({ [ALL_DEALS]: dealProducts.length, ...countDealsByCategory(dealProducts) }),
    [dealProducts]
  );
  const dealSummary = summarizeDeals(categoryDeals);
  const visibleDeals = useMemo(
    () => filterFlashDeals(categoryDeals, hideSoldOut),
    [categoryDeals, hideSoldOut]
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="grow">
        <section className="relative overflow-hidden bg-surface-container-lowest px-4 py-16 sm:px-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-secondary-container/40 blur-3xl"
          />
          <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              <span className="inline-flex items-center rounded-full bg-secondary-container px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-on-secondary-container">
                Limited Time Only
              </span>
              <h1 className="text-4xl font-bold leading-tight text-foreground sm:text-5xl">
                Mega Deals &amp; Discounts - <span className="text-primary">Up to 70% OFF</span>
              </h1>
              <p className="max-w-md text-lg text-on-surface-variant">
                Unbeatable prices on your eco-friendly favorites. Sustainability meets savings this season.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <Link
                  href="/"
                  className="rounded-xl bg-primary px-8 py-4 text-sm font-medium text-white shadow-lg transition-all hover:bg-primary-container active:scale-95"
                >
                  Shop Now
                </Link>
                <CountdownTimer />
              </div>
            </div>

            <div className="relative h-100 overflow-hidden rounded-3xl shadow-2xl lg:h-125">
              <Image
                src="/home/component4-im1.jpg"
                alt="Eco-friendly home products on display"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl overflow-x-auto px-4 py-12 sm:px-6">
          <DealCategoryTabs categories={CATEGORY_TABS} active={activeCategory} onSelect={setActiveCategory} counts={isLoading || loadError ? undefined : categoryCounts} />
        </section>

        <section className="mx-auto mb-16 max-w-7xl px-4 sm:px-6">
          <PromoCodeBanner />
        </section>

        <section className="mx-auto mb-20 max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap aria-hidden="true" className="h-6 w-6 fill-error text-error" />
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Flash Sales</h2>
            </div>
            <Link href="#flash-sales" className="text-sm font-medium text-primary hover:underline">
              View All Flash Sales
            </Link>
          </div>

          {!isLoading && !loadError && dealSummary.total > 0 ? (
            <p role="status" className="mb-4 text-sm text-on-surface-variant">
              {dealSummary.total} {dealSummary.total === 1 ? "deal" : "deals"}
              {activeCategory !== ALL_DEALS ? <> in {activeCategory}</> : null}
              {" · "}
              {dealSummary.inStock} in stock
              {dealSummary.maxInStockDiscount > 0 ? (
                <> · up to {dealSummary.maxInStockDiscount}% off</>
              ) : null}
            </p>
          ) : null}

          {soldOutCount > 0 && !isLoading && !loadError ? (
            <div className="mb-6">
              <button
                type="button"
                aria-pressed={hideSoldOut}
                onClick={() => setHideSoldOut((value) => !value)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${hideSoldOut ? "bg-primary text-white" : "bg-white text-foreground shadow-sm hover:bg-surface"}`}
              >
                Hide sold-out deals ({soldOutCount})
              </button>
            </div>
          ) : null}

          <div id="flash-sales" className="scroll-mt-24">
          {isLoading ? (
            <p role="status" className="rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center text-on-surface-variant">
              Loading deals...
            </p>
          ) : loadError ? (
            <div role="alert" className="rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center text-on-surface-variant">
              <p>Deals are temporarily unavailable. Check your connection and try again.</p>
              <button
                type="button"
                onClick={retryLoadDeals}
                className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Try again
              </button>
            </div>
          ) : visibleDeals.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center text-on-surface-variant">
              <p>
                {hideSoldOut && categoryDeals.length > 0
                  ? "Every deal in this category has sold out. Turn off \u201CHide sold-out deals\u201D to see them."
                  : "No active deals in this category right now — check back soon."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {activeCategory !== ALL_DEALS || hideSoldOut ? (
                  <button
                    type="button"
                    onClick={() => { setActiveCategory(ALL_DEALS); setHideSoldOut(false); }}
                    className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Show all deals
                  </button>
                ) : null}
                <Link
                  href="/marketplace"
                  className="rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Browse the marketplace
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visibleDeals.map((product) => (
                <FlashDealCard key={product.id} product={product} />
              ))}
            </div>
          )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
