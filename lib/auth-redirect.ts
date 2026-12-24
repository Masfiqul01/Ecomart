export function getSafeInternalPath(value: string | null, fallback = "/account") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }

  const destination = new URL(value, "https://ecomart.invalid");
  return destination.origin === "https://ecomart.invalid"
    ? `${destination.pathname}${destination.search}${destination.hash}`
    : fallback;
}

export type LoginRole = "customer" | "vendor" | "admin";

/**
 * Where to send a user right after a successful email/password login.
 * Admins land in the admin area (preserving an `/admin…` deep link such as
 * `/admin?tab=vendors`), vendors in the vendor area, and customers on the
 * requested internal path or their account page. A `next` pointing at an
 * area the role cannot use is ignored instead of bouncing through guards.
 */
export function getPostLoginPath(role: LoginRole, next: string | null): string {
  const safeNext = getSafeInternalPath(next, "");
  if (role === "admin") {
    return safeNext === "/admin" || safeNext.startsWith("/admin/") || safeNext.startsWith("/admin?")
      ? safeNext
      : "/admin";
  }
  if (role === "vendor") {
    return safeNext.startsWith("/vendor/") && safeNext !== "/vendor/login"
      ? safeNext
      : "/vendor/dashboard";
  }
  return safeNext && !safeNext.startsWith("/admin") && !safeNext.startsWith("/vendor/")
    ? safeNext
    : "/account";
}
