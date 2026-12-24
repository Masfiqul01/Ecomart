"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/data/products";
import { useCart } from "@/app/context/CartContext";
import { getStockStatus } from "@/services/product.service";

/**
 * Lets the recipient of a shared wishlist add a single product to their
 * own cart without opening the product page, complementing add-all.
 */
export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = getStockStatus(product) === "out-of-stock";

  return (
    <button
      type="button"
      disabled={outOfStock}
      aria-label={
        outOfStock ? `${product.title} is out of stock` : `Add ${product.title} to cart`
      }
      onClick={() => {
        addItem(product, 1);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 2000);
      }}
      className="flex w-fit items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:bg-surface disabled:text-on-surface-variant"
    >
      {added ? (
        <Check aria-hidden="true" className="h-3.5 w-3.5" />
      ) : (
        <ShoppingCart aria-hidden="true" className="h-3.5 w-3.5" />
      )}
      {outOfStock ? "Out of stock" : added ? "Added" : "Add to cart"}
    </button>
  );
}
