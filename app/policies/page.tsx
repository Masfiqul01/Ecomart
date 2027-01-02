import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";

export const metadata: Metadata = {
  title: "Policies and Terms",
  description:
    "EcoMarket privacy, terms, vendor guidelines, shipping, returns, payment terms, environmental impact and compliance. Cash on Delivery across Bangladesh.",
  alternates: { canonical: "/policies" },
  openGraph: {
    title: "Policies and Terms | EcoMarket",
    description:
      "Shipping, returns, Cash on Delivery payment terms and seller guidelines for EcoMarket.",
    type: "website",
    url: "/policies",
  },
};

const policySections = [
  ["privacy", "Privacy Policy"],
  ["terms", "Terms of Service"],
  ["vendor-terms", "Vendor Terms and Guidelines"],
  ["shipping", "Shipping Policy"],
  ["returns", "Returns"],
  ["payment-terms", "Payment Terms"],
  ["impact", "Environmental Impact"],
  ["compliance", "Compliance"],
] as const;

const policyText: Record<string,string> = {"privacy": "We collect only order, account and delivery information needed to fulfil orders. We never sell personal data.", "terms": "By ordering you agree to provide correct delivery information and pay cash on delivery. Prices and stock are confirmed at order placement.", "vendor-terms": "Sellers must list accurate products, prices and stock, dispatch on time and honour returns for damaged or wrong items.", "shipping": "Orders are delivered across Bangladesh. Delivery fee is shown at checkout before you confirm.", "returns": "Damaged, defective or wrong items can be returned at delivery or reported within 7 days for replacement or refund.", "payment-terms": "We accept Cash on Delivery. Pay the delivery person after receiving and checking your order. No online payment is required.", "impact": "We encourage eco-friendly products and minimal packaging from our sellers.", "compliance": "Sellers are responsible for lawful products, accurate labelling and applicable taxes."};
export default function PoliciesPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl grow px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Store information</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Policies and terms</h1>
<p className="mt-3 text-sm leading-6 text-on-surface-variant">Cash on Delivery available across Bangladesh. Inspect your product at delivery.</p>
        <nav aria-label="Policy sections" className="mt-6 flex flex-wrap gap-2">
          {policySections.map(([id, title]) => (
            <Link
              key={id}
              href={`#${id}`}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm hover:underline"
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="mt-8 space-y-4">
          {policySections.map(([id, title]) => (
            <section key={id} id={id} className="scroll-mt-24 rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                {policyText[id]}
              </p>
            </section>
          ))}
        </div>
        <section className="mt-8 rounded-2xl border border-outline-variant bg-surface p-6">
          <h2 className="text-lg font-semibold text-foreground">Questions about a policy?</h2>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">
            Our support team can explain shipping, returns and payment terms for your order,
            9am-9pm Bangladesh time.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/support"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Contact support
            </Link>
            <Link
              href="#privacy"
              className="rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Back to policy list
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
