"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingCart, UserCircle, X } from "lucide-react";
import { AccountTypeModal } from "@/app/components/account/AccountTypeModal";
import { NotificationBell } from "@/app/components/NotificationBell";
import { useAuth } from "@/app/context/AuthContext";
import { useVendorAuth } from "@/app/context/VendorAuthContext";
import { useCart } from "@/app/context/CartContext";

const navLinks = [
  { label: "Shop", href: "/" },
  { label: "Organic", href: "/organic" },
  { label: "Electronics", href: "/electronics" },
  { label: "Groceries", href: "/groceries" },
  { label: "Deals", href: "/deals" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { user } = useAuth();
  const { vendor } = useVendorAuth();

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [mobileMenuOpen]);

  return (
    <>
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full bg-surface shadow-[0px_12px_32px_rgba(0,0,0,0.12)]"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8 2xl:px-12">
        <div className="flex min-w-0 items-center gap-8 lg:gap-10 xl:gap-14">
          <Link
            href="/"
            className="shrink-0 text-xl font-bold leading-none text-primary sm:text-2xl sm:leading-tight md:text-[32px] md:leading-10"
          >
            EcoMarket
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-5 text-base md:flex lg:gap-6 xl:gap-8">
            {navLinks.map((link) => {
              const isActive = link.href !== "#" && pathname === link.href;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "border-b-2 border-primary pb-1 font-semibold text-primary"
                      : "text-on-surface-variant transition-colors hover:text-primary"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-4 lg:gap-6 xl:gap-8">
          <form action="/marketplace" role="search" className="relative hidden lg:block">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant"
            />
            <input
              type="search"
              name="search"
              aria-label="Search marketplace"
              placeholder="Search marketplace..."
              className="w-64 rounded-full border border-outline-variant py-2 pl-10 pr-4 outline-none transition-all focus:border-primary focus:ring-2 focus:ring-secondary-container xl:w-80 2xl:w-96"
            />
          </form>

          <div className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/cart"
              aria-label={itemCount > 0 ? `Shopping cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "Shopping cart"}
              className="relative p-1.5 text-on-surface-variant transition-transform hover:text-primary active:scale-90 sm:p-2"
            >
              <ShoppingCart aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
              {itemCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </Link>
            <NotificationBell />
            {user || vendor ? (
              <Link
                href={user ? "/account" : "/vendor/dashboard"}
                aria-label="Account"
                className="p-1.5 text-on-surface-variant transition-transform hover:text-primary active:scale-90 sm:p-2"
              >
                {(user?.avatar ?? vendor?.avatar) ? (
                  <Image
                    src={(user?.avatar ?? vendor?.avatar) as string}
                    alt={user?.name ?? vendor?.businessName ?? "Account avatar"}
                    width={24}
                    height={24}
                    className="h-5 w-5 rounded-full object-cover sm:h-6 sm:w-6"
                  />
                ) : (
                  <UserCircle aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
                )}
              </Link>
            ) : (
              <button
                type="button"
                aria-label="Account"
                onClick={() => setAccountModalOpen(true)}
                className="p-1.5 text-on-surface-variant transition-transform hover:text-primary active:scale-90 sm:p-2"
              >
                <UserCircle aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            )}
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="p-1.5 text-on-surface-variant transition-transform hover:text-primary active:scale-90 sm:p-2 md:hidden"
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
              ) : (
                <Menu aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="w-full border-t border-outline-variant bg-surface px-6 py-4 md:hidden"
        >
          <form action="/marketplace" role="search" className="relative mb-4">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant"
            />
            <input
              type="search"
              name="search"
              aria-label="Search marketplace"
              placeholder="Search marketplace..."
              className="w-full rounded-full border border-outline-variant py-2 pl-10 pr-4 outline-none transition-all focus:border-primary focus:ring-2 focus:ring-secondary-container"
            />
          </form>

          <nav aria-label="Main" className="flex flex-col gap-4 text-base">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={link.href !== "#" && pathname === link.href ? "page" : undefined}
                className={
                  link.href !== "#" && pathname === link.href
                    ? "font-semibold text-primary"
                    : "text-on-surface-variant transition-colors hover:text-primary"
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
    <AccountTypeModal open={accountModalOpen} onClose={() => setAccountModalOpen(false)} />
    </>
  );
}
