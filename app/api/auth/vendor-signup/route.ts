import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getPasswordStrengthError, isValidEmail } from "@/services/validation.service";

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

const MAX_REQUEST_BYTES = 16 * 1024;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ error: "Expected a JSON signup request." }, { status: 415 });
  }

  const bodyText = await request.text();
  if (new TextEncoder().encode(bodyText).length > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Signup request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return NextResponse.json({ error: "Invalid signup request." }, { status: 400 });
  }

  if (!isRecord(body)) {
    return NextResponse.json({ error: "Invalid signup request." }, { status: 400 });
  }

  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const businessName = typeof body.businessName === "string" ? body.businessName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (
    !fullName ||
    fullName.length > 120 ||
    !businessName ||
    businessName.length > 120 ||
    !email ||
    email.length > 254 ||
    !phone ||
    phone.length > 40 ||
    !password
  ) {
    return NextResponse.json({ error: "Please enter valid signup details." }, { status: 400 });
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const passwordError = getPasswordStrengthError(password);
  if (passwordError) {
    return NextResponse.json({ error: passwordError }, { status: 400 });
  }

  const signupClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
  const { data, error } = await signupClient.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, phone } },
  });

  if (error) {
    const message = error.message.toLowerCase().includes("already registered")
      ? "A vendor account with this email already exists."
      : error.message;
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (data.user?.identities && data.user.identities.length === 0) {
    return NextResponse.json(
      { error: "A vendor account with this email already exists." },
      { status: 409 }
    );
  }

  if (!data.user) {
    return NextResponse.json({ error: "Something went wrong creating your account." }, { status: 500 });
  }

  const { data: profile, error: roleError } = await getSupabaseAdmin()
    .from("profiles")
    .update({ role: "vendor" })
    .eq("id", data.user.id)
    .select("id")
    .maybeSingle();

  if (roleError || !profile) {
    if (roleError) console.error("Could not assign vendor role after signup.", roleError);
    const { error: cleanupError } = await getSupabaseAdmin().auth.admin.deleteUser(data.user.id);
    if (cleanupError) console.error("Could not clean up incomplete vendor signup.", cleanupError);
    return NextResponse.json(
      { error: "Could not finish vendor registration. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    session: data.session
      ? { access_token: data.session.access_token, refresh_token: data.session.refresh_token }
      : null,
  });
}
