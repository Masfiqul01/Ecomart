import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Elevated-privilege client for server code only (API routes under
 * app/api/**). Never import this from a "use client" component — the
 * service role key bypasses RLS entirely.
 *
 * Created lazily on first use so importing this module never throws:
 * `next build` collects page data for API routes even in environments
 * without Supabase credentials (CI, fresh clones), and a module-level
 * createClient() made those builds fail with "supabaseUrl is required".
 */
let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "Supabase admin client is not configured: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  cachedClient = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return cachedClient;
}
