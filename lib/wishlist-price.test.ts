import { describe, expect, it } from "vitest";
import {
  parseWishlistPrices,
  serializeWishlistPrices,
  wishlistPriceDrop,
  withWishlistPrice,
} from "./wishlist-price";

describe("parseWishlistPrices", () => {
  it("round-trips a stored map", () => {
    const prices = { a: 500, b: 1200 };
    expect(parseWishlistPrices(serializeWishlistPrices(prices))).toEqual(prices);
  });

  it("drops malformed entries and junk input", () => {
    expect(parseWishlistPrices(null)).toEqual({});
    expect(parseWishlistPrices("not json")).toEqual({});
    expect(parseWishlistPrices("[1,2]")).toEqual({});
    expect(
      parseWishlistPrices(JSON.stringify({ a: 500, b: "x", c: -1, d: 0 }))
    ).toEqual({ a: 500 });
  });
});

describe("withWishlistPrice", () => {
  it("records and clears snapshots without mutating the input", () => {
    const before = { a: 500 };
    expect(withWishlistPrice(before, "b", 300)).toEqual({ a: 500, b: 300 });
    expect(withWishlistPrice(before, "a", null)).toEqual({});
    expect(before).toEqual({ a: 500 });
  });
});

describe("wishlistPriceDrop", () => {
  it("reports a drop with amount and percent", () => {
    expect(wishlistPriceDrop({ a: 500 }, "a", 400)).toEqual({
      savedPrice: 500,
      drop: 100,
      percent: 20,
    });
  });

  it("stays silent without a snapshot or a fall", () => {
    expect(wishlistPriceDrop({}, "a", 400)).toBeNull();
    expect(wishlistPriceDrop({ a: 500 }, "a", 500)).toBeNull();
    expect(wishlistPriceDrop({ a: 500 }, "a", 600)).toBeNull();
  });
});
