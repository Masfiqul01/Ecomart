/**
 * Pure recent-search rules for the navbar search box. Searches are stored
 * newest-first, deduplicated case-insensitively, and capped so the
 * suggestion list stays short.
 */

export const MAX_RECENT_SEARCHES = 8;
export const MAX_SEARCH_LENGTH = 80;

export function normalizeSearchTerm(value: string): string {
  return value.trim().replace(/\s+/g, " ").slice(0, MAX_SEARCH_LENGTH);
}

/** Parses a stored recent-search list, dropping junk and duplicates. */
export function parseRecentSearches(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const searches: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    const term = normalizeSearchTerm(item);
    if (!term) continue;
    const key = term.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    searches.push(term);
    if (searches.length >= MAX_RECENT_SEARCHES) break;
  }
  return searches;
}

/** Returns the list with `term` moved to the front; blank terms change nothing. */
export function addRecentSearch(searches: string[], term: string): string[] {
  const normalized = normalizeSearchTerm(term);
  const current = parseRecentSearches(searches);
  if (!normalized) return current;

  return [
    normalized,
    ...current.filter((item) => item.toLowerCase() !== normalized.toLowerCase()),
  ].slice(0, MAX_RECENT_SEARCHES);
}

export function removeRecentSearch(searches: string[], term: string): string[] {
  const normalized = normalizeSearchTerm(term).toLowerCase();
  return parseRecentSearches(searches).filter((item) => item.toLowerCase() !== normalized);
}
