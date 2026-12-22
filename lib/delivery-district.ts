/**
 * Persistence for the shopper's chosen delivery district.
 *
 * The district picked in the product-page estimator is remembered in
 * localStorage so other product pages (and checkout) start from the same
 * district instead of resetting to Dhaka. Every helper is SSR-safe and
 * swallows storage errors (private mode, quota) — a failed read simply
 * falls back to the default district.
 */

import { DISTRICT_OPTIONS } from "./delivery-estimator";

export const DELIVERY_DISTRICT_STORAGE_KEY = "ecomarket:delivery-district:v1";
export const DEFAULT_DELIVERY_DISTRICT = "Dhaka";

/** Returns the canonical district name for a stored value, or null. */
export function parseStoredDistrict(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  const match = DISTRICT_OPTIONS.find(
    (option) => option.name.toLowerCase() === normalized
  );
  return match?.name ?? null;
}

export function readStoredDistrict(): string {
  if (typeof window === "undefined") return DEFAULT_DELIVERY_DISTRICT;
  try {
    return (
      parseStoredDistrict(window.localStorage.getItem(DELIVERY_DISTRICT_STORAGE_KEY)) ??
      DEFAULT_DELIVERY_DISTRICT
    );
  } catch {
    return DEFAULT_DELIVERY_DISTRICT;
  }
}

export function saveStoredDistrict(district: string): void {
  if (typeof window === "undefined") return;
  const parsed = parseStoredDistrict(district);
  if (!parsed) return;
  try {
    window.localStorage.setItem(DELIVERY_DISTRICT_STORAGE_KEY, parsed);
  } catch {
    // Storage unavailable — the estimator still works for this page view.
  }
}
