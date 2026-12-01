import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";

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

export default function PoliciesPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl grow px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Store information</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Policies and terms</h1>
        <p className="mt-3 rounded-xl border border-secondary-container bg-secondary-container/30 p-4 text-sm leading-6 text-on-surface-variant">
          Store-specific legal and delivery policies have not been configured in this development build. Please
          review and publish approved policies before accepting real customer orders.
        </p>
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
                This policy is awaiting review and publication by the EcoMarket store operator.
              </p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
