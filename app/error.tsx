"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-outline-variant bg-white p-8 text-center shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-error">Something went wrong</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground">We couldn&apos;t load this page</h1>
        <p className="mt-3 text-on-surface-variant">Please try again. Your cart and account data are safe.</p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-container"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
