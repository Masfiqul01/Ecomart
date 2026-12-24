"use client";

import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { useVendorAuth } from "@/app/context/VendorAuthContext";
import { VendorSidebar } from "./VendorSidebar";
import { VendorNotificationBell } from "./VendorNotificationBell";

type VendorPageShellProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
};

/** Shared vendor-area chrome (sidebar + sticky header) matching the
 * dashboard/promotions/inventory pages, for newer vendor pages. */
export function VendorPageShell({ title, subtitle, actions, children }: VendorPageShellProps) {
  const { vendor } = useVendorAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const initials = (vendor?.businessName ?? "Vendor")
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <VendorSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex w-full items-center justify-between gap-4 border-b border-outline-variant bg-surface/80 px-4 py-4 shadow-md backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setIsSidebarOpen(true)}
              className="text-on-surface-variant lg:hidden"
            >
              <Menu aria-hidden="true" className="h-6 w-6" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-foreground sm:text-xl">{title}</h1>
              {subtitle && <p className="text-sm text-on-surface-variant">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-6">
            {actions}
            <VendorNotificationBell />
            <div className="flex items-center gap-3 border-l border-outline-variant pl-3 sm:pl-6">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-foreground">{vendor?.businessName}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Premium Vendor
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-primary-container bg-secondary-container text-sm font-bold text-on-secondary-container">
                {vendor?.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={vendor.avatar} alt={vendor.businessName} className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
              </div>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[1400px] space-y-6 p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
