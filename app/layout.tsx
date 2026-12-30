import type { Metadata } from "next";
import Script from "next/script";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { VendorAuthProvider } from "./context/VendorAuthContext";
import { VendorProvider } from "./context/VendorContext";
import { WishlistProvider } from "./context/WishlistContext";
import { CompareTray } from "./components/products/CompareTray";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "EcoMarket | Sustainable Marketplace",
    template: "%s | EcoMarket",
  },
  description: "Shop sustainable products from trusted independent sellers on EcoMarket.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "EcoMarket | Sustainable Marketplace",
    description: "Shop sustainable products from trusted independent sellers on EcoMarket.",
    type: "website",
    siteName: "EcoMarket",
    url: "/",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "EcoMarket — Sustainable Marketplace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EcoMarket | Sustainable Marketplace",
    description: "Shop sustainable products from trusted independent sellers on EcoMarket.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                name: "EcoMarket",
                url: getSiteUrl(),
                logo: `${getSiteUrl()}/og-image.png`,
                description: "Shop sustainable products from trusted independent sellers on EcoMarket.",
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "EcoMarket",
                url: getSiteUrl(),
                potentialAction: {
                  "@type": "SearchAction",
                  target: {
                    "@type": "EntryPoint",
                    urlTemplate: `${getSiteUrl()}/marketplace?search={search_term_string}`,
                  },
                  "query-input": "required name=search_term_string",
                },
              },
            ]),
          }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-emerald-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <AuthProvider>
          <VendorAuthProvider>
            <CartProvider>
              <WishlistProvider>
                <VendorProvider>
                  <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
                    {children}
                  </div>
                  <CompareTray />
                </VendorProvider>
              </WishlistProvider>
            </CartProvider>
          </VendorAuthProvider>
        </AuthProvider>
        {/* OrmiTech chat widget */}
        <Script
          src="https://api.ormitechit.com/api/v1/public/chat/widget.js"
          data-widget-id="wk_A5_FPK7ebPcwse7cXhJ5jEPl"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
