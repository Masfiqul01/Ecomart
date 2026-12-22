import { describe, expect, it } from "vitest";
import {
  buildWishlistSharePath,
  buildWishlistShareUrl,
  MAX_SHARED_WISHLIST_ITEMS,
  parseWishlistShareParam,
} from "./wishlist-share";

describe("parseWishlistShareParam", () => {
  it("parses ids and drops blanks and duplicates", () => {
    expect(parseWishlistShareParam("a,b,,a, c ")).toEqual(["a", "b", "c"]);
  });

  it("returns an empty list for missing params", () => {
    expect(parseWishlistShareParam(null)).toEqual([]);
    expect(parseWishlistShareParam(undefined)).toEqual([]);
    expect(parseWishlistShareParam("")).toEqual([]);
  });

  it("caps hand-crafted URLs at the shared-item limit", () => {
    const many = Array.from({ length: 80 }, (_, i) => `id-${i}`).join(",");
    expect(parseWishlistShareParam(many)).toHaveLength(MAX_SHARED_WISHLIST_ITEMS);
  });
});

describe("buildWishlistSharePath", () => {
  it("builds a path with encoded ids", () => {
    expect(buildWishlistSharePath(["a", "b c"])).toBe(
      "/wishlist/shared?ids=a,b%20c"
    );
  });

  it("omits the query when the wishlist is empty", () => {
    expect(buildWishlistSharePath([])).toBe("/wishlist/shared");
    expect(buildWishlistSharePath(["", "  "])).toBe("/wishlist/shared");
  });

  it("round-trips through the parser", () => {
    const ids = ["p1", "p2", "p3"];
    const path = buildWishlistSharePath(ids);
    const param = new URLSearchParams(path.split("?")[1]).get("ids");
    expect(parseWishlistShareParam(param)).toEqual(ids);
  });
});

describe("buildWishlistShareUrl", () => {
  it("joins origin and path without a double slash", () => {
    expect(buildWishlistShareUrl("https://ecomart.masfiqul.me/", ["a"])).toBe(
      "https://ecomart.masfiqul.me/wishlist/shared?ids=a"
    );
  });
});
