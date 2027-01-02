import { describe, expect, it } from "vitest";
import { summarizeSharedWishlist } from "./shared-wishlist-summary";

describe("summarizeSharedWishlist", () => {
  it("counts found and in-stock items and totals in-stock prices", () => {
    expect(
      summarizeSharedWishlist(
        [
          { stock: 3, effectivePrice: 250 },
          { stock: 0, effectivePrice: 900 },
          { stock: 1, effectivePrice: 150 },
        ],
        3
      )
    ).toEqual({ found: 3, inStock: 2, unavailable: 0, inStockTotal: 400 });
  });
  it("reports ids that no longer resolve as unavailable", () => {
    expect(summarizeSharedWishlist([{ stock: 2, effectivePrice: 100 }], 4).unavailable).toBe(3);
  });
  it("never reports negative unavailable", () => {
    expect(summarizeSharedWishlist([{ stock: 2, effectivePrice: 100 }], 0).unavailable).toBe(0);
  });
  it("handles an empty list", () => {
    expect(summarizeSharedWishlist([], 2)).toEqual({
      found: 0, inStock: 0, unavailable: 2, inStockTotal: 0,
    });
  });
});
