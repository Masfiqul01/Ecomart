import { describe, expect, it } from "vitest";
import { getStockUrgency } from "./stock-urgency";

describe("getStockUrgency", () => {
  it("reports out of stock at zero and below", () => {
    expect(getStockUrgency(0).level).toBe("out-of-stock");
    expect(getStockUrgency(-2).label).toBe("Out of Stock");
  });

  it("treats three or fewer as critical and urgent", () => {
    expect(getStockUrgency(1)).toEqual({
      level: "critical",
      label: "Only 1 left — order soon",
      urgent: true,
    });
    expect(getStockUrgency(3).label).toBe("Only 3 left — order soon");
  });

  it("treats four to ten as low stock, matching the existing status rule", () => {
    expect(getStockUrgency(4).level).toBe("low");
    expect(getStockUrgency(10).label).toBe("Low Stock — only 10 left");
    expect(getStockUrgency(10).urgent).toBe(false);
  });

  it("reports plain in stock above ten", () => {
    expect(getStockUrgency(11)).toEqual({ level: "in-stock", label: "In Stock", urgent: false });
  });

  it("sanitizes fractional and non-finite stock values", () => {
    expect(getStockUrgency(2.9).label).toBe("Only 2 left — order soon");
    expect(getStockUrgency(Number.NaN).level).toBe("out-of-stock");
  });
});
