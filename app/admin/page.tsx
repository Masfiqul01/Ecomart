"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDownRight, ArrowUpRight, Bell, Boxes, CalendarDays, Check, ChevronDown,
  CircleDollarSign, Download, Eye, Loader2, PackageCheck, RefreshCw, Search,
  ShieldAlert, ShoppingBag, Sparkles, Store, Target, TrendingUp, Users, Wallet, X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { AdminSidebar, type AdminTab } from "@/app/components/admin/AdminSidebar";
import {
  fetchAdminOrders, fetchAdminProducts, fetchAdminStats, fetchAdminUsers, fetchAdminVendors,
  updateOrderModeration, updateOrderPayment, updateProductModeration, updateUserStatus, updateVendorReview,
  type AdminOrder, type AdminProduct, type AdminStats, type AdminUser, type AdminVendor,
  type OrderModeration, type ProductModeration,
} from "@/services/admin.service";

type Tab = AdminTab;
const money = (value: number) => `৳${value.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
const card = "rounded-2xl border border-[#1e2820] bg-[#0b0f0c]";
const GREEN = ["#57b368", "#2e7d32", "#88d982", "#1b6d24", "#a5d6a7", "#33691e"];

function StatusPill({ children }: { children: string }) {
  const tone = /delivered|active|approved|paid/.test(children)
    ? "bg-[#17351c] text-[#88d982]"
    : /cancel|reject|banned|failed|suspended/.test(children)
      ? "bg-[#3a1717] text-[#ff9d9d]"
      : "bg-[#1c261d] text-[#c9d2ca]";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${tone}`}>{children.replaceAll("_", " ")}</span>;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url);
}

function sparkPath(values: number[], width = 260, height = 44) {
  if (values.length === 0) return "";
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  return values.map((value, index) => {
    const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
    const y = height - 4 - ((value - min) / range) * (height - 10);
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

function Delta({ value, suffix }: { value: number | null; suffix: string }) {
  if (value === null) return <p className="mt-1.5 text-[12px] text-[#8b968c]">{suffix}</p>;
  const up = value >= 0;
  return (
    <p className={`mt-1.5 flex items-center gap-1 text-[12px] font-medium ${up ? "text-[#57b368]" : "text-[#ff8a80]"}`}>
      {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
      {Math.abs(value).toFixed(1)}% <span className="font-normal text-[#8b968c]">{suffix}</span>
    </p>
  );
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
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [showAlerts, setShowAlerts] = useState(false);
  const [months, setMonths] = useState<6 | 12>(12);
  const [statusState, setStatusState] = useState<{ tab: Tab; value: string }>({ tab: "overview", value: "all" });
  const statusFilter = statusState.tab === tab ? statusState.value : "all";
  const setStatusFilter = (value: string) => setStatusState({ tab, value });
  const [selectedState, setSelectedState] = useState<{ tab: Tab; ids: Set<string> }>({ tab: "overview", ids: new Set() });
  const selected = selectedState.tab === tab ? selectedState.ids : new Set<string>();
  const setSelected = (ids: Set<string>) => setSelectedState({ tab, ids });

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
      const { data: profile } = await supabase.from("profiles").select("role, full_name").eq("id", data.user.id).maybeSingle();
      if (!active) return;
      if (profile?.role !== "admin") {
        setReady(true);
        router.replace(profile?.role === "vendor" ? "/vendor/dashboard" : "/account");
        return;
      }
      setAdminName(profile?.full_name ?? "");
      setAdminEmail(data.user.email ?? "");
      setAllowed(true); setReady(true); void load();
    });
    return () => { active = false; };
  }, [load, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byStatus = <T extends { status?: string; verificationStatus?: string }>(rows: T[]) =>
      statusFilter === "all" ? rows : rows.filter((row) => (row.status ?? row.verificationStatus) === statusFilter);
    const base = {
      orders: byStatus(orders), vendors: byStatus(vendors), products: byStatus(products), users: byStatus(users),
    };
    if (!q) return base;
    return {
      orders: base.orders.filter((row) => `${row.orderNumber} ${row.customerName} ${row.status}`.toLowerCase().includes(q)),
      vendors: base.vendors.filter((row) => `${row.businessName} ${row.shopName} ${row.ownerName} ${row.verificationStatus}`.toLowerCase().includes(q)),
      products: base.products.filter((row) => `${row.title} ${row.sku ?? ""} ${row.vendorName} ${row.status}`.toLowerCase().includes(q)),
      users: base.users.filter((row) => `${row.name} ${row.phone ?? ""} ${row.role} ${row.status}`.toLowerCase().includes(q)),
    };
  }, [orders, products, query, statusFilter, users, vendors]);

  const analytics = useMemo(() => {
    const now = new Date();
    const valid = orders.filter((row) => !["cancelled", "refunded"].includes(row.status));
    const monthly = Array.from({ length: months }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1);
      const total = valid
        .filter((row) => { const placed = new Date(row.placedAt); return placed.getFullYear() === date.getFullYear() && placed.getMonth() === date.getMonth(); })
        .reduce((sum, row) => sum + row.total, 0);
      return { label: date.toLocaleDateString("en-BD", { month: "short" }), total };
    });
    const thisMonth = monthly[monthly.length - 1]?.total ?? 0;
    const lastMonth = monthly[monthly.length - 2]?.total ?? 0;
    const revenueDelta = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : null;
    const paid = orders.filter((row) => row.paymentStatus === "paid");
    const collected = paid.reduce((sum, row) => sum + row.total, 0);
    const codPending = orders.filter((row) => row.paymentStatus === "pending").reduce((sum, row) => sum + row.total, 0);
    const cashFlow = [...paid].sort((a, b) => +new Date(a.placedAt) - +new Date(b.placedAt))
      .reduce<number[]>((acc, row) => [...acc, (acc[acc.length - 1] ?? 0) + row.total], []);
    const statusCounts = new Map<string, number>();
    orders.forEach((row) => statusCounts.set(row.status, (statusCounts.get(row.status) ?? 0) + 1));
    const breakdown = [...statusCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([label, count], index) => ({ label: label.replaceAll("_", " "), count, color: GREEN[index % GREEN.length] }));
    const lowStock = products.filter((row) => row.stock <= 5 && row.status === "active");
    const approvedVendors = vendors.filter((row) => row.verificationStatus === "approved").length;
    const activeProducts = products.filter((row) => row.status === "active").length;
    const delivered = orders.filter((row) => row.status === "delivered").length;
    return { monthly, revenueDelta, collected, codPending, cashFlow, breakdown, lowStock, approvedVendors, activeProducts, delivered };
  }, [months, orders, products, vendors]);

  const run = async (key: string, action: () => Promise<void>) => { setBusy(key); setError(null); try { await action(); await load(); } catch (err) { setError(err instanceof Error ? err.message : "Action failed."); } finally { setBusy(null); } };
  const setTab = (next: Tab) => router.push(next === "overview" ? "/admin" : `/admin?tab=${next}`);
  const toggleSelected = (id: string) => { const next = new Set(selected); if (next.has(id)) next.delete(id); else next.add(id); setSelected(next); };
  const bulkApprove = () => void run("bulk", async () => {
    if (tab === "vendors") await Promise.all([...selected].map((id) => updateVendorReview(id, "approved", true)));
    if (tab === "products") await Promise.all([...selected].map((id) => updateProductModeration(id, "active")));
    setSelected(new Set());
  });

  if (!ready || (loading && !stats)) return <div className="flex min-h-screen items-center justify-center bg-[#060806]"><Loader2 className="h-6 w-6 animate-spin text-[#57b368]" /></div>;
  if (!allowed) return <div className="flex min-h-screen items-center justify-center bg-[#060806] p-6"><div className={`max-w-md p-8 text-center ${card}`}><ShieldAlert className="mx-auto h-10 w-10 text-[#57b368]" /><h1 className="mt-4 text-xl font-bold text-white">Admin access required</h1><p className="mt-2 text-sm text-[#8b968c]">This account does not have the admin role, so you are being redirected. Sign in with an admin email and password to open this area.</p></div></div>;

  const pendingCount = (stats?.pendingVendors ?? 0) + (stats?.pendingProducts ?? 0);
  const alertCount = pendingCount + analytics.lowStock.length;
  const today = new Date().toLocaleDateString("en-BD", { month: "short", day: "numeric", year: "numeric" });
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const maxMonthly = Math.max(...analytics.monthly.map((row) => row.total), 1);
  const donutTotal = Math.max(analytics.breakdown.reduce((sum, row) => sum + row.count, 0), 1);
  const donutSegments = analytics.breakdown.map((row, index) => {
    const share = (row.count / donutTotal) * 100;
    const before = analytics.breakdown.slice(0, index).reduce((sum, item) => sum + (item.count / donutTotal) * 100, 0);
    return { ...row, share, dash: `${share} ${100 - share}`, offset: 25 - before };
  });
  const goals = [
    { label: "Vendor approval rate", icon: Store, value: analytics.approvedVendors, total: Math.max(vendors.length, 1), text: `${analytics.approvedVendors} / ${vendors.length} vendors` },
    { label: "Active product rate", icon: Boxes, value: analytics.activeProducts, total: Math.max(products.length, 1), text: `${analytics.activeProducts} / ${products.length} products` },
    { label: "Order completion rate", icon: PackageCheck, value: analytics.delivered, total: Math.max(orders.length, 1), text: `${analytics.delivered} / ${orders.length} orders` },
  ];
  const kpis = [
    { label: "Total Revenue", value: money(stats?.revenue ?? 0), icon: Wallet, delta: analytics.revenueDelta, suffix: "from last month", spark: analytics.monthly.map((row) => row.total) },
    { label: "COD Collected", value: money(analytics.collected), icon: CircleDollarSign, delta: null, suffix: `${money(analytics.codPending)} COD pending`, spark: analytics.cashFlow.slice(-12) },
    { label: "Total Orders", value: String(stats?.orders ?? 0), icon: ShoppingBag, delta: null, suffix: `${stats?.openOrders ?? 0} open orders`, spark: analytics.monthly.map((row) => row.total) },
    { label: "Marketplace", value: `${stats?.vendors ?? 0} vendors`, icon: Users, delta: null, suffix: `${stats?.users ?? 0} users · ${stats?.products ?? 0} products`, spark: analytics.monthly.map((row) => row.total).reverse() },
  ];
  const statusOptions: Record<string, string[]> = {
    orders: ["pending", "processing", "shipped", "delivered", "cancelled", "refunded", "return_requested", "returned"],
    vendors: ["pending", "approved", "rejected"],
    products: ["draft", "pending_review", "active", "inactive", "rejected"],
    users: ["active", "suspended", "banned"],
  };
  const exportTab = () => {
    if (tab === "orders") downloadCsv("orders.csv", [["Order", "Customer", "Total", "Payment", "Status", "Placed"], ...filtered.orders.map((row) => [row.orderNumber, row.customerName, String(row.total), row.paymentStatus, row.status, row.placedAt])]);
    if (tab === "vendors") downloadCsv("vendors.csv", [["Vendor", "Shop", "Owner", "Monthly sales", "Review"], ...filtered.vendors.map((row) => [row.businessName, row.shopName, row.ownerName, String(row.monthlySales), row.verificationStatus])]);
    if (tab === "products") downloadCsv("products.csv", [["Product", "SKU", "Vendor", "Price", "Stock", "Status"], ...filtered.products.map((row) => [row.title, row.sku ?? "", row.vendorName, String(row.salePrice ?? row.price), String(row.stock), row.status])]);
    if (tab === "users") downloadCsv("users.csv", [["User", "Phone", "Role", "Status", "Joined"], ...filtered.users.map((row) => [row.name, row.phone ?? "", row.role, row.status, row.createdAt])]);
  };
  const selectClass = "rounded-lg border border-[#263228] bg-[#0c100d] px-2 py-1.5 text-xs text-[#e6ede7] outline-none focus:border-[#2e7d32]";
  const th = "p-4 text-[11px] font-semibold uppercase tracking-wider text-[#8b968c]";
  const td = "p-4 text-[#dbe4dc]";

  return (
    <div className="min-h-screen bg-[#060806] text-white">
      <AdminSidebar tab={tab} query={query} onQuery={(value) => { setQuery(value); if (value && tab === "overview") setTab("orders"); }} pendingCount={pendingCount} vendorPendingCount={stats?.pendingVendors ?? 0} adminName={adminName} adminEmail={adminEmail} />
      <main className="min-h-screen lg:ml-[228px]">
        <div className="mx-auto max-w-[1240px] px-4 py-5 sm:px-6">
          <header className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[13px] text-[#c9d2ca]">{greeting}{adminName ? `, ${adminName.split(" ")[0]}` : ""} 👋</p>
              <h1 className="mt-0.5 text-[22px] font-bold leading-tight">Here&apos;s what&apos;s happening with EcoMart today.</h1>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex items-center gap-2 rounded-[10px] border border-[#263228] bg-[#0c100d] px-3.5 py-2.5 text-[13px] text-[#e6ede7]">
                <CalendarDays className="h-4 w-4 text-[#8b968c]" /> {today} <ChevronDown className="h-3.5 w-3.5 text-[#8b968c]" />
              </span>
              <button type="button" onClick={() => void load()} aria-label="Refresh" className="rounded-[10px] border border-[#263228] bg-[#0c100d] p-2.5 text-[#c9d2ca] hover:text-white">
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button type="button" onClick={() => setShowAlerts((value) => !value)} aria-label="Notifications" aria-expanded={showAlerts} aria-haspopup="true" className="relative rounded-[10px] border border-[#263228] bg-[#0c100d] p-2.5 text-[#c9d2ca] hover:text-white">
                <Bell className="h-4 w-4" />
                {alertCount > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#3f9e4d] px-1 text-[10px] font-bold text-white">{alertCount}</span>}
              </button>
            </div>
            {showAlerts && (
              <div className={`absolute right-0 top-14 z-30 w-80 p-4 shadow-2xl ${card}`}>
                <h2 className="text-sm font-bold">Needs attention</h2>
                <div className="mt-3 space-y-2 text-[13px]">
                  <button onClick={() => { setTab("vendors"); setShowAlerts(false); }} className="flex w-full justify-between rounded-xl bg-[#10150f] px-3 py-2.5 text-left hover:bg-[#141c15]"><span>Vendor reviews pending</span><b className="text-[#88d982]">{stats?.pendingVendors ?? 0}</b></button>
                  <button onClick={() => { setTab("products"); setShowAlerts(false); }} className="flex w-full justify-between rounded-xl bg-[#10150f] px-3 py-2.5 text-left hover:bg-[#141c15]"><span>Products awaiting review</span><b className="text-[#88d982]">{stats?.pendingProducts ?? 0}</b></button>
                  <button onClick={() => { setTab("products"); setShowAlerts(false); }} className="flex w-full justify-between rounded-xl bg-[#10150f] px-3 py-2.5 text-left hover:bg-[#141c15]"><span>Low-stock active products (≤5)</span><b className="text-[#ffb74d]">{analytics.lowStock.length}</b></button>
                  <button onClick={() => { setTab("orders"); setShowAlerts(false); }} className="flex w-full justify-between rounded-xl bg-[#10150f] px-3 py-2.5 text-left hover:bg-[#141c15]"><span>Open orders</span><b className="text-[#88d982]">{stats?.openOrders ?? 0}</b></button>
                </div>
              </div>
            )}
          </header>

          <nav className="mt-5 flex flex-wrap gap-2 lg:hidden" aria-label="Admin sections">
            {(["overview", "orders", "vendors", "products", "users"] as Tab[]).map((item) => (
              <button key={item} type="button" aria-pressed={tab === item} onClick={() => setTab(item)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${tab === item ? "bg-gradient-to-r from-[#3f9e4d] to-[#1b6d24] text-white" : "bg-[#10150f] text-[#c9d2ca]"}`}>{item === "overview" ? "Dashboard" : item}</button>
            ))}
          </nav>

          {error && <div role="alert" className="mt-5 flex items-center gap-3 rounded-xl border border-[#5a2b2b] bg-[#2a1414] px-4 py-3 text-sm text-[#ffb4ab]"><X className="h-4 w-4" />{error}</div>}

          {tab === "overview" && (
            <>
              <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpis.map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <article key={kpi.label} className={`relative overflow-hidden p-5 pb-3 ${card}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="flex items-center gap-1.5 text-[13px] text-[#c9d2ca]">{kpi.label} <Eye className="h-3.5 w-3.5 text-[#778276]" /></p>
                          <p className="mt-1.5 text-[26px] font-bold leading-none">{kpi.value}</p>
                          <Delta value={kpi.delta} suffix={kpi.suffix} />
                        </div>
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#2e7d32]/50 bg-[#123016] text-[#57b368]"><Icon className="h-5 w-5" /></span>
                      </div>
                      <svg viewBox="0 0 260 44" className="mt-2 h-11 w-full" aria-hidden="true" preserveAspectRatio="none">
                        <defs><linearGradient id={`spark-${kpi.label}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#57b368" stopOpacity=".35" /><stop offset="100%" stopColor="#57b368" stopOpacity="0" /></linearGradient></defs>
                        <path d={`${sparkPath(kpi.spark)} L260,44 L0,44 Z`} fill={`url(#spark-${kpi.label})`} />
                        <path d={sparkPath(kpi.spark)} fill="none" stroke="#57b368" strokeWidth="2" strokeLinejoin="round" />
                      </svg>
                    </article>
                  );
                })}
              </section>

              <section className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
                <article className={`p-5 ${card}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-[15px] font-semibold">Revenue Overview</h2>
                      <p className="mt-3 text-[12px] text-[#8b968c]">Total Revenue</p>
                      <p className="mt-1 text-[24px] font-bold leading-none">{money(stats?.revenue ?? 0)}</p>
                      <Delta value={analytics.revenueDelta} suffix="vs last month" />
                    </div>
                    <div className="flex rounded-[10px] border border-[#263228] bg-[#0c100d] p-1 text-[12px]">
                      {([12, 6] as const).map((value) => (
                        <button key={value} type="button" aria-pressed={months === value} onClick={() => setMonths(value)} className={`rounded-lg px-2.5 py-1.5 ${months === value ? "bg-[#1b6d24] font-semibold text-white" : "text-[#8b968c]"}`}>{value === 12 ? "This Year" : "6 Months"}</button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-5 flex h-44 items-end gap-2 border-b border-[#223026] px-1 sm:gap-3">
                    {analytics.monthly.map((row, index) => (
                      <div key={`${row.label}-${index}`} className="group relative flex flex-1 flex-col items-center justify-end self-stretch" title={`${row.label}: ${money(row.total)}`}>
                        <span className="pointer-events-none absolute -top-1 hidden rounded-lg border border-[#263228] bg-[#111711] px-2 py-1 text-[11px] group-hover:block">{money(row.total)}</span>
                        <div className={`w-full max-w-9 rounded-t-md ${index === analytics.monthly.length - 1 ? "bg-gradient-to-t from-[#1b6d24] to-[#88d982]" : "bg-gradient-to-t from-[#14532d] to-[#3f9e4d]"}`} style={{ height: `${Math.max((row.total / maxMonthly) * 100, row.total > 0 ? 4 : 1.5)}%` }} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2 px-1 sm:gap-3">
                    {analytics.monthly.map((row, index) => <span key={`${row.label}-label-${index}`} className="flex-1 text-center text-[11px] text-[#8b968c]">{row.label}</span>)}
                  </div>
                </article>

                <article className={`p-5 ${card}`}>
                  <div className="flex items-start justify-between">
                    <h2 className="text-[15px] font-semibold">Order Breakdown</h2>
                    <span className="rounded-[10px] border border-[#263228] bg-[#0c100d] px-3 py-2 text-[12px] text-[#c9d2ca]">All orders</span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-5">
                    <div className="relative h-44 w-44 shrink-0">
                      <svg viewBox="0 0 42 42" className="h-full w-full -rotate-0">
                        <circle cx="21" cy="21" r="15.915" fill="none" stroke="#17211a" strokeWidth="5.5" />
                        {donutSegments.map((segment) => (
                          <circle key={segment.label} cx="21" cy="21" r="15.915" fill="none" stroke={segment.color} strokeWidth="5.5" strokeDasharray={segment.dash} strokeDashoffset={segment.offset} />
                        ))}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <p className="text-[19px] font-bold">{stats?.orders ?? 0}</p>
                        <p className="text-[11px] text-[#8b968c]">Total Orders</p>
                      </div>
                    </div>
                    <ul className="min-w-44 flex-1 space-y-3 text-[13px]">
                      {donutSegments.length === 0 && <li className="text-[#8b968c]">No orders yet.</li>}
                      {donutSegments.map((segment) => (
                        <li key={segment.label}>
                          <button type="button" onClick={() => { setTab("orders"); }} className="flex w-full items-center gap-2.5 text-left hover:text-[#88d982]">
                            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: segment.color }} />
                            <span className="flex-1 capitalize text-[#dbe4dc]">{segment.label}</span>
                            <b>{segment.count}</b>
                            <span className="w-11 text-right text-[#8b968c]">{segment.share.toFixed(1)}%</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </section>

              <section className="mt-4 grid gap-4 xl:grid-cols-3">
                <article className={`p-5 ${card}`}>
                  <div className="flex items-center justify-between"><h2 className="text-[15px] font-semibold">Recent Orders</h2><button type="button" onClick={() => setTab("orders")} className="text-[12px] font-medium text-[#c9d2ca] hover:text-[#88d982]">View All</button></div>
                  <ul className="mt-4 space-y-4">
                    {orders.slice(0, 4).map((row) => (
                      <li key={row.id}>
                        <button type="button" onClick={() => { setQuery(row.orderNumber); setTab("orders"); }} className="flex w-full items-center gap-3 text-left">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#123016] text-[#57b368]"><ShoppingBag className="h-5 w-5" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13.5px] font-medium">{row.customerName}</span>
                            <span className="block text-[11.5px] text-[#8b968c]">{row.orderNumber} · {new Date(row.placedAt).toLocaleDateString("en-BD", { month: "short", day: "numeric", year: "numeric" })}</span>
                          </span>
                          <span className="text-right">
                            <span className="block text-[13px] font-semibold text-[#88d982]">{money(row.total)}</span>
                            <span className="block text-[11px] capitalize text-[#57b368]">{row.status.replaceAll("_", " ")}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                    {orders.length === 0 && <li className="text-sm text-[#8b968c]">No orders yet.</li>}
                  </ul>
                </article>

                <article className={`p-5 ${card}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-[15px] font-semibold">Cash Flow</h2>
                      <p className="mt-2 text-[22px] font-bold leading-none">{money(analytics.collected)}</p>
                      <p className="mt-1.5 text-[12px] text-[#57b368]">COD collected <span className="text-[#8b968c]">· {money(analytics.codPending)} pending</span></p>
                    </div>
                    <span className="rounded-[10px] border border-[#263228] bg-[#0c100d] px-3 py-2 text-[12px] text-[#c9d2ca]">Collected</span>
                  </div>
                  <svg viewBox="0 0 320 130" className="mt-4 h-36 w-full" aria-label="Cumulative COD collected chart" preserveAspectRatio="none">
                    <defs><linearGradient id="cashfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#57b368" stopOpacity=".4" /><stop offset="100%" stopColor="#57b368" stopOpacity="0" /></linearGradient></defs>
                    {[25, 55, 85, 115].map((y) => <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="#1e2820" strokeDasharray="3 4" />)}
                    <path d={`${sparkPath(analytics.cashFlow.length ? analytics.cashFlow : [0, 0], 320, 122)} L320,130 L0,130 Z`} fill="url(#cashfill)" />
                    <path d={sparkPath(analytics.cashFlow.length ? analytics.cashFlow : [0, 0], 320, 122)} fill="none" stroke="#57b368" strokeWidth="2.5" strokeLinejoin="round" />
                  </svg>
                  <div className="flex justify-between text-[11px] text-[#8b968c]"><span>First collection</span><span>Latest</span></div>
                </article>

                <article className={`p-5 ${card}`}>
                  <div className="flex items-center justify-between"><h2 className="text-[15px] font-semibold">Marketplace Health</h2><button type="button" onClick={() => setTab("vendors")} className="text-[12px] font-medium text-[#c9d2ca] hover:text-[#88d982]">View All</button></div>
                  <ul className="mt-5 space-y-6">
                    {goals.map((goal) => {
                      const Icon = goal.icon;
                      const percent = Math.min(Math.round((goal.value / goal.total) * 100), 100);
                      return (
                        <li key={goal.label} className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2e7d32]/50 bg-[#123016] text-[#57b368]"><Icon className="h-5 w-5" /></span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2 text-[12.5px]"><span className="truncate">{goal.label}</span><span className="shrink-0 text-[#c9d2ca]">{goal.text}</span></div>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#1c261d]"><div className="h-full rounded-full bg-gradient-to-r from-[#1b6d24] to-[#57b368]" style={{ width: `${percent}%` }} /></div>
                            <p className="mt-1 text-right text-[11px] text-[#8b968c]">{percent}%</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              </section>

              <section className={`relative mt-4 overflow-hidden p-5 sm:p-6 ${card}`}>
                <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#2e7d32]/20 blur-3xl" />
                <div className="relative flex flex-wrap items-center justify-between gap-5">
                  <div className="max-w-2xl">
                    <h2 className="flex items-center gap-2 text-[15px] font-semibold"><Sparkles className="h-4 w-4 text-[#88d982]" /> Marketplace Insights</h2>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#c9d2ca]">
                      {pendingCount > 0
                        ? `${pendingCount} review${pendingCount === 1 ? "" : "s"} waiting (${stats?.pendingVendors ?? 0} vendors, ${stats?.pendingProducts ?? 0} products). `
                        : "No vendor or product reviews are waiting. "}
                      {analytics.lowStock.length > 0 ? `${analytics.lowStock.length} active product${analytics.lowStock.length === 1 ? " is" : "s are"} low on stock (≤5). ` : "No active product is low on stock. "}
                      {money(analytics.codPending)} COD is still to collect from open orders.
                    </p>
                  </div>
                  <div className="text-right">
                    <button type="button" onClick={() => downloadCsv("ecomart-admin-report.csv", [["Metric", "Value"], ["Revenue", String(stats?.revenue ?? 0)], ["COD collected", String(analytics.collected)], ["COD pending", String(analytics.codPending)], ["Orders", String(stats?.orders ?? 0)], ["Open orders", String(stats?.openOrders ?? 0)], ["Vendors", String(stats?.vendors ?? 0)], ["Products", String(stats?.products ?? 0)], ["Users", String(stats?.users ?? 0)], ["Pending vendors", String(stats?.pendingVendors ?? 0)], ["Pending products", String(stats?.pendingProducts ?? 0)], ["Low-stock products", String(analytics.lowStock.length)]])} className="flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#3f9e4d] to-[#1b6d24] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(46,125,50,.35)] hover:brightness-110">
                      <Download className="h-4 w-4" /> Export Report
                    </button>
                    <p className="mt-2 text-[11px] text-[#778276]">Generated on {today}</p>
                  </div>
                </div>
                <TrendingUp className="pointer-events-none absolute -bottom-8 right-56 hidden h-32 w-32 text-[#2e7d32]/25 xl:block" aria-hidden="true" />
                <Target className="sr-only" aria-hidden="true" />
              </section>
            </>
          )}

          {tab !== "overview" && (
            <section className={`mt-5 overflow-hidden ${card}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e2820] p-5">
                <div>
                  <h2 className="text-lg font-bold capitalize">{tab} management</h2>
                  <p className="text-sm text-[#8b968c]">Search, filter, review and update live records.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(tab === "vendors" || tab === "products") && selected.size > 0 && (
                    <button type="button" disabled={busy === "bulk"} onClick={bulkApprove} className="flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#3f9e4d] to-[#1b6d24] px-3.5 py-2.5 text-[13px] font-semibold text-white disabled:opacity-60">
                      <Check className="h-4 w-4" /> Approve selected ({selected.size})
                    </button>
                  )}
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status" className={`${selectClass} px-3 py-2.5 text-[13px] capitalize`}>
                    <option value="all">All statuses</option>
                    {statusOptions[tab].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                  </select>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#778276]" />
                    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${tab}…`} className="rounded-[10px] border border-[#263228] bg-[#0c100d] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-[#778276] focus:border-[#2e7d32]" />
                  </div>
                  <button type="button" onClick={exportTab} className="flex items-center gap-2 rounded-[10px] border border-[#263228] bg-[#0c100d] px-3.5 py-2.5 text-[13px] font-semibold text-[#e6ede7] hover:border-[#2e7d32]">
                    <Download className="h-4 w-4" /> Export CSV
                  </button>
                </div>
              </div>

              {tab === "orders" && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[#0e130f]"><tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Total</th><th className={th}>Payment</th><th className={th}>Status</th><th className={th}>Action</th></tr></thead><tbody className="divide-y divide-[#1a231b]">{filtered.orders.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-[#8b968c]">No records found.</td></tr>}{filtered.orders.map((row) => <tr key={row.id} className="hover:bg-[#0e130f]"><td className={`${td} font-semibold text-[#88d982]`}>{row.orderNumber}</td><td className={td}>{row.customerName}</td><td className={td}>{money(row.total)}</td><td className={td}><select value={row.paymentStatus} disabled={busy === row.id} onChange={(e) => void run(row.id, () => updateOrderPayment(row.id, e.target.value as "pending" | "paid" | "failed" | "refunded"))} className={selectClass}><option value="pending">COD pending</option><option value="paid">COD collected</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select></td><td className={td}><StatusPill>{row.status}</StatusPill></td><td className={td}><select value={row.status} disabled={busy === row.id} onChange={(event) => void run(row.id, () => updateOrderModeration(row.id, event.target.value as OrderModeration))} className={selectClass}><option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option><option value="refunded">Refunded</option><option value="return_requested">Return requested</option><option value="returned">Returned</option></select></td></tr>)}</tbody></table></div>}

              {tab === "vendors" && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[#0e130f]"><tr><th className={th}><span className="sr-only">Select</span></th><th className={th}>Vendor</th><th className={th}>Owner</th><th className={th}>Sales</th><th className={th}>Review</th><th className={th}>Action</th></tr></thead><tbody className="divide-y divide-[#1a231b]">{filtered.vendors.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-[#8b968c]">No records found.</td></tr>}{filtered.vendors.map((row) => <tr key={row.id} className="hover:bg-[#0e130f]"><td className={td}><input type="checkbox" checked={selected.has(row.id)} onChange={() => toggleSelected(row.id)} aria-label={`Select ${row.businessName}`} className="h-4 w-4 accent-[#2e7d32]" /></td><td className={td}><p className="font-semibold text-white">{row.businessName}</p><p className="text-xs text-[#8b968c]">{row.shopName}</p></td><td className={td}>{row.ownerName}</td><td className={td}>{money(row.monthlySales)}</td><td className={td}><StatusPill>{row.verificationStatus}</StatusPill></td><td className={td}><div className="flex gap-2"><button type="button" title="Approve vendor" aria-label={`Approve vendor ${row.businessName}`} onClick={() => void run(row.id, () => updateVendorReview(row.id, "approved", true))} className="rounded-lg bg-[#1b6d24] p-2 text-white hover:brightness-125"><Check className="h-4 w-4" /></button><button type="button" title="Reject vendor" aria-label={`Reject vendor ${row.businessName}`} onClick={() => void run(row.id, () => updateVendorReview(row.id, "rejected", false))} className="rounded-lg bg-[#5a2323] p-2 text-white hover:brightness-125"><X className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>}

              {tab === "products" && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[#0e130f]"><tr><th className={th}><span className="sr-only">Select</span></th><th className={th}>Product</th><th className={th}>Vendor</th><th className={th}>Price</th><th className={th}>Stock</th><th className={th}>Status</th><th className={th}>Action</th></tr></thead><tbody className="divide-y divide-[#1a231b]">{filtered.products.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-[#8b968c]">No records found.</td></tr>}{filtered.products.map((row) => <tr key={row.id} className="hover:bg-[#0e130f]"><td className={td}><input type="checkbox" checked={selected.has(row.id)} onChange={() => toggleSelected(row.id)} aria-label={`Select ${row.title}`} className="h-4 w-4 accent-[#2e7d32]" /></td><td className={td}><p className="font-semibold text-white">{row.title}</p><p className="text-xs text-[#8b968c]">{row.sku || "No SKU"}</p></td><td className={td}>{row.vendorName}</td><td className={td}>{money(row.salePrice ?? row.price)}</td><td className={`${td} ${row.stock <= 5 ? "font-bold text-[#ffb74d]" : ""}`}>{row.stock}{row.stock <= 5 ? " · low" : ""}</td><td className={td}><StatusPill>{row.status}</StatusPill></td><td className={td}><select value={row.status} disabled={busy === row.id} onChange={(event) => void run(row.id, () => updateProductModeration(row.id, event.target.value as ProductModeration))} className={selectClass}><option value="draft">Draft</option><option value="pending_review">Pending review</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="rejected">Rejected</option></select></td></tr>)}</tbody></table></div>}

              {tab === "users" && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[#0e130f]"><tr><th className={th}>User</th><th className={th}>Role</th><th className={th}>Status</th><th className={th}>Joined</th><th className={th}>Action</th></tr></thead><tbody className="divide-y divide-[#1a231b]">{filtered.users.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-[#8b968c]">No records found.</td></tr>}{filtered.users.map((row) => <tr key={row.id} className="hover:bg-[#0e130f]"><td className={td}><p className="font-semibold text-white">{row.name}</p><p className="text-xs text-[#8b968c]">{row.phone || "No phone"}</p></td><td className={td}><StatusPill>{row.role}</StatusPill></td><td className={td}><StatusPill>{row.status}</StatusPill></td><td className={td}>{new Date(row.createdAt).toLocaleDateString("en-BD")}</td><td className={td}><select value={row.status} disabled={row.role === "admin" || busy === row.id} onChange={(event) => void run(row.id, () => updateUserStatus(row.id, event.target.value as "active" | "suspended" | "banned"))} className={selectClass}><option value="active">Active</option><option value="suspended">Suspended</option><option value="banned">Banned</option></select></td></tr>)}</tbody></table></div>}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
