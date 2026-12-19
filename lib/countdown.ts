/**
 * Pure helpers for the flash-deal countdown timer.
 */

export type CountdownParts = {
  hours: number;
  minutes: number;
  seconds: number;
  /** True once the countdown has reached zero. */
  isExpired: boolean;
};

export function splitCountdown(totalSeconds: number): CountdownParts {
  const safeSeconds =
    Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return { hours, minutes, seconds, isExpired: safeSeconds <= 0 };
}

export function formatCountdownPart(value: number): string {
  return value.toString().padStart(2, "0");
}
