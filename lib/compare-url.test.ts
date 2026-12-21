import { describe, expect, it } from "vitest";
import { buildComparePath, buildCompareShareUrl, parseCompareUrlParam } from "./compare-url";

describe("buildComparePath", () => {
  it("builds a plain path for an empty selection", () => {
    expect(buildComparePath([])).toBe("/compare");
  });

  it("joins ids into the ids param", () => {
    expect(buildComparePath(["a", "b"])).toBe("/compare?ids=a,b");
  });

  it("drops duplicates and caps at three", () => {
    expect(buildComparePath(["a", "a", "b", "c", "d"])).toBe("/compare?ids=a,b,c");
  });

  it("encodes ids that need escaping", () => {
    expect(buildComparePath(["a b"])).toBe("/compare?ids=a%20b");
  });
});

describe("buildCompareShareUrl", () => {
  it("prefixes the origin without doubling slashes", () => {
    expect(buildCompareShareUrl("https://ecomart.masfiqul.me/", ["a"])).toBe(
      "https://ecomart.masfiqul.me/compare?ids=a"
    );
  });
});

describe("parseCompareUrlParam", () => {
  it("parses a comma-separated value", () => {
    expect(parseCompareUrlParam("a,b,c")).toEqual(["a", "b", "c"]);
  });

  it("round-trips with buildComparePath", () => {
    const path = buildComparePath(["x", "y"]);
    const value = path.split("ids=")[1];
    expect(parseCompareUrlParam(value)).toEqual(["x", "y"]);
  });

  it("handles missing and empty values", () => {
    expect(parseCompareUrlParam(undefined)).toEqual([]);
    expect(parseCompareUrlParam(null)).toEqual([]);
    expect(parseCompareUrlParam("")).toEqual([]);
    expect(parseCompareUrlParam(",,")).toEqual([]);
  });

  it("accepts repeated params and trims whitespace", () => {
    expect(parseCompareUrlParam(["a, b", "c"])).toEqual(["a", "b", "c"]);
  });

  it("dedupes and caps shared ids like the compare list", () => {
    expect(parseCompareUrlParam("a,a,b,c,d")).toEqual(["a", "b", "c"]);
  });
});
