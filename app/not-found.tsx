import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-outline-variant bg-white p-8 text-center shadow-lg">
        <p className="text-6xl font-bold text-primary">404</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground">Page not found</h1>
        <p className="mt-3 text-on-surface-variant">The page you requested does not exist or has moved.</p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-container"
        >
          Back to EcoMarket
        </Link>
      </div>
    </main>
  );
}
