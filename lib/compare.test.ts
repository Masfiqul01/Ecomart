import { describe, expect, it } from "vitest";
import {
  MAX_COMPARE_PRODUCTS,
  isInCompareList,
  parseCompareIds,
  removeCompareId,
  toggleCompareId,
} from "./compare";

describe("parseCompareIds", () => {
  it("keeps valid ids in order", () => {
    expect(parseCompareIds(["a", "b", "c"])).toEqual(["a", "b", "c"]);
  });

  it("drops non-strings, blanks and duplicates", () => {
    expect(parseCompareIds(["a", 42, "", "  ", "a", null, "b"])).toEqual(["a", "b"]);
  });

  it("trims ids and caps the list at the maximum", () => {
    expect(parseCompareIds([" a ", "b", "c", "d"])).toEqual(["a", "b", "c"]);
    expect(parseCompareIds(["a", "b", "c", "d"])).toHaveLength(MAX_COMPARE_PRODUCTS);
  });

  it("returns an empty list for non-array input", () => {
    expect(parseCompareIds(undefined)).toEqual([]);
    expect(parseCompareIds("a")).toEqual([]);
    expect(parseCompareIds({ ids: ["a"] })).toEqual([]);
  });
});

describe("toggleCompareId", () => {
  it("adds a product that is not in the list", () => {
    expect(toggleCompareId(["a"], "b")).toEqual({ ids: ["a", "b"], rejected: false });
  });

  it("removes a product that is already in the list", () => {
    expect(toggleCompareId(["a", "b"], "a")).toEqual({ ids: ["b"], rejected: false });
  });

  it("rejects adding beyond the cap and keeps the current selection", () => {
    expect(toggleCompareId(["a", "b", "c"], "d")).toEqual({
      ids: ["a", "b", "c"],
      rejected: true,
    });
  });

  it("still allows removing from a full list", () => {
    expect(toggleCompareId(["a", "b", "c"], "b")).toEqual({ ids: ["a", "c"], rejected: false });
  });

  it("rejects blank product ids", () => {
    expect(toggleCompareId(["a"], "  ")).toEqual({ ids: ["a"], rejected: true });
  });

  it("normalizes a dirty stored list before toggling", () => {
    expect(toggleCompareId(["a", "a", "b", "c", "d"], "b")).toEqual({
      ids: ["a", "c"],
      rejected: false,
    });
  });
});

describe("removeCompareId and isInCompareList", () => {
  it("removes only the requested product", () => {
    expect(removeCompareId(["a", "b", "c"], "b")).toEqual(["a", "c"]);
    expect(removeCompareId(["a"], "missing")).toEqual(["a"]);
  });

  it("reports membership", () => {
    expect(isInCompareList(["a", "b"], "b")).toBe(true);
    expect(isInCompareList(["a", "b"], "c")).toBe(false);
  });
});
