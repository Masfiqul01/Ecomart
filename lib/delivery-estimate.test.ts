import { describe, expect, it } from "vitest";
import { addBusinessDays, getDeliveryEstimate, isBusinessDay } from "./delivery-estimate";

// 2026-12-18 is a Friday; 2026-12-21 is the following Monday.
const friday = new Date(2026, 11, 18);
const monday = new Date(2026, 11, 21);

describe("isBusinessDay", () => {
  it("treats Monday–Friday as business days", () => {
    expect(isBusinessDay(monday)).toBe(true);
    expect(isBusinessDay(friday)).toBe(true);
  });

  it("treats Saturday and Sunday as non-business days", () => {
    expect(isBusinessDay(new Date(2026, 11, 19))).toBe(false);
    expect(isBusinessDay(new Date(2026, 11, 20))).toBe(false);
  });
});

describe("addBusinessDays", () => {
  it("skips the weekend when counting forward", () => {
    const result = addBusinessDays(friday, 1);
    expect(result.getFullYear()).toBe(2026);
    expect(result.getMonth()).toBe(11);
    expect(result.getDate()).toBe(21);
  });

  it("counts plain weekdays without skipping", () => {
    const result = addBusinessDays(monday, 2);
    expect(result.getDate()).toBe(23);
  });

  it("crosses month boundaries", () => {
    const result = addBusinessDays(new Date(2026, 11, 31), 1); // Thu 31 Dec -> Fri 1 Jan
    expect(result.getFullYear()).toBe(2027);
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(1);
  });
});

describe("getDeliveryEstimate", () => {
  it("returns a 3–5 business-day window with default options", () => {
    const estimate = getDeliveryEstimate(monday);
    expect(estimate.earliest.getDate()).toBe(24); // Mon + 3 business days
    expect(estimate.latest.getDate()).toBe(28); // Mon + 5 business days, skipping weekend
    expect(estimate.label).toContain("–");
  });

  it("honours custom processing and transit times", () => {
    const estimate = getDeliveryEstimate(monday, {
      processingBusinessDays: 0,
      minTransitBusinessDays: 1,
      maxTransitBusinessDays: 1,
    });
    expect(estimate.earliest.getDate()).toBe(22);
    expect(estimate.latest.getDate()).toBe(22);
  });
});
