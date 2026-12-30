import { describe, expect, it } from "vitest";
import { differingRowLabels, rowValuesDiffer } from "./compare-diff";

describe("rowValuesDiffer", () => {
  it("detects differing and identical values", () => {
    expect(rowValuesDiffer(["৳500", "৳650"])).toBe(true);
    expect(rowValuesDiffer(["In stock", "In stock", "In stock"])).toBe(false);
    expect(rowValuesDiffer(["Eco-Home", " Eco-Home "])).toBe(false);
  });

  it("never differs with fewer than two values", () => {
    expect(rowValuesDiffer([])).toBe(false);
    expect(rowValuesDiffer(["only"])).toBe(false);
  });
});

describe("differingRowLabels", () => {
  const rows = [
    { label: "Price", value: (p: { price: number; vendor: string }) => String(p.price) },
    { label: "Vendor", value: (p: { price: number; vendor: string }) => p.vendor },
  ];

  it("returns only the labels whose values differ", () => {
    const labels = differingRowLabels(rows, [
      { price: 500, vendor: "GreenLeaf Co." },
      { price: 650, vendor: "GreenLeaf Co." },
    ]);
    expect(labels).toEqual(new Set(["Price"]));
  });

  it("returns an empty set when everything matches", () => {
    const labels = differingRowLabels(rows, [
      { price: 500, vendor: "GreenLeaf Co." },
      { price: 500, vendor: "GreenLeaf Co." },
    ]);
    expect(labels.size).toBe(0);
  });
});

describe("price-per-unit row in differences-only view", () => {
  // Mirrors the comparison table: the row's compared value is the
  // per-unit label, so the cheapest-per-unit savings badge (rendered
  // inside that row) stays visible exactly when per-unit prices
  // actually differ, and hides on a tie.
  const rows = [
    {
      label: "Price per unit",
      value: (p: { perUnit: string }) => p.perUnit,
    },
  ];

  it("keeps the row when per-unit prices differ", () => {
    const labels = differingRowLabels(rows, [
      { perUnit: "৳40 per 100ml" },
      { perUnit: "৳55 per 100ml" },
    ]);
    expect(labels).toEqual(new Set(["Price per unit"]));
  });

  it("hides the row when per-unit prices tie", () => {
    const labels = differingRowLabels(rows, [
      { perUnit: "৳40 per 100ml" },
      { perUnit: "৳40 per 100ml" },
    ]);
    expect(labels.size).toBe(0);
  });
});
