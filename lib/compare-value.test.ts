import { describe, expect, it } from "vitest";
import { pickBestValueId, valueScore } from "./compare-value";

describe("valueScore", () => {
  it("scores the cheapest, top-rated candidate highest", () => {
    expect(valueScore({ id: "a", price: 100, rating: 5 }, 100, 200)).toBe(1);
    expect(valueScore({ id: "b", price: 200, rating: 0 }, 100, 200)).toBe(0);
  });

  it("treats equal prices as a full price score for everyone", () => {
    const score = valueScore({ id: "a", price: 100, rating: 2.5 }, 100, 100);
    expect(score).toBeCloseTo(0.6 + 0.4 * 0.5);
  });

  it("clamps out-of-range ratings", () => {
    expect(valueScore({ id: "a", price: 100, rating: 9 }, 100, 100)).toBe(1);
    expect(valueScore({ id: "a", price: 100, rating: -2 }, 100, 100)).toBeCloseTo(0.6);
  });
});

describe("pickBestValueId", () => {
  it("picks the cheaper product when ratings are equal", () => {
    expect(
      pickBestValueId([
        { id: "dear", price: 500, rating: 4.5 },
        { id: "cheap", price: 300, rating: 4.5 },
      ])
    ).toBe("cheap");
  });

  it("lets a much better rating outweigh a small price gap", () => {
    expect(
      pickBestValueId([
        { id: "cheap-weak", price: 100, rating: 2 },
        { id: "dear-great", price: 110, rating: 5 },
        { id: "priciest", price: 400, rating: 5 },
      ])
    ).toBe("dear-great");
  });

  it("returns null for fewer than two usable candidates", () => {
    expect(pickBestValueId([])).toBeNull();
    expect(pickBestValueId([{ id: "a", price: 100, rating: 5 }])).toBeNull();
    expect(
      pickBestValueId([
        { id: "a", price: 0, rating: 5 },
        { id: "b", price: Number.NaN, rating: 5 },
      ])
    ).toBeNull();
  });

  it("returns null on an exact tie instead of guessing", () => {
    expect(
      pickBestValueId([
        { id: "a", price: 100, rating: 4 },
        { id: "b", price: 100, rating: 4 },
      ])
    ).toBeNull();
  });
});
