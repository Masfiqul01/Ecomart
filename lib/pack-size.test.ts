import { describe, expect, it } from "vitest";
import {
  cheapestPerUnitSavings,
  parsePackSize,
  pickCheapestPricePerUnitIds,
  pricePerStandardUnit,
} from "./pack-size";

describe("parsePackSize", () => {
  it("parses volume and weight with unit conversion", () => {
    expect(parsePackSize("500ml bottle")).toEqual({ measure: "volume", quantity: 500 });
    expect(parsePackSize("1.5L")).toEqual({ measure: "volume", quantity: 1500 });
    expect(parsePackSize("2 kg bag")).toEqual({ measure: "weight", quantity: 2000 });
    expect(parsePackSize("1 lb basket")?.quantity).toBeCloseTo(453.592);
  });

  it("parses pack counts", () => {
    expect(parsePackSize("3-pack (S/M/L)")).toEqual({ measure: "count", quantity: 3 });
    expect(parsePackSize("pack of 6")).toEqual({ measure: "count", quantity: 6 });
  });

  it("refuses ambiguous or unnamed units", () => {
    expect(parsePackSize("1 quart + 8oz wedge")).toBeNull();
    expect(parsePackSize("6-pack 330ml")).toBeNull();
    expect(parsePackSize("1 mug")).toBeNull();
    expect(parsePackSize("1 bunch")).toBeNull();
    expect(parsePackSize("")).toBeNull();
    expect(parsePackSize(undefined)).toBeNull();
  });
});

describe("pricePerStandardUnit", () => {
  it("normalises to 100ml, 100g or one item", () => {
    expect(pricePerStandardUnit(200, "500ml bottle")).toEqual({
      measure: "volume",
      amount: 40,
      perLabel: "per 100ml",
    });
    expect(pricePerStandardUnit(300, "3-pack")?.amount).toBe(100);
    expect(pricePerStandardUnit(100, "1 mug")).toBeNull();
  });
});

describe("pickCheapestPricePerUnitIds", () => {
  const hint = (measure: "volume" | "weight", amount: number) => ({
    measure,
    amount,
    perLabel: measure === "volume" ? "per 100ml" : "per 100g",
  });

  it("badges the unique cheapest within a comparable measure", () => {
    expect(
      pickCheapestPricePerUnitIds([
        { id: "a", hint: hint("volume", 40) },
        { id: "b", hint: hint("volume", 35) },
        { id: "c", hint: null },
      ])
    ).toEqual(["b"]);
  });

  it("never compares across measures or badges a tie", () => {
    expect(
      pickCheapestPricePerUnitIds([
        { id: "a", hint: hint("volume", 40) },
        { id: "b", hint: hint("weight", 10) },
      ])
    ).toEqual([]);
    expect(
      pickCheapestPricePerUnitIds([
        { id: "a", hint: hint("weight", 10) },
        { id: "b", hint: hint("weight", 10) },
      ])
    ).toEqual([]);
  });

  it("badges one winner per measure group", () => {
    expect(
      pickCheapestPricePerUnitIds([
        { id: "a", hint: hint("volume", 40) },
        { id: "b", hint: hint("volume", 35) },
        { id: "c", hint: hint("weight", 10) },
        { id: "d", hint: hint("weight", 12) },
      ]).sort()
    ).toEqual(["b", "c"]);
  });
});

describe("cheapestPerUnitSavings", () => {
  const hint = (amount: number) => ({
    measure: "volume" as const,
    amount,
    perLabel: "per 100ml",
  });

  it("reports the winner saving against the runner-up", () => {
    const savings = cheapestPerUnitSavings([
      { id: "a", hint: hint(40) },
      { id: "b", hint: hint(50) },
      { id: "c", hint: hint(60) },
    ]);
    expect(savings.get("a")).toEqual({ saved: 10, perLabel: "per 100ml", percent: 20 });
    expect(savings.has("b")).toBe(false);
  });

  it("stays silent on ties, singletons and missing hints", () => {
    expect(
      cheapestPerUnitSavings([
        { id: "a", hint: hint(40) },
        { id: "b", hint: hint(40) },
      ]).size
    ).toBe(0);
    expect(cheapestPerUnitSavings([{ id: "a", hint: hint(40) }]).size).toBe(0);
    expect(
      cheapestPerUnitSavings([
        { id: "a", hint: null },
        { id: "b", hint: hint(40) },
      ]).size
    ).toBe(0);
  });

  it("never compares across measures", () => {
    const savings = cheapestPerUnitSavings([
      { id: "a", hint: hint(40) },
      { id: "b", hint: { measure: "weight" as const, amount: 30, perLabel: "per 100g" } },
    ]);
    expect(savings.size).toBe(0);
  });
});
