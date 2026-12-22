/**
 * Ranking rules for live product suggestions in the search dropdown.
 *
 * Pure helpers over product titles so the ordering is unit-testable and
 * the UI stays a thin shell: exact-prefix matches first, then word-start
 * matches, then plain substring matches; ties keep catalog order.
 */

export const MAX_SEARCH_SUGGESTIONS = 6;

export type SuggestibleProduct = {
  id: string;
  title: string;
};

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function matchScore(title: string, query: string): number {
  const normalizedTitle = normalize(title);
  if (normalizedTitle.startsWith(query)) return 3;
  if (normalizedTitle.split(" ").some((word) => word.startsWith(query))) return 2;
  if (normalizedTitle.includes(query)) return 1;
  return 0;
}

/**
 * Picks up to `limit` suggestions for a query: only real matches, best
 * first, duplicates by id removed. Queries under two characters return
 * nothing so the dropdown keeps showing recent searches instead.
 */
export function rankSearchSuggestions<T extends SuggestibleProduct>(
  products: T[],
  query: string,
  limit: number = MAX_SEARCH_SUGGESTIONS
): T[] {
  const normalizedQuery = normalize(query);
  if (normalizedQuery.length < 2) return [];

  const seen = new Set<string>();
  return products
    .map((product, index) => ({ product, index, score: matchScore(product.title, normalizedQuery) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .filter((entry) => {
      if (seen.has(entry.product.id)) return false;
      seen.add(entry.product.id);
      return true;
    })
    .slice(0, Math.max(limit, 0))
    .map((entry) => entry.product);
}

export type MatchSegment = {
  text: string;
  matched: boolean;
};

/**
 * Splits a suggestion title into matched/unmatched segments for the query
 * so the dropdown can highlight what the shopper typed. Case-insensitive,
 * every occurrence is marked, and the segments always reassemble into the
 * original title. Empty or unmatched queries return one plain segment.
 */
export function splitMatchSegments(title: string, query: string): MatchSegment[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [{ text: title, matched: false }];

  const haystack = title.toLowerCase();
  const segments: MatchSegment[] = [];
  let cursor = 0;
  let found = haystack.indexOf(needle, cursor);
  if (found === -1) return [{ text: title, matched: false }];

  while (found !== -1) {
    if (found > cursor) {
      segments.push({ text: title.slice(cursor, found), matched: false });
    }
    segments.push({
      text: title.slice(found, found + needle.length),
      matched: true,
    });
    cursor = found + needle.length;
    found = haystack.indexOf(needle, cursor);
  }
  if (cursor < title.length) {
    segments.push({ text: title.slice(cursor), matched: false });
  }
  return segments;
}
