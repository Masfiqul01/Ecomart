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
        <AuthProvider>
          <VendorAuthProvider>
            <CartProvider>
              <WishlistProvider>
                <VendorProvider>{children}</VendorProvider>
              </WishlistProvider>
            </CartProvider>
          </VendorAuthProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
