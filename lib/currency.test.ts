import { describe, expect, it } from "vitest";
import { formatBDT } from "./currency";

describe("formatBDT", () => {
  it("renders taka with two decimals and en-BD grouping", () => {
    expect(formatBDT(50)).toBe("৳50.00");
    expect(formatBDT(1234.5)).toBe("৳1,234.50");
    expect(formatBDT(1234567.891)).toBe("৳1,234,567.89");
  });

  it("keeps the sign outside the symbol and never renders NaN", () => {
    expect(formatBDT(-5)).toBe("-৳5.00");
    expect(formatBDT(Number.NaN)).toBe("৳0.00");
    expect(formatBDT(Number.POSITIVE_INFINITY)).toBe("৳0.00");
  });
});
