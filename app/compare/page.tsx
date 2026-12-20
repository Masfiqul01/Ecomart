import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import { ComparePageClient } from "./ComparePageClient";

export default function ComparePage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">EcoMarket</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
            Compare products
          </h1>
          <p className="mt-2 max-w-2xl text-on-surface-variant">
            See prices, ratings and availability side by side before you decide.
          </p>
        </header>

        <ComparePageClient />
      </main>
      <Footer />
    </>
  );
}
