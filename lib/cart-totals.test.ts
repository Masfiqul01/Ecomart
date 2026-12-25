import { describe, expect, it } from "vitest";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  TAX_RATE,
  getCartTotals,
} from "./cart-totals";

describe("getCartTotals", () => {
  it("charges standard shipping below the free-shipping threshold", () => {
    const totals = getCartTotals(20);
    expect(totals.shipping).toBe(STANDARD_SHIPPING_COST);
    expect(totals.hasFreeShipping).toBe(false);
    expect(totals.amountToFreeShipping).toBe(FREE_SHIPPING_THRESHOLD - 20);
  });

  it("unlocks free shipping exactly at the threshold", () => {
    const totals = getCartTotals(FREE_SHIPPING_THRESHOLD);
    expect(totals.shipping).toBe(0);
    expect(totals.hasFreeShipping).toBe(true);
    expect(totals.amountToFreeShipping).toBe(0);
    expect(totals.freeShippingProgress).toBe(100);
  });

  it("keeps free shipping above the threshold and caps progress at 100", () => {
    const totals = getCartTotals(250);
    expect(totals.shipping).toBe(0);
    expect(totals.freeShippingProgress).toBe(100);
  });

  it("reports partial progress toward free shipping", () => {
    const totals = getCartTotals(25);
    expect(totals.freeShippingProgress).toBe(50);
  });

  it("adds 8% estimated tax and totals subtotal + shipping + tax", () => {
    const totals = getCartTotals(100);
    expect(totals.tax).toBeCloseTo(100 * TAX_RATE);
    expect(totals.total).toBeCloseTo(100 + totals.shipping + totals.tax);
  });

  it("treats an empty cart as free to ship with a zero total", () => {
    const totals = getCartTotals(0);
    expect(totals.shipping).toBe(0);
    expect(totals.tax).toBe(0);
    expect(totals.total).toBe(0);
    expect(totals.hasFreeShipping).toBe(false);
  });

  it("normalizes negative and non-finite subtotals to zero", () => {
    expect(getCartTotals(-10).total).toBe(0);
    expect(getCartTotals(Number.NaN).total).toBe(0);
    expect(getCartTotals(Number.POSITIVE_INFINITY).total).toBe(0);
  });
});

import { applyPromoDiscount, getPromoDiscount } from "./promo";

describe("cart totals with a promo discount", () => {
  it("applies DEAL2026 once on top of free-shipping totals", () => {
    const totals = getCartTotals(100);
    const discount = getPromoDiscount("DEAL2026", totals.subtotal);
    expect(discount).toBe(5);
    expect(applyPromoDiscount(totals.total, discount)).toBeCloseTo(totals.total - 5);
  });

  it("gives no discount below the promo minimum, shipping still charged", () => {
    const totals = getCartTotals(40);
    expect(totals.shipping).toBe(STANDARD_SHIPPING_COST);
    expect(getPromoDiscount("DEAL2026", totals.subtotal)).toBe(0);
    expect(applyPromoDiscount(totals.total, 0)).toBe(totals.total);
  });

  it("never lets a discount push the payable total below zero", () => {
    expect(applyPromoDiscount(3, 5)).toBe(0);
  });
});
