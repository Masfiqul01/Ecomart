/**
 * Promo code rules shared by the deals banner and the cart summary.
 * Validation only: applying a discount to the charged order total needs
 * server-side support, so the UI reports eligibility without changing
 * money math.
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
    description: "$5 OFF on orders above $50",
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
