"use client";

import { ArrowRight, Check, ChevronDown, ChevronUp, Headset, Lock, RefreshCw, Truck, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/app/context/CartContext";
import { FREE_SHIPPING_THRESHOLD, getCartTotals } from "@/lib/cart-totals";
import { validatePromoCode, type PromoValidation } from "@/lib/promo";
import { formatBDT } from "@/lib/currency";
import { getDeliveryEstimate } from "@/lib/delivery-estimate";

const TRUST_BADGES = [
  { icon: Lock, label: "Secure Payment" },
  { icon: Truck, label: "Carbon-Neutral Delivery" },
  { icon: RefreshCw, label: "30-Day Returns" },
  { icon: Headset, label: "24/7 Eco Support" },
];

export function OrderSummary() {
  const { subtotal } = useCart();
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoResult, setPromoResult] = useState<PromoValidation | null>(null);

  const handleApplyPromo = () => {
    setPromoResult(validatePromoCode(promoInput, subtotal));
  };

  const handleRemovePromo = () => {
    setPromoInput("");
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
                text: `${promoResult.promo.code} recognized: ${promoResult.promo.description}.`,
              };

  const { shipping, tax, total, amountToFreeShipping, freeShippingProgress } = getCartTotals(subtotal);

  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-md">
        <h2 className="text-xl font-bold text-foreground">Order Summary</h2>

        <div className="mt-4 rounded-xl bg-surface p-3">
          <p className="text-xs font-medium text-on-surface-variant" aria-live="polite">
            {amountToFreeShipping > 0 ? (
              <>
                Add <span className="font-bold text-primary">{formatBDT(amountToFreeShipping)}</span> more for free
                shipping
              </>
            ) : (
              <span className="font-bold text-primary">You have unlocked free shipping</span>
            )}
          </p>
          <div
            role="progressbar"
            aria-label="Progress toward free shipping"
            aria-valuemin={0}
            aria-valuemax={FREE_SHIPPING_THRESHOLD}
            aria-valuenow={Math.min(subtotal, FREE_SHIPPING_THRESHOLD)}
            className="mt-2 h-2 overflow-hidden rounded-full bg-outline-variant/40"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
          <p className="mt-1 text-right text-[11px] text-on-surface-variant">
            {formatBDT(Math.min(subtotal, FREE_SHIPPING_THRESHOLD))} / {formatBDT(FREE_SHIPPING_THRESHOLD)}
          </p>
        </div>

        <div className="mt-4 space-y-3 border-b border-outline-variant pb-4">
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>Subtotal</span>
            <span>{formatBDT(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>Shipping</span>
            <span className={shipping === 0 ? "font-semibold text-primary" : undefined}>
              {shipping === 0 ? "Free" : `${formatBDT(shipping)}`}
            </span>
          </div>
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>Estimated delivery</span>
            <span className="font-medium text-foreground">{getDeliveryEstimate().label}</span>
          </div>
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>Estimated Tax</span>
            <span>{formatBDT(tax)}</span>
          </div>
        </div>

        <div className="py-4">
          <div className="flex items-center justify-between text-2xl font-bold text-foreground">
            <span>Total</span>
            <span>{formatBDT(total)}</span>
          </div>
          <p className="mt-1 text-xs italic text-on-surface-variant">
            Or 4 interest-free payments of {formatBDT((total / 4))}
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/checkout"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-semibold text-white transition-all duration-300 ease-out hover:scale-[1.02] hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Proceed to Checkout
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="flex w-full items-center justify-center rounded-full border border-outline-variant bg-white py-3 text-sm font-semibold text-foreground transition-colors duration-300 ease-out hover:bg-surface"
          >
            Continue Shopping
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-outline-variant pt-4">
          {TRUST_BADGES.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-xs text-on-surface-variant">
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
              {label}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-md">
        <button
          type="button"
          aria-expanded={promoOpen}
          aria-controls="promo-content"
          onClick={() => setPromoOpen((open) => !open)}
          className="flex w-full items-center justify-between text-sm font-semibold text-foreground"
        >
          Have a promo code?
          {promoOpen ? (
            <ChevronUp aria-hidden="true" className="h-4 w-4" />
          ) : (
            <ChevronDown aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
        {promoOpen && (
          <div id="promo-content" className="mt-3">
            {promoResult?.status === "valid" ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-secondary-container px-3 py-2">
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
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="DEAL2026"
                  aria-label="Promo code"
                  aria-invalid={promoFeedback?.tone === "error"}
                  value={promoInput}
                  onChange={(event) => {
                    setPromoInput(event.target.value);
                    setPromoResult(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") handleApplyPromo();
                  }}
                  className="flex-1 rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm uppercase outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-secondary-container"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Apply
                </button>
              </div>
            )}
            {promoFeedback && (
              <p
                role="status"
                className={`mt-2 text-xs font-medium ${
                  promoFeedback.tone === "success" ? "text-primary" : "text-red-600"
                }`}
              >
                {promoFeedback.text}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
