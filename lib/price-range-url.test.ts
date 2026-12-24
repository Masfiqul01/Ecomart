import { describe, expect, it } from "vitest";
import {
  buildPriceRangeQuery,
  formatPriceRange,
  hasPriceRange,
  parsePriceRangeParams,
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
