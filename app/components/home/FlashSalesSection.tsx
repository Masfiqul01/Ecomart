"use client";

import { ArrowRight, Clock3, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/data/products";
import { getProducts } from "@/services/product.service";
import { FlashDealCard } from "@/app/components/deals/FlashDealCard";

export default function FlashSalesSection() {
  const [deals, setDeals] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getProducts({ limit: 500, sort: "price-high-low" })
      .then((result) => {
        if (cancelled) return;
        setDeals(
          result.products
            .filter((product) => product.discount > 0 && product.stock > 0)
            .sort((a, b) => b.discount - a.discount || b.rating - a.rating)
            .slice(0, 4)
        );
      })
      .catch(() => {
        if (!cancelled) setDeals([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="flash-sales-heading" className="w-full bg-surface-container-low py-20 xl:py-24">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 2xl:px-12">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-error">
              <Zap aria-hidden="true" className="h-4 w-4 fill-error" />
              Limited-time savings
            </div>
            <h2 id="flash-sales-heading" className="text-3xl font-bold text-primary sm:text-4xl">
              Flash Sales
            </h2>
            <p className="mt-2 max-w-xl text-on-surface-variant">
              Big discounts on better choices. Grab your favorites before the clock runs out.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-on-surface-variant shadow-sm">
            <Clock3 aria-hidden="true" className="h-4 w-4 text-error" />
            Deals refresh daily
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center text-on-surface-variant">
            Finding today&apos;s best deals...
          </div>
        ) : deals.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {deals.map((product) => <FlashDealCard key={product.id} product={product} />)}
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/deals#flash-sales"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-container"
              >
                View all flash sales
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center text-on-surface-variant">
            New flash deals are on the way. Check back soon.
          </div>
        )}
      </div>
    </section>
  );
}
