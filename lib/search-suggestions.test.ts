import { describe, expect, it } from "vitest";
import { rankSearchSuggestions } from "./search-suggestions";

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
