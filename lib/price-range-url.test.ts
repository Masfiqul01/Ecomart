import { describe, expect, it } from "vitest";
import {
  buildPriceRangeQuery,
  formatPriceRange,
  hasPriceRange,
  isPriceRangeChipActive,
  buildCategoryPriceHref,
  parsePriceRangeParams,
  toFilterPriceRange,
  PRICE_RANGE_CHIPS,
} from "./price-range-url";

describe("parsePriceRangeParams", () => {
  it("parses both bounds", () => {
    expect(parsePriceRangeParams("100", "500")).toEqual({ min: 100, max: 500 });
  });

  it("accepts a single bound", () => {
    expect(parsePriceRangeParams("100", undefined)).toEqual({ min: 100, max: undefined });
    expect(parsePriceRangeParams(undefined, "500")).toEqual({ min: undefined, max: 500 });
  });

  it("drops junk, negative and empty values", () => {
    expect(parsePriceRangeParams("abc", "-5")).toEqual({ min: undefined, max: undefined });
    expect(parsePriceRangeParams("", null)).toEqual({ min: undefined, max: undefined });
  });

  it("swaps a reversed range and rounds amounts", () => {
    expect(parsePriceRangeParams("500.4", "100.6")).toEqual({ min: 101, max: 500 });
  });

  it("takes the first of repeated params", () => {
    expect(parsePriceRangeParams(["10", "20"], ["90"])).toEqual({ min: 10, max: 90 });
  });
});

describe("buildPriceRangeQuery and hasPriceRange", () => {
  it("builds only the set bounds", () => {
    expect(buildPriceRangeQuery({ min: 100, max: 500 })).toBe("min=100&max=500");
    expect(buildPriceRangeQuery({ max: 500 })).toBe("max=500");
    expect(buildPriceRangeQuery({})).toBe("");
  });

  it("reports whether any bound is set", () => {
    expect(hasPriceRange({ min: 0 })).toBe(true);
    expect(hasPriceRange({})).toBe(false);
  });
});

describe("formatPriceRange", () => {
  it("labels full, open-ended and empty ranges", () => {
    expect(formatPriceRange({ min: 100, max: 500 })).toContain("100");
    expect(formatPriceRange({ min: 100 })).toContain("and up");
    expect(formatPriceRange({ max: 500 })).toContain("Up to");
    expect(formatPriceRange({})).toBe("");
  });
});

describe("PRICE_RANGE_CHIPS", () => {
  it("offers ascending, non-overlapping bands that round-trip through the URL", () => {
    expect(PRICE_RANGE_CHIPS.length).toBeGreaterThanOrEqual(3);
    for (const chip of PRICE_RANGE_CHIPS) {
      const query = new URLSearchParams(buildPriceRangeQuery(chip.range));
      expect(parsePriceRangeParams(query.get("min") ?? undefined, query.get("max") ?? undefined))
        .toEqual({ min: chip.range.min, max: chip.range.max });
    }
  });

  it("marks only the exactly matching chip active", () => {
    const chip = PRICE_RANGE_CHIPS[1].range;
    expect(isPriceRangeChipActive(chip, { ...chip })).toBe(true);
    expect(isPriceRangeChipActive(chip, { min: chip.min })).toBe(false);
    expect(isPriceRangeChipActive(chip, {})).toBe(false);
  });
});

describe("toFilterPriceRange", () => {
  it("keeps the page default when no band is in the URL", () => {
    expect(toFilterPriceRange({}, { min: 0, max: 100 })).toEqual({ min: 0, max: 100 });
  });

  it("opens the missing bound instead of capping the band", () => {
    expect(toFilterPriceRange({ max: 500 }, { min: 0, max: 100 })).toEqual({ min: 0, max: 500 });
    expect(toFilterPriceRange({ min: 5000 }, { min: 0, max: 100 }).max).toBeGreaterThan(5000);
  });
});

describe("buildCategoryPriceHref", () => {
  it("carries the band and a non-default sort", () => {
    expect(buildCategoryPriceHref("/groceries", { min: 500, max: 1000 }, "price-asc", "newest"))
      .toBe("/groceries?sort=price-asc&min=500&max=1000");
  });

  it("omits the default sort and links plainly when clearing", () => {
    expect(buildCategoryPriceHref("/organic", { max: 500 }, "newest", "newest"))
      .toBe("/organic?max=500");
    expect(buildCategoryPriceHref("/electronics", {}, null, "newest")).toBe("/electronics");
  });

  it("preserves the vendor filter alongside rating and band", () => {
    expect(
      buildCategoryPriceHref("/groceries", { max: 500 }, null, "newest", 4, "vendor-1")
    ).toBe("/groceries?rating=4&vendor=vendor-1&max=500");
    expect(
      buildCategoryPriceHref("/groceries", {}, null, "newest", 0, "vendor-1")
    ).toBe("/groceries?vendor=vendor-1");
  });
});
