/**
 * Shareable comparison links: `/compare?ids=<id1>,<id2>,<id3>`.
 *
 * Parsing reuses the compare-list rules (dedupe, cap, junk dropped) so a
 * shared link can never put the comparison page into an invalid state.
 */

import { parseCompareIds } from "./compare";

export const COMPARE_IDS_PARAM = "ids";

/** Builds the relative compare URL for a selection; empty selection stays plain. */
export function buildComparePath(ids: string[]): string {
  const clean = parseCompareIds(ids);
  if (clean.length === 0) return "/compare";
  return `/compare?${COMPARE_IDS_PARAM}=${clean.map(encodeURIComponent).join(",")}`;
}

/** Builds an absolute share URL from a site origin and a selection. */
export function buildCompareShareUrl(origin: string, ids: string[]): string {
  return `${origin.replace(/\/+$/, "")}${buildComparePath(ids)}`;
}

/**
 * Parses the `ids` query value from a shared link. Accepts the raw string
 * form, repeated params, or a missing value.
 */
export function parseCompareUrlParam(value: string | string[] | null | undefined): string[] {
  if (!value) return [];
  const parts = Array.isArray(value) ? value : [value];
  const ids: string[] = [];
  for (const part of parts) {
    for (const piece of part.split(",")) {
      const id = piece.trim();
      if (id) ids.push(id);
    }
  }
  return parseCompareIds(ids);
}
