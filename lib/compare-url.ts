/**
 * Shareable comparison links: `/compare?ids=<id1>,<id2>,<id3>`.
 *
 * Parsing reuses the compare-list rules (dedupe, cap, junk dropped) so a
 * shared link can never put the comparison page into an invalid state.
 */

import { parseCompareIds } from "./compare";

export const COMPARE_IDS_PARAM = "ids";
export const COMPARE_DIFF_PARAM = "diff";

/**
 * Builds the relative compare URL for a selection; empty selection stays
 * plain. The differences-only view rides along as `diff=1` so a shared
 * link opens exactly as the sender left it.
 */
export function buildComparePath(ids: string[], differencesOnly = false): string {
  const clean = parseCompareIds(ids);
  const params: string[] = [];
  if (clean.length > 0) {
    params.push(`${COMPARE_IDS_PARAM}=${clean.map(encodeURIComponent).join(",")}`);
  }
  if (differencesOnly) params.push(`${COMPARE_DIFF_PARAM}=1`);
  return params.length === 0 ? "/compare" : `/compare?${params.join("&")}`;
}

/** Reads the differences-only flag from a shared compare link. */
export function parseCompareDiffParam(
  value: string | string[] | null | undefined
): boolean {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate === "1" || candidate === "true";
}

/** Builds an absolute share URL from a site origin and a selection. */
export function buildCompareShareUrl(
  origin: string,
  ids: string[],
  differencesOnly = false
): string {
  return `${origin.replace(/\/+$/, "")}${buildComparePath(ids, differencesOnly)}`;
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
