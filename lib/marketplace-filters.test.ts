import { describe, expect, it } from "vitest";
import {
  clearMarketplaceFiltersHref,
  countActiveMarketplaceFilters,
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
