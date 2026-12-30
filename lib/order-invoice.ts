/**
 * Printable invoice HTML for a customer order.
 *
 * Product titles and variant labels come from catalogue/order data, so
 * every interpolated value is HTML-escaped before it lands in the
 * downloaded/printed document.
 */

import { formatBDT } from "./currency";
import { formatVariantSelection, type VariantSelection } from "./variant-selection";
import { getOrderTimeline } from "./order-timeline";
import type { OrderStatus } from "@/services/order.service";

export type InvoiceOrderLike = {
  orderNumber: string;
  placedAt: string;
  status: string;
  totalAmount: number;
  items: {
    title: string;
    quantity: number;
    unitPrice: number;
    variantSelection?: VariantSelection | null;
  }[];
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInvoiceDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

/** Total units across all lines, for the invoice header. */
export function invoiceItemCount(order: InvoiceOrderLike): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

/** Header line naming how many items (and lines) the invoice covers. */
export function invoiceItemCountLine(order: InvoiceOrderLike): string {
  const units = invoiceItemCount(order);
  const lines = order.items.length;
  return `${units} item${units === 1 ? "" : "s"} in ${lines} line${lines === 1 ? "" : "s"}`;
}

/** Sum of the line totals, for the subtotal row. */
export function invoiceSubtotal(order: InvoiceOrderLike): number {
  return order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

/**
 * Difference between the charged total and the item subtotal
 * (shipping, tax and discounts combined). The order record does not
 * carry those components separately, so the invoice shows one honest
 * combined row instead of inventing a breakdown. Null when the total
 * already equals the subtotal.
 */
export function invoiceAdjustment(
  order: InvoiceOrderLike
): { label: string; amount: number } | null {
  const amount = Math.round((order.totalAmount - invoiceSubtotal(order)) * 100) / 100;
  if (amount === 0) return null;
  return {
    label:
      amount > 0
        ? "Shipping, tax & other charges"
        : "Discounts & adjustments",
    amount,
  };
}

const KNOWN_STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
  "return_requested",
  "returned",
];

/**
 * One-line delivery progress for the printed invoice, reusing the
 * account timeline model: completed/current steps are marked, and
 * exception statuses say so in words instead of showing progress.
 * Unknown statuses fall back to the raw status text.
 */
export function invoiceStatusLine(status: string): string {
  if (!KNOWN_STATUSES.includes(status as OrderStatus)) return status;
  const timeline = getOrderTimeline(status as OrderStatus);
  if (timeline.exception) return timeline.exception.label;
  return timeline.steps
    .map((step) =>
      step.state === "complete"
        ? `${step.label} \u2713`
        : step.state === "current"
          ? `${step.label} (current)`
          : step.label
    )
    .join(" \u2192 ");
}

export function buildInvoiceHtml(order: InvoiceOrderLike): string {
  const rows = order.items
    .map((item, index) => {
      const variant = formatVariantSelection(item.variantSelection);
      return `<tr><td style="text-align:center">${index + 1}</td><td>${escapeHtml(item.title)}${variant ? `<br/><small>${escapeHtml(variant)}</small>` : ""}</td><td style="text-align:center">${item.quantity}</td><td style="text-align:right">${formatBDT(item.unitPrice)}</td><td style="text-align:right">${formatBDT(item.unitPrice * item.quantity)}</td></tr>`;
    })
    .join("");

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>Invoice ${escapeHtml(order.orderNumber)}</title>
<style>body{font-family:sans-serif;padding:2rem;color:#222}table{width:100%;border-collapse:collapse;margin-top:1.5rem}th,td{padding:8px;border-bottom:1px solid #ddd}th{text-align:left}h1{color:#0f7a4f}.meta{color:#555}@media print{body{padding:0}}</style>
</head><body>
<h1>EcoMarket</h1>
<h2>Invoice</h2>
<p><strong>Order #${escapeHtml(order.orderNumber)}</strong><br/><span class="meta">Placed on ${escapeHtml(formatInvoiceDate(order.placedAt))} · Status: ${escapeHtml(invoiceStatusLine(order.status))} · ${escapeHtml(invoiceItemCountLine(order))}</span></p>
<table>
<thead><tr><th style="text-align:center">#</th><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<p style="text-align:right;margin-top:1rem">Subtotal: ${formatBDT(invoiceSubtotal(order))}</p>
${(() => { const adjustment = invoiceAdjustment(order); return adjustment ? `<p style="text-align:right">${escapeHtml(adjustment.label)}: ${adjustment.amount < 0 ? "-" : ""}${formatBDT(Math.abs(adjustment.amount))}</p>` : ""; })()}
<p style="text-align:right;font-size:1.1rem"><strong>Grand Total: ${formatBDT(order.totalAmount)}</strong></p>
</body></html>`;
}
