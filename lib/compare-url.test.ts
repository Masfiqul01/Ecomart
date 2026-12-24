import { describe, expect, it } from "vitest";
import {
  buildComparePath,
  buildCompareShareUrl,
  parseCompareDiffParam,
  parseCompareUrlParam,
} from "./compare-url";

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

describe("differences-only compare links", () => {
  it("appends diff=1 after the ids", () => {
    expect(buildComparePath(["a", "b"], true)).toBe("/compare?ids=a,b&diff=1");
  });

  it("keeps diff-only links and omits the flag when off", () => {
    expect(buildComparePath([], true)).toBe("/compare?diff=1");
    expect(buildComparePath(["a"], false)).toBe("/compare?ids=a");
  });

  it("includes the flag in absolute share URLs", () => {
    expect(buildCompareShareUrl("https://ecomart.masfiqul.me", ["a"], true)).toBe(
      "https://ecomart.masfiqul.me/compare?ids=a&diff=1"
    );
  });

  it("parses only explicit on values", () => {
    expect(parseCompareDiffParam("1")).toBe(true);
    expect(parseCompareDiffParam("true")).toBe(true);
    expect(parseCompareDiffParam(["1"])).toBe(true);
    expect(parseCompareDiffParam("0")).toBe(false);
    expect(parseCompareDiffParam(undefined)).toBe(false);
    expect(parseCompareDiffParam(null)).toBe(false);
  });
});
