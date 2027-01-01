import { Star, Truck } from "lucide-react";
import { getEffectivePrice, getStockStatus } from "@/services/product.service";
import { getDeliveryEstimate } from "@/lib/delivery-estimate";
import { getStockUrgency } from "@/lib/stock-urgency";
import { DeliveryEstimator } from "./DeliveryEstimator";
import { getSiteUrl } from "@/lib/site-url";
import type { ProductDetail, StockStatus } from "@/app/types/product";

type ProductInfoProps = {
  product: ProductDetail;
  /** Currently chosen variant options, marked on the print spec. */
  selectedVariants?: Record<string, string>;
};

const STOCK_CLASSES: Record<StockStatus, string> = {
  "in-stock": "bg-secondary-container text-primary",
  "low-stock": "bg-primary/10 text-primary",
  "out-of-stock": "bg-outline-variant text-on-surface-variant",
};

export function ProductInfo({ product, selectedVariants }: ProductInfoProps) {
  const stockStatus = getStockStatus(product);
  const effectivePrice = getEffectivePrice(product);
  const onSale = product.salePrice !== null && product.salePrice < product.price;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STOCK_CLASSES[stockStatus]}`}>
          {getStockUrgency(product.stock).label}
        </span>
        <span className="text-xs font-medium uppercase tracking-wide text-on-surface-variant">
          {product.category} / {product.subcategory}
        </span>
      </div>

      <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{product.title}</h1>

      {/* Print spec header: the paper copy names the seller, the
          delivery estimate and where the live listing lives. */}
      <p className="hidden text-sm text-on-surface-variant print:block">
        Sold by {product.vendor}
        {stockStatus !== "out-of-stock"
          ? ` · Estimated delivery: ${getDeliveryEstimate().label}`
          : " · Out of stock"}
        {" · "}
        {getSiteUrl()}/product/{product.slug}
      </p>

      <div className="flex items-center gap-2 text-sm">
        <div className="flex items-center gap-1">
          <Star aria-hidden="true" className="h-4 w-4 fill-primary text-primary" />
          <span className="font-semibold text-foreground">{product.rating.toFixed(1)}</span>
        </div>
        <span className="text-on-surface-variant">({product.reviews} reviews)</span>
        <span className="text-on-surface-variant">·</span>
        <span className="text-on-surface-variant">by {product.vendor}</span>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-3xl font-bold text-foreground">৳{effectivePrice.toLocaleString("en-BD")}</span>
        {product.priceIsEstimated && <span className="ml-2 rounded-full bg-secondary-container px-2 py-1 text-xs font-semibold text-primary">Estimated price</span>}
        {onSale && (
          <>
            <span className="text-lg text-on-surface-variant line-through">৳{product.price.toLocaleString("en-BD")}</span>
            <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-white">
              -{product.discount}%
            </span>
          </>
        )}
        {product.unit && <span className="text-sm text-on-surface-variant">/ {product.unit}</span>}
      </div>

      {stockStatus !== "out-of-stock" && (
        <p className="flex items-center gap-2 text-sm text-on-surface-variant">
          <Truck aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
          <span>
            Estimated delivery: <span className="font-semibold text-foreground">{getDeliveryEstimate().label}</span>
          </span>
        </p>
      )}

      {stockStatus !== "out-of-stock" && (
        <div data-print-hidden>
          <DeliveryEstimator subtotal={effectivePrice} />
        </div>
      )}

      {product.shortDescription && (
        <p className="text-base text-on-surface-variant">{product.shortDescription}</p>
      )}

      {product.highlights && product.highlights.length > 0 && (
        <ul className="flex flex-col gap-2">
          {product.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-2 text-sm text-foreground">
              <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {highlight}
            </li>
          ))}
        </ul>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-outline-variant pt-4 text-sm sm:grid-cols-3">
        {product.brand && (
          <div>
            <dt className="text-on-surface-variant">Brand</dt>
            <dd className="font-medium text-foreground">{product.brand}</dd>
          </div>
        )}
        {product.sku && (
          <div>
            <dt className="text-on-surface-variant">SKU</dt>
            <dd className="font-medium text-foreground">{product.sku}</dd>
          </div>
        )}
        <div>
          <dt className="text-on-surface-variant">Category</dt>
          <dd className="font-medium text-foreground">{product.category}</dd>
        </div>
      </dl>

      {product.variants && product.variants.length > 0 && (
        <div className="hidden text-sm text-on-surface-variant print:block">
          <p className="font-semibold text-foreground">Options</p>
          <ul className="mt-1 list-disc pl-5">
            {product.variants.map((group) => (
              <li key={group.name}>
                {group.name}:{" "}
                {group.options
                  .map((option) =>
                    `${option.value}${
                      option.priceDelta
                        ? ` (+৳${option.priceDelta.toLocaleString("en-BD")})`
                        : ""
                    }${selectedVariants?.[group.name] === option.value ? " (selected)" : ""}`
                  )
                  .join(", ")}
              </li>
            ))}
          </ul>
        </div>
      )}

      {product.tags && product.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-outline-variant px-3 py-1 text-xs font-medium text-on-surface-variant"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
