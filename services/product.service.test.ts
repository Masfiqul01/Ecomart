import { describe, expect, it } from "vitest";
import type { Product } from "@/data/products";
import { getEffectivePrice, getStockStatus } from "./product.service";

function makeProduct(overrides: Partial<Product>): Product {
  return {
    id: "p1",
    title: "Test product",
    slug: "test-product",
    description: "",
    price: 1000,
    salePrice: null,
    images: [],
    category: "Eco-Home",
    subcategory: "",
    vendor: "Vendor",
    vendorId: "v1",
    stock: 20,
    rating: 4.5,
    reviews: 10,
    discount: 0,
    featured: false,
    bestSeller: false,
    newArrival: false,
    status: "active",
    type: "physical",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  } as Product;
}

describe("getEffectivePrice", () => {
  it("uses a genuine sale price", () => {
    expect(getEffectivePrice(makeProduct({ salePrice: 750 }))).toBe(750);
  });

  it("falls back to the regular price without a sale", () => {
    expect(getEffectivePrice(makeProduct({ salePrice: null }))).toBe(1000);
  });

  it("ignores stale sale prices at or above the regular price", () => {
    expect(getEffectivePrice(makeProduct({ salePrice: 1000 }))).toBe(1000);
    expect(getEffectivePrice(makeProduct({ salePrice: 1200 }))).toBe(1000);
  });
});

describe("getStockStatus", () => {
  it("classifies out-of-stock, low-stock and in-stock boundaries", () => {
    expect(getStockStatus(makeProduct({ stock: 0 }))).toBe("out-of-stock");
    expect(getStockStatus(makeProduct({ stock: -2 }))).toBe("out-of-stock");
    expect(getStockStatus(makeProduct({ stock: 1 }))).toBe("low-stock");
    expect(getStockStatus(makeProduct({ stock: 10 }))).toBe("low-stock");
    expect(getStockStatus(makeProduct({ stock: 11 }))).toBe("in-stock");
  });
});
