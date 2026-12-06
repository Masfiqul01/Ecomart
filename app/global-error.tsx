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
    console.error("Fatal application error", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-white px-6 py-16 font-sans text-slate-900">
        <main className="w-full max-w-lg rounded-3xl border border-slate-200 p-8 text-center shadow-lg">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">EcoMarket</p>
          <h1 className="mt-3 text-3xl font-bold">A temporary problem occurred</h1>
          <p className="mt-3 text-slate-600">Please try again. If the problem continues, contact support.</p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
