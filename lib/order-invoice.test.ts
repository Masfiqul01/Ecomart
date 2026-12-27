import { describe, expect, it } from "vitest";
import {
  buildInvoiceHtml,
  escapeHtml,
  invoiceAdjustment,
  invoiceSubtotal,
} from "./order-invoice";

const order = {
  orderNumber: "EM-1001",
  placedAt: "2026-12-20T10:00:00.000Z",
  status: "delivered",
  totalAmount: 1250,
  items: [
    { title: "Organic Honey", quantity: 2, unitPrice: 500, variantSelection: { Size: "500g" } },
    { title: "Rice", quantity: 1, unitPrice: 250, variantSelection: null },
  ],
};

describe("escapeHtml", () => {
  it("neutralises markup in catalogue text", () => {
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;"
    );
    expect(escapeHtml("Fish & Chips")).toBe("Fish &amp; Chips");
  });
});

describe("buildInvoiceHtml", () => {
  it("includes order meta, line totals and grand total", () => {
    const html = buildInvoiceHtml(order);
    expect(html).toContain("Order #EM-1001");
    expect(html).toContain("Organic Honey");
    expect(html).toContain("Grand Total");
    expect(invoiceSubtotal(order)).toBe(1250);
  });

  it("escapes hostile item titles instead of embedding them raw", () => {
    const html = buildInvoiceHtml({
      ...order,
      items: [{ title: "<img src=x onerror=alert(1)>", quantity: 1, unitPrice: 10 }],
    });
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img");
  });
});

describe("invoiceAdjustment", () => {
  it("is null when the total equals the subtotal", () => {
    expect(invoiceAdjustment(order)).toBeNull();
    expect(buildInvoiceHtml(order)).not.toContain("other charges");
  });

  it("labels a higher total as charges and a lower one as discounts", () => {
    expect(invoiceAdjustment({ ...order, totalAmount: 1350 })).toEqual({
      label: "Shipping, tax & other charges",
      amount: 100,
    });
    expect(invoiceAdjustment({ ...order, totalAmount: 1150 })).toEqual({
      label: "Discounts & adjustments",
      amount: -100,
    });
    expect(buildInvoiceHtml({ ...order, totalAmount: 1150 })).toContain(
      "Discounts &amp; adjustments"
    );
  });
});
