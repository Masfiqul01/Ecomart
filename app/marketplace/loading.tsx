export default function MarketplaceLoading() {
  return (
    <main
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      role="status"
      aria-label="Loading marketplace"
    >
      <div className="mb-8" aria-hidden="true">
        <div className="h-4 w-24 animate-pulse rounded-full bg-surface" />
        <div className="mt-3 h-9 w-72 max-w-full animate-pulse rounded-full bg-surface" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-full bg-surface" />
      </div>

      <div className="mb-8 flex flex-wrap gap-2" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-9 w-28 animate-pulse rounded-full bg-surface" />
        ))}
      </div>

      <div
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        aria-hidden="true"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="aspect-square animate-pulse bg-surface" />
            <div className="flex flex-col gap-2 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded-full bg-surface" />
              <div className="h-4 w-1/2 animate-pulse rounded-full bg-surface" />
              <div className="h-5 w-1/3 animate-pulse rounded-full bg-surface" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
