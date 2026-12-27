"use client";

import { Check, Heart, Link2, Minus, Plus, Printer, Scale, Share2, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { memo, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Product } from "@/data/products";
import { cartLineId, useCart } from "@/app/context/CartContext";
import { useWishlist } from "@/app/context/WishlistContext";
import { MAX_COMPARE_PRODUCTS, isInCompareList } from "@/lib/compare";
import {
  getCompareIds,
  getServerCompareIds,
  subscribeToCompareList,
  toggleCompareProduct,
} from "@/services/compare.service";
import { formatBDT } from "@/lib/currency";
import { getCartLineId, getVariantUnitPrice, type VariantSelection } from "@/lib/variant-selection";
import { NotifyMeButton } from "./NotifyMeButton";

type ProductActionsProps = {
  product: Product;
  stock: number;
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  productTitle: string;
  productUrl: string;
  /** Variant options chosen on the product page; defaults apply when omitted. */
  variantSelection?: VariantSelection;
};

function ProductActionsComponent({
  product,
  stock,
  quantity,
  onQuantityChange,
  productTitle,
  productUrl,
  variantSelection,
}: ProductActionsProps) {
  const { items, addItem } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const router = useRouter();
  const wishlisted = isWishlisted(product.id);
  const compareIds = useSyncExternalStore(
    subscribeToCompareList,
    getCompareIds,
    getServerCompareIds
  );
  const compared = isInCompareList(compareIds, product.id);
  const [compareMessage, setCompareMessage] = useState<string | null>(null);

  const handleToggleCompare = () => {
    const result = toggleCompareProduct(product.id);
    setCompareMessage(
      result.rejected
        ? `You can compare up to ${MAX_COMPARE_PRODUCTS} products. Remove one to add this product.`
        : null
    );
  };
  const [linkCopied, setLinkCopied] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Mobile sticky bar appears once the main actions scroll above the
  // viewport, so add-to-cart stays reachable on long product pages.
  useEffect(() => {
    const node = actionsRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const outOfStock = stock <= 0;
  const isInCart = items.some(
    (item) => cartLineId(item) === getCartLineId(product.id, variantSelection)
  );

  const decrease = () => onQuantityChange(Math.max(1, quantity - 1));
  const increase = () => onQuantityChange(Math.min(stock, quantity + 1));

  const handleAddToCart = () => {
    addItem(product, quantity, variantSelection);
  };

  const handleBuyNow = () => {
    addItem(product, quantity, variantSelection);
    router.push("/checkout");
  };

  const handleCopyLink = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(productUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Clipboard permission denied — the native share button remains available.
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${productTitle} ${productUrl}`)}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`;

  const handleShare = async () => {
    if (typeof navigator === "undefined") return;

    if (navigator.share) {
      try {
        await navigator.share({ title: productTitle, url: productUrl });
      } catch {
        // user dismissed the native share sheet — nothing to do
      }
      return;
    }

    if (navigator.clipboard) {
      await navigator.clipboard.writeText(productUrl);
    }
  };

  return (
    <div ref={actionsRef} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-sm font-semibold text-foreground">Quantity</span>
        <div className="flex items-center rounded-full border border-outline-variant">
          <button
            type="button"
            aria-label={`Decrease quantity of ${productTitle}`}
            disabled={outOfStock || quantity <= 1}
            onClick={decrease}
            className="flex h-10 w-10 items-center justify-center text-foreground transition-colors duration-200 hover:text-primary disabled:pointer-events-none disabled:opacity-40"
          >
            <Minus aria-hidden="true" className="h-4 w-4" />
          </button>
          <span aria-live="polite" className="w-10 text-center text-sm font-semibold text-foreground">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`Increase quantity of ${productTitle}`}
            disabled={outOfStock || quantity >= stock}
            onClick={increase}
            className="flex h-10 w-10 items-center justify-center text-foreground transition-colors duration-200 hover:text-primary disabled:pointer-events-none disabled:opacity-40"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
        {!outOfStock && <span className="text-xs text-on-surface-variant">{stock} available</span>}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 ease-out hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:bg-outline-variant disabled:text-on-surface-variant ${
            isInCart
              ? "bg-secondary-container text-primary hover:bg-secondary-container/80"
              : "bg-primary text-white hover:bg-on-surface-variant"
          }`}
        >
          {isInCart ? (
            <Check aria-hidden="true" className="h-4 w-4" />
          ) : (
            <ShoppingCart aria-hidden="true" className="h-4 w-4" />
          )}
          {outOfStock ? "Out of Stock" : isInCart ? "Added to Cart" : "Add to Cart"}
        </button>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleBuyNow}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-primary px-6 py-3 text-sm font-semibold text-primary transition-all duration-300 ease-out hover:scale-[1.02] hover:bg-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:border-outline-variant disabled:text-on-surface-variant"
        >
          Buy Now
        </button>
      </div>

      {outOfStock && <NotifyMeButton product={product} />}

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-pressed={wishlisted}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          onClick={() => toggle(product)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-all duration-300 ease-out hover:scale-105 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Heart aria-hidden="true" className={`h-4 w-4 ${wishlisted ? "fill-primary text-primary" : ""}`} />
        </button>
        <button
          type="button"
          aria-label="Share this product"
          onClick={handleShare}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-all duration-300 ease-out hover:scale-105 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Share2 aria-hidden="true" className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-pressed={compared}
          aria-label={compared ? "Remove from compare" : "Add to compare"}
          onClick={handleToggleCompare}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-all duration-300 ease-out hover:scale-105 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Scale aria-hidden="true" className={`h-4 w-4 ${compared ? "text-primary" : ""}`} />
        </button>
      </div>

      {compareMessage && (
        <p role="status" className="text-xs font-medium text-primary">
          {compareMessage}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-foreground">Share</span>
        <button
          type="button"
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {linkCopied ? (
            <Check aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
          ) : (
            <Link2 aria-hidden="true" className="h-3.5 w-3.5" />
          )}
          {linkCopied ? "Link copied" : "Copy link"}
        </button>
        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          WhatsApp
        </a>
        <a
          href={facebookShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Facebook
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface-variant transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Printer aria-hidden="true" className="h-3.5 w-3.5" />
          Print spec
        </button>
      </div>

      {showStickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant bg-white/95 px-4 py-3 shadow-[0px_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur md:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{productTitle}</p>
              <p className="text-sm font-bold text-primary">
                {formatBDT(getVariantUnitPrice(product, variantSelection))}
              </p>
            </div>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:bg-outline-variant disabled:text-on-surface-variant"
            >
              {isInCart ? (
                <Check aria-hidden="true" className="h-4 w-4" />
              ) : (
                <ShoppingCart aria-hidden="true" className="h-4 w-4" />
              )}
              {outOfStock ? "Out of Stock" : isInCart ? "Added" : "Add to Cart"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export const ProductActions = memo(ProductActionsComponent);
