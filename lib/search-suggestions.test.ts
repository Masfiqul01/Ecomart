import { describe, expect, it } from "vitest";
import { rankSearchSuggestions, splitMatchSegments } from "./search-suggestions";

const PRODUCTS = [
  { id: "1", title: "Organic Brown Rice 5kg" },
  { id: "2", title: "Rice Cooker Deluxe" },
  { id: "3", title: "Wild Rice Mix" },
  { id: "4", title: "Fresh Milk 1L" },
  { id: "5", title: "Licorice Root Tea" },
];

describe("rankSearchSuggestions", () => {
  it("ranks prefix matches above word-start and substring matches", () => {
    const result = rankSearchSuggestions(PRODUCTS, "rice");
    expect(result.map((product) => product.id)).toEqual(["2", "1", "3", "5"]);
  });

  it("is case insensitive and trims the query", () => {
    expect(rankSearchSuggestions(PRODUCTS, "  RICE ").map((p) => p.id)).toEqual([
      "2",
      "1",
      "3",
      "5",
    ]);
  });

  it("returns nothing for queries shorter than two characters", () => {
    expect(rankSearchSuggestions(PRODUCTS, "r")).toEqual([]);
    expect(rankSearchSuggestions(PRODUCTS, "")).toEqual([]);
  });

  it("returns nothing when no title matches", () => {
    expect(rankSearchSuggestions(PRODUCTS, "banana")).toEqual([]);
  });

  it("dedupes by id and respects the limit", () => {
    const withDuplicate = [...PRODUCTS, { id: "2", title: "Rice Cooker Deluxe" }];
    const result = rankSearchSuggestions(withDuplicate, "rice", 2);
    expect(result.map((product) => product.id)).toEqual(["2", "1"]);
  });

  it("keeps catalog order for equal scores", () => {
    const result = rankSearchSuggestions(PRODUCTS, "organic");
    expect(result.map((product) => product.id)).toEqual(["1"]);
  });
});

describe("splitMatchSegments", () => {
  it("marks the matched part and keeps the rest plain", () => {
    expect(splitMatchSegments("Organic Honey 500g", "honey")).toEqual([
      { text: "Organic ", matched: false },
      { text: "Honey", matched: true },
      { text: " 500g", matched: false },
    ]);
  });

  it("marks every occurrence, case-insensitively", () => {
    expect(splitMatchSegments("Tea Tree Tea", "tea")).toEqual([
      { text: "Tea", matched: true },
      { text: " Tree ", matched: false },
      { text: "Tea", matched: true },
    ]);
  });

  it("returns one plain segment for empty or unmatched queries", () => {
    expect(splitMatchSegments("Rice", "  ")).toEqual([
      { text: "Rice", matched: false },
    ]);
    expect(splitMatchSegments("Rice", "oil")).toEqual([
      { text: "Rice", matched: false },
    ]);
  });

  it("segments always reassemble into the original title", () => {
    const title = "Cold-Pressed Coconut Oil";
    const joined = splitMatchSegments(title, "co")
      .map((segment) => segment.text)
      .join("");
    expect(joined).toBe(title);
  });
});
