import Link from "next/link";

const POPULAR_CATEGORIES = [
  { label: "Sustainable Home", href: "/marketplace?category=Eco-Home" },
  { label: "Personal Care", href: "/marketplace?category=Personal%20Care" },
  { label: "Fitness", href: "/marketplace?category=Fitness" },
  { label: "All Products", href: "/marketplace" },
  { label: "Deals", href: "/deals" },
];

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-outline-variant bg-white p-8 text-center shadow-lg">
        <p className="text-6xl font-bold text-primary">404</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground">Page not found</h1>
        <p className="mt-3 text-on-surface-variant">The page you requested does not exist or has moved.</p>
        <form action="/marketplace" role="search" className="mt-6 flex gap-2">
          <label htmlFor="not-found-search" className="sr-only">
            Search products
          </label>
          <input
            id="not-found-search"
            type="search"
            name="search"
            placeholder="Search products…"
            className="min-w-0 flex-1 rounded-full border border-outline-variant px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-container"
          >
            Search
          </button>
        </form>

        <nav aria-label="Popular categories" className="mt-6">
          <p className="text-sm font-semibold text-foreground">Popular categories</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {POPULAR_CATEGORIES.map((category) => (
              <li key={category.href}>
                <Link
                  href={category.href}
                  className="inline-flex rounded-full border border-outline-variant px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-variant"
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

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
