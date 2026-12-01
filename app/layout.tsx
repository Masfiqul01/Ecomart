import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { VendorAuthProvider } from "./context/VendorAuthContext";
import { VendorProvider } from "./context/VendorContext";
import { WishlistProvider } from "./context/WishlistContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "EcoMarket | Sustainable Marketplace",
    template: "%s | EcoMarket",
  },
  description: "Shop sustainable products from trusted independent sellers on EcoMarket.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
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
