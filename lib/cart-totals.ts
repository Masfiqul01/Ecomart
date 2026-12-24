/**
 * Shared cart money math.
 *
 * These constants and formulas are the single source of truth for the
 * storefront's order-summary numbers. They mirror what the cart UI has
 * always shown: an 8% estimated tax, free shipping at or above ৳50,
 * and a ৳6.99 standard shipping fee below that (empty carts ship free
 * because there is nothing to ship).
 */

export const TAX_RATE = 0.08;
export const FREE_SHIPPING_THRESHOLD = 50;
export const STANDARD_SHIPPING_COST = 6.99;

export type CartTotals = {
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  /** How much more the shopper must add to unlock free shipping (0 when unlocked). */
  amountToFreeShipping: number;
  /** Progress toward free shipping as a 0–100 percentage. */
  freeShippingProgress: number;
  hasFreeShipping: boolean;
};

export function getCartTotals(subtotal: number): CartTotals {
  const safeSubtotal = Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0;
  const shipping =
    safeSubtotal === 0 || safeSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const tax = safeSubtotal * TAX_RATE;
  const total = safeSubtotal + shipping + tax;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - safeSubtotal);
  const freeShippingProgress = Math.min(
    100,
    (safeSubtotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  return {
    subtotal: safeSubtotal,
    shipping,
    tax,
    total,
    amountToFreeShipping,
    freeShippingProgress,
    hasFreeShipping: safeSubtotal >= FREE_SHIPPING_THRESHOLD,
  };
}
