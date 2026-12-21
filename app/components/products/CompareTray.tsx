"use client";

import { Scale, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Product } from "@/data/products";
import { MAX_COMPARE_PRODUCTS } from "@/lib/compare";
import {
  clearCompareProducts,
  getCompareIds,
  getServerCompareIds,
  removeCompareProduct,
  subscribeToCompareList,
} from "@/services/compare.service";
import { getProductsByIds } from "@/services/product.service";

export function CompareTray() {
  const pathname = usePathname();
  const compareIds = useSyncExternalStore(
    subscribeToCompareList,
    getCompareIds,
    getServerCompareIds
  );
  const [products, setProducts] = useState<Product[]>([]);
  const idsKey = compareIds.join(",");

  useEffect(() => {
    if (compareIds.length === 0) return;
    let cancelled = false;
    getProductsByIds(compareIds)
      .then((fetched) => {
        if (cancelled) return;
        const byId = new Map(fetched.map((product) => [product.id, product]));
        setProducts(
          compareIds
            .map((id) => byId.get(id))
            .filter((product): product is Product => Boolean(product))
        );
      })
      .catch((error: unknown) => {
        console.warn("Could not load compare tray products.", error);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  if (compareIds.length === 0 || pathname === "/compare") return null;

  const canCompare = compareIds.length >= 2;

  return (
    <div
      role="region"
      aria-label="Products selected for comparison"
      className="fixed inset-x-3 bottom-24 z-50 mx-auto max-w-3xl rounded-2xl border border-outline-variant bg-white p-3 shadow-2xl sm:inset-x-6 lg:bottom-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Scale aria-hidden="true" className="h-4 w-4 text-primary" />
          Compare ({compareIds.length}/{MAX_COMPARE_PRODUCTS})
        </span>

        <ul className="flex flex-1 flex-wrap items-center gap-2">
          {compareIds.map((id) => {
            const product = products.find((item) => item.id === id);
            return (
              <li
                key={id}
                className="flex items-center gap-2 rounded-full border border-outline-variant py-1 pl-1 pr-2"
              >
                {product?.images[0] ? (
                  <Image
                    src={product.images[0]}
                    alt=""
                    width={28}
                    height={28}
                    sizes="28px"
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span aria-hidden="true" className="h-7 w-7 rounded-full bg-surface" />
                )}
                <span className="max-w-32 truncate text-xs font-medium text-foreground">
                  {product?.title ?? "Loading…"}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${product?.title ?? "product"} from compare`}
                  onClick={() => removeCompareProduct(id)}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompareProducts}
            className="rounded-full px-3 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Clear
          </button>
          {canCompare ? (
            <Link
              href="/compare"
              className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Compare now
            </Link>
          ) : (
            <span className="rounded-full bg-surface px-4 py-2 text-xs font-semibold text-on-surface-variant">
              Add one more to compare
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
