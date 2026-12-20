import { describe, expect, it } from "vitest";
import { normalizePromoCode, validatePromoCode } from "./promo";

describe("normalizePromoCode", () => {
  it("trims, uppercases and removes inner spaces", () => {
    expect(normalizePromoCode("  deal 2026 ")).toBe("DEAL2026");
    expect(normalizePromoCode("Deal2026")).toBe("DEAL2026");
  });
});

describe("validatePromoCode", () => {
  it("reports empty input", () => {
    expect(validatePromoCode("", 100)).toEqual({ status: "empty" });
    expect(validatePromoCode("   ", 100)).toEqual({ status: "empty" });
  });

  it("reports unknown codes with the normalized value", () => {
    expect(validatePromoCode("eco2024", 100)).toEqual({ status: "unknown", code: "ECO2024" });
  });

  it("accepts a known code at or above its minimum subtotal", () => {
    const result = validatePromoCode("DEAL2026", 50);
    expect(result.status).toBe("valid");
    if (result.status === "valid") {
      expect(result.promo.code).toBe("DEAL2026");
      expect(result.promo.amountOff).toBe(5);
    }
    expect(validatePromoCode(" deal2026 ", 120).status).toBe("valid");
  });

  it("reports how much more is needed below the minimum", () => {
    const result = validatePromoCode("DEAL2026", 32.5);
    expect(result.status).toBe("below-minimum");
    if (result.status === "below-minimum") {
      expect(result.amountShort).toBeCloseTo(17.5);
      expect(result.promo.minSubtotal).toBe(50);
    }
  });

  it("treats invalid subtotals as zero", () => {
    expect(validatePromoCode("DEAL2026", Number.NaN).status).toBe("below-minimum");
    expect(validatePromoCode("DEAL2026", -10).status).toBe("below-minimum");
  });
});
