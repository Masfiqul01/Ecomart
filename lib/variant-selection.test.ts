import { describe, expect, it } from "vitest";
import type { Product } from "@/data/products";
import {
  formatVariantSelection,
  getCartLineId,
  getVariantPriceDelta,
  getVariantUnitPrice,
  normalizeVariantSelection,
  parseVariantSelection,
} from "./variant-selection";

const product = {
  id: "p1",
  price: 100,
  salePrice: 80,
  variants: [
    { name: "Size", options: [{ value: "500ml" }, { value: "1L", priceDelta: 18 }] },
    { name: "Color", options: [{ value: "Natural" }, { value: "Clay", priceDelta: 2 }] },
  ],
} as Product;

describe("normalizeVariantSelection", () => {
  it("defaults unpicked groups to their first option", () => {
    expect(normalizeVariantSelection(product)).toEqual({ Size: "500ml", Color: "Natural" });
    expect(normalizeVariantSelection(product, { Size: "1L" })).toEqual({
      Size: "1L",
      Color: "Natural",
    });
  });

  it("drops unknown groups and options", () => {
    expect(normalizeVariantSelection(product, { Size: "9L", Weight: "2kg" })).toEqual({
      Size: "500ml",
      Color: "Natural",
    });
  });

  it("is empty for products without variants", () => {
    expect(normalizeVariantSelection({ ...product, variants: undefined })).toEqual({});
  });
});

describe("cart line identity and pricing", () => {
  it("gives distinct lines per variant and one line per identical selection", () => {
    const a = getCartLineId("p1", { Size: "500ml", Color: "Natural" });
    const b = getCartLineId("p1", { Color: "Natural", Size: "500ml" });
    const c = getCartLineId("p1", { Size: "1L", Color: "Natural" });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(getCartLineId("p1")).toBe("p1");
    expect(getCartLineId("p1", {})).toBe("p1");
  });

  it("adds option deltas to the sale price", () => {
    expect(getVariantPriceDelta(product, { Size: "1L", Color: "Clay" })).toBe(20);
    expect(getVariantUnitPrice(product, { Size: "1L", Color: "Clay" })).toBe(100);
    expect(getVariantUnitPrice(product)).toBe(80);
  });

  it("labels a selection for cart and order lines", () => {
    expect(formatVariantSelection({ Size: "1L", Color: "Clay" })).toBe("Size: 1L • Color: Clay");
    expect(formatVariantSelection({})).toBe("");
    expect(formatVariantSelection(undefined)).toBe("");
  });
});

describe("parseVariantSelection", () => {
  it("accepts a bounded string record and trims it", () => {
    expect(parseVariantSelection({ " Size ": " 1L " })).toEqual({ Size: "1L" });
  });

  it("treats absent or empty selections as no variants", () => {
    expect(parseVariantSelection(undefined)).toBeUndefined();
    expect(parseVariantSelection(null)).toBeUndefined();
    expect(parseVariantSelection({})).toBeUndefined();
  });

  it("rejects invalid shapes", () => {
    expect(parseVariantSelection("1L")).toBeNull();
    expect(parseVariantSelection(["Size"])).toBeNull();
    expect(parseVariantSelection({ Size: 1 })).toBeNull();
    expect(parseVariantSelection({ Size: "" })).toBeNull();
    expect(parseVariantSelection({ Size: "x".repeat(81) })).toBeNull();
  });
});
