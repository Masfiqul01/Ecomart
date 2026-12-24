"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/data/products";
import {
  getCartLineId,
  getVariantUnitPrice,
  hasVariantSelection,
  normalizeVariantSelection,
  parseVariantSelection,
  type VariantSelection,
} from "@/lib/variant-selection";

export type CartItem = {
  product: Product;
  quantity: number;
  /**
   * Chosen variant options, e.g. { Size: "1L" }. Present (normalized to
   * one option per group) whenever the product has variants; the same
   * product in two variants is two cart lines, priced with each option's
   * priceDelta. Sent to the order API and saved to
   * order_items.variant_selection.
   */
  variantSelection?: VariantSelection;
};

/** Identity of a cart line — use as React key and for remove/update calls. */
export function cartLineId(item: CartItem): string {
  return getCartLineId(item.product.id, item.variantSelection);
}

/** What one unit of this line costs, variant deltas included. */
export function cartItemUnitPrice(item: CartItem): number {
  return getVariantUnitPrice(item.product, item.variantSelection);
}

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number, variantSelection?: VariantSelection) => void;
  /** Removes one line, addressed by cartLineId(item). */
  removeItem: (lineId: string) => void;
  /** Updates one line, addressed by cartLineId(item). */
  updateQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function withSelection(
  product: Product,
  selection?: VariantSelection | null
): VariantSelection | undefined {
  const normalized = normalizeVariantSelection(product, selection);
  return hasVariantSelection(normalized) ? normalized : undefined;
}

/**
 * Rehydrate the persisted cart. Carts saved before variant lines existed
 * have no variantSelection: they normalize to each product's default
 * options, and lines that become identical merge into one.
 */
function loadPersistedCart(): CartItem[] {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem("ecomart-cart") : null;
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    const merged = new Map<string, CartItem>();
    for (const item of parsed) {
      if (!item?.product || !(item.quantity > 0) || !(item.product.stock > 0)) continue;
      const variantSelection = withSelection(
        item.product,
        parseVariantSelection(item.variantSelection) ?? undefined
      );
      const line: CartItem = {
        product: item.product,
        quantity: Math.min(item.product.stock, item.quantity),
        ...(variantSelection ? { variantSelection } : {}),
      };
      const existing = merged.get(cartLineId(line));
      if (existing) {
        existing.quantity = Math.min(line.product.stock, existing.quantity + line.quantity);
      } else {
        merged.set(cartLineId(line), line);
      }
    }
    return [...merged.values()];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadPersistedCart);
  useEffect(()=>{ try{localStorage.setItem("ecomart-cart", JSON.stringify(items));}catch{} },[items]);

  const addItem = useCallback((product: Product, quantity = 1, selection?: VariantSelection) => {
    if (product.stock <= 0) return;
    const variantSelection = withSelection(product, selection);
    const lineId = getCartLineId(product.id, variantSelection);
    setItems((prev) => {
      const existing = prev.find((item) => cartLineId(item) === lineId);
      if (existing) {
        return prev.map((item) =>
          cartLineId(item) === lineId
            ? { ...item, product, quantity: Math.min(product.stock, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          product,
          quantity: Math.min(product.stock, quantity),
          ...(variantSelection ? { variantSelection } : {}),
        },
      ];
    });
  }, []);

  const removeItem = useCallback((lineId: string) => {
    setItems((prev) => prev.filter((item) => cartLineId(item) !== lineId));
  }, []);

  const updateQuantity = useCallback((lineId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) =>
        cartLineId(item) === lineId
          ? { ...item, quantity: Math.max(1, Math.min(item.product.stock, quantity)) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + cartItemUnitPrice(item) * item.quantity, 0);

  const value = useMemo(
    () => ({ items, itemCount, subtotal, addItem, removeItem, updateQuantity, clearCart }),
    [items, itemCount, subtotal, addItem, removeItem, updateQuantity, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
