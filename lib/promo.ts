/**
 * Promo code rules shared by the deals banner, the cart summary and the
 * checkout review. The place_customer_order RPC enforces the same rules
 * server-side and applies the discount to the charged total, so these
 * helpers only mirror what the server will do.
 */

export type PromoCode = {
  code: string;
  /** Flat amount off, in the same currency unit as cart totals. */
  amountOff: number;
  /** Minimum cart subtotal for the code to apply. */
  minSubtotal: number;
  description: string;
};

export const PROMO_CODES: PromoCode[] = [
  {
    code: "DEAL2026",
    amountOff: 5,
    minSubtotal: 50,
    description: "৳5 OFF on orders above ৳50",
  },
];

export function normalizePromoCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export type PromoValidation =
  | { status: "empty" }
  | { status: "unknown"; code: string }
  | { status: "below-minimum"; promo: PromoCode; amountShort: number }
  | { status: "valid"; promo: PromoCode };

export function validatePromoCode(value: string, subtotal: number): PromoValidation {
  const code = normalizePromoCode(value);
  if (!code) return { status: "empty" };

  const promo = PROMO_CODES.find((item) => item.code === code);
  if (!promo) return { status: "unknown", code };

  const safeSubtotal = Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0;
  if (safeSubtotal < promo.minSubtotal) {
    return {
      status: "below-minimum",
      promo,
      amountShort: promo.minSubtotal - safeSubtotal,
    };
  }

  return { status: "valid", promo };
}

/**
 * The discount a code earns against a subtotal: the promo's flat amount
 * when the code is valid for that subtotal, otherwise 0. The server
 * re-checks this and rejects invalid codes outright, so a tampered
 * client can never widen the discount.
 */
export function getPromoDiscount(value: string, subtotal: number): number {
  const result = validatePromoCode(value, subtotal);
  if (result.status !== "valid") return 0;
  const safeSubtotal = Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0;
  return Math.min(result.promo.amountOff, safeSubtotal);
}

/** Apply a discount to a total exactly once, never below zero. */
export function applyPromoDiscount(total: number, discount: number): number {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
  const safeDiscount = Number.isFinite(discount) && discount > 0 ? discount : 0;
  return Math.max(0, safeTotal - safeDiscount);
}
