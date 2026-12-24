import { ShoppingBag } from "lucide-react";
import Link from "next/link";

const columns = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", href: "/" },
      { label: "Shop", href: "/marketplace" },
      { label: "Vendors", href: "/vendors" },
      { label: "Deals", href: "/deals" },
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/support" },
    ],
  },
  {
    title: "Customer Support",
    links: [
      { label: "Help Center", href: "/support" },
      { label: "Track Order", href: "/account/orders" },
      { label: "Return Policy", href: "/policies" },
      { label: "Terms & Conditions", href: "/policies#vendor-terms" },
      { label: "Privacy Policy", href: "/policies#privacy" },
    ],
  },
  {
    title: "For Sellers",
    links: [
      { label: "Become a Seller", href: "/vendor/register" },
      { label: "Seller Guidelines", href: "/policies#vendor-terms" },
      { label: "Partner Program", href: "/vendors" },
      { label: "Seller Login", href: "/vendor/login" },
    ],
  },
];

const socials = [
  { label: "Facebook", glyph: "f" },
  { label: "YouTube", glyph: "▶" },
  { label: "Instagram", glyph: "◎" },
  { label: "X (Twitter)", glyph: "𝕏" },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer aria-label="Footer" className="w-full bg-[#07130c] text-white">
      <div className="mx-auto grid w-full max-w-[1400px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-10">
        <div>
          <Link href="/" className="flex items-center gap-2" aria-label="EcoMarket home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0a9b3c] text-white">
              <ShoppingBag aria-hidden="true" className="h-6 w-6 fill-current" />
            </span>
            <span className="leading-none">
              <span className="block text-2xl font-black tracking-tight">Eco<span className="text-[#22c55e]">Market</span></span>
              <span className="mt-0.5 block text-[10px] font-medium text-white/60">Shop Smart. Live Better.</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
            A leading multi-vendor marketplace for your everyday needs.
          </p>
          <div className="mt-5 flex gap-2.5">
            {socials.map(({ label, glyph }) => (
              <span key={label} role="img" aria-label={`${label} (coming soon)`} title={`${label} — coming soon`} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/85 transition-colors hover:bg-[#0a9b3c] hover:text-white">
                <span aria-hidden="true" className="text-sm font-black">{glyph}</span>
              </span>
            ))}
          </div>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h3 className="text-[15px] font-black">{column.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/70">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="inline-block transition-all duration-300 hover:translate-x-1 hover:text-[#22c55e]">{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-2 px-4 py-4 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>© {year} EcoMarket. All rights reserved.</p>
          <p>English (US) · BDT (৳)</p>
        </div>
      </div>
    </footer>
  );
}
