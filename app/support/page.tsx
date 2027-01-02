import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";

export const metadata: Metadata = {
  title: "Help and Support",
  description:
    "Get help with EcoMarket orders, delivery, your account and addresses, or selling on EcoMarket. Contact support on WhatsApp or email, 9am-9pm Bangladesh time.",
  alternates: { canonical: "/support" },
  openGraph: {
    title: "Help and Support | EcoMarket",
    description:
      "Orders, delivery, account and seller help for EcoMarket shoppers and sellers in Bangladesh.",
    type: "website",
    url: "/support",
  },
};

const helpTopics = [
  {
    title: "Orders and delivery",
    description: "Review order status and delivery details from your customer account.",
    href: "/account/orders",
    link: "View your orders",
  },
  {
    title: "Account and addresses",
    description: "Manage your profile, saved addresses, and account preferences.",
    href: "/account/settings",
    link: "Manage your account",
  },
  {
    title: "Selling on EcoMarket",
    description: "Create a seller account to manage products, orders, and your shop.",
    href: "/vendor/register",
    link: "Become a seller",
  },
  {
    title: "Shipping",
    description: "Orders are delivered across Bangladesh; the delivery fee is shown at checkout before you confirm.",
    href: "/policies#shipping",
    link: "Read the shipping policy",
  },
  {
    title: "Returns",
    description: "Damaged, defective or wrong items can be returned at delivery or reported within 7 days.",
    href: "/policies#returns",
    link: "Read the returns policy",
  },
  {
    title: "Payment",
    description: "Cash on Delivery — pay the delivery person after receiving and checking your order.",
    href: "/policies#payment-terms",
    link: "Read the payment terms",
  },
];

export default function SupportPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl grow px-4 py-12 sm:px-6 lg:px-8">
        <header id="contact" className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">EcoMarket Help</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">How can we help?</h1>
          <p className="mt-3 max-w-2xl text-on-surface-variant">
            Find the right place to manage your orders, account, or seller shop.
          </p>
        </header>

        <div className="grid gap-5 md:grid-cols-3">
          {helpTopics.map((topic) => (
            <section key={topic.title} className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground">{topic.title}</h2>
              <p className="mt-2 text-sm leading-6 text-on-surface-variant">{topic.description}</p>
              <Link href={topic.href} className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">
                {topic.link}
              </Link>
            </section>
          ))}
        </div>

        <section id="security" className="mt-10 rounded-2xl border border-outline-variant bg-surface p-6">
          <h2 className="text-lg font-semibold text-foreground">Security and support</h2>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">
            For account security, use a unique password and sign out on shared devices. Contact us
            9am-9pm Bangladesh time:
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="https://wa.me/8801814634028"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              WhatsApp +880 1814-634028
            </a>
            <a
              href="mailto:im.masfiqul@gmail.com"
              className="rounded-full border-2 border-primary px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Email im.masfiqul@gmail.com
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
