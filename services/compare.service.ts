import {
  parseCompareIds,
  removeCompareId,
  toggleCompareId,
  type CompareToggleResult,
} from "@/lib/compare";

const STORAGE_KEY = "ecomarket:compare:v1";
const CHANGE_EVENT = "ecomarket:compare-change";
const EMPTY_IDS: string[] = [];
let lastStoredValue: string | null | undefined;
let cachedIds = EMPTY_IDS;

export function getCompareIds(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === lastStoredValue) return cachedIds;
    lastStoredValue = stored;
    if (!stored) {
      cachedIds = EMPTY_IDS;
      return cachedIds;
    }

    const parsed: unknown = JSON.parse(stored);
    cachedIds = parseCompareIds(parsed);
    return cachedIds;
  } catch (error) {
    console.warn("Could not read the compare list.", error);
    return EMPTY_IDS;
  }
}

export function getServerCompareIds(): string[] {
  return EMPTY_IDS;
}

function saveCompareIds(ids: string[]): void {
  if (typeof window === "undefined") return;

  try {
    const stored = JSON.stringify(ids);
    window.localStorage.setItem(STORAGE_KEY, stored);
    lastStoredValue = stored;
    cachedIds = ids;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.warn("Could not save the compare list.", error);
  }
}

export function toggleCompareProduct(productId: string): CompareToggleResult {
  const result = toggleCompareId(getCompareIds(), productId);
  if (!result.rejected) saveCompareIds(result.ids);
  return result;
}

export function removeCompareProduct(productId: string): void {
  saveCompareIds(removeCompareId(getCompareIds(), productId));
}

export function clearCompareProducts(): void {
  saveCompareIds(EMPTY_IDS);
}

/** Replaces the whole selection, e.g. when opening a shared compare link. */
export function setCompareProducts(ids: string[]): void {
  saveCompareIds(parseCompareIds(ids));
}

export function subscribeToCompareList(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}
