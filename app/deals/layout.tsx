import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Flash Deals & Special Offers",
  description:
    "Save on sustainable groceries, eco-home essentials and personal care with EcoMarket flash deals and promo codes from trusted independent vendors.",
  alternates: { canonical: "/deals" },
  openGraph: {
    title: "Flash Deals & Special Offers | EcoMarket",
    description:
      "Save on sustainable groceries, eco-home essentials and personal care with EcoMarket flash deals and promo codes.",
    type: "website",
    url: "/deals",
  },
  twitter: {
    card: "summary_large_image",
    title: "Flash Deals & Special Offers | EcoMarket",
    description:
      "Save on sustainable groceries, eco-home essentials and personal care with EcoMarket flash deals and promo codes.",
  },
};

export default function DealsLayout({ children }: { children: ReactNode }) {
  return children;
}
