/**
 * Single source of truth for user-facing money formatting.
 *
 * Ecomart prices are Bangladeshi taka everywhere (storefront, cart,
 * checkout, promo, account, admin and vendor surfaces), so every amount
 * renders with the ৳ sign and en-BD digit grouping instead of the mixed
 * "$x.xx" / "৳x" formats the UI used to have.
 */

export const CURRENCY_CODE = "BDT";
export const CURRENCY_SYMBOL = "৳";

/**
 * Format an amount as taka, e.g. formatBDT(1234.5) === "৳1,234.50" and
 * formatBDT(50) === "৳50.00". Non-finite input renders as ৳0.00 so a bad
 * total can never leak "NaN" into the UI.
 */
export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? "-" : "";
  const grouped = Math.abs(safe).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${CURRENCY_SYMBOL}${grouped}`;
}
