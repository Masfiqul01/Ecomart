import { describe, expect, it } from "vitest";
import {
  clearCategoryFiltersHref,
  countActiveCategoryFilters,
} from "./category-filters";

describe("countActiveCategoryFilters", () => {
  it("counts each stacked filter once", () => {
    expect(countActiveCategoryFilters({})).toBe(0);
    expect(countActiveCategoryFilters({ minRating: 4 })).toBe(1);
    expect(
      countActiveCategoryFilters({
        hasPriceRange: true,
        minRating: 4,
        vendorId: "v1",
      })
    ).toBe(3);
  });

  it("ignores empty values", () => {
    expect(
      countActiveCategoryFilters({
        hasPriceRange: false,
        minRating: 0,
        vendorId: "",
      })
    ).toBe(0);
  });
});

describe("clearCategoryFiltersHref", () => {
  it("keeps a non-default sort on the same category page", () => {
    expect(
      clearCategoryFiltersHref({
        pathname: "/groceries",
        sort: "price-asc",
        defaultSort: "featured",
      })
    ).toBe("/groceries?sort=price-asc");
  });

  it("drops the default or missing sort", () => {
    expect(
      clearCategoryFiltersHref({
        pathname: "/organic",
        sort: "featured",
        defaultSort: "featured",
      })
    ).toBe("/organic");
    expect(
      clearCategoryFiltersHref({ pathname: "/electronics", defaultSort: "featured" })
    ).toBe("/electronics");
  });
});
