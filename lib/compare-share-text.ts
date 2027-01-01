/**
 * Plain-text comparison summary for sharing outside the site
 * (messengers, email). The share link alone says nothing about
 * which product wins; this text names each product with its price
 * and, when a cheapest-per-unit winner is proven, how much it
 * saves — the same figures the comparison table badges, never
 * invented for the message.
 */

export type CompareShareEntry = {
  title: string;
  /** Pre-formatted price, e.g. "৳1,200". */
  priceLabel: string;
  /** Per-unit savings copy for the proven winner, when there is one. */
  savingsLabel?: string | null;
};

export function buildCompareShareText(
  entries: readonly CompareShareEntry[],
  shareUrl: string
): string {
  const lines = entries.map((entry) => {
    const savings = entry.savingsLabel ? ` — ${entry.savingsLabel}` : "";
    return `- ${entry.title}: ${entry.priceLabel}${savings}`;
  });
  return [
    `Comparing ${entries.length} product${entries.length === 1 ? "" : "s"} on EcoMarket:`,
    ...lines,
    shareUrl,
  ].join("\n");
}

/** WhatsApp share link carrying the same comparison summary text. */
export function buildCompareWhatsAppShareUrl(
  entries: readonly CompareShareEntry[],
  shareUrl: string
): string {
  return `https://wa.me/?text=${encodeURIComponent(
    buildCompareShareText(entries, shareUrl)
  )}`;
}
