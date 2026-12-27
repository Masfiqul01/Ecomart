import { describe, expect, it } from "vitest";
import {
  buildCategoryRatingHref,
  parseRatingFilterParam,
  toFilterRatings,
} from "./rating-filter-url";

describe("parseRatingFilterParam", () => {
  it("honours only the offered floors", () => {
    expect(parseRatingFilterParam("4")).toBe(4);
    expect(parseRatingFilterParam(["3"])).toBe(3);
    expect(parseRatingFilterParam("4.5")).toBe(0);
    expect(parseRatingFilterParam("bogus")).toBe(0);
    expect(parseRatingFilterParam(null)).toBe(0);
    expect(parseRatingFilterParam(undefined)).toBe(0);
  });

  it("seeds sidebar filter state", () => {
    expect(toFilterRatings(4)).toEqual([4]);
    expect(toFilterRatings(0)).toEqual([]);
  });
});

describe("buildCategoryRatingHref", () => {
  it("preserves sort and price band", () => {
    expect(
      buildCategoryRatingHref("/groceries", 4, { sort: "rating", min: "100", max: "500" }, "featured")
    ).toBe("/groceries?sort=rating&min=100&max=500&rating=4");
  });

  it("omits the default sort and a zero floor", () => {
    expect(buildCategoryRatingHref("/organic", 0, { sort: "featured" }, "featured"))
      .toBe("/organic");
  });
});
