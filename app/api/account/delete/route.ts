import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

/**
 * Deleting a user's own auth.users row requires the service-role key, which
 * must never touch the browser — this route verifies the caller's bearer
 * token server-side first, then performs the deletion on their behalf.
 * Every table referencing profiles(id) uses ON DELETE CASCADE, so this one
 * call cleans up the whole account (addresses, sessions, vendor profile, etc).
 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  let sameOrigin = false;
  try {
    sameOrigin = Boolean(origin) && new URL(origin as string).origin === new URL(request.url).origin;
  } catch {
    sameOrigin = false;
  }
  if (!sameOrigin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const authHeader = request.headers.get("authorization");
  const accessToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!accessToken) {
    return NextResponse.json({ error: "Missing session token." }, { status: 401 });
  }

  const requestClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  const {
    data: { user },
    error: userError,
  } = await requestClient.auth.getUser(accessToken);

  if (userError || !user) {
    return NextResponse.json({ error: "Invalid or expired session." }, { status: 401 });
  }

  const { error: deleteError } = await getSupabaseAdmin().auth.admin.deleteUser(user.id);

  if (deleteError) {
    console.error("Account deletion failed.", deleteError);
    return NextResponse.json(
      { error: "Your account could not be deleted. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
