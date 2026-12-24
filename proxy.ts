import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const CUSTOMER_PATHS = /^\/(?:account(?:\/|$)|checkout(?:\/|$))/;
const VENDOR_PATHS = /^\/vendor\/(?:dashboard|orders|products|inventory|customers|payouts|promotions|settings)(?:\/|$)/;
const ADMIN_PATHS = /^\/admin(?:\/|$)/;
type CookieToSet = { name: string; value: string; options: CookieOptions };

function copyAuthResponse(source: NextResponse, destination: NextResponse) {
  source.cookies.getAll().forEach((cookie) => destination.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((name) => {
    const value = source.headers.get(name);
    if (value) destination.headers.set(name, value);
  });
  return destination;
}

function redirectWithAuthCookies(response: NextResponse, destination: URL) {
  return copyAuthResponse(response, NextResponse.redirect(destination));
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[], headers: Record<string, string>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
          Object.entries(headers).forEach(([name, value]) => supabaseResponse.headers.set(name, value));
        },
      },
    }
  );

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (claimsError && claimsError.name !== "AuthSessionMissingError") {
    console.error("Supabase session validation failed in proxy.", claimsError);
    return copyAuthResponse(
      supabaseResponse,
      new NextResponse("Unable to validate your session. Please try again.", { status: 503 })
    );
  }

  const pathname = request.nextUrl.pathname;
  const isCustomerPath = CUSTOMER_PATHS.test(pathname);
  const isVendorPath = VENDOR_PATHS.test(pathname);
  const isAdminPath = ADMIN_PATHS.test(pathname);

  if (isCustomerPath || isVendorPath || isAdminPath) {
    supabaseResponse.headers.set("Cache-Control", "private, no-store");
  }

  if (!isCustomerPath && !isVendorPath && !isAdminPath) {
    return supabaseResponse;
  }

  const userId = typeof claims?.sub === "string" ? claims.sub : null;
  if (!userId) {
    const loginUrl = new URL(isVendorPath ? "/vendor/login" : "/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return redirectWithAuthCookies(supabaseResponse, loginUrl);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("Supabase profile authorization failed in proxy.", profileError);
    return copyAuthResponse(
      supabaseResponse,
      new NextResponse("Unable to verify your account access. Please try again.", { status: 503 })
    );
  }

  if (!profile) {
    return copyAuthResponse(
      supabaseResponse,
      new NextResponse("Your account profile could not be found.", { status: 403 })
    );
  }

  if (isVendorPath && profile.role !== "vendor") {
    const destination = profile.role === "customer" ? "/account" : "/admin";
    return redirectWithAuthCookies(supabaseResponse, new URL(destination, request.url));
  }

  if (isCustomerPath && profile.role !== "customer") {
    const destination = profile.role === "vendor" ? "/vendor/dashboard" : "/admin";
    return redirectWithAuthCookies(supabaseResponse, new URL(destination, request.url));
  }

  if (isAdminPath && profile.role !== "admin") {
    const destination = profile.role === "vendor" ? "/vendor/dashboard" : "/account";
    return redirectWithAuthCookies(supabaseResponse, new URL(destination, request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
