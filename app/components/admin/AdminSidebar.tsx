"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Boxes, ClipboardList, Leaf, ShieldCheck, Store, Users } from "lucide-react";

const items = [
  { label: "Overview", href: "/admin", icon: BarChart3 },
  { label: "Orders", href: "/admin?tab=orders", icon: ClipboardList },
  { label: "Vendors", href: "/admin?tab=vendors", icon: Store },
  { label: "Products", href: "/admin?tab=products", icon: Boxes },
  { label: "Users", href: "/admin?tab=users", icon: Users },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-outline-variant bg-surface-container-lowest px-4 py-6 lg:block">
      <Link href="/" className="mb-10 flex items-center gap-3 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary"><Leaf className="h-5 w-5" /></span>
        <span><span className="block text-lg font-bold text-primary">EcoMart</span><span className="block text-xs text-on-surface-variant">Admin Control Center</span></span>
      </Link>
      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === "/admin" && (item.href === "/admin" || item.href.includes("tab="));
          return <Link key={item.label} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold transition-colors ${active && item.href === "/admin" ? "bg-secondary-container/30 text-primary" : "text-on-surface-variant hover:bg-surface-container hover:text-primary"}`}><Icon className="h-5 w-5" /><span>{item.label}</span></Link>;
        })}
      </nav>
      <div className="mt-10 rounded-xl border border-primary/20 bg-primary-container/20 p-4 text-xs text-on-surface-variant"><ShieldCheck className="mb-2 h-5 w-5 text-primary" /><p className="font-semibold text-foreground">Protected admin area</p><p className="mt-1">Changes are written to the live Supabase database.</p></div>
    </aside>
  );
}

