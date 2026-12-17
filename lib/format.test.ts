import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatRelativeTime } from "@/lib/format";

describe("formatRelativeTime", () => {
  const now = new Date("2026-12-17T12:00:00Z");

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns 'just now' for timestamps under a minute old", () => {
    expect(formatRelativeTime("2026-12-17T11:59:30Z")).toBe("just now");
    expect(formatRelativeTime("2026-12-17T12:00:00Z")).toBe("just now");
  });

  it("returns minutes for timestamps under an hour old", () => {
    expect(formatRelativeTime("2026-12-17T11:59:00Z")).toBe("1 min ago");
    expect(formatRelativeTime("2026-12-17T11:30:00Z")).toBe("30 min ago");
    expect(formatRelativeTime("2026-12-17T11:01:00Z")).toBe("59 min ago");
  });

  it("returns hours for timestamps under a day old", () => {
    expect(formatRelativeTime("2026-12-17T11:00:00Z")).toBe("1h ago");
    expect(formatRelativeTime("2026-12-17T00:30:00Z")).toBe("11h ago");
    expect(formatRelativeTime("2026-12-16T12:01:00Z")).toBe("23h ago");
  });

  it("returns days for older timestamps", () => {
    expect(formatRelativeTime("2026-12-16T12:00:00Z")).toBe("1d ago");
    expect(formatRelativeTime("2026-12-10T12:00:00Z")).toBe("7d ago");
    expect(formatRelativeTime("2026-11-17T12:00:00Z")).toBe("30d ago");
  });
});
