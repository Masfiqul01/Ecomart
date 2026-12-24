/**
 * Shareable marketplace price filters: `/marketplace?min=100&max=500`.
 *
 * Parsing is forgiving so hand-edited or stale links never break the
 * listing: junk, negative and non-finite values are dropped, amounts are
 * rounded to whole taka, and a reversed range is swapped into order.
 */

export type PriceRangeParam = {
  min?: number;
  max?: number;
};

function parseAmount(value: string | string[] | null | undefined): number | undefined {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate) return undefined;
  const amount = Number(candidate);
  if (!Number.isFinite(amount) || amount < 0) return undefined;
  return Math.round(amount);
}

export function parsePriceRangeParams(
  min: string | string[] | null | undefined,
  max: string | string[] | null | undefined
): PriceRangeParam {
  let parsedMin = parseAmount(min);
  let parsedMax = parseAmount(max);
  if (parsedMin !== undefined && parsedMax !== undefined && parsedMin > parsedMax) {
    [parsedMin, parsedMax] = [parsedMax, parsedMin];
  }
  return { min: parsedMin, max: parsedMax };
}

export function hasPriceRange(range: PriceRangeParam): boolean {
  return range.min !== undefined || range.max !== undefined;
}

/** Builds the `min=..&max=..` query fragment, omitting unset bounds. */
export function buildPriceRangeQuery(range: PriceRangeParam): string {
  const params = new URLSearchParams();
  if (range.min !== undefined) params.set("min", String(range.min));
  if (range.max !== undefined) params.set("max", String(range.max));
  return params.toString();
}

/** Human-readable label for the active price filter, e.g. "৳100 – ৳500". */
export function formatPriceRange(range: PriceRangeParam): string {
  const taka = (value: number) => `\u09F3${value.toLocaleString("en-BD")}`;
  if (range.min !== undefined && range.max !== undefined) {
    return `${taka(range.min)} – ${taka(range.max)}`;
  }
  if (range.min !== undefined) return `${taka(range.min)} and up`;
  if (range.max !== undefined) return `Up to ${taka(range.max)}`;
  return "";
}
