/**
 * Pure compare-list rules shared by the product page, the compare tray and
 * the comparison page. The list holds product ids only; product data is
 * fetched fresh so prices and stock never go stale.
 */

export const MAX_COMPARE_PRODUCTS = 3;

export type CompareToggleResult = {
  ids: string[];
  /** True when the product could not be added because the list is full. */
  rejected: boolean;
};

function isProductId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** Parses a stored compare list, dropping junk, duplicates and overflow. */
export function parseCompareIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const ids: string[] = [];
  for (const item of value) {
    if (!isProductId(item)) continue;
    const id = item.trim();
    if (ids.includes(id)) continue;
    ids.push(id);
    if (ids.length >= MAX_COMPARE_PRODUCTS) break;
  }
  return ids;
}

export function isInCompareList(ids: string[], productId: string): boolean {
  return ids.includes(productId);
}

/**
 * Adds the product when absent, removes it when present. Adding to a full
 * list keeps the existing selection and reports `rejected` so the UI can
 * explain why nothing changed.
 */
export function toggleCompareId(ids: string[], productId: string): CompareToggleResult {
  const current = parseCompareIds(ids);
  if (!isProductId(productId)) return { ids: current, rejected: true };

  const id = productId.trim();
  if (current.includes(id)) {
    return { ids: current.filter((item) => item !== id), rejected: false };
  }
  if (current.length >= MAX_COMPARE_PRODUCTS) {
    return { ids: current, rejected: true };
  }
  return { ids: [...current, id], rejected: false };
}

export function removeCompareId(ids: string[], productId: string): string[] {
  return parseCompareIds(ids).filter((item) => item !== productId);
}
