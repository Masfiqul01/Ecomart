"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Heart, LayoutGrid, Menu, Scale, ShoppingBag, ShoppingCart, UserCircle, X } from "lucide-react";
import { AccountTypeModal } from "@/app/components/account/AccountTypeModal";
import { NotificationBell } from "@/app/components/NotificationBell";
import { SearchBox } from "@/app/components/SearchBox";
import { useAuth } from "@/app/context/AuthContext";
import { useVendorAuth } from "@/app/context/VendorAuthContext";
import { useCart } from "@/app/context/CartContext";
import { useWishlist } from "@/app/context/WishlistContext";
import {
  getCompareIds,
  getServerCompareIds,
  subscribeToCompareList,
} from "@/services/compare.service";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/marketplace" },
  { label: "Vendors", href: "/vendors" },
  { label: "Deals", href: "/deals" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/support" },
];

const categoryLinks = [
  { label: "All Products", href: "/marketplace" },
  { label: "Organic", href: "/organic" },
  { label: "Electronics", href: "/electronics" },
  { label: "Groceries", href: "/groceries" },
  { label: "Fresh Produce", href: "/marketplace?category=Fresh%20Produce" },
  { label: "Eco-Home", href: "/marketplace?category=Eco-Home" },
  { label: "Personal Care", href: "/marketplace?category=Personal%20Care" },
  { label: "Collections", href: "/collections" },
  { label: "Compare Products", href: "/compare" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { productIds } = useWishlist();
  const compareIds = useSyncExternalStore(
    subscribeToCompareList,
    getCompareIds,
    getServerCompareIds
  );
  const { user } = useAuth();
  const { vendor } = useVendorAuth();

  useEffect(() => {
    if (!mobileMenuOpen && !categoriesOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMobileMenuOpen(false);
        setCategoriesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [mobileMenuOpen, categoriesOpen]);

  const accountHref = user ? "/account" : vendor ? "/vendor/dashboard" : null;

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-50 w-full bg-white shadow-[0_2px_18px_rgba(8,80,35,0.08)]">
        {/* Top promo bar — OrmiMart reference */}
        <div className="bg-[#063d1e] text-white">
          <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-4 py-1.5 text-[11px] font-medium sm:px-6 lg:px-10">
            <Link href="/deals" className="truncate hover:text-[#b9f3c8]">🎁 Get ৳5 OFF on orders over ৳50 — Use Code: DEAL2026</Link>
            <nav aria-label="Utility" className="hidden shrink-0 items-center gap-2 text-white/90 sm:flex">
              <Link href="/support" className="hover:text-white">Help</Link><span aria-hidden="true">|</span>
              <Link href="/account/orders" className="hover:text-white">Track Order</Link><span aria-hidden="true">|</span>
              <Link href="/vendor/register" className="hover:text-white">Become a Seller →</Link>
            </nav>
          </div>
        </div>

        {/* Main header row */}
        <div className="mx-auto flex w-full max-w-[1400px] items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6 lg:px-10">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="EcoMarket home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0a9b3c] text-white shadow-md shadow-green-600/25">
              <ShoppingBag aria-hidden="true" className="h-6 w-6 fill-current" />
            </span>
            <span className="leading-none">
              <span className="block text-[22px] font-black tracking-tight text-[#123524] sm:text-2xl">Eco<span className="text-[#0a9b3c]">Market</span></span>
              <span className="mt-0.5 hidden text-[10px] font-medium text-[#5b6b60] sm:block">Shop Smart. Live Better.</span>
            </span>
          </Link>

          <SearchBox
            className="relative hidden min-w-0 flex-1 md:block"
            inputClassName="h-11 w-full rounded-lg border border-[#d7e5da] bg-[#fbfdfb] py-2 pl-4 pr-14 text-sm outline-none transition-all placeholder:text-[#8a978d] focus:border-[#0a9b3c] focus:ring-2 focus:ring-green-100"
          />

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
            {accountHref ? (
              <Link href={accountHref} className="hidden items-center gap-2 text-[#123524] transition-colors hover:text-[#0a9b3c] lg:flex" aria-label="Account">
                {(user?.avatar ?? vendor?.avatar) ? (
                  <Image src={(user?.avatar ?? vendor?.avatar) as string} alt={user?.name ?? vendor?.businessName ?? "Account avatar"} width={28} height={28} sizes="28px" className="h-7 w-7 rounded-full object-cover" />
                ) : (
                  <UserCircle aria-hidden="true" className="h-7 w-7" />
                )}
                <span className="text-xs font-semibold leading-tight">Account<span className="block max-w-[90px] truncate font-medium text-[#5b6b60]">{user?.name ?? vendor?.businessName}</span></span>
              </Link>
            ) : (
              <button type="button" onClick={() => setAccountModalOpen(true)} className="hidden items-center gap-2 text-[#123524] transition-colors hover:text-[#0a9b3c] lg:flex" aria-label="Login or register">
                <UserCircle aria-hidden="true" className="h-7 w-7" />
                <span className="text-left text-xs font-semibold leading-tight">Login<span className="block font-medium text-[#5b6b60]">Register</span></span>
              </button>
            )}

            <Link href="/account/wishlist" aria-label={productIds.size > 0 ? `Wishlist, ${productIds.size} items` : "Wishlist"} className="relative p-1.5 text-[#123524] transition-all hover:text-[#0a9b3c] active:scale-90 sm:p-2">
              <Heart aria-hidden="true" className="h-6 w-6" />
              {productIds.size > 0 && <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0a9b3c] px-1 text-[10px] font-bold leading-none text-white">{productIds.size > 99 ? "99+" : productIds.size}</span>}
            </Link>

            <Link href="/compare" aria-label={compareIds.length > 0 ? `Compare products, ${compareIds.length} selected` : "Compare products"} className="relative p-1.5 text-[#123524] transition-all hover:text-[#0a9b3c] active:scale-90 sm:p-2">
              <Scale aria-hidden="true" className="h-6 w-6" />
              {compareIds.length > 0 && <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0a9b3c] px-1 text-[10px] font-bold leading-none text-white">{compareIds.length}</span>}
            </Link>

            <NotificationBell />

            <Link href="/cart" aria-label={itemCount > 0 ? `Shopping cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "Shopping cart"} className="relative p-1.5 text-[#123524] transition-all hover:text-[#0a9b3c] active:scale-90 sm:p-2">
              <ShoppingCart aria-hidden="true" className="h-6 w-6" />
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0a9b3c] px-1 text-[10px] font-bold leading-none text-white">{itemCount > 99 ? "99+" : itemCount}</span>
            </Link>

            <button type="button" aria-label={mobileMenuOpen ? "Close menu" : "Open menu"} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu" onClick={() => setMobileMenuOpen((open) => !open)} className="p-1.5 text-[#123524] active:scale-90 sm:p-2 md:hidden">
              {mobileMenuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Category + nav row */}
        <div className="hidden border-t border-[#eef3ee] md:block">
          <div className="relative mx-auto flex w-full max-w-[1400px] items-center gap-8 px-4 sm:px-6 lg:px-10">
            <button type="button" aria-expanded={categoriesOpen} aria-controls="categories-menu" onClick={() => setCategoriesOpen((open) => !open)} className="my-1.5 inline-flex items-center gap-2 rounded-md bg-[#0a9b3c] px-4 py-2 text-sm font-bold text-white shadow-sm shadow-green-600/25 transition-colors hover:bg-[#078233]">
              <LayoutGrid aria-hidden="true" className="h-4 w-4" /> All Categories <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${categoriesOpen ? "rotate-180" : ""}`} />
            </button>
            <nav aria-label="Main" className="flex items-center gap-7 text-sm font-semibold text-[#24352a]">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link key={link.label} href={link.href} aria-current={isActive ? "page" : undefined} className={isActive ? "border-b-[3px] border-[#0a9b3c] py-2.5 text-[#0a9b3c]" : "py-2.5 transition-colors hover:text-[#0a9b3c]"}>
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            {categoriesOpen && (
              <div id="categories-menu" className="absolute left-4 top-full z-50 w-60 overflow-hidden rounded-b-xl border border-[#e2eee4] bg-white py-2 shadow-xl sm:left-6 lg:left-10">
                {categoryLinks.map((link) => (
                  <Link key={link.label} href={link.href} onClick={() => setCategoriesOpen(false)} className="block px-4 py-2 text-sm font-medium text-[#24352a] transition-colors hover:bg-[#eef9f0] hover:text-[#078233]">
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="mobile-menu" className="w-full border-t border-[#eef3ee] bg-white px-4 py-4 md:hidden">
            <SearchBox className="relative mb-4" inputClassName="h-11 w-full rounded-lg border border-[#d7e5da] py-2 pl-4 pr-12 text-sm outline-none focus:border-[#0a9b3c] focus:ring-2 focus:ring-green-100" onNavigate={() => setMobileMenuOpen(false)} />
            <nav aria-label="Main" className="flex flex-col text-[15px] font-semibold text-[#24352a]">
              {navLinks.map((link) => (
                <Link key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} aria-current={pathname === link.href ? "page" : undefined} className={`border-b border-[#f0f4f0] py-2.5 ${pathname === link.href ? "text-[#0a9b3c]" : ""}`}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <p className="mb-1 mt-4 text-xs font-black uppercase tracking-wider text-[#078233]">All Categories</p>
            <div className="grid grid-cols-2 gap-x-4">
              {categoryLinks.map((link) => (
                <Link key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="py-1.5 text-sm text-[#43544a]">{link.label}</Link>
              ))}
            </div>
            {!accountHref && (
              <button type="button" onClick={() => { setMobileMenuOpen(false); setAccountModalOpen(true); }} className="mt-4 w-full rounded-lg bg-[#0a9b3c] py-2.5 text-sm font-bold text-white">Login / Register</button>
            )}
          </div>
        )}
      </header>
      <AccountTypeModal open={accountModalOpen} onClose={() => setAccountModalOpen(false)} />
    </>
  );
}
