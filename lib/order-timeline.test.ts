import { describe, expect, it } from "vitest";
import { getOrderTimeline } from "./order-timeline";

describe("getOrderTimeline", () => {
  it("marks the first step current for a pending order", () => {
    const timeline = getOrderTimeline("pending");
    expect(timeline.exception).toBeNull();
    expect(timeline.steps.map((step) => step.state)).toEqual([
      "current",
      "upcoming",
      "upcoming",
      "upcoming",
    ]);
  });

  it("completes earlier steps for a shipped order", () => {
    const timeline = getOrderTimeline("shipped");
    expect(timeline.steps.map((step) => step.state)).toEqual([
      "complete",
      "complete",
      "current",
      "upcoming",
    ]);
    expect(timeline.steps[2].label).toBe("In transit");
  });

  it("marks every step complete once delivered", () => {
    const timeline = getOrderTimeline("delivered");
    expect(timeline.steps.every((step) => step.state === "complete")).toBe(true);
  });

  it("reports cancelled orders as an exception, not progress", () => {
    const timeline = getOrderTimeline("cancelled");
    expect(timeline.exception?.label).toBe("Order cancelled");
    expect(timeline.steps.every((step) => step.state === "upcoming")).toBe(true);
  });

  it("reports refunds and returns as exceptions", () => {
    expect(getOrderTimeline("refunded").exception?.label).toBe("Order refunded");
    expect(getOrderTimeline("return_requested").exception?.label).toBe("Return requested");
    expect(getOrderTimeline("returned").exception?.label).toBe("Order returned");
  });
});
