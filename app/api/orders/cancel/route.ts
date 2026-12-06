import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ORDER_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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
    return NextResponse.json({ error: "Expected a JSON cancellation request." }, { status: 415 });
  }

  const bodyText = await request.text();
  if (new TextEncoder().encode(bodyText).length > 1024) {
    return NextResponse.json({ error: "Cancellation request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return NextResponse.json({ error: "Invalid JSON cancellation request." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("orderId" in body) ||
    typeof body.orderId !== "string" ||
    !ORDER_ID_PATTERN.test(body.orderId)
  ) {
    return NextResponse.json({ error: "A valid order ID is required." }, { status: 400 });
  }

  const authResponse = NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const supabase = await createSupabaseServerClient(authResponse);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return responseWithAuthCookies(authResponse, { error: "Please sign in again to cancel your order." }, 401);
  }

  const { data, error } = await supabase.rpc("cancel_customer_order", {
    p_order_id: body.orderId,
  });

  if (error) {
    if (error.code === "P0001") {
      return responseWithAuthCookies(authResponse, { error: error.message }, 409);
    }
    console.error("Secure order cancellation failed.", error);
    return responseWithAuthCookies(authResponse, { error: "The order could not be cancelled." }, 500);
  }

  if (typeof data !== "string") {
    console.error("Secure order cancellation returned an invalid response.", data);
    return responseWithAuthCookies(
      authResponse,
      { error: "The cancellation could not be confirmed. Please refresh your order history." },
      500
    );
  }

  return responseWithAuthCookies(authResponse, { orderNumber: data }, 200);
}
