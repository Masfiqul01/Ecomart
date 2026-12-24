"use client";

import { getCheckoutEmailError, getCheckoutPhoneError } from "@/lib/checkout-validation";
import { Check, ChevronRight, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CartItem } from "@/app/context/CartContext";
import { cartItemUnitPrice, cartLineId, useCart } from "@/app/context/CartContext";
import { formatBDT } from "@/lib/currency";
import { formatVariantSelection } from "@/lib/variant-selection";
import { getDeliveryEstimate } from "@/lib/delivery-estimate";
import { estimateDeliveryFee } from "@/lib/delivery-estimator";
import {
  applyPromoDiscount,
  getPromoDiscount,
  validatePromoCode,
  type PromoValidation,
} from "@/lib/promo";
import {
  placeOrder,
  TAX_RATE,
  type DeliveryMethodOption,
  type ShippingInfo,
} from "@/services/order.service";

type OrderReviewProps = {
  items: CartItem[];
  shippingCost: number;
  shipping: ShippingInfo;
  delivery: DeliveryMethodOption;
};

export function OrderReview({ items, shippingCost, shipping, delivery }: OrderReviewProps) {
  const { clearCart } = useCart();
  const router = useRouter();
  const [promoCode, setPromoCode] = useState("");
  const [promoResult, setPromoResult] = useState<PromoValidation | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + cartItemUnitPrice(item) * item.quantity, 0);
  const tax = subtotal * TAX_RATE;
  // Mirrors the server RPC: a valid code takes its flat amount off the
  // charged total once. Recomputed from the live subtotal so removing
  // items below the minimum drops the discount automatically.
  const promoDiscount = promoResult?.status === "valid" ? getPromoDiscount(promoCode, subtotal) : 0;
  const total = applyPromoDiscount(subtotal + shippingCost + tax, promoDiscount);

  // Display-only district estimate; the charged shipping cost above still
  // comes from the selected delivery method.
  const district = shipping.city.trim() || shipping.state.trim();
  const deliveryEstimate = district ? estimateDeliveryFee(district, subtotal) : null;
  const deliveryDates = deliveryEstimate
    ? getDeliveryEstimate(new Date(), {
        minTransitBusinessDays: deliveryEstimate.zone.minTransitBusinessDays,
        maxTransitBusinessDays: deliveryEstimate.zone.maxTransitBusinessDays,
      })
    : null;

  const handleApplyPromo = () => {
    setPromoResult(validatePromoCode(promoCode, subtotal));
  };

  const handleRemovePromo = () => {
    setPromoCode("");
    setPromoResult(null);
  };

  const promoFeedback =
    promoResult === null
      ? null
      : promoResult.status === "empty"
        ? { tone: "error" as const, text: "Enter a promo code first." }
        : promoResult.status === "unknown"
          ? { tone: "error" as const, text: `"${promoResult.code}" is not a valid promo code.` }
          : promoResult.status === "below-minimum"
            ? {
                tone: "error" as const,
                text: `${promoResult.promo.code} needs a subtotal of ${formatBDT(promoResult.promo.minSubtotal)} or more — add ${formatBDT(promoResult.amountShort)} more to use it.`,
              }
            : {
                tone: "success" as const,
                text: `${promoResult.promo.code} applied: ${promoResult.promo.description}. The discount is included in the total below.`,
              };

  const handlePlaceOrder = async () => {
    setError(null);

    if (
      !shipping.fullName.trim() ||
      !shipping.email.trim() ||
      !shipping.phone.trim() ||
      !shipping.street.trim() ||
      !shipping.city.trim() ||
      !shipping.state.trim() ||
      !shipping.zipCode.trim()
    ) {
      setError("Please fill in all shipping fields before placing your order.");
      return;
    }

    const emailError=getCheckoutEmailError(shipping.email); const phoneError=getCheckoutPhoneError(shipping.phone);
    if(emailError||phoneError){setError(emailError||phoneError);return;}
    setIsPlacingOrder(true);
    const result = await placeOrder(
      items,
      shipping,
      delivery,
      promoDiscount > 0 && promoResult?.status === "valid" ? promoResult.promo.code : undefined
    );
    setIsPlacingOrder(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    clearCart();
    router.push(`/checkout/success?order=${encodeURIComponent(result.orderNumber)}`);
  };

  return (
    <aside className="sticky top-24 rounded-xl border border-outline-variant bg-white p-4 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] sm:p-6">
      <h2 className="mb-4 text-xl font-bold text-foreground">Order Review</h2>

      <div className="mb-6 max-h-64 space-y-4 overflow-y-auto pr-1">
        {items.map((item) => (
          <div key={cartLineId(item)} className="flex gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface">
              <Image src={item.product.images[0]} alt={item.product.title} fill sizes="64px" className="object-cover" />
            </div>
            <div className="flex-grow">
              <h4 className="text-sm font-medium text-foreground">{item.product.title}</h4>
              {formatVariantSelection(item.variantSelection) && (
                <p className="text-sm text-on-surface-variant">
                  {formatVariantSelection(item.variantSelection)}
                </p>
              )}
              <p className="text-sm text-on-surface-variant">Qty: {item.quantity}</p>
              <p className="mt-1 text-sm font-semibold text-primary">
                {formatBDT(cartItemUnitPrice(item))}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-6 space-y-3 border-t border-outline-variant pt-4">
        <div className="flex justify-between text-on-surface-variant">
          <span>Subtotal</span>
          <span>{formatBDT(subtotal)}</span>
        </div>
        <div className="flex justify-between text-on-surface-variant">
          <span>Shipping</span>
          <span>{shippingCost === 0 ? "FREE" : `${formatBDT(shippingCost)}`}</span>
        </div>
        {deliveryEstimate && deliveryDates && (
          <p className="text-sm text-on-surface-variant">
            Estimated delivery to {district} ({deliveryEstimate.zone.label}): {deliveryDates.label}
            {deliveryEstimate.isFree
              ? " — free delivery zone rate applies at this order value."
              : ` — zone rate ${formatBDT(deliveryEstimate.fee)} for guidance; final shipping is shown above.`}
          </p>
        )}
        <div className="flex justify-between text-on-surface-variant">
          <span>Tax</span>
          <span>{formatBDT(tax)}</span>
        </div>
        {promoDiscount > 0 && promoResult?.status === "valid" && (
          <div className="flex justify-between font-medium text-primary">
            <span>Promo ({promoResult.promo.code})</span>
            <span>-{formatBDT(promoDiscount)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-outline-variant pt-3 text-xl font-bold text-foreground">
          <span>Total</span>
          <span className="text-primary">{formatBDT(total)}</span>
        </div>
      </div>

      {promoResult?.status === "valid" ? (
        <div className="mb-6 flex items-center justify-between gap-2 rounded-lg bg-secondary-container px-4 py-2.5">
          <span className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Check aria-hidden="true" className="h-4 w-4" />
            {promoResult.promo.code} — {formatBDT(promoResult.promo.amountOff)} off
          </span>
          <button
            type="button"
            onClick={handleRemovePromo}
            aria-label={`Remove promo code ${promoResult.promo.code}`}
            className="flex h-7 w-7 items-center justify-center rounded-full text-primary transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="mb-6 flex gap-2">
          <input
            type="text"
            value={promoCode}
            onChange={(event) => {
              setPromoCode(event.target.value);
              setPromoResult(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleApplyPromo();
            }}
            placeholder="Promo Code"
            aria-label="Promo code"
            aria-invalid={promoFeedback?.tone === "error"}
            className="flex-grow rounded-lg border border-outline-variant bg-white px-4 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-secondary-container/40"
          />
          <button
            type="button"
            onClick={handleApplyPromo}
            className="rounded-lg border border-primary px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary-container/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Apply
          </button>
        </div>
      )}

      {promoFeedback && (
        <p
          role={promoFeedback.tone === "error" ? "alert" : undefined}
          aria-live="polite"
          className={`mb-4 text-sm font-medium ${promoFeedback.tone === "success" ? "text-primary" : "text-red-600"}`}
        >
          {promoFeedback.text}
        </p>
      )}

      {error && (
        <p role="alert" className="mb-3 text-sm font-medium text-error">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handlePlaceOrder}
        disabled={isPlacingOrder}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3.5 text-base font-semibold text-white shadow-lg transition-all duration-300 ease-out hover:scale-[1.02] hover:bg-on-surface-variant active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
      >
        {isPlacingOrder ? (
          <>
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            Placing Order...
          </>
        ) : (
          <>
            Place Order
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </>
        )}
      </button>

      <p className="mt-4 text-center text-sm text-on-surface-variant">
        By placing your order, you agree to EcoMarket&apos;s{" "}
        <a href="/policies#terms" className="underline">
          Terms of Service
        </a>
        .
      </p>
    </aside>
  );
}
