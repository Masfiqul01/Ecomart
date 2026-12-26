/**
 * Printable invoice HTML for a customer order.
 *
 * Product titles and variant labels come from catalogue/order data, so
 * every interpolated value is HTML-escaped before it lands in the
 * downloaded/printed document.
 */

import { formatBDT } from "./currency";
import { formatVariantSelection, type VariantSelection } from "./variant-selection";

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

/** Sum of the line totals, for the subtotal row. */
export function invoiceSubtotal(order: InvoiceOrderLike): number {
  return order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function buildInvoiceHtml(order: InvoiceOrderLike): string {
  const rows = order.items
    .map((item) => {
      const variant = formatVariantSelection(item.variantSelection);
      return `<tr><td>${escapeHtml(item.title)}${variant ? `<br/><small>${escapeHtml(variant)}</small>` : ""}</td><td style="text-align:center">${item.quantity}</td><td style="text-align:right">${formatBDT(item.unitPrice)}</td><td style="text-align:right">${formatBDT(item.unitPrice * item.quantity)}</td></tr>`;
    })
    .join("");

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>Invoice ${escapeHtml(order.orderNumber)}</title>
<style>body{font-family:sans-serif;padding:2rem;color:#222}table{width:100%;border-collapse:collapse;margin-top:1.5rem}th,td{padding:8px;border-bottom:1px solid #ddd}th{text-align:left}h1{color:#0f7a4f}.meta{color:#555}@media print{body{padding:0}}</style>
</head><body>
<h1>EcoMarket</h1>
<h2>Invoice</h2>
<p><strong>Order #${escapeHtml(order.orderNumber)}</strong><br/><span class="meta">Placed on ${escapeHtml(formatInvoiceDate(order.placedAt))} · Status: ${escapeHtml(order.status)}</span></p>
<table>
<thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<p style="text-align:right;margin-top:1rem">Subtotal: ${formatBDT(invoiceSubtotal(order))}</p>
<p style="text-align:right;font-size:1.1rem"><strong>Grand Total: ${formatBDT(order.totalAmount)}</strong></p>
</body></html>`;
}
