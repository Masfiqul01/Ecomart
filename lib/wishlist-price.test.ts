import { describe, expect, it } from "vitest";
import {
  parseWishlistPrices,
  serializeWishlistPrices,
  wishlistPriceDrop,
  countProvenPriceDrops,
  sortByBiggestPriceDrop,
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

describe("sortByBiggestPriceDrop", () => {
  const items = [
    { id: "a", price: 400 },
    { id: "b", price: 900 },
    { id: "c", price: 300 },
    { id: "d", price: 100 },
  ];

  it("puts the biggest proven drop first", () => {
    const sorted = sortByBiggestPriceDrop(
      items,
      { a: 500, b: 1200, c: 300 },
      (item) => item.price
    );
    expect(sorted.map((item) => item.id)).toEqual(["b", "a", "c", "d"]);
  });

  it("keeps original order when nothing dropped and does not mutate", () => {
    const sorted = sortByBiggestPriceDrop(items, {}, (item) => item.price);
    expect(sorted.map((item) => item.id)).toEqual(["a", "b", "c", "d"]);
    expect(items.map((item) => item.id)).toEqual(["a", "b", "c", "d"]);
  });
});

describe("countProvenPriceDrops", () => {
  const items = [
    { id: "a", price: 400 },
    { id: "b", price: 900 },
    { id: "c", price: 300 },
  ];

  it("counts only snapshot-proven falls", () => {
    expect(
      countProvenPriceDrops(items, { a: 500, b: 800, c: 300 }, (item) => item.price)
    ).toBe(1);
    expect(countProvenPriceDrops(items, {}, (item) => item.price)).toBe(0);
    expect(countProvenPriceDrops([], { a: 500 }, (item: { price: number }) => item.price)).toBe(0);
  });
});
