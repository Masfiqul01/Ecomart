/**
 * Ordering rules for flash deal lists.
 *
 * A sold-out deal is still worth showing (it proves the discount was
 * real and the card links to the product), but it must never crowd
 * out a deal shoppers can actually buy, so sold-out deals always
 * sort after in-stock ones. Within each group the existing order —
 * biggest discount, then highest rating — is kept.
 */

export type FlashDealLike = {
  stock: number;
  discount: number;
  rating: number;
};

function byDiscountThenRating(a: FlashDealLike, b: FlashDealLike): number {
  return b.discount - a.discount || b.rating - a.rating;
}

/** In-stock deals first, sold-out deals last; input is not mutated. */
export function sortFlashDeals<T extends FlashDealLike>(deals: T[]): T[] {
  return [...deals].sort((a, b) => {
    const aSoldOut = a.stock <= 0;
    const bSoldOut = b.stock <= 0;
    if (aSoldOut !== bSoldOut) return aSoldOut ? 1 : -1;
    return byDiscountThenRating(a, b);
  });
}

/** Drops sold-out deals when the shopper asks to hide them. */
export function filterFlashDeals<T extends FlashDealLike>(
  deals: T[],
  hideSoldOut: boolean
): T[] {
  if (!hideSoldOut) return deals;
  return deals.filter((deal) => deal.stock > 0);
}

/** How many deals in the list are sold out (for the toggle label). */
export function countSoldOutDeals<T extends FlashDealLike>(deals: T[]): number {
  return deals.filter((deal) => deal.stock <= 0).length;
}
