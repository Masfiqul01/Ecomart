"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/data/products";
import { useCart } from "@/app/context/CartContext";
import { getStockStatus } from "@/services/product.service";

/**
 * Lets the recipient of a shared wishlist add every in-stock product to
 * their own cart in one tap. Out-of-stock items are skipped and the
 * result is announced, mirroring the owner's wishlist add-all.
 */
export function AddAllToCartButton({ products }: { products: Product[] }) {
  const { addItem } = useCart();
  const [feedback, setFeedback] = useState<string | null>(null);

  const inStock = products.filter((product) => getStockStatus(product) !== "out-of-stock");

  const handleAddAll = () => {
    for (const product of inStock) {
      addItem(product, 1);
    }
    const skipped = products.length - inStock.length;
    setFeedback(
      skipped > 0
        ? `Added ${inStock.length} item${inStock.length === 1 ? "" : "s"} to your cart (${skipped} out of stock skipped).`
        : `Added ${inStock.length} item${inStock.length === 1 ? "" : "s"} to your cart.`
    );
    window.setTimeout(() => setFeedback(null), 4000);
  };

  if (products.length === 0) return null;

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleAddAll}
        disabled={inStock.length === 0}
        className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:bg-surface disabled:text-on-surface-variant"
      >
        {feedback ? (
          <Check aria-hidden="true" className="h-4 w-4" />
        ) : (
          <ShoppingCart aria-hidden="true" className="h-4 w-4" />
        )}
        {inStock.length === 0
          ? "Everything is out of stock"
          : `Add all ${inStock.length} to cart`}
      </button>
      {feedback ? (
        <p role="status" className="text-sm font-medium text-primary">
          {feedback}
        </p>
      ) : null}
    </div>
  );
}
