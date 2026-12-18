"use client";

import { useEffect } from "react";
import Link from "next/link";

type SegmentErrorProps = {
  error: Error & { digest?: string };
  retry?: () => void;
  reset?: () => void;
  title: string;
  description: string;
  homeHref: string;
  homeLabel: string;
};

export function SegmentError({
  error,
  retry,
  reset,
  title,
  description,
  homeHref,
  homeLabel,
}: SegmentErrorProps) {
  useEffect(() => {
    console.error("Segment error", error);
  }, [error]);

  const handleRetry = () => {
    if (retry) retry();
    else reset?.();
  };

  return (
    <div className="flex min-h-[50vh] items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-outline-variant bg-white p-8 text-center shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-error">Something went wrong</p>
        <h2 className="mt-3 text-2xl font-bold text-foreground">{title}</h2>
        <p className="mt-3 text-on-surface-variant">{description}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-container"
          >
            Try again
          </button>
          <Link
            href={homeHref}
            className="rounded-full border border-outline-variant px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-variant"
          >
            {homeLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
