import { NextResponse, type NextRequest } from "next/server";
import { getSafeInternalPath } from "@/lib/auth-redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function redirectToLogin(request: NextRequest, authError: "provider" | "callback") {
  const destination = new URL("/login", request.url);
  destination.searchParams.set("authError", authError);
  return NextResponse.redirect(destination);
}

function copyAuthResponse(source: NextResponse, destination: NextResponse) {
  source.cookies.getAll().forEach((cookie) => destination.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((name) => {
    const value = source.headers.get(name);
    if (value) destination.headers.set(name, value);
  });
  return destination;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  if (searchParams.has("error") || searchParams.has("error_code")) {
    return redirectToLogin(request, "provider");
  }

  const code = searchParams.get("code");
  if (!code) {
    return redirectToLogin(request, "callback");
  }

  const destination = new URL(getSafeInternalPath(searchParams.get("next")), request.url);
  const response = NextResponse.redirect(destination);
  const supabase = await createSupabaseServerClient(response);
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return copyAuthResponse(response, redirectToLogin(request, "callback"));
  }

  return response;
}
