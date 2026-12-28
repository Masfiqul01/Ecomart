"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/data/products";
import { useAuth } from "@/app/context/AuthContext";
import { addToWishlist, fetchWishlistProductIds, removeFromWishlist } from "@/services/wishlist.service";
import { getEffectivePrice } from "@/services/product.service";
import {
  parseWishlistPrices,
  serializeWishlistPrices,
  WISHLIST_PRICE_STORAGE_KEY,
  withWishlistPrice,
  type WishlistPriceMap,
} from "@/lib/wishlist-price";

type WishlistContextValue = {
  productIds: Set<string>;
  /** Local price-at-add snapshots, for price-drop badges. */
  priceAtAdd: WishlistPriceMap;
  isWishlisted: (productId: string) => boolean;
  toggle: (product: Product) => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const [productIds, setProductIds] = useState<Set<string>>(new Set());
  // Lazy localStorage load, same pattern as CartContext.
  const [priceAtAdd, setPriceAtAdd] = useState<WishlistPriceMap>(() =>
    typeof window === "undefined"
      ? {}
      : parseWishlistPrices(window.localStorage.getItem(WISHLIST_PRICE_STORAGE_KEY))
  );

  useEffect(() => {
    let active = true;

    (async () => {
      if (!user) {
        setProductIds(new Set());
        return;
      }
      const ids = await fetchWishlistProductIds(user.id);
      if (active) setProductIds(new Set(ids));
    })();

    return () => {
      active = false;
    };
  }, [user]);

  const isWishlisted = useCallback((productId: string) => productIds.has(productId), [productIds]);

  const toggle = useCallback(
    (product: Product) => {
      if (!user) {
        router.push("/login");
        return;
      }

      const wishlisted = productIds.has(product.id);
      setProductIds((prev) => {
        const next = new Set(prev);
        if (wishlisted) next.delete(product.id);
        else next.add(product.id);
        return next;
      });

      setPriceAtAdd((prev) => {
        const next = withWishlistPrice(
          prev,
          product.id,
          wishlisted ? null : getEffectivePrice(product)
        );
        try {
          window.localStorage.setItem(
            WISHLIST_PRICE_STORAGE_KEY,
            serializeWishlistPrices(next)
          );
        } catch {
          // Storage full/blocked: the badge just will not persist.
        }
        return next;
      });

      if (wishlisted) void removeFromWishlist(user.id, product.id);
      else void addToWishlist(user.id, product.id);
    },
    [user, productIds, router]
  );

  const value = useMemo(() => ({ productIds, priceAtAdd, isWishlisted, toggle }), [productIds, priceAtAdd, isWishlisted, toggle]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
