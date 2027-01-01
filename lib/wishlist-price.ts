/**
 * Price-at-add snapshots for wishlist items, kept in localStorage.
 *
 * The wishlist table stores product ids only, so a "price dropped
 * since you saved this" badge needs the price the shopper saw when
 * they saved it. A local snapshot is honest about its scope: it
 * exists only on the device/browser where the item was saved, and
 * items saved elsewhere simply show no badge.
 */

export const WISHLIST_PRICE_STORAGE_KEY = "ecomart:wishlist-price-at-add";

export type WishlistPriceMap = Record<string, number>;

/** Parses the stored JSON map, dropping anything malformed. */
export function parseWishlistPrices(raw: string | null): WishlistPriceMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const prices: WishlistPriceMap = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (typeof value === "number" && Number.isFinite(value) && value > 0) {
        prices[id] = value;
      }
    }
    return prices;
  } catch {
    return {};
  }
}

export function serializeWishlistPrices(prices: WishlistPriceMap): string {
  return JSON.stringify(prices);
}

/** Records (or clears, when price is null) one product's snapshot. */
export function withWishlistPrice(
  prices: WishlistPriceMap,
  productId: string,
  price: number | null
): WishlistPriceMap {
  const next = { ...prices };
  if (price === null || !Number.isFinite(price) || price <= 0) {
    delete next[productId];
  } else {
    next[productId] = price;
  }
  return next;
}

/**
 * Drop since saving, or null when there is no snapshot or the price
 * has not fallen. Amounts are in the catalogue's price units.
 */
export function wishlistPriceDrop(
  prices: WishlistPriceMap,
  productId: string,
  currentPrice: number
): { savedPrice: number; drop: number; percent: number } | null {
  const savedPrice = prices[productId];
  if (!savedPrice || !Number.isFinite(currentPrice) || currentPrice >= savedPrice) {
    return null;
  }
  const drop = Math.round((savedPrice - currentPrice) * 100) / 100;
  return {
    savedPrice,
    drop,
    percent: Math.round((drop / savedPrice) * 100),
  };
}

/**
 * Wishlist items ordered by biggest price drop since saving, so the
 * best deal surfaces first. Items without a snapshot (or with no
 * drop) keep their original order after the dropped ones — the sort
 * is stable and never invents a drop it cannot prove.
 */
export function sortByBiggestPriceDrop<T extends { id: string }>(
  items: readonly T[],
  prices: WishlistPriceMap,
  currentPrice: (item: T) => number
): T[] {
  return items
    .map((item, index) => ({
      item,
      index,
      drop: wishlistPriceDrop(prices, item.id, currentPrice(item))?.drop ?? 0,
    }))
    .sort((a, b) => b.drop - a.drop || a.index - b.index)
    .map(({ item }) => item);
}

/**
 * How many wishlist items have a proven price drop since saving —
 * the same snapshot rule as the badges, so a "biggest drop" sort is
 * only offered when it can actually reorder something honestly.
 */
export function countProvenPriceDrops<T extends { id: string }>(
  items: readonly T[],
  prices: WishlistPriceMap,
  currentPrice: (item: T) => number
): number {
  return items.filter(
    (item) => wishlistPriceDrop(prices, item.id, currentPrice(item)) !== null
  ).length;
}

/**
 * Total proven savings across the wishlist: the sum of every
 * snapshot-proven drop, rounded to paisa. Items without a snapshot
 * contribute nothing, so the total never invents a saving.
 */
export function totalProvenPriceDropSavings<T extends { id: string }>(
  items: readonly T[],
  prices: WishlistPriceMap,
  currentPrice: (item: T) => number
): number {
  const total = items.reduce(
    (sum, item) =>
      sum + (wishlistPriceDrop(prices, item.id, currentPrice(item))?.drop ?? 0),
    0
  );
  return Math.round(total * 100) / 100;
}
