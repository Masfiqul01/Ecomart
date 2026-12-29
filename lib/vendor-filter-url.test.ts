import { describe, expect, it } from "vitest";
import {
  buildCategoryVendorHref,
  buildMarketplaceVendorHref,
  parseVendorFilterParam,
  toFilterVendors,
} from "./vendor-filter-url";

describe("parseVendorFilterParam", () => {
  it("accepts a vendor UUID", () => {
    expect(
      parseVendorFilterParam("3fa85f64-5717-4562-b3fc-2c963f66afa6")
    ).toBe("3fa85f64-5717-4562-b3fc-2c963f66afa6");
  });

  it("trims whitespace and takes the first repeated value", () => {
    expect(parseVendorFilterParam("  vendor-1 ")).toBe("vendor-1");
    expect(parseVendorFilterParam(["vendor-1", "vendor-2"])).toBe("vendor-1");
  });

  it("rejects empty, missing and malformed values", () => {
    expect(parseVendorFilterParam(null)).toBeNull();
    expect(parseVendorFilterParam(undefined)).toBeNull();
    expect(parseVendorFilterParam("")).toBeNull();
    expect(parseVendorFilterParam("a b")).toBeNull();
    expect(parseVendorFilterParam("vendor/1")).toBeNull();
    expect(parseVendorFilterParam("x".repeat(65))).toBeNull();
  });
});

describe("toFilterVendors", () => {
  it("seeds the single-select sidebar state", () => {
    expect(toFilterVendors("vendor-1")).toEqual(["vendor-1"]);
    expect(toFilterVendors(null)).toEqual([]);
  });
});

describe("buildCategoryVendorHref", () => {
  it("preserves sort, price band and rating", () => {
    expect(
      buildCategoryVendorHref(
        "/groceries",
        "vendor-1",
        { sort: "price-asc", min: "100", max: "500", rating: 4 },
        "featured"
      )
    ).toBe("/groceries?sort=price-asc&min=100&max=500&rating=4&vendor=vendor-1");
  });

  it("omits the default sort and a cleared vendor", () => {
    expect(
      buildCategoryVendorHref("/organic", null, { sort: "featured" }, "featured")
    ).toBe("/organic");
  });
});

describe("buildMarketplaceVendorHref", () => {
  it("preserves search, category, sort, price band and rating", () => {
    expect(
      buildMarketplaceVendorHref(
        "vendor-1",
        { search: "rice", category: "Fresh Produce", sort: "price-asc", min: "100", max: "500", rating: 4 },
        "featured"
      )
    ).toBe(
      "/marketplace?search=rice&category=Fresh+Produce&sort=price-asc&min=100&max=500&rating=4&vendor=vendor-1"
    );
  });

  it("clears only the vendor and omits the default sort", () => {
    expect(
      buildMarketplaceVendorHref(null, { category: "Electronics", sort: "featured" }, "featured")
    ).toBe("/marketplace?category=Electronics");
    expect(buildMarketplaceVendorHref(null, {})).toBe("/marketplace");
  });
});
