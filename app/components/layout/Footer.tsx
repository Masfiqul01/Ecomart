import { Headset, Lock, RefreshCw, Truck } from "lucide-react";
import Link from "next/link";

const shopLinks = [
  { label: "Marketplace", href: "/marketplace" },
  { label: "Groceries", href: "/groceries" },
  { label: "Organic Products", href: "/organic" },
  { label: "Special Offers", href: "/deals" },
  { label: "Compare Products", href: "/compare" },
  { label: "Track Your Order", href: "/account/orders" },
];

const trustItems = [
  { icon: Lock, label: "Secure Payment", href: "/policies" },
  { icon: Truck, label: "Carbon-Neutral Delivery", href: "/policies" },
  { icon: RefreshCw, label: "30-Day Returns", href: "/policies" },
  { icon: Headset, label: "24/7 Eco Support", href: "/support" },
];

const marketplaceLinks = [
  { label: "About Us", href: "/about" },
  { label: "Vendor Terms", href: "/policies#vendor-terms" },
  { label: "Privacy Policy", href: "/policies#privacy" },
  { label: "Customer Support", href: "/support" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer aria-label="Footer" className="w-full border-t border-outline-variant bg-white">
      <div className="mx-auto w-full max-w-7xl px-6 py-10 lg:px-8 2xl:px-12">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between md:gap-12 xl:gap-20">
          <div className="max-w-xs">
            <Link href="/" className="text-xl font-bold text-foreground">
              EcoMarket
            </Link>
            <p className="mt-3 text-sm text-on-surface-variant">
              Our mission is to build a sustainable global marketplace by
              connecting trusted local vendors with conscious shoppers through
              transparency, quality, and ethical commerce.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 md:gap-12 lg:gap-16 xl:gap-20">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Shop</h3>
              <ul className="mt-3 space-y-2 text-sm text-on-surface-variant">
                {shopLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-block transition-all duration-300 ease-out hover:translate-x-1 hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground">Marketplace</h3>
              <ul className="mt-3 space-y-2 text-sm text-on-surface-variant">
                {marketplaceLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-block transition-all duration-300 ease-out hover:translate-x-1 hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground">Follow Us</h3>
              <p className="mt-3 text-sm text-on-surface-variant">Social profiles will be added soon.</p>
            </div>
          </div>
        </div>

        <ul
          aria-label="Shopping with EcoMarket"
          className="mt-10 grid grid-cols-2 gap-4 border-t border-outline-variant pt-6 lg:grid-cols-4"
        >
          {trustItems.map(({ icon: Icon, label, href }) => (
            <li key={label}>
              <Link
                href={href}
                className="flex items-center gap-2 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
              >
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-4 border-t border-outline-variant pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-on-surface-variant">
            © {year} EcoMarket Marketplace. All Rights Reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-on-surface-variant">
            <span>English (US)</span>
            <span>BDT (৳)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
