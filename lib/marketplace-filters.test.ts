import { describe, expect, it } from "vitest";
import {
  clearMarketplaceFiltersHref,
  countActiveMarketplaceFilters,
  marketplaceFilterLabels,
} from "./marketplace-filters";

describe("countActiveMarketplaceFilters", () => {
  it("counts each stacked filter once", () => {
    expect(countActiveMarketplaceFilters({})).toBe(0);
    expect(countActiveMarketplaceFilters({ category: "Groceries" })).toBe(1);
    expect(
      countActiveMarketplaceFilters({
        category: "Groceries",
        hasPriceRange: true,
        minRating: 4,
        vendorId: "v1",
      })
    ).toBe(4);
  });

  it("ignores empty values", () => {
    expect(
      countActiveMarketplaceFilters({
        category: null,
        hasPriceRange: false,
        minRating: 0,
        vendorId: "",
      })
    ).toBe(0);
  });
});

describe("clearMarketplaceFiltersHref", () => {
  it("clears filters but keeps search and non-default sort", () => {
    expect(
      clearMarketplaceFiltersHref({
        search: " honey ",
        sort: "price-asc",
        defaultSort: "featured",
      })
    ).toBe("/marketplace?search=honey&sort=price-asc");
  });

  it("drops the default sort and blank search", () => {
    expect(
      clearMarketplaceFiltersHref({ search: "  ", sort: "featured", defaultSort: "featured" })
    ).toBe("/marketplace");
    expect(clearMarketplaceFiltersHref({ defaultSort: "featured" })).toBe("/marketplace");
  });
});

describe("marketplaceFilterLabels", () => {
  it("names each active filter in control order", () => {
    expect(marketplaceFilterLabels({})).toEqual([]);
    expect(
      marketplaceFilterLabels({
        category: "Electronics",
        hasPriceRange: true,
        priceLabel: "৳100 – ৳500",
        minRating: 4,
        vendorId: "v1",
      })
    ).toEqual([
      "Category: Electronics",
      "Price: ৳100 – ৳500",
      "Rated 4+",
      "One vendor",
    ]);
  });

  it("falls back to a plain price label and ignores empty values", () => {
    expect(marketplaceFilterLabels({ hasPriceRange: true })).toEqual(["Price filter"]);
    expect(
      marketplaceFilterLabels({ category: null, minRating: 0, vendorId: "" })
    ).toEqual([]);
  });
});
