import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare Products",
  description:
    "Compare EcoMarket products side by side by price, rating, availability and vendor.",
  alternates: { canonical: "/compare" },
  openGraph: {
    title: "Compare Products | EcoMarket",
    description:
      "Compare EcoMarket products side by side by price, rating, availability and vendor.",
    type: "website",
    url: "/compare",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compare Products | EcoMarket",
    description:
      "Compare EcoMarket products side by side by price, rating, availability and vendor.",
  },
  // The comparison is built from the visitor's own selection, so there is
  // nothing stable for search engines to index here.
  robots: { index: false, follow: true },
};

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return children;
}
