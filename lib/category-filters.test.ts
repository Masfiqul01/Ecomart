import { describe, expect, it } from "vitest";
import {
  clearCategoryFiltersHref,
  categoryFilterChips,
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

describe("categoryFilterChips", () => {
  it("removing one chip keeps the rest and the sort", () => {
    const chips = categoryFilterChips({
      pathname: "/groceries",
      min: "100",
      max: "500",
      priceLabel: "৳100–৳500",
      minRating: 4,
      vendorId: "v1",
      sort: "price-asc",
      defaultSort: "featured",
    });
    expect(chips.map((chip) => chip.label)).toEqual([
      "Price: ৳100–৳500",
      "Rated 4+",
      "One vendor",
    ]);
    const rating = chips.find((chip) => chip.key === "rating");
    expect(rating?.href).toBe(
      "/groceries?min=100&max=500&vendor=v1&sort=price-asc"
    );
  });

  it("returns no chips when nothing is filtered", () => {
    expect(
      categoryFilterChips({ pathname: "/organic", defaultSort: "featured" })
    ).toEqual([]);
  });
});
