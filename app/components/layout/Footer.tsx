import Image from "next/image";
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
      { label: "Return Policy", href: "/policies#returns" },
      { label: "Terms & Conditions", href: "/policies#terms" },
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
          <Link href="/" className="flex items-center" aria-label="Ecomart home">
            <span className="rounded-xl bg-white px-3 py-1.5">
              <Image src="/logo.png" alt="Ecomart — Shop Smart, Live Better" width={1633} height={745} className="h-12 w-auto" />
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
            A leading multi-vendor marketplace for your everyday needs.
          </p>
          <p className="mt-4 text-sm leading-6 text-white/70">
            Support 9am-9pm Bangladesh time:{" "}
            <a href="https://wa.me/8801814634028" target="_blank" rel="noopener noreferrer" className="font-semibold text-white hover:text-[#22c55e] hover:underline">
              WhatsApp +880 1814-634028
            </a>{" "}
            ·{" "}
            <a href="mailto:im.masfiqul@gmail.com" className="font-semibold text-white hover:text-[#22c55e] hover:underline">
              im.masfiqul@gmail.com
            </a>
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
