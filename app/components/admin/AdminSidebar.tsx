"use client";

import Link from "next/link";
import {
  BarChart3, Boxes, ClipboardList, Leaf, LifeBuoy, Search, Settings,
  ShieldCheck, Store, TrendingUp, Users,
} from "lucide-react";

export type AdminTab = "overview" | "orders" | "vendors" | "products" | "users";

const mainItems: { label: string; tab: AdminTab; icon: typeof BarChart3 }[] = [
  { label: "Dashboard", tab: "overview", icon: BarChart3 },
  { label: "Orders", tab: "orders", icon: ClipboardList },
  { label: "Vendors", tab: "vendors", icon: Store },
  { label: "Products", tab: "products", icon: Boxes },
  { label: "Users", tab: "users", icon: Users },
];

export function AdminSidebar({
  tab,
  query,
  onQuery,
  pendingCount,
  vendorPendingCount,
  adminName,
  adminEmail,
}: {
  tab: AdminTab;
  query: string;
  onQuery: (value: string) => void;
  pendingCount: number;
  vendorPendingCount: number;
  adminName: string;
  adminEmail: string;
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[228px] flex-col border-r border-[#1b241c] bg-[#060806] px-3.5 py-5 lg:flex">
      <Link href="/" className="flex items-center gap-2.5 px-1.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#57b368] to-[#0d631b] text-white shadow-[0_6px_18px_rgba(46,125,50,.45)]">
          <Leaf className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-[17px] font-bold leading-tight text-white">EcoMart</span>
          <span className="block text-[11px] leading-tight text-[#8b968c]">Admin Panel</span>
        </span>
      </Link>

      <label className="mt-6 flex items-center gap-2 rounded-[10px] border border-[#232d24] bg-[#0c100d] px-3 py-2.5 text-[#8b968c] focus-within:border-[#2e7d32]">
        <Search className="h-4 w-4 shrink-0" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search..."
          aria-label="Search admin records"
          className="w-full bg-transparent text-[13px] text-white outline-none placeholder:text-[#7d887e]"
        />
        <kbd className="shrink-0 text-[11px] text-[#7d887e]">⌘K</kbd>
      </label>

      <p className="mt-6 px-2 text-[10px] font-semibold tracking-[0.14em] text-[#778276]">MAIN MENU</p>
      <nav className="mt-2 space-y-1" aria-label="Admin">
        {mainItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.tab;
          return (
            <Link
              key={item.tab}
              href={item.tab === "overview" ? "/admin" : `/admin?tab=${item.tab}`}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium transition ${
                active
                  ? "bg-gradient-to-r from-[#3f9e4d] to-[#1b6d24] text-white shadow-[0_8px_20px_rgba(46,125,50,.35)]"
                  : "text-[#c9d2ca] hover:bg-[#10150f] hover:text-white"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span className="flex-1">{item.label}</span>
              {item.tab === "vendors" && vendorPendingCount > 0 && (
                <span className="rounded-full bg-[#2e7d32] px-1.5 py-0.5 text-[10px] font-bold text-white">{vendorPendingCount}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <p className="mt-7 px-2 text-[10px] font-semibold tracking-[0.14em] text-[#778276]">SYSTEM</p>
      <nav className="mt-2 space-y-1" aria-label="System">
        <Link href="/" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium text-[#c9d2ca] hover:bg-[#10150f] hover:text-white">
          <TrendingUp className="h-[18px] w-[18px]" /> Storefront
        </Link>
        <Link href="/admin?tab=orders" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium text-[#c9d2ca] hover:bg-[#10150f] hover:text-white">
          <BarChart3 className="h-[18px] w-[18px]" /> Analytics
        </Link>
        <Link href="/account" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium text-[#c9d2ca] hover:bg-[#10150f] hover:text-white">
          <Settings className="h-[18px] w-[18px]" /> Settings
        </Link>
        <Link href="/support" className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] font-medium text-[#c9d2ca] hover:bg-[#10150f] hover:text-white">
          <LifeBuoy className="h-[18px] w-[18px]" /> Support
        </Link>
      </nav>

      <div className="mt-auto rounded-2xl border border-[#223026] bg-[#0c100d] p-4">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-white">
          <ShieldCheck className="h-4 w-4 text-[#57b368]" /> Protected area
        </p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-[#8b968c]">
          Changes are written to the live marketplace database.
        </p>
        <Link
          href="/admin?tab=vendors"
          className="mt-3 block rounded-[10px] bg-gradient-to-r from-[#3f9e4d] to-[#1b6d24] px-3 py-2.5 text-center text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(46,125,50,.35)] hover:brightness-110"
        >
          Review pending{pendingCount > 0 ? ` (${pendingCount})` : ""}
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-2.5 border-t border-[#1b241c] px-1.5 pt-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#57b368] to-[#0d631b] text-[13px] font-bold text-white">
          {adminName.trim().charAt(0).toUpperCase() || "A"}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold text-white">{adminName || "Admin"}</span>
          <span className="block truncate text-[11px] text-[#8b968c]">{adminEmail || "EcoMart admin"}</span>
        </span>
      </div>
    </aside>
  );
}
