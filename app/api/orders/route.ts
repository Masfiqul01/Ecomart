import { NextResponse } from "next/server";
import type { DeliveryMethodOption, ShippingInfo } from "@/services/order.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseVariantSelection, type VariantSelection } from "@/lib/variant-selection";

const MAX_REQUEST_BYTES = 32 * 1024;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type OrderRequestItem = { productId: string; quantity: number; variantSelection?: VariantSelection };
type OrderRequest = {
  idempotencyKey: string;
  items: OrderRequestItem[];
  shipping: ShippingInfo;
  delivery: DeliveryMethodOption;
  promoCode: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBoundedString(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

function parseOrderRequest(value: unknown): OrderRequest | null {
  if (!isRecord(value)) return null;
  const idempotencyKey = value.idempotencyKey;
  if (typeof idempotencyKey !== "string" || !UUID_PATTERN.test(idempotencyKey)) return null;
  if (!Array.isArray(value.items) || value.items.length < 1 || value.items.length > 40) return null;

  const items: OrderRequestItem[] = [];
  for (const item of value.items) {
    if (
      !isRecord(item) ||
      typeof item.productId !== "string" ||
      !UUID_PATTERN.test(item.productId) ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 100
    ) {
      return null;
    }
    // Shape only here; group/option existence is checked against the
    // database below and again inside the place_customer_order RPC.
    const variantSelection = parseVariantSelection(item.variantSelection);
    if (variantSelection === null) return null;
    items.push({
      productId: item.productId,
      quantity: item.quantity,
      ...(variantSelection ? { variantSelection } : {}),
    });
  }

  // The same product may appear once per variant, but never twice with
  // the identical selection (that is one cart line, not two).
  const lineKeys = items.map(
    (item) =>
      `${item.productId}::${Object.entries(item.variantSelection ?? {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([group, value]) => `${group}=${value}`)
        .join("|")}`
  );
  if (new Set(lineKeys).size !== lineKeys.length) return null;

  if (!isRecord(value.shipping)) return null;
  const shipping = value.shipping;
  if (
    !isBoundedString(shipping.fullName, 1, 120) ||
    !isBoundedString(shipping.email, 3, 254) ||
    !EMAIL_PATTERN.test(shipping.email.trim()) ||
    !isBoundedString(shipping.phone, 5, 40) ||
    !isBoundedString(shipping.street, 1, 300) ||
    !isBoundedString(shipping.city, 1, 120) ||
    !isBoundedString(shipping.state, 1, 120) ||
    !isBoundedString(shipping.zipCode, 1, 32)
  ) {
    return null;
  }

  if (value.delivery !== "standard" && value.delivery !== "eco") return null;

  // Shape only: the RPC re-validates the code and rejects invalid ones.
  let promoCode: string | null = null;
  if (value.promoCode !== undefined && value.promoCode !== null) {
    if (typeof value.promoCode !== "string" || value.promoCode.trim().length > 32) return null;
    promoCode = value.promoCode.trim() || null;
  }

  return {
    idempotencyKey,
    items,
    shipping: {
      fullName: shipping.fullName.trim(),
      email: shipping.email.trim(),
      phone: shipping.phone.trim(),
      street: shipping.street.trim(),
      city: shipping.city.trim(),
      state: shipping.state.trim(),
      zipCode: shipping.zipCode.trim(),
    },
    delivery: value.delivery,
    promoCode,
  };
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function responseWithAuthCookies(source: NextResponse, body: unknown, status: number): NextResponse {
  const response = NextResponse.json(body, { status });
  source.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((name) => {
    const value = source.headers.get(name);
    if (value) response.headers.set(name, value);
  });
  return response;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Expected a JSON order request." }, { status: 415 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Order request is too large." }, { status: 413 });
  }

  const bodyText = await request.text();
  if (new TextEncoder().encode(bodyText).length > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Order request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return NextResponse.json({ error: "Invalid JSON order request." }, { status: 400 });
  }

  const orderRequest = parseOrderRequest(body);
  if (!orderRequest) {
    return NextResponse.json({ error: "Please provide valid order and shipping details." }, { status: 400 });
  }

  const authResponse = NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const supabase = await createSupabaseServerClient(authResponse);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return responseWithAuthCookies(authResponse, { error: "Please sign in again to place your order." }, 401);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Could not validate customer access for order placement.", profileError);
    return responseWithAuthCookies(
      authResponse,
      { error: "Unable to validate your account. Please try again." },
      503
    );
  }

  if (profile?.role !== "customer" || profile.account_status !== "active") {
    return responseWithAuthCookies(authResponse, { error: "An active customer account is required." }, 403);
  }

  const hasVariantSelection = orderRequest.items.some((item) => item.variantSelection);

  if (hasVariantSelection) {
    // Validate every picked group/option against the product's real
    // variant groups before charging anything. The RPC repeats this and
    // is the authority on the price delta; this just fails fast with a
    // clear 400 instead of a generic order failure.
    const productIds = [...new Set(orderRequest.items.map((item) => item.productId))];
    const { data: variantRows, error: variantError } = await supabase
      .from("products")
      .select("id, product_variant_groups(name, product_variant_options(value))")
      .in("id", productIds);

    if (variantError) {
      console.error("Could not validate variant selections for order placement.", variantError);
      return responseWithAuthCookies(
        authResponse,
        { error: "Unable to validate your order. Please try again." },
        503
      );
    }

    type VariantRow = {
      id: string;
      product_variant_groups: { name: string; product_variant_options: { value: string }[] }[] | null;
    };
    const groupsByProduct = new Map(
      ((variantRows ?? []) as unknown as VariantRow[]).map((row) => [
        row.id,
        row.product_variant_groups ?? [],
      ])
    );

    for (const item of orderRequest.items) {
      if (!item.variantSelection) continue;
      const groups = groupsByProduct.get(item.productId) ?? [];
      for (const [groupName, value] of Object.entries(item.variantSelection)) {
        const group = groups.find((candidate) => candidate.name === groupName);
        if (!group || !group.product_variant_options.some((option) => option.value === value)) {
          return responseWithAuthCookies(
            authResponse,
            { error: "One or more selected product options are no longer available." },
            400
          );
        }
      }
    }

    // Until the variant migration is applied, the live RPC would ignore
    // variant_selection inside p_items — silently dropping the chosen
    // option and its price delta. Like promo codes, variant orders wait
    // for the migration instead; orders without variants are unaffected
    // and keep working on the old RPC.
    const { error: supportError } = await supabase.rpc(
      "place_customer_order_supports_variants"
    );
    if (supportError) {
      if (supportError.code === "PGRST202" || supportError.code === "42883") {
        return responseWithAuthCookies(
          authResponse,
          {
            error:
              "Ordering a specific product option is not active yet. Please try again shortly.",
          },
          503
        );
      }
      console.error("Variant order support check failed.", supportError);
      return responseWithAuthCookies(
        authResponse,
        { error: "The order could not be placed. Please try again." },
        503
      );
    }
  }

  const rpcItems = orderRequest.items.map((item) => ({
    product_id: item.productId,
    quantity: item.quantity,
    ...(item.variantSelection ? { variant_selection: item.variantSelection } : {}),
  }));

  let { data, error } = await supabase.rpc("place_customer_order", {
    p_idempotency_key: orderRequest.idempotencyKey,
    p_items: rpcItems,
    p_shipping_address: orderRequest.shipping,
    p_delivery_method: orderRequest.delivery,
    p_promo_code: orderRequest.promoCode,
  });

  // Until the promo migration is applied in Supabase the 5-argument RPC
  // does not exist yet. Non-promo orders fall back to the original
  // 4-argument function so checkout never breaks; promo orders wait for
  // the migration instead of silently losing their discount.
  const promoRpcMissing =
    error && (error.code === "PGRST202" || error.code === "42883");
  if (promoRpcMissing && orderRequest.promoCode === null) {
    ({ data, error } = await supabase.rpc("place_customer_order", {
      p_idempotency_key: orderRequest.idempotencyKey,
      p_items: rpcItems,
      p_shipping_address: orderRequest.shipping,
      p_delivery_method: orderRequest.delivery,
    }));
  } else if (promoRpcMissing) {
    return responseWithAuthCookies(
      authResponse,
      { error: "Promo codes are not active yet. Please place the order without the code or try again shortly." },
      503
    );
  }

  if (error) {
    if (error.code === "P0001") {
      return responseWithAuthCookies(authResponse, { error: error.message }, 409);
    }
    console.error("Secure order placement failed.", error);
    return responseWithAuthCookies(
      authResponse,
      { error: "The order could not be placed. Please try again." },
      500
    );
  }

  const result = Array.isArray(data) ? data[0] : null;
  if (!isRecord(result) || typeof result.order_number !== "string") {
    console.error("Secure order placement returned an invalid response.", data);
    return responseWithAuthCookies(
      authResponse,
      { error: "The order could not be confirmed. Please check your order history." },
      500
    );
  }

  return responseWithAuthCookies(authResponse, { orderNumber: result.order_number }, 201);
}
