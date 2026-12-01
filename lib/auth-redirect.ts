export function getSafeInternalPath(value: string | null, fallback = "/account") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }

  const destination = new URL(value, "https://ecomart.invalid");
  return destination.origin === "https://ecomart.invalid"
    ? `${destination.pathname}${destination.search}${destination.hash}`
    : fallback;
}
