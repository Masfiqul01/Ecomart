/**
 * "Did you mean" corrections for zero-result marketplace searches.
 *
 * Pure edit-distance helpers: when a shopper's search matches nothing,
 * the closest known catalog term (category or subcategory name) is
 * offered as a corrected search instead of a dead end. Kept free of
 * catalog imports so the client bundle stays small; keep the term list
 * in sync with the category taxonomy in data/products.ts.
 */

export const SEARCH_CORRECTION_TERMS: readonly string[] = [
  "Fresh Produce",
  "Eco-Home",
  "Personal Care",
  "Electronics",
  "Vegetables",
  "Fruits",
  "Grains",
  "Dairy",
  "Oils & Vinegars",
  "Nuts & Seeds",
  "Pantry Staples",
  "Kitchen",
  "Bags",
  "Furniture",
  "Bundles",
  "Audio",
  "Laptops & Computers",
  "Computer Accessories",
  "Phone Accessories",
  "Power & Charging",
  "Smart Home",
  // Catalogue brands (data/products.ts) so brand typos correct too.
  "GreenLeaf",
  "PurePantry",
  "EcoTextiles",
  "Local Roots",
  "SunCharge",
  "GreenClick",
  "EcoSound",
  "PowerLess",
  "TerraCase",
  "SecondLife",
];

/** Classic Levenshtein edit distance between two strings. */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    previous = current;
  }
  return previous[b.length];
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Short queries tolerate one typo; longer ones tolerate two. */
function maxDistanceFor(query: string): number {
  return query.length <= 4 ? 1 : 2;
}

/**
 * Returns the closest known term for a misspelled query, or null when
 * the query is too short, already matches a term exactly, or nothing
 * is close enough to suggest with confidence. Multi-word queries are
 * also compared word by word so "orgnic honey"-style typos in one word
 * of a phrase still find their term.
 */
export function suggestSearchCorrection(
  query: string,
  candidates: readonly string[] = SEARCH_CORRECTION_TERMS
): string | null {
  const normalizedQuery = normalize(query);
  if (normalizedQuery.length < 3) return null;
  if (candidates.some((candidate) => normalize(candidate) === normalizedQuery)) return null;

  const queryWords = normalizedQuery.split(" ");
  let best: { term: string; distance: number } | null = null;

  for (const candidate of candidates) {
    const normalizedCandidate = normalize(candidate);
    const comparisons = [normalizedCandidate, ...normalizedCandidate.split(" ")];
    for (const comparison of comparisons) {
      for (const word of [normalizedQuery, ...queryWords]) {
        if (word === comparison) continue;
        const distance = editDistance(word, comparison);
        if (distance <= maxDistanceFor(word) && (!best || distance < best.distance)) {
          best = { term: candidate, distance };
        }
      }
    }
  }

  return best?.term ?? null;
}
