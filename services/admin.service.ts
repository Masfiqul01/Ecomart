import { supabase } from "@/lib/supabase";

export type AdminStatus = "active" | "suspended" | "banned";
export type VendorVerification = "pending" | "approved" | "rejected";
export type ProductModeration = "draft" | "pending_review" | "active" | "inactive" | "rejected";
export type OrderModeration = "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded" | "return_requested" | "returned";

export type AdminStats = {
  users: number;
  vendors: number;
  products: number;
  orders: number;
  pendingVendors: number;
  pendingProducts: number;
  openOrders: number;
  revenue: number;
};

export type AdminUser = {
  id: string;
  name: string;
  phone: string | null;
  role: "customer" | "vendor" | "admin";
  status: AdminStatus;
  createdAt: string;
};

export type AdminVendor = {
  id: string;
  businessName: string;
  shopName: string;
  ownerName: string;
  verificationStatus: VendorVerification;
  verified: boolean;
  featured: boolean;
  monthlySales: number;
  createdAt: string;
};

export type AdminProduct = {
  id: string;
  title: string;
  sku: string | null;
  vendorName: string;
  price: number;
  salePrice: number | null;
  stock: number;
  status: ProductModeration;
  createdAt: string;
};

export type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  total: number;
  status: OrderModeration;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  placedAt: string;
};

function relationName(value: unknown, key: "full_name" | "business_name", fallback: string) {
  const row = Array.isArray(value) ? value[0] : value;
  if (row && typeof row === "object" && key in row) {
    const name = (row as Record<string, unknown>)[key];
    return typeof name === "string" && name.trim() ? name : fallback;
  }
  return fallback;
}

async function count(table: string) {
  const { count: total, error } = await supabase.from(table).select("id", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return total ?? 0;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const [users, vendors, products, orders, pendingVendors, pendingProducts, allOrders] = await Promise.all([
    count("profiles"),
    count("vendor_profiles"),
    count("products"),
    count("orders"),
    supabase.from("vendor_profiles").select("id", { count: "exact", head: true }).eq("verification_status", "pending"),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("orders").select("total_amount, status"),
  ]);

  const orderRows = allOrders.data ?? [];
  const revenue = orderRows.reduce(
    (sum, row) => (row.status === "cancelled" || row.status === "refunded" ? sum : sum + Number(row.total_amount)),
    0
  );

  return {
    users,
    vendors,
    products,
    orders,
    pendingVendors: pendingVendors.count ?? 0,
    pendingProducts: pendingProducts.count ?? 0,
    openOrders: orderRows.filter((row) => !["delivered", "cancelled", "refunded", "returned"].includes(row.status)).length,
    revenue,
  };
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, account_status, created_at")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.full_name || "Unnamed user",
    phone: row.phone,
    role: row.role,
    status: row.account_status,
    createdAt: row.created_at,
  }));
}

export async function fetchAdminVendors(): Promise<AdminVendor[]> {
  const { data, error } = await supabase
    .from("vendor_profiles")
    .select("id, business_name, shop_name, verification_status, verified, featured, monthly_sales, created_at, profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id,
    businessName: row.business_name,
    shopName: row.shop_name,
    ownerName: relationName(row.profiles, "full_name", "Unknown owner"),
    verificationStatus: row.verification_status,
    verified: row.verified,
    featured: row.featured,
    monthlySales: Number(row.monthly_sales),
    createdAt: row.created_at,
  }));
}

export async function fetchAdminProducts(): Promise<AdminProduct[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id, title, sku, price, sale_price, stock, status, created_at, vendor_profiles(business_name)")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    sku: row.sku,
    vendorName: relationName(row.vendor_profiles, "business_name", "Unknown vendor"),
    price: Number(row.price),
    salePrice: row.sale_price === null ? null : Number(row.sale_price),
    stock: row.stock,
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("id, order_number, total_amount, status, payment_status, placed_at, profiles(full_name)")
    .order("placed_at", { ascending: false })
    .limit(300);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    customerName: relationName(row.profiles, "full_name", "Customer"),
    total: Number(row.total_amount),
    status: row.status,
    paymentStatus: row.payment_status,
    placedAt: row.placed_at,
  }));
}

export async function updateVendorReview(id: string, status: VendorVerification, verified: boolean) {
  const { error } = await supabase.from("vendor_profiles").update({ verification_status: status, verified }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function updateProductModeration(id: string, status: ProductModeration) {
  const { error } = await supabase.from("products").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function updateOrderModeration(id: string, status: OrderModeration) {
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function updateUserStatus(id: string, status: AdminStatus) {
  const { error } = await supabase.from("profiles").update({ account_status: status }).eq("id", id);
  if (error) throw new Error(error.message);
}


export async function updateOrderPayment(id:string,status:"pending"|"paid"|"failed"|"refunded"){const {error}=await supabase.from("orders").update({payment_status:status}).eq("id",id);if(error)throw new Error(error.message);}
