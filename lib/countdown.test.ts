import { describe, expect, it } from "vitest";
import { formatCountdownPart, splitCountdown } from "./countdown";

describe("splitCountdown", () => {
  it("splits seconds into hours, minutes and seconds", () => {
    expect(splitCountdown(5 * 3600 + 30 * 60 + 12)).toEqual({
      hours: 5,
      minutes: 30,
      seconds: 12,
      isExpired: false,
    });
  });

  it("marks zero as expired", () => {
    expect(splitCountdown(0)).toEqual({ hours: 0, minutes: 0, seconds: 0, isExpired: true });
  });

  it("treats negative and non-finite values as expired", () => {
    expect(splitCountdown(-5).isExpired).toBe(true);
    expect(splitCountdown(Number.NaN).isExpired).toBe(true);
  });

  it("floors fractional seconds", () => {
    expect(splitCountdown(61.9)).toEqual({ hours: 0, minutes: 1, seconds: 1, isExpired: false });
  });
});

describe("formatCountdownPart", () => {
  it("zero-pads single digits", () => {
    expect(formatCountdownPart(3)).toBe("03");
    expect(formatCountdownPart(0)).toBe("00");
  });

  it("leaves two-digit values unchanged", () => {
    expect(formatCountdownPart(42)).toBe("42");
  });
});
