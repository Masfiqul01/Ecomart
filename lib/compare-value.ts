/**
 * "Best value" scoring for the comparison page.
 *
 * Combines price and rating into one 0–1 score so the page can badge a
 * single winner even when the cheapest product is not the top rated.
 * Price is normalised across the compared set (cheapest = 1, priciest =
 * 0); rating is normalised against the 5-star scale. Price weighs a
 * little more than rating because shoppers comparing side by side are
 * usually deciding whether the better-rated option is worth the extra.
 */

export type ValueCandidate = {
  id: string;
  /** Effective (sale) price the shopper would pay. */
  price: number;
  /** Average rating on a 0–5 scale. */
  rating: number;
};

const PRICE_WEIGHT = 0.6;
const RATING_WEIGHT = 0.4;

export function valueScore(
  candidate: ValueCandidate,
  minPrice: number,
  maxPrice: number
): number {
  const priceScore =
    maxPrice > minPrice
      ? 1 - (candidate.price - minPrice) / (maxPrice - minPrice)
      : 1;
  const ratingScore = Math.min(Math.max(candidate.rating, 0), 5) / 5;
  return PRICE_WEIGHT * priceScore + RATING_WEIGHT * ratingScore;
}

/**
 * Returns the id of the best-value candidate, or null when there is
 * nothing meaningful to badge: fewer than two candidates, unusable
 * prices, or an exact tie for first place.
 */
export function pickBestValueId(candidates: ValueCandidate[]): string | null {
  const usable = candidates.filter(
    (candidate) => Number.isFinite(candidate.price) && candidate.price > 0
  );
  if (usable.length < 2) return null;

  const prices = usable.map((candidate) => candidate.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  let best: { id: string; score: number } | null = null;
  let tied = false;
  for (const candidate of usable) {
    const score = valueScore(candidate, minPrice, maxPrice);
    if (!best || score > best.score) {
      best = { id: candidate.id, score };
      tied = false;
    } else if (score === best.score) {
      tied = true;
    }
  }
  return tied ? null : (best?.id ?? null);
}
