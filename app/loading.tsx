export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="flex items-center gap-3 text-sm font-medium text-on-surface-variant" role="status">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-outline-variant border-t-primary" />
        Loading EcoMarket...
      </div>
    </main>
  );
}
