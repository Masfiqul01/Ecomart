import { describe, expect, it } from "vitest";
import { DEFAULT_SORT, SORT_OPTIONS, isSortOption, parseSortOption } from "./product.service";

describe("isSortOption", () => {
  it("accepts every published sort value", () => {
    for (const option of SORT_OPTIONS) {
      expect(isSortOption(option.value)).toBe(true);
    }
  });

  it("rejects unknown and non-string values", () => {
    expect(isSortOption("cheapest")).toBe(false);
    expect(isSortOption("")).toBe(false);
    expect(isSortOption(undefined)).toBe(false);
    expect(isSortOption(42)).toBe(false);
  });
});

describe("parseSortOption", () => {
  it("returns a valid sort from the query value", () => {
    expect(parseSortOption("price-low-high")).toBe("price-low-high");
    expect(parseSortOption("highest-rated")).toBe("highest-rated");
  });

  it("uses the first value when the param repeats", () => {
    expect(parseSortOption(["best-selling", "newest"])).toBe("best-selling");
  });

  it("falls back to the default for missing or unknown values", () => {
    expect(parseSortOption(undefined)).toBe(DEFAULT_SORT);
    expect(parseSortOption("")).toBe(DEFAULT_SORT);
    expect(parseSortOption("random")).toBe(DEFAULT_SORT);
    expect(parseSortOption([])).toBe(DEFAULT_SORT);
  });
});
