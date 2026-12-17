import type { Metadata } from "next";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { VendorAuthProvider } from "./context/VendorAuthContext";
import { VendorProvider } from "./context/VendorContext";
import { WishlistProvider } from "./context/WishlistContext";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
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
                </VendorProvider>
              </WishlistProvider>
            </CartProvider>
          </VendorAuthProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
