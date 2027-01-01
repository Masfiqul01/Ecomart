import { describe, expect, it } from "vitest";
import {
  clearMarketplaceFiltersHref,
  countActiveMarketplaceFilters,
  marketplaceFilterChips,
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

describe("marketplaceFilterChips", () => {
  const base = {
    search: "rice",
    category: "Groceries",
    min: "100",
    max: "500",
    priceLabel: "৳100–৳500",
    minRating: 4,
    vendorId: "v1",
    sort: "price-asc",
    defaultSort: "featured",
  };

  it("names search and every filter with a remove link", () => {
    const chips = marketplaceFilterChips(base);
    expect(chips.map((chip) => chip.key)).toEqual([
      "search",
      "category",
      "price",
      "rating",
      "vendor",
    ]);
    expect(chips[0].label).toBe('Search: "rice"');
    expect(chips[2].label).toBe("Price: ৳100–৳500");
  });

  it("removing one chip keeps the rest and the sort", () => {
    const chips = marketplaceFilterChips(base);
    const price = chips.find((chip) => chip.key === "price");
    expect(price?.href).toContain("search=rice");
    expect(price?.href).toContain("category=Groceries");
    expect(price?.href).toContain("rating=4");
    expect(price?.href).toContain("vendor=v1");
    expect(price?.href).toContain("sort=price-asc");
    expect(price?.href).not.toContain("min=");
    expect(price?.href).not.toContain("max=");
    const search = chips.find((chip) => chip.key === "search");
    expect(search?.href).not.toContain("search=");
    expect(search?.href).toContain("min=100");
  });

  it("returns no chips and drops the default sort", () => {
    expect(
      marketplaceFilterChips({ sort: "featured", defaultSort: "featured" })
    ).toEqual([]);
    const [only] = marketplaceFilterChips({
      category: "Groceries",
      sort: "featured",
      defaultSort: "featured",
    });
    expect(only.href).toBe("/marketplace");
  });
});
