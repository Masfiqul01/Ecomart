import { describe, expect, it } from "vitest";
import {
  countSoldOutDeals,
  filterFlashDeals,
  sortFlashDeals,
} from "./flash-deal-sort";

const deals = [
  { id: "sold-out-big", stock: 0, discount: 70, rating: 4.9 },
  { id: "in-stock-small", stock: 5, discount: 20, rating: 4.1 },
  { id: "in-stock-big", stock: 3, discount: 50, rating: 4.0 },
  { id: "sold-out-small", stock: 0, discount: 30, rating: 4.8 },
];

describe("sortFlashDeals", () => {
  it("puts sold-out deals last regardless of discount", () => {
    expect(sortFlashDeals(deals).map((deal) => deal.id)).toEqual([
      "in-stock-big",
      "in-stock-small",
      "sold-out-big",
      "sold-out-small",
    ]);
  });

  it("breaks discount ties by rating and does not mutate the input", () => {
    const tied = [
      { id: "low", stock: 1, discount: 40, rating: 4.0 },
      { id: "high", stock: 1, discount: 40, rating: 4.8 },
    ];
    expect(sortFlashDeals(tied).map((deal) => deal.id)).toEqual(["high", "low"]);
    expect(tied[0].id).toBe("low");
  });
});

describe("filterFlashDeals and countSoldOutDeals", () => {
  it("hides sold-out deals only when asked", () => {
    expect(filterFlashDeals(deals, true)).toHaveLength(2);
    expect(filterFlashDeals(deals, false)).toHaveLength(4);
    expect(countSoldOutDeals(deals)).toBe(2);
    expect(countSoldOutDeals([])).toBe(0);
  });
});
