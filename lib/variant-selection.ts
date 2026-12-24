import type { Product } from "@/data/products";

/**
 * Variant selection plumbing shared by the product page, quick view, cart,
 * checkout and the order API.
 *
 * A selection is a plain `{ groupName: optionValue }` record, e.g.
 * `{ Size: "1L", Color: "Clay" }`. It is stored on the cart line, sent to
 * /api/orders as `variantSelection`, and persisted by the
 * place_customer_order RPC into order_items.variant_selection (jsonb).
 */

export type VariantSelection = Record<string, string>;

/**
 * Canonical form of a selection for a product: only groups/options the
 * product actually offers, in the product's group order, with any group
 * the shopper has not picked defaulted to its first option. That makes
 * "added from a card" and "added from the product page with the default
 * option highlighted" the same cart line instead of two.
 */
export function normalizeVariantSelection(
  product: Product,
  selection?: VariantSelection | null
): VariantSelection {
  const normalized: VariantSelection = {};
  for (const group of product.variants ?? []) {
    const picked = selection?.[group.name];
    const option =
      group.options.find((candidate) => candidate.value === picked) ?? group.options[0];
    if (option) normalized[group.name] = option.value;
  }
  return normalized;
}

/** True when the product has variant groups and the selection picks one option in each. */
export function hasVariantSelection(selection?: VariantSelection | null): boolean {
  return !!selection && Object.keys(selection).length > 0;
}

/** Stable identity of one cart line: same product + same selection = same line. */
export function getCartLineId(productId: string, selection?: VariantSelection | null): string {
  if (!hasVariantSelection(selection)) return productId;
  const entries = Object.entries(selection as VariantSelection).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  return `${productId}::${entries.map(([group, value]) => `${group}=${value}`).join("|")}`;
}

/** Sum of the selected options' price deltas (0 for unknown groups/options). */
export function getVariantPriceDelta(
  product: Product,
  selection?: VariantSelection | null
): number {
  if (!selection) return 0;
  let delta = 0;
  for (const group of product.variants ?? []) {
    const option = group.options.find((candidate) => candidate.value === selection[group.name]);
    delta += option?.priceDelta ?? 0;
  }
  return delta;
}

/** Base (sale) price plus the selected variants' deltas — what one unit costs. */
export function getVariantUnitPrice(
  product: Product,
  selection?: VariantSelection | null
): number {
  return (product.salePrice ?? product.price) + getVariantPriceDelta(product, selection);
}

/** Human label for cart/checkout/order lines, e.g. "Size: 1L • Color: Clay". */
export function formatVariantSelection(selection?: VariantSelection | null): string {
  if (!hasVariantSelection(selection)) return "";
  return Object.entries(selection as VariantSelection)
    .map(([group, value]) => `${group}: ${value}`)
    .join(" • ");
}

const MAX_VARIANT_GROUPS = 10;
const MAX_VARIANT_NAME_LENGTH = 80;

/**
 * Shape-check an untrusted selection (order API body, persisted cart).
 * Returns the selection, `undefined` when absent/empty, or null when the
 * shape is invalid. Whether the groups/options exist for the product is
 * validated against the database by the API/RPC, not here.
 */
export function parseVariantSelection(value: unknown): VariantSelection | undefined | null {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "object" || Array.isArray(value)) return null;
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return undefined;
  if (entries.length > MAX_VARIANT_GROUPS) return null;
  const selection: VariantSelection = {};
  for (const [group, option] of entries) {
    if (
      group.trim().length < 1 ||
      group.trim().length > MAX_VARIANT_NAME_LENGTH ||
      typeof option !== "string" ||
      option.trim().length < 1 ||
      option.trim().length > MAX_VARIANT_NAME_LENGTH
    ) {
      return null;
    }
    selection[group.trim()] = option.trim();
  }
  return selection;
}
