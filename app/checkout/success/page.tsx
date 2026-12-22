import type { Metadata } from "next";
import { CheckCircle2, PackageSearch, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { CheckoutFooter } from "@/app/components/checkout/CheckoutFooter";
import { CheckoutHeader } from "@/app/components/checkout/CheckoutHeader";

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Your EcoMarket order has been placed successfully.",
  robots: { index: false, follow: false },
};

type OrderSuccessPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function OrderSuccessPage({ searchParams }: OrderSuccessPageProps) {
  const params = await searchParams;
  const rawOrder = params.order;
  const orderNumber = Array.isArray(rawOrder) ? rawOrder[0] : rawOrder;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <CheckoutHeader />
      <main className="mx-auto flex w-full max-w-3xl grow items-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-2xl border border-outline-variant bg-white px-6 py-14 text-center shadow-[0px_2px_12px_rgba(0,0,0,0.04)] sm:px-12">
          <div
            aria-hidden="true"
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-secondary-container"
          >
            <CheckCircle2 className="h-10 w-10 text-primary" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-foreground">Order confirmed</h1>
          <p className="mx-auto mt-3 max-w-md text-on-surface-variant">
            Thank you for shopping with EcoMarket. Your order is being prepared and you can follow
            its progress from your account.
          </p>
          {orderNumber && (
            <p className="mt-5 inline-block rounded-full bg-surface px-4 py-2 text-sm font-semibold text-foreground">
              Order number: <span className="text-primary">{orderNumber}</span>
            </p>
          )}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/account/orders"
              className="flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <PackageSearch aria-hidden="true" className="h-4 w-4" />
              Track your order
            </Link>
            <Link
              href="/marketplace"
              className="flex items-center justify-center gap-2 rounded-full border-2 border-primary px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-secondary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ShoppingBag aria-hidden="true" className="h-4 w-4" />
              Continue shopping
            </Link>
          </div>
        </div>
      </main>
      <CheckoutFooter />
    </div>
  );
}
