import { describe, expect, it } from "vitest";
import { countDealsByCategory, summarizeDeals } from "./deal-category-counts";

const deals = [
  { category: "Groceries", stock: 5, discount: 20 },
  { category: "Groceries", stock: 0, discount: 70 },
  { category: "Electronics", stock: 2, discount: 45 },
];

describe("countDealsByCategory", () => {
  it("counts deals per category", () => {
    expect(countDealsByCategory(deals)).toEqual({ Groceries: 2, Electronics: 1 });
  });
  it("returns an empty record for no deals", () => {
    expect(countDealsByCategory([])).toEqual({});
  });
});

describe("summarizeDeals", () => {
  it("counts total and in-stock deals", () => {
    expect(summarizeDeals(deals).total).toBe(3);
    expect(summarizeDeals(deals).inStock).toBe(2);
  });
  it("ignores sold-out deals for the headline discount", () => {
    expect(summarizeDeals(deals).maxInStockDiscount).toBe(45);
  });
  it("reports zero discount when everything is sold out", () => {
    expect(summarizeDeals([{ category: "Groceries", stock: 0, discount: 70 }]))
      .toEqual({ total: 1, inStock: 0, maxInStockDiscount: 0 });
  });
  it("handles an empty list", () => {
    expect(summarizeDeals([])).toEqual({ total: 0, inStock: 0, maxInStockDiscount: 0 });
  });
});
