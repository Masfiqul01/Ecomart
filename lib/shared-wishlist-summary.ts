/**
 * Headline numbers for a shared wishlist link.
 *
 * The link carries product ids; some may no longer resolve. The
 * summary counts only products that loaded, names how many did not,
 * and totals the live effective prices of the in-stock items so a
 * gift-buyer sees what the list would cost today.
 */

export type SharedWishlistItemLike = {
  stock: number;
  /** Live effective price (sale price when present). */
  effectivePrice: number;
};

export type SharedWishlistSummary = {
  found: number;
  inStock: number;
  /** Ids in the link that no longer resolve to a product. */
  unavailable: number;
  /** Sum of effective prices for in-stock items. */
  inStockTotal: number;
};

export function summarizeSharedWishlist(
  items: SharedWishlistItemLike[],
  requestedCount: number
): SharedWishlistSummary {
  let inStock = 0;
  let inStockTotal = 0;
  for (const item of items) {
    if (item.stock > 0) {
      inStock += 1;
      inStockTotal += item.effectivePrice;
    }
  }
  return {
    found: items.length,
    inStock,
    unavailable: Math.max(0, requestedCount - items.length),
    inStockTotal,
  };
}
