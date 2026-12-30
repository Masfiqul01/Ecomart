"use client";

import { Check, Eye, Heart, ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo } from "react";
import type { Product } from "@/data/products";
import { cartLineId, useCart } from "@/app/context/CartContext";
import { formatBDT } from "@/lib/currency";
import { getCartLineId, normalizeVariantSelection } from "@/lib/variant-selection";
import { useWishlist } from "@/app/context/WishlistContext";
import { getEffectivePrice } from "@/services/product.service";
import { getStockUrgency } from "@/lib/stock-urgency";
import { wishlistPriceDrop } from "@/lib/wishlist-price";
import { trackRecentlyViewedProduct } from "@/services/recently-viewed.service";

type ProductCardProps = {
  product: Product;
  onQuickView?: (product: Product) => void;
};

function ProductCardComponent({ product, onQuickView }: ProductCardProps) {
  const { items, addItem } = useCart();
  const { isWishlisted, toggle, priceAtAdd } = useWishlist();
  const wishlisted = isWishlisted(product.id);
  const effectivePrice = getEffectivePrice(product);
  const onSale = product.salePrice !== null && product.salePrice < product.price;
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 10;
  const stockUrgency = getStockUrgency(product.stock);
  // Only for items this shopper saved on this device (local snapshot).
  const priceDrop = wishlisted
    ? wishlistPriceDrop(priceAtAdd, product.id, effectivePrice)
    : null;
  // Cards add the default variant, so "Added" tracks that exact line.
  const isInCart = items.some(
    (item) => cartLineId(item) === getCartLineId(product.id, normalizeVariantSelection(product))
  );

  const handleAddToCart = () => {
    addItem(product, 1);
  };

  return (
    <article className="animate-fade-up group flex flex-col overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl motion-reduce:animate-none">
      <div className="relative aspect-square overflow-hidden bg-surface">
        <Link
          href={`/product/${product.slug}`}
          aria-label={`View ${product.title}`}
          className="absolute inset-0"
          onClick={() => trackRecentlyViewedProduct(product)}
        >
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className={`object-cover object-center transition-transform duration-300 ease-out group-hover:scale-105 ${
              outOfStock ? "opacity-60" : ""
            }`}
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1.5">
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant shadow-sm">
              {product.category}
            </span>
            {product.discount > 0 && (
              <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                -{product.discount}%
              </span>
            )}
            {stockUrgency.urgent && (
              <span className="rounded-full bg-error px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                {stockUrgency.label}
              </span>
            )}
            {priceDrop && (
              <span className="rounded-full bg-secondary-container px-2.5 py-1 text-[11px] font-bold text-primary shadow-sm">
                Price dropped {formatBDT(priceDrop.drop)} ({priceDrop.percent}%) since you saved it
              </span>
            )}
            {product.priceIsEstimated && (
              <span className="rounded-full bg-secondary-container px-2.5 py-1 text-[11px] font-semibold text-primary shadow-sm">
                Estimated BDT
              </span>
            )}
          </div>

          <button
            type="button"
            aria-label={wishlisted ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
            aria-pressed={wishlisted}
            onClick={() => toggle(product)}
            className="pointer-events-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-on-surface-variant opacity-100 shadow-md transition-all duration-300 ease-out hover:scale-110 hover:text-primary focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
          >
            <Heart aria-hidden="true" className={`h-4 w-4 ${wishlisted ? "fill-primary text-primary" : ""}`} />
          </button>
        </div>

        {outOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-foreground/70 py-2 text-center text-xs font-semibold uppercase tracking-wide text-white">
            Out of Stock
          </div>
        )}

        {!outOfStock && (
          <div className="absolute inset-x-3 bottom-3 translate-y-0 opacity-100 transition-all duration-300 ease-out lg:translate-y-full lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100">
            <button
              type="button"
              aria-label={`Quick view ${product.title}`}
              onClick={() => onQuickView?.(product)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-foreground shadow-md transition-colors duration-300 ease-out hover:bg-secondary-container hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Eye aria-hidden="true" className="h-4 w-4" />
              Quick View
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="truncate text-xs font-medium text-on-surface-variant">
          by {product.vendor}
        </span>

        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 text-sm font-semibold text-foreground sm:text-base"
          onClick={() => trackRecentlyViewedProduct(product)}
        >
          {product.title}
        </Link>

        <div className="flex items-center gap-1.5 text-sm">
          <Star aria-hidden="true" className="h-4 w-4 fill-primary text-primary" />
          <span className="font-semibold text-foreground">{product.rating.toFixed(1)}</span>
          <span className="text-on-surface-variant">({product.reviews})</span>
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold text-foreground">{formatBDT(effectivePrice)}</span>
          {onSale && (
            <span className="text-sm text-on-surface-variant line-through">
              {formatBDT(product.price)}
            </span>
          )}
        </div>

        <span
          className={`text-xs font-medium ${
            outOfStock ? "text-on-surface-variant" : lowStock ? "text-primary" : "text-on-surface-variant"
          }`}
        >
          {outOfStock ? "Out of stock" : lowStock ? `Only ${product.stock} left` : "In stock"}
        </span>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          aria-label={
            outOfStock
              ? `${product.title} is out of stock`
              : isInCart
                ? `${product.title} is in your cart`
                : `Add ${product.title} to cart`
          }
          className={`mt-auto flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:bg-outline-variant disabled:text-on-surface-variant disabled:hover:bg-outline-variant ${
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
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardComponent);
