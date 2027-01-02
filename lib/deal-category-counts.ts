/**
 * Counting rules for the deals page category tabs and summary line.
 *
 * Counts are derived only from the deals already loaded on the page,
 * so the numbers shoppers see always match the cards below them.
 */

export type DealCountLike = {
  category: string;
  stock: number;
  discount: number;
};

/** Deals per category; categories with no deals are simply absent. */
export function countDealsByCategory(
  deals: DealCountLike[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const deal of deals) {
    counts[deal.category] = (counts[deal.category] ?? 0) + 1;
  }
  return counts;
}

export type DealSummary = {
  total: number;
  inStock: number;
  /** Highest discount percent among in-stock deals, 0 when none. */
  maxInStockDiscount: number;
};

/** Headline numbers for a deal list, honest to what is on screen. */
export function summarizeDeals(deals: DealCountLike[]): DealSummary {
  let inStock = 0;
  let maxInStockDiscount = 0;
  for (const deal of deals) {
    if (deal.stock > 0) {
      inStock += 1;
      if (deal.discount > maxInStockDiscount) {
        maxInStockDiscount = deal.discount;
      }
    }
  }
  return { total: deals.length, inStock, maxInStockDiscount };
}
