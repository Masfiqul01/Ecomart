"use client";

import { useEffect, useState } from "react";

import { formatCountdownPart, splitCountdown } from "@/lib/countdown";

const INITIAL_SECONDS = 5 * 3600 + 30 * 60;

export function CountdownTimer() {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const { hours, minutes, seconds, isExpired } = splitCountdown(secondsLeft);

  if (isExpired) {
    return (
      <div className="flex flex-col gap-1 rounded-2xl border border-outline-variant bg-white p-4 shadow-md" role="status">
        <span className="text-sm font-semibold text-error">This flash deal has ended.</span>
        <span className="text-xs text-on-surface-variant">Check back soon for the next round of deals.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-outline-variant bg-white p-4 shadow-md">
      <span className="text-sm text-on-surface-variant">Ends in:</span>
      <div className="flex gap-3 text-2xl font-bold text-error" aria-live="polite">
        <div className="flex flex-col items-center">
          {formatCountdownPart(hours)}
          <span className="text-[10px] font-normal uppercase">h</span>
        </div>
        <span>:</span>
        <div className="flex flex-col items-center">
          {formatCountdownPart(minutes)}
          <span className="text-[10px] font-normal uppercase">m</span>
        </div>
        <span>:</span>
        <div className="flex flex-col items-center">
          {formatCountdownPart(seconds)}
          <span className="text-[10px] font-normal uppercase">s</span>
        </div>
      </div>
    </div>
  );
}
