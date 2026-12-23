/**
 * Difference detection for the product comparison table.
 *
 * Pure helpers over the comparable value behind each row (price,
 * rating, vendor, ...) so the "differences only" toggle is
 * unit-testable and the page stays a thin shell.
 */

/**
 * True when the compared values are not all the same. Fewer than two
 * values can never differ; comparison is exact after trimming, so
 * formatting differences the shopper cannot see do not count.
 */
export function rowValuesDiffer(values: readonly string[]): boolean {
  if (values.length < 2) return false;
  const first = values[0].trim();
  return values.some((value) => value.trim() !== first);
}

export type ComparableRow<T> = {
  label: string;
  /** The plain value compared across products for this row. */
  value: (item: T) => string;
};

/** Labels of the rows whose values differ across the compared items. */
export function differingRowLabels<T>(
  rows: readonly ComparableRow<T>[],
  items: readonly T[]
): Set<string> {
  const labels = new Set<string>();
  for (const row of rows) {
    if (rowValuesDiffer(items.map((item) => row.value(item)))) {
      labels.add(row.label);
    }
  }
  return labels;
}
