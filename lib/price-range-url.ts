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

/** Quick-pick price bands shown as chips above the marketplace grid. */
export const PRICE_RANGE_CHIPS: ReadonlyArray<{ label: string; range: PriceRangeParam }> = [
  { label: "Under \u09F3500", range: { max: 500 } },
  { label: "\u09F3500 \u2013 \u09F31,000", range: { min: 500, max: 1000 } },
  { label: "\u09F31,000 \u2013 \u09F35,000", range: { min: 1000, max: 5000 } },
  { label: "\u09F35,000 and up", range: { min: 5000 } },
];

/** True when the active range is exactly this chip's band. */
export function isPriceRangeChipActive(chip: PriceRangeParam, active: PriceRangeParam): boolean {
  return chip.min === active.min && chip.max === active.max;
}

/**
 * Converts a URL price band into the concrete {min, max} the product
 * filters use. An open upper bound becomes a very large number so
 * "৳5,000 and up" never hides expensive products; with no band at all
 * the page's own default range is kept untouched.
 */
export function toFilterPriceRange(
  range: PriceRangeParam,
  fallback: { min: number; max: number }
): { min: number; max: number } {
  if (!hasPriceRange(range)) return fallback;
  return { min: range.min ?? 0, max: range.max ?? 999999999 };
}

/**
 * Builds a category-page link carrying a price band (and the current
 * sort, when it is not the default), e.g.
 * `/groceries?sort=price-asc&min=500&max=1000`. An empty range links
 * back to the plain page, which is how the active band is cleared.
 */
export function buildCategoryPriceHref(
  pathname: string,
  range: PriceRangeParam,
  sort?: string | null,
  defaultSort?: string,
  rating?: number,
  vendor?: string | null
): string {
  const params = new URLSearchParams();
  if (sort && sort !== defaultSort) params.set("sort", sort);
  if (rating) params.set("rating", String(rating));
  if (vendor) params.set("vendor", vendor);
  const priceQuery = buildPriceRangeQuery(range);
  if (priceQuery) {
    for (const [key, value] of new URLSearchParams(priceQuery)) params.set(key, value);
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
