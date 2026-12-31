/**
 * Countdown rules for cart Undo banners.
 *
 * The banner auto-dismisses so it never lingers, but a shopper
 * reaching for Undo should see how long they have — and hovering or
 * focusing the banner pauses the clock instead of yanking the
 * button away. Pure helpers so the ticking rules are testable
 * without timers.
 */

export const UNDO_BANNER_SECONDS = 10;

/** One second of countdown; paused banners and finished ones hold. */
export function tickUndoCountdown(secondsLeft: number, paused: boolean): number {
  if (paused || secondsLeft <= 0) return Math.max(0, secondsLeft);
  return secondsLeft - 1;
}

/** True once the countdown has run out and the banner should close. */
export function undoCountdownExpired(secondsLeft: number): boolean {
  return secondsLeft <= 0;
}

/** Banner copy naming the live seconds left (or the pause). */
export function undoCountdownLabel(secondsLeft: number, paused: boolean): string {
  if (paused) return "Auto-dismiss paused while you are here.";
  const seconds = Math.max(0, secondsLeft);
  return `This message auto-dismisses in ${seconds} second${seconds === 1 ? "" : "s"}.`;
}

/**
 * Share of the countdown still remaining, 0–100, for a progress bar
 * that shrinks with the label. Clamped so a stray value can never
 * render a bar wider than its track or below empty.
 */
export function undoCountdownProgress(secondsLeft: number): number {
  const clamped = Math.min(UNDO_BANNER_SECONDS, Math.max(0, secondsLeft));
  return Math.round((clamped / UNDO_BANNER_SECONDS) * 100);
}
