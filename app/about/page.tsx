import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";

export const metadata: Metadata = {
  title: "About EcoMarket",
  description:
    "EcoMarket brings shoppers and independent sellers together around thoughtfully made products, transparent sourcing, and more sustainable choices.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About EcoMarket",
    description:
      "Conscious commerce for a better planet — shoppers and independent sellers around thoughtfully made, sustainable products.",
    type: "website",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl grow px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">About EcoMarket</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
          Conscious commerce for a better planet.
        </h1>
        <p className="mt-5 text-lg leading-8 text-on-surface-variant">
          EcoMarket brings shoppers and independent sellers together around thoughtfully made products, transparent
          sourcing, and more sustainable choices.
        </p>
        <Link
          href="/marketplace"
          className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-on-surface-variant"
        >
          Explore the marketplace
        </Link>
      </main>
      <Footer />
    </>
  );
}
