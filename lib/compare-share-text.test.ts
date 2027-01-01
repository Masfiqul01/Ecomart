import { describe, expect, it } from "vitest";
import { buildCompareShareText, buildCompareWhatsAppShareUrl } from "./compare-share-text";

describe("buildCompareShareText", () => {
  it("names products, prices, proven savings and the link", () => {
    expect(
      buildCompareShareText(
        [
          {
            title: "Olive Oil 500ml",
            priceLabel: "৳1,200",
            savingsLabel: "cheapest per unit, saves ৳20 per 100ml (14% less)",
          },
          { title: "Olive Oil 1L", priceLabel: "৳2,600" },
        ],
        "https://ecomart.masfiqul.me/compare?ids=1,2"
      )
    ).toBe(
      [
        "Comparing 2 products on EcoMarket:",
        "- Olive Oil 500ml: ৳1,200 — cheapest per unit, saves ৳20 per 100ml (14% less)",
        "- Olive Oil 1L: ৳2,600",
        "https://ecomart.masfiqul.me/compare?ids=1,2",
      ].join("\n")
    );
  });

  it("uses singular copy and omits absent savings", () => {
    const text = buildCompareShareText(
      [{ title: "Honey", priceLabel: "৳800", savingsLabel: null }],
      "https://example.test/compare?ids=3"
    );
    expect(text).toContain("Comparing 1 product on EcoMarket:");
    expect(text).not.toContain("saves");
  });
});

describe("buildCompareWhatsAppShareUrl", () => {
  it("encodes the summary text into a wa.me link", () => {
    const url = buildCompareWhatsAppShareUrl(
      [{ title: "Rice 5kg", priceLabel: "৳650" }],
      "https://ecomart.masfiqul.me/compare?ids=1"
    );
    expect(url.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1])).toContain("Rice 5kg: ৳650");
  });
});
