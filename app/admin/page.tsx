"use client";
/* eslint-disable @next/next/no-html-link-for-pages */

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Download, Loader2, RefreshCw, Search, ShieldAlert, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { AdminSidebar } from "@/app/components/admin/AdminSidebar";
import {
  fetchAdminOrders, fetchAdminProducts, fetchAdminStats, fetchAdminUsers, fetchAdminVendors,
  updateOrderModeration, updateOrderPayment, updateProductModeration, updateUserStatus, updateVendorReview,
  type AdminOrder, type AdminProduct, type AdminStats, type AdminUser, type AdminVendor,
  type OrderModeration, type ProductModeration,
} from "@/services/admin.service";

type Tab = "overview" | "orders" | "vendors" | "products" | "users";
const money = (value: number) => `৳${value.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

function StatusPill({ children }: { children: string }) {
  return <span className="rounded-full bg-surface-container-high px-2.5 py-1 text-xs font-semibold capitalize text-on-surface-variant">{children.replaceAll("_", " ")}</span>;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const router = useRouter();
  const params = useSearchParams();
  const requestedTab = (params.get("tab") as Tab | null) ?? "overview";
  const tab: Tab = ["overview", "orders", "vendors", "products", "users"].includes(requestedTab) ? requestedTab : "overview";
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [vendors, setVendors] = useState<AdminVendor[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [nextStats, nextOrders, nextVendors, nextProducts, nextUsers] = await Promise.all([
        fetchAdminStats(), fetchAdminOrders(), fetchAdminVendors(), fetchAdminProducts(), fetchAdminUsers(),
      ]);
      setStats(nextStats); setOrders(nextOrders); setVendors(nextVendors); setProducts(nextProducts); setUsers(nextUsers);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load admin data."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.replace("/login?next=%2Fadmin"); return; }
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      if (!active) return;
      if (profile?.role !== "admin") {
        setReady(true);
        router.replace(profile?.role === "vendor" ? "/vendor/dashboard" : "/account");
        return;
      }
      setAllowed(true); setReady(true); void load();
    });
    return () => { active = false; };
  }, [load, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { orders, vendors, products, users };
    return {
      orders: orders.filter((row) => `${row.orderNumber} ${row.customerName} ${row.status}`.toLowerCase().includes(q)),
      vendors: vendors.filter((row) => `${row.businessName} ${row.shopName} ${row.ownerName} ${row.verificationStatus}`.toLowerCase().includes(q)),
      products: products.filter((row) => `${row.title} ${row.sku ?? ""} ${row.vendorName} ${row.status}`.toLowerCase().includes(q)),
      users: users.filter((row) => `${row.name} ${row.phone ?? ""} ${row.role} ${row.status}`.toLowerCase().includes(q)),
    };
  }, [orders, products, query, users, vendors]);

  const run = async (key: string, action: () => Promise<void>) => { setBusy(key); setError(null); try { await action(); await load(); } catch (err) { setError(err instanceof Error ? err.message : "Action failed."); } finally { setBusy(null); } };
  const setTab = (next: Tab) => router.push(next === "overview" ? "/admin" : `/admin?tab=${next}`);

  if (!ready || loading && !stats) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (!allowed) return <div className="flex min-h-screen items-center justify-center bg-background p-6"><div className="max-w-md rounded-2xl border border-outline-variant bg-surface p-8 text-center"><ShieldAlert className="mx-auto h-10 w-10 text-primary" /><h1 className="mt-4 text-xl font-bold text-foreground">Admin access required</h1><p className="mt-2 text-sm text-on-surface-variant">This account does not have the admin role, so you are being redirected. Sign in with an admin email and password to open this area.</p></div></div>;

  const cardData = stats ? [["Users", String(stats.users)], ["Vendors", String(stats.vendors)], ["Products", String(stats.products)], ["Orders", String(stats.orders)], ["Open orders", String(stats.openOrders)], ["Revenue", money(stats.revenue)]] : [];
  return <div className="min-h-screen bg-background"><AdminSidebar /><main className="min-h-screen lg:ml-64"><header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant bg-surface/90 px-4 py-4 backdrop-blur sm:px-8"><div><h1 className="text-xl font-bold text-foreground">Admin Control Center</h1><p className="text-sm text-on-surface-variant">Moderate marketplace operations from one place.</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => void load()} className="rounded-lg border border-outline-variant p-2 text-on-surface-variant hover:text-primary" aria-label="Refresh"><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /></button><a href="/" className="rounded-lg border border-outline-variant px-3 py-2 text-sm font-semibold text-on-surface-variant">Storefront</a></div></header>
  <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-8">{error && <div role="alert" className="flex items-center gap-3 rounded-xl border border-error/20 bg-error-container px-4 py-3 text-sm text-on-error-container"><X className="h-4 w-4" />{error}</div>}
  <nav className="flex flex-wrap gap-2">{(["overview", "orders", "vendors", "products", "users"] as Tab[]).map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${tab === item ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant hover:text-primary"}`}>{item}</button>)}</nav>
  {tab === "overview" && <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">{cardData.map(([label, value]) => <div key={label} className="rounded-2xl border border-outline-variant bg-surface p-5"><p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{label}</p><p className="mt-2 text-2xl font-bold text-foreground">{value}</p></div>)}</div><div className="grid gap-6 lg:grid-cols-2"><section className="rounded-2xl border border-outline-variant bg-surface p-6"><h2 className="font-bold text-foreground">Needs attention</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><button onClick={() => setTab("vendors")} className="rounded-xl bg-secondary-container/30 p-4 text-left"><p className="text-2xl font-bold text-primary">{stats?.pendingVendors ?? 0}</p><p className="text-sm text-on-surface-variant">Vendor reviews pending</p></button><button onClick={() => setTab("products")} className="rounded-xl bg-tertiary-container/30 p-4 text-left"><p className="text-2xl font-bold text-primary">{stats?.pendingProducts ?? 0}</p><p className="text-sm text-on-surface-variant">Products awaiting review</p></button></div></section><section className="rounded-2xl border border-outline-variant bg-surface p-6"><h2 className="font-bold text-foreground">Quick exports</h2><div className="mt-4 flex flex-wrap gap-2"><button onClick={() => downloadCsv("orders.csv", [["Order", "Customer", "Total", "Status"], ...orders.map((row) => [row.orderNumber, row.customerName, String(row.total), row.status])])} className="flex items-center gap-2 rounded-lg border border-outline-variant px-3 py-2 text-sm font-semibold"><Download className="h-4 w-4" />Orders CSV</button><button onClick={() => downloadCsv("products.csv", [["Product", "Vendor", "Stock", "Status"], ...products.map((row) => [row.title, row.vendorName, String(row.stock), row.status])])} className="flex items-center gap-2 rounded-lg border border-outline-variant px-3 py-2 text-sm font-semibold"><Download className="h-4 w-4" />Products CSV</button></div></section></div></>}
  {tab !== "overview" && <section className="overflow-hidden rounded-2xl border border-outline-variant bg-surface"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant p-5"><div><h2 className="text-lg font-bold capitalize text-foreground">{tab} management</h2><p className="text-sm text-on-surface-variant">Search, review and update live records.</p></div><div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${tab}…`} className="rounded-lg border border-outline-variant bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-primary" /></div></div>
  {tab === "orders" && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant"><tr><th className="p-4">Order</th><th className="p-4">Customer</th><th className="p-4">Total</th><th className="p-4">Payment</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead><tbody className="divide-y divide-outline-variant">{filtered.orders.length===0 && <tr><td colSpan={6} className="p-6 text-center">No records found.</td></tr>}{filtered.orders.map((row) => <tr key={row.id}><td className="p-4 font-semibold text-primary">{row.orderNumber}</td><td className="p-4">{row.customerName}</td><td className="p-4">{money(row.total)}</td><td className="p-4"><select value={row.paymentStatus} disabled={busy===row.id} onChange={(e)=>void run(row.id,()=>updateOrderPayment(row.id,e.target.value as "pending"|"paid"|"failed"|"refunded"))} className="rounded-lg border px-2 py-1 text-xs"><option value="pending">COD pending</option><option value="paid">COD collected</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select></td><td className="p-4"><StatusPill>{row.status}</StatusPill></td><td className="p-4"><select value={row.status} disabled={busy === row.id} onChange={(event) => void run(row.id, () => updateOrderModeration(row.id, event.target.value as OrderModeration))} className="rounded-lg border border-outline-variant bg-background px-2 py-1 text-xs"><option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option><option value="refunded">Refunded</option><option value="return_requested">Return requested</option><option value="returned">Returned</option></select></td></tr>)}</tbody></table></div>}
  {tab === "vendors" && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant"><tr><th className="p-4">Vendor</th><th className="p-4">Owner</th><th className="p-4">Sales</th><th className="p-4">Review</th><th className="p-4">Action</th></tr></thead><tbody className="divide-y divide-outline-variant">{filtered.vendors.map((row) => <tr key={row.id}><td className="p-4"><p className="font-semibold">{row.businessName}</p><p className="text-xs text-on-surface-variant">{row.shopName}</p></td><td className="p-4">{row.ownerName}</td><td className="p-4">{money(row.monthlySales)}</td><td className="p-4"><StatusPill>{row.verificationStatus}</StatusPill></td><td className="p-4"><div className="flex gap-2"><button title="Approve vendor" onClick={() => void run(row.id, () => updateVendorReview(row.id, "approved", true))} className="rounded-lg bg-primary p-2 text-on-primary"><Check className="h-4 w-4" /></button><button title="Reject vendor" onClick={() => void run(row.id, () => updateVendorReview(row.id, "rejected", false))} className="rounded-lg bg-error p-2 text-on-error"><X className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>}
  {tab === "products" && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant"><tr><th className="p-4">Product</th><th className="p-4">Vendor</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead><tbody className="divide-y divide-outline-variant">{filtered.products.map((row) => <tr key={row.id}><td className="p-4"><p className="font-semibold">{row.title}</p><p className="text-xs text-on-surface-variant">{row.sku || "No SKU"}</p></td><td className="p-4">{row.vendorName}</td><td className="p-4">{money(row.salePrice ?? row.price)}</td><td className={`p-4 ${row.stock <= 0 ? "font-bold text-error" : ""}`}>{row.stock}</td><td className="p-4"><StatusPill>{row.status}</StatusPill></td><td className="p-4"><select value={row.status} disabled={busy === row.id} onChange={(event) => void run(row.id, () => updateProductModeration(row.id, event.target.value as ProductModeration))} className="rounded-lg border border-outline-variant bg-background px-2 py-1 text-xs"><option value="draft">Draft</option><option value="pending_review">Pending review</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="rejected">Rejected</option></select></td></tr>)}</tbody></table></div>}
  {tab === "users" && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant"><tr><th className="p-4">User</th><th className="p-4">Role</th><th className="p-4">Status</th><th className="p-4">Joined</th><th className="p-4">Action</th></tr></thead><tbody className="divide-y divide-outline-variant">{filtered.users.map((row) => <tr key={row.id}><td className="p-4"><p className="font-semibold">{row.name}</p><p className="text-xs text-on-surface-variant">{row.phone || "No phone"}</p></td><td className="p-4"><StatusPill>{row.role}</StatusPill></td><td className="p-4"><StatusPill>{row.status}</StatusPill></td><td className="p-4">{new Date(row.createdAt).toLocaleDateString("en-BD")}</td><td className="p-4"><select value={row.status} disabled={row.role === "admin" || busy === row.id} onChange={(event) => void run(row.id, () => updateUserStatus(row.id, event.target.value as "active" | "suspended" | "banned"))} className="rounded-lg border border-outline-variant bg-background px-2 py-1 text-xs"><option value="active">Active</option><option value="suspended">Suspended</option><option value="banned">Banned</option></select></td></tr>)}</tbody></table></div>}
  </section>}
  </div></main></div>;
}

