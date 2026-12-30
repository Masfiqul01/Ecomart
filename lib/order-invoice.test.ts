import { describe, expect, it } from "vitest";
import {
  buildInvoiceHtml,
  escapeHtml,
  invoiceAdjustment,
  invoiceItemCount,
  invoiceItemCountLine,
  invoiceStatusLine,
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

describe("invoiceStatusLine", () => {
  it("marks completed and current delivery steps", () => {
    expect(invoiceStatusLine("shipped")).toBe(
      "Order placed \u2713 \u2192 Processing \u2193 \u2192 In transit (current) \u2192 Delivered".replace("\u2193", "\u2713")
    );
    expect(invoiceStatusLine("pending")).toContain("Order placed (current)");
  });

  it("names exception statuses and passes unknown ones through", () => {
    expect(invoiceStatusLine("cancelled")).toBe("Order cancelled");
    expect(invoiceStatusLine("mystery")).toBe("mystery");
  });

  it("lands in the printed invoice HTML", () => {
    expect(buildInvoiceHtml({ ...order, status: "processing" })).toContain(
      "Processing (current)"
    );
  });
});

describe("invoice item count", () => {
  it("sums units across lines", () => {
    expect(invoiceItemCount(order)).toBe(3);
    expect(invoiceItemCountLine(order)).toBe("3 items in 2 lines");
  });

  it("uses singular wording for one item on one line", () => {
    const single = { ...order, items: [order.items[1]] };
    expect(invoiceItemCountLine(single)).toBe("1 item in 1 line");
    expect(buildInvoiceHtml(order)).toContain("3 items in 2 lines");
  });
});

describe("invoice line numbers", () => {
  it("numbers each line in order", () => {
    const html = buildInvoiceHtml(order);
    expect(html).toContain('<th style="text-align:center">#</th>');
    expect(html.indexOf(">1</td>")).toBeLessThan(html.indexOf(">2</td>"));
    expect(html).not.toContain(">3</td>");
  });
});
