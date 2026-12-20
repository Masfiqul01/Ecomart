import { describe, expect, it } from "vitest";
import {
  MAX_RECENT_SEARCHES,
  MAX_SEARCH_LENGTH,
  addRecentSearch,
  normalizeSearchTerm,
  parseRecentSearches,
  removeRecentSearch,
} from "./recent-searches";

describe("normalizeSearchTerm", () => {
  it("trims and collapses whitespace", () => {
    expect(normalizeSearchTerm("  organic   honey ")).toBe("organic honey");
  });

  it("caps very long terms", () => {
    expect(normalizeSearchTerm("x".repeat(200))).toHaveLength(MAX_SEARCH_LENGTH);
  });
});

describe("parseRecentSearches", () => {
  it("keeps valid terms newest-first", () => {
    expect(parseRecentSearches(["honey", "rice"])).toEqual(["honey", "rice"]);
  });

  it("drops junk and case-insensitive duplicates", () => {
    expect(parseRecentSearches(["Honey", 7, "", "honey", null, "rice"])).toEqual([
      "Honey",
      "rice",
    ]);
  });

  it("caps the list and rejects non-arrays", () => {
    const many = Array.from({ length: 20 }, (_, index) => `term-${index}`);
    expect(parseRecentSearches(many)).toHaveLength(MAX_RECENT_SEARCHES);
    expect(parseRecentSearches("honey")).toEqual([]);
    expect(parseRecentSearches(undefined)).toEqual([]);
  });
});

describe("addRecentSearch", () => {
  it("puts the newest search first", () => {
    expect(addRecentSearch(["rice"], "honey")).toEqual(["honey", "rice"]);
  });

  it("moves a repeated search to the front without duplicating it", () => {
    expect(addRecentSearch(["rice", "Honey", "tea"], "honey")).toEqual(["honey", "rice", "tea"]);
  });

  it("ignores blank searches", () => {
    expect(addRecentSearch(["rice"], "   ")).toEqual(["rice"]);
  });

  it("drops the oldest search beyond the cap", () => {
    const full = Array.from({ length: MAX_RECENT_SEARCHES }, (_, index) => `term-${index}`);
    const next = addRecentSearch(full, "new");
    expect(next).toHaveLength(MAX_RECENT_SEARCHES);
    expect(next[0]).toBe("new");
    expect(next).not.toContain(`term-${MAX_RECENT_SEARCHES - 1}`);
  });
});

describe("removeRecentSearch", () => {
  it("removes a term case-insensitively", () => {
    expect(removeRecentSearch(["Honey", "rice"], "honey")).toEqual(["rice"]);
  });

  it("leaves the list unchanged for unknown terms", () => {
    expect(removeRecentSearch(["rice"], "tea")).toEqual(["rice"]);
  });
});
