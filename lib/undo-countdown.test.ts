import { describe, expect, it } from "vitest";
import {
  tickUndoCountdown,
  UNDO_BANNER_SECONDS,
  undoCountdownExpired,
  undoCountdownLabel,
  undoCountdownProgress,
} from "./undo-countdown";

describe("undo countdown", () => {
  it("ticks down one second at a time and stops at zero", () => {
    expect(UNDO_BANNER_SECONDS).toBe(10);
    expect(tickUndoCountdown(10, false)).toBe(9);
    expect(tickUndoCountdown(1, false)).toBe(0);
    expect(tickUndoCountdown(0, false)).toBe(0);
  });

  it("holds while paused so undo is never yanked away", () => {
    expect(tickUndoCountdown(7, true)).toBe(7);
    expect(undoCountdownExpired(7)).toBe(false);
    expect(undoCountdownExpired(0)).toBe(true);
  });

  it("labels the live seconds, singular included", () => {
    expect(undoCountdownLabel(10, false)).toBe(
      "This message auto-dismisses in 10 seconds."
    );
    expect(undoCountdownLabel(1, false)).toBe(
      "This message auto-dismisses in 1 second."
    );
    expect(undoCountdownLabel(5, true)).toBe(
      "Auto-dismiss paused while you are here."
    );
  });
  it("reports clamped progress for the shrinking bar", () => {
    expect(undoCountdownProgress(10)).toBe(100);
    expect(undoCountdownProgress(5)).toBe(50);
    expect(undoCountdownProgress(0)).toBe(0);
    expect(undoCountdownProgress(-3)).toBe(0);
    expect(undoCountdownProgress(99)).toBe(100);
  });
});
