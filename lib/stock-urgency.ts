/**
 * Stock urgency tiers for availability copy.
 *
 * Thresholds mirror the storefront's existing stock status rules
 * (low stock at 10 or fewer) and add a critical tier at 3 or fewer so
 * shoppers get a stronger nudge only when stock is genuinely scarce.
 */

export const LOW_STOCK_THRESHOLD = 10;
export const CRITICAL_STOCK_THRESHOLD = 3;

export type StockUrgencyLevel = "out-of-stock" | "critical" | "low" | "in-stock";

export type StockUrgency = {
  level: StockUrgencyLevel;
  label: string;
  /** True when the copy should push the shopper to act soon. */
  urgent: boolean;
};

export function getStockUrgency(stock: number): StockUrgency {
  const safeStock = Number.isFinite(stock) ? Math.floor(stock) : 0;
  if (safeStock <= 0) {
    return { level: "out-of-stock", label: "Out of Stock", urgent: false };
  }
  if (safeStock <= CRITICAL_STOCK_THRESHOLD) {
    return {
      level: "critical",
      label: safeStock === 1 ? "Only 1 left — order soon" : `Only ${safeStock} left — order soon`,
      urgent: true,
    };
  }
  if (safeStock <= LOW_STOCK_THRESHOLD) {
    return { level: "low", label: `Low Stock — only ${safeStock} left`, urgent: false };
  }
  return { level: "in-stock", label: "In Stock", urgent: false };
}
