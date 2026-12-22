/**
 * Shareable wishlist links.
 *
 * A wishlist is shared as product ids in the URL (`/wishlist/shared?ids=`)
 * so the recipient sees a read-only view of exactly those products with
 * fresh prices and stock. No account data travels in the link: ids only,
 * capped so a hand-crafted URL cannot fan out into a huge query.
 */

export const WISHLIST_IDS_PARAM = "ids";
export const MAX_SHARED_WISHLIST_ITEMS = 50;

function cleanIds(ids: Iterable<string>): string[] {
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const raw of ids) {
    if (typeof raw !== "string") continue;
    const id = raw.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    cleaned.push(id);
    if (cleaned.length >= MAX_SHARED_WISHLIST_ITEMS) break;
  }
  return cleaned;
}

/** Parses the `ids` query param, dropping junk, duplicates and overflow. */
export function parseWishlistShareParam(value: string | null | undefined): string[] {
  if (!value) return [];
  return cleanIds(value.split(","));
}

export function buildWishlistSharePath(ids: Iterable<string>): string {
  const cleaned = cleanIds(ids);
  if (cleaned.length === 0) return "/wishlist/shared";
  return `/wishlist/shared?${WISHLIST_IDS_PARAM}=${cleaned
    .map(encodeURIComponent)
    .join(",")}`;
}

export function buildWishlistShareUrl(origin: string, ids: Iterable<string>): string {
  return `${origin.replace(/\/$/, "")}${buildWishlistSharePath(ids)}`;
}
