/**
 * Vendor quick-pick options derived from catalogue products.
 *
 * Category and marketplace pages offer vendor chips; counting the
 * products behind each chip lets shoppers see how much choice a
 * vendor actually gives them before they tap, and ordering by that
 * count puts the fullest shops first. Pure helpers so the counting
 * and ordering are unit-testable without the database.
 */

export type VendorOptionWithCount = {
  id: string;
  label: string;
  /** Active products from this vendor in the counted set. */
  count: number;
};

export type VendorCountableProduct = {
  vendorId: string;
  vendor: string;
  category?: string;
};

/**
 * Distinct vendors with product counts, fullest shop first (name
 * A–Z breaks ties). When `category` is given only products in that
 * category count, matching the category pages' vendor filter.
 * Products without a vendor id or name are skipped rather than
 * producing a mystery chip.
 */
export function buildVendorOptions(
  products: readonly VendorCountableProduct[],
  category?: string
): VendorOptionWithCount[] {
  const byId = new Map<string, VendorOptionWithCount>();
  for (const product of products) {
    if (category && product.category !== category) continue;
    const id = product.vendorId?.trim();
    const label = product.vendor?.trim();
    if (!id || !label) continue;
    const existing = byId.get(id);
    if (existing) {
      existing.count += 1;
    } else {
      byId.set(id, { id, label, count: 1 });
    }
  }
  return [...byId.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
}

/** Shop name for a vendor id in an option list, or null if unknown. */
export function vendorOptionLabel(
  options: readonly VendorOptionWithCount[],
  vendorId: string | null | undefined
): string | null {
  if (!vendorId) return null;
  return options.find((option) => option.id === vendorId)?.label ?? null;
}

/** Caps a chip row to the fullest shops, always keeping the active one. */
export function capVendorOptions(
  options: readonly VendorOptionWithCount[],
  limit: number,
  activeVendorId?: string | null
): VendorOptionWithCount[] {
  if (limit <= 0) return [];
  const capped = options.slice(0, limit);
  if (
    activeVendorId &&
    !capped.some((option) => option.id === activeVendorId)
  ) {
    const active = options.find((option) => option.id === activeVendorId);
    if (active) capped.push(active);
  }
  return capped;
}
