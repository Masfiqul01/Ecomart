import { CheckCircle2, PackageSearch, RefreshCw, RotateCcw, Truck, XCircle } from "lucide-react";
import type { CartItem } from "@/app/context/CartContext";
import { supabase } from "@/lib/supabase";
import type { VariantSelection } from "@/lib/variant-selection";

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"
  | "return_requested"
  | "returned";

export const STATUS_BADGE: Record<OrderStatus, { label: string; className: string; icon: typeof Truck }> = {
  pending: { label: "Pending", className: "bg-surface-container-highest text-on-surface-variant", icon: PackageSearch },
  processing: { label: "Processing", className: "bg-primary-container/15 text-primary", icon: RefreshCw },
  shipped: { label: "In Transit", className: "bg-secondary-container text-on-secondary-container", icon: Truck },
  delivered: {
    label: "Delivered",
    className: "bg-surface-container-highest text-on-surface-variant",
    icon: CheckCircle2,
  },
  cancelled: { label: "Cancelled", className: "bg-error-container text-on-error-container", icon: XCircle },
  refunded: { label: "Refunded", className: "bg-error-container text-on-error-container", icon: RotateCcw },
  return_requested: {
    label: "Return Requested",
    className: "bg-secondary-container text-on-secondary-container",
    icon: RotateCcw,
  },
  returned: { label: "Returned", className: "bg-surface-container-highest text-on-surface-variant", icon: RotateCcw },
};

export function formatOrderDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

export const TAX_RATE = 0.08;

export type ShippingInfo = {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
};

export type DeliveryMethodOption = "standard" | "eco";

export type RealOrderItem = {
  id: string;
  productId: string | null;
  title: string;
  image: string | null;
  quantity: number;
  unitPrice: number;
  /** Variant options chosen for this line, as saved in order_items.variant_selection. */
  variantSelection: VariantSelection | null;
};

export type RealOrder = {
  id: string;
  orderNumber: string;
  placedAt: string;
  status: OrderStatus;
  totalAmount: number;
  items: RealOrderItem[];
};

export type OrderStatusEvent = { id: string; status: string; note: string | null; createdAt: string };

export type PlaceOrderResult = { success: true; orderNumber: string } | { success: false; error: string };
export type OrderActionResult = { success: true; orderNumber: string } | { success: false; error: string };

export async function cancelCustomerOrder(orderId: string): Promise<OrderActionResult> {
  let response: Response;
  try {
    response = await fetch("/api/orders/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
  } catch {
    return { success: false, error: "Could not reach the order service. Please try again." };
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    return { success: false, error: "The order service returned an invalid response." };
  }

  if (
    typeof result === "object" &&
    result !== null &&
    "orderNumber" in result &&
    typeof result.orderNumber === "string" &&
    response.ok
  ) {
    return { success: true, orderNumber: result.orderNumber };
  }

  const errorMessage =
    typeof result === "object" && result !== null && "error" in result && typeof result.error === "string"
      ? result.error
      : "The order could not be cancelled. Please try again.";
  return { success: false, error: errorMessage };
}

async function getOrderIdempotencyKey(
  items: CartItem[],
  shipping: ShippingInfo,
  delivery: DeliveryMethodOption,
  promoCode: string | null
): Promise<{ key: string; storageKey: string }> {
  const request = {
    items: items.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
      ...(item.variantSelection ? { variantSelection: item.variantSelection } : {}),
    })),
    shipping,
    delivery,
    promoCode,
  };
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(request)));
  const fingerprint = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const storageKey = `eco-mart:order-idempotency:${fingerprint}`;
  const existingKey = window.sessionStorage.getItem(storageKey);

  if (existingKey && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existingKey)) {
    return { key: existingKey, storageKey };
  }

  const key = crypto.randomUUID();
  window.sessionStorage.setItem(storageKey, key);
  return { key, storageKey };
}

export async function placeOrder(
  items: CartItem[],
  shipping: ShippingInfo,
  delivery: DeliveryMethodOption,
  promoCode?: string
): Promise<PlaceOrderResult> {
  if (items.length === 0) {
    return { success: false, error: "Your cart is empty." };
  }

  const normalizedPromoCode = promoCode?.trim() ? promoCode.trim() : null;

  let idempotency: { key: string; storageKey: string };
  try {
    idempotency = await getOrderIdempotencyKey(items, shipping, delivery, normalizedPromoCode);
  } catch {
    return { success: false, error: "Unable to prepare a secure order retry. Please check your browser settings." };
  }

  let response: Response;
  try {
    response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotencyKey: idempotency.key,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          ...(item.variantSelection ? { variantSelection: item.variantSelection } : {}),
        })),
        shipping,
        delivery,
        promoCode: normalizedPromoCode,
      }),
    });
  } catch {
    return { success: false, error: "Could not reach the order service. Please retry your order." };
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    return { success: false, error: "The order service returned an invalid response. Please check your orders." };
  }

  if (
    typeof result !== "object" ||
    result === null ||
    !("orderNumber" in result) ||
    typeof result.orderNumber !== "string"
  ) {
    const errorMessage =
      typeof result === "object" &&
      result !== null &&
      "error" in result &&
      typeof result.error === "string"
        ? result.error
        : "The order could not be placed. Please try again.";
    return { success: false, error: errorMessage };
  }

  if (!response.ok) {
    return { success: false, error: "The order could not be placed. Please try again." };
  }

  window.sessionStorage.removeItem(idempotency.storageKey);
  return { success: true, orderNumber: result.orderNumber };
}

type OrderRow = {
  id: string;
  order_number: string;
  status: OrderStatus;
  total_amount: number;
  placed_at: string;
  order_items: {
    id: string;
    product_id: string | null;
    product_title_snapshot: string;
    product_image_snapshot: string | null;
    quantity: number;
    unit_price: number;
    variant_selection: VariantSelection | null;
  }[];
};

export async function fetchCustomerOrders(customerId: string): Promise<RealOrder[]> {
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, status, total_amount, placed_at, order_items(id, product_id, product_title_snapshot, product_image_snapshot, quantity, unit_price, variant_selection)"
    )
    .eq("customer_id", customerId)
    .order("placed_at", { ascending: false });

  if (error || !data) return [];

  return (data as unknown as OrderRow[]).map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    placedAt: row.placed_at,
    status: row.status,
    totalAmount: row.total_amount,
    items: row.order_items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      title: item.product_title_snapshot,
      image: item.product_image_snapshot,
      quantity: item.quantity,
      unitPrice: item.unit_price,
      variantSelection: item.variant_selection ?? null,
    })),
  }));
}

export async function fetchOrderStatusHistory(orderId: string): Promise<OrderStatusEvent[]> {
  const { data } = await supabase
    .from("order_status_history")
    .select("id, status, note, created_at")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  return (data ?? []).map((row) => ({ id: row.id, status: row.status, note: row.note, createdAt: row.created_at }));
}
