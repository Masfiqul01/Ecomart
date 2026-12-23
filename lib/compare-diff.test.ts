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
