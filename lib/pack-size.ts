/**
 * Pack-size parsing for price-per-unit hints.
 *
 * Catalogue units are free text ("500ml bottle", "3-pack (S/M/L)",
 * "1 quart + 8oz wedge"), so a per-unit price is only honest when the
 * text parses to exactly one unambiguous measure. Anything else —
 * mixed bundles, counts of unnamed items ("1 mug", "1 bunch") —
 * returns null and no hint is shown.
 */

export type PackMeasure = "volume" | "weight" | "count";

export type PackSize = {
  measure: PackMeasure;
  /** Millilitres for volume, grams for weight, items for count. */
  quantity: number;
};

const VOLUME_TO_ML: Record<string, number> = {
  ml: 1,
  l: 1000,
  litre: 1000,
  litres: 1000,
  liter: 1000,
  liters: 1000,
};

const WEIGHT_TO_G: Record<string, number> = {
  g: 1,
  kg: 1000,
  lb: 453.592,
  lbs: 453.592,
  oz: 28.3495,
};

const MEASURE_TOKEN =
  /(\d+(?:\.\d+)?)\s*(ml|litres?|liters?|l|kg|lbs?|oz|g)\b/g;

export function parsePackSize(unit: string | null | undefined): PackSize | null {
  if (!unit) return null;
  const text = unit.trim().toLowerCase();
  if (!text || text.includes("+")) return null;

  const countMatch =
    text.match(/^(\d+)\s*-?\s*pack\b/) ?? text.match(/\bpack of (\d+)\b/);
  const measureMatches = [...text.matchAll(MEASURE_TOKEN)];

  // A pack count plus a measure ("6-pack 330ml") is ambiguous about
  // whether the measure is per item or total — show no hint.
  if (countMatch && measureMatches.length > 0) return null;

  if (countMatch) {
    const quantity = Number(countMatch[1]);
    return quantity > 1 ? { measure: "count", quantity } : null;
  }

  if (measureMatches.length !== 1) return null;
  const [, amountText, unitToken] = measureMatches[0];
  const amount = Number(amountText);
  if (!Number.isFinite(amount) || amount <= 0) return null;

  if (unitToken in VOLUME_TO_ML) {
    return { measure: "volume", quantity: amount * VOLUME_TO_ML[unitToken] };
  }
  return { measure: "weight", quantity: amount * WEIGHT_TO_G[unitToken] };
}

/**
 * Price for a standard amount (100ml / 100g / one item), or null when
 * the pack size cannot be parsed. Callers must only compare hints
 * whose measures match.
 */
export function pricePerStandardUnit(
  price: number,
  unit: string | null | undefined
): { measure: PackMeasure; amount: number; perLabel: string } | null {
  const pack = parsePackSize(unit);
  if (!pack || !Number.isFinite(price) || price < 0) return null;
  if (pack.measure === "count") {
    return { measure: pack.measure, amount: price / pack.quantity, perLabel: "per item" };
  }
  return {
    measure: pack.measure,
    amount: (price / pack.quantity) * 100,
    perLabel: pack.measure === "volume" ? "per 100ml" : "per 100g",
  };
}

export type PricePerUnitHint = {
  measure: PackMeasure;
  amount: number;
  perLabel: string;
};

/**
 * Id of the cheapest price-per-unit among compared products, but
 * only when at least two hints share a measure (volume vs weight
 * amounts are not comparable) and the cheapest is unique — a tie
 * badges nobody rather than picking a winner arbitrarily.
 */
export function pickCheapestPricePerUnitId(
  entries: { id: string; hint: PricePerUnitHint | null }[]
): string | null {
  const byMeasure = new Map<PackMeasure, { id: string; amount: number }[]>();
  for (const entry of entries) {
    if (!entry.hint) continue;
    const group = byMeasure.get(entry.hint.measure) ?? [];
    group.push({ id: entry.id, amount: entry.hint.amount });
    byMeasure.set(entry.hint.measure, group);
  }
  let cheapest: { id: string; amount: number } | null = null;
  let tied = false;
  for (const group of byMeasure.values()) {
    if (group.length < 2) continue;
    for (const candidate of group) {
      if (!cheapest || candidate.amount < cheapest.amount) {
        cheapest = candidate;
        tied = false;
      } else if (candidate.amount === cheapest.amount) {
        tied = true;
      }
    }
  }
  return cheapest && !tied ? cheapest.id : null;
}
