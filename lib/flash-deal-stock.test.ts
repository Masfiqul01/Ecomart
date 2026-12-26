import { describe, expect, it } from "vitest";
import { getFlashDealStock } from "./flash-deal-stock";

describe("getFlashDealStock", () => {
  it("reports the share of stock left, never a sold percentage", () => {
    expect(getFlashDealStock(50).percentLeft).toBe(50);
    expect(getFlashDealStock(250).percentLeft).toBe(100);
    expect(getFlashDealStock(50).label).toBe("50 items left");
  });

  it("flags low stock as urgent and zero as sold out", () => {
    expect(getFlashDealStock(3)).toMatchObject({ urgent: true, label: "Only 3 left!" });
    expect(getFlashDealStock(0)).toMatchObject({ soldOut: true, percentLeft: 0, label: "Sold out" });
  });

  it("clamps junk stock values safely", () => {
    expect(getFlashDealStock(-5).soldOut).toBe(true);
    expect(getFlashDealStock(Number.NaN).soldOut).toBe(true);
  });
});
