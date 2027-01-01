import { describe, expect, it } from "vitest";
import {
  clearDirectoryFiltersHref,
  countActiveDirectoryFilters,
  directoryFilterChips,
  directoryFilterLabels,
  removeDirectoryFilterHref,
  countVendorsAtRating,
  countVendorsWithProducts,
  countVerifiedVendors,
  filterVerifiedVendors,
  filterVendorsByMinProducts,
  filterVendorsByMinRating,
  filterVendorsByQuery,
  parseMinProductsParam,
  parseMinRatingParam,
  parseVendorSortOption,
  parseVerifiedOnlyParam,
  sortVendors,
  vendorResultSummary,
  type DirectoryVendor,
} from "./vendor-directory";

const vendors: DirectoryVendor[] = [
  { shopName: "GreenLeaf Co.", bio: "Organic groceries", totalSales: 120, productCount: 30, avgRating: 4.6, reviewCount: 40 },
  { shopName: "PurePantry", bio: "Pantry staples", totalSales: 300, productCount: 12, avgRating: 4.9, reviewCount: 15 },
  { shopName: "EcoTextiles", bio: "Organic fabrics", totalSales: 300, productCount: 45, avgRating: 4.9, reviewCount: 60 },
];

describe("parseVendorSortOption", () => {
  it("accepts known options and falls back to sales", () => {
    expect(parseVendorSortOption("rating")).toBe("rating");
    expect(parseVendorSortOption(["name", "rating"])).toBe("name");
    expect(parseVendorSortOption("bogus")).toBe("sales");
    expect(parseVendorSortOption(undefined)).toBe("sales");
  });
});

describe("filterVendorsByQuery", () => {
  it("matches shop name and bio case-insensitively", () => {
    expect(filterVendorsByQuery(vendors, "pure").map((v) => v.shopName)).toEqual(["PurePantry"]);
    expect(filterVendorsByQuery(vendors, "ORGANIC").map((v) => v.shopName)).toEqual([
      "GreenLeaf Co.",
      "EcoTextiles",
    ]);
  });

  it("keeps everyone for a blank query and nobody for a miss", () => {
    expect(filterVendorsByQuery(vendors, "  ")).toHaveLength(3);
    expect(filterVendorsByQuery(vendors, "zzz")).toEqual([]);
  });
});

describe("sortVendors", () => {
  it("sorts by sales, then product count on ties", () => {
    expect(sortVendors(vendors, "sales").map((v) => v.shopName)).toEqual([
      "EcoTextiles",
      "PurePantry",
      "GreenLeaf Co.",
    ]);
  });

  it("sorts by rating, then review count on ties", () => {
    expect(sortVendors(vendors, "rating").map((v) => v.shopName)).toEqual([
      "EcoTextiles",
      "PurePantry",
      "GreenLeaf Co.",
    ]);
  });

  it("sorts by product count and by name without mutating input", () => {
    expect(sortVendors(vendors, "products")[0].shopName).toBe("EcoTextiles");
    expect(sortVendors(vendors, "name").map((v) => v.shopName)).toEqual([
      "EcoTextiles",
      "GreenLeaf Co.",
      "PurePantry",
    ]);
    expect(vendors[0].shopName).toBe("GreenLeaf Co.");
  });
});

describe("verified-only vendor filter", () => {
  const mixed = [
    { shopName: "A", verificationStatus: "approved" },
    { shopName: "B", verificationStatus: "pending" },
    { shopName: "C", verificationStatus: "approved" },
  ];

  it("parses only explicit on values", () => {
    expect(parseVerifiedOnlyParam("1")).toBe(true);
    expect(parseVerifiedOnlyParam(["true"])).toBe(true);
    expect(parseVerifiedOnlyParam("0")).toBe(false);
    expect(parseVerifiedOnlyParam(undefined)).toBe(false);
  });

  it("keeps approved vendors only when enabled", () => {
    expect(filterVerifiedVendors(mixed, true).map((v) => v.shopName)).toEqual(["A", "C"]);
    expect(filterVerifiedVendors(mixed, false)).toHaveLength(3);
  });
});

describe("verified count and result summary", () => {
  it("counts only approved vendors", () => {
    expect(countVerifiedVendors([
      { verificationStatus: "approved" },
      { verificationStatus: "pending" },
      { verificationStatus: "approved" },
    ])).toBe(2);
    expect(countVerifiedVendors([])).toBe(0);
  });

  it("names the verified filter in the result line", () => {
    expect(vendorResultSummary({ shown: 3, query: "", verifiedOnly: true }))
      .toBe("3 verified vendor shops on EcoMarket");
    expect(vendorResultSummary({ shown: 1, query: "green", verifiedOnly: true }))
      .toContain("1 verified vendor matching");
    expect(vendorResultSummary({ shown: 5, query: "", verifiedOnly: false }))
      .toBe("5 vendor shops on EcoMarket");
  });
});

describe("vendor minimum-rating filter", () => {
  it("honours only the offered rating floors", () => {
    expect(parseMinRatingParam("4")).toBe(4);
    expect(parseMinRatingParam(["4.5"])).toBe(4.5);
    expect(parseMinRatingParam("3.7")).toBe(0);
    expect(parseMinRatingParam("bogus")).toBe(0);
    expect(parseMinRatingParam(undefined)).toBe(0);
  });

  it("keeps vendors at or above the floor, everyone at zero", () => {
    expect(filterVendorsByMinRating(vendors, 4.7).map((v) => v.shopName))
      .toEqual(["PurePantry", "EcoTextiles"]);
    expect(filterVendorsByMinRating(vendors, 0)).toHaveLength(3);
  });

  it("names the rating floor in the result line", () => {
    expect(vendorResultSummary({ shown: 2, query: "", verifiedOnly: false, minRating: 4.5 }))
      .toBe("2 vendor shops rated 4.5+ on EcoMarket");
  });
});

describe("countVendorsAtRating", () => {
  it("counts vendors at or above each floor", () => {
    expect(countVendorsAtRating(vendors, 0)).toBe(3);
    expect(countVendorsAtRating(vendors, 4.7)).toBe(2);
    expect(countVendorsAtRating(vendors, 5)).toBe(0);
    expect(countVendorsAtRating([], 4)).toBe(0);
  });
});

describe("vendor product-count floors", () => {
  it("honours only the offered floors", () => {
    expect(parseMinProductsParam("10")).toBe(10);
    expect(parseMinProductsParam(["50", "10"])).toBe(50);
    expect(parseMinProductsParam("25")).toBe(0);
    expect(parseMinProductsParam("bogus")).toBe(0);
    expect(parseMinProductsParam(undefined)).toBe(0);
  });

  it("filters and counts by product count", () => {
    expect(filterVendorsByMinProducts(vendors, 0)).toHaveLength(3);
    expect(
      filterVendorsByMinProducts(vendors, 30).map((v) => v.shopName)
    ).toEqual(["GreenLeaf Co.", "EcoTextiles"]);
    expect(countVendorsWithProducts(vendors, 0)).toBe(3);
    expect(countVendorsWithProducts(vendors, 10)).toBe(3);
    expect(countVendorsWithProducts(vendors, 50)).toBe(0);
  });

  it("names the floor in the result summary", () => {
    expect(
      vendorResultSummary({ shown: 2, query: "", verifiedOnly: false, minProducts: 10 })
    ).toBe("2 vendor shops with 10+ products on EcoMarket");
  });
});

describe("directory clear-all filters", () => {
  it("counts each active filter, search included", () => {
    expect(countActiveDirectoryFilters({})).toBe(0);
    expect(countActiveDirectoryFilters({ query: "  " })).toBe(0);
    expect(countActiveDirectoryFilters({ verifiedOnly: true })).toBe(1);
    expect(
      countActiveDirectoryFilters({
        query: "green",
        verifiedOnly: true,
        minRating: 4.5,
        minProducts: 10,
      })
    ).toBe(4);
  });

  it("labels each active filter in control order", () => {
    expect(directoryFilterLabels({})).toEqual([]);
    expect(directoryFilterLabels({ query: "  " })).toEqual([]);
    expect(
      directoryFilterLabels({
        query: " green ",
        verifiedOnly: true,
        minRating: 4.5,
        minProducts: 10,
      })
    ).toEqual([
      "Search: \u201Cgreen\u201D",
      "Verified only",
      "Rated 4.5+",
      "10+ products",
    ]);
  });

  it("clears filters but keeps a non-default sort", () => {
    expect(clearDirectoryFiltersHref("sales")).toBe("/vendors");
    expect(clearDirectoryFiltersHref("rating")).toBe("/vendors?sort=rating");
  });
});

describe("directory filter chips", () => {
  const state = { query: "green", verifiedOnly: true, minRating: 4.5, minProducts: 10 };

  it("removes one filter and keeps the rest plus sort", () => {
    expect(removeDirectoryFilterHref(state, "rating", "verifiedOnly")).toBe(
      "/vendors?q=green&sort=rating&minRating=4.5&minProducts=10"
    );
    expect(removeDirectoryFilterHref(state, "sales", "query")).toBe(
      "/vendors?verified=1&minRating=4.5&minProducts=10"
    );
    expect(removeDirectoryFilterHref({ minRating: 4 }, "sales", "minRating")).toBe(
      "/vendors"
    );
  });

  it("builds a labelled chip per active filter", () => {
    expect(directoryFilterChips({}, "sales")).toEqual([]);
    const chips = directoryFilterChips(state, "sales");
    expect(chips.map((chip) => chip.label)).toEqual(directoryFilterLabels(state));
    expect(chips.map((chip) => chip.key)).toEqual([
      "query",
      "verifiedOnly",
      "minRating",
      "minProducts",
    ]);
    expect(chips[2].clearHref).toBe("/vendors?q=green&verified=1&minProducts=10");
  });
});
