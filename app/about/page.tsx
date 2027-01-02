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

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {[
            {
              title: "Shop independent sellers",
              text: "Browse products from independent vendors and compare prices side by side.",
              href: "/vendors",
              link: "Meet the vendors",
            },
            {
              title: "Save with flash deals",
              text: "Discounted groceries, eco-home essentials and personal care, with live stock counts.",
              href: "/deals",
              link: "See today's deals",
            },
            {
              title: "Cash on Delivery",
              text: "Pay after receiving and checking your order, delivered across Bangladesh.",
              href: "/policies#payment-terms",
              link: "How payment works",
            },
          ].map((card) => (
            <section key={card.title} className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground">{card.title}</h2>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">{card.text}</p>
              <Link
                href={card.href}
                className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
              >
                {card.link}
              </Link>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
