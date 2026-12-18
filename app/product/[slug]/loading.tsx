export default function ProductLoading() {
  return (
    <main
      className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-4 py-8 sm:px-6 lg:grid-cols-2"
      role="status"
      aria-label="Loading product"
    >
      <div className="flex flex-col gap-4" aria-hidden="true">
        <div className="aspect-square animate-pulse rounded-2xl bg-surface" />
        <div className="flex gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-16 w-16 animate-pulse rounded-xl bg-surface" />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4" aria-hidden="true">
        <div className="h-6 w-1/3 animate-pulse rounded-full bg-surface" />
        <div className="h-9 w-2/3 animate-pulse rounded-full bg-surface" />
        <div className="h-5 w-1/4 animate-pulse rounded-full bg-surface" />
        <div className="h-8 w-1/3 animate-pulse rounded-full bg-surface" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-surface" />
        <div className="h-12 w-full animate-pulse rounded-full bg-surface" />
        <div className="h-12 w-full animate-pulse rounded-full bg-surface" />
      </div>
    </main>
  );
}
