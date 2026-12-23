import { describe, expect, it } from "vitest";
import { buildBreadcrumbJsonLd } from "./structured-data";

describe("buildBreadcrumbJsonLd", () => {
  it("builds a positioned BreadcrumbList for a product trail", () => {
    expect(
      buildBreadcrumbJsonLd([
        { name: "Home", url: "https://ecomart.masfiqul.me/" },
        { name: "Marketplace", url: "https://ecomart.masfiqul.me/marketplace" },
        { name: "Organic Honey" },
      ])
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://ecomart.masfiqul.me/" },
        {
          "@type": "ListItem",
          position: 2,
          name: "Marketplace",
          item: "https://ecomart.masfiqul.me/marketplace",
        },
        { "@type": "ListItem", position: 3, name: "Organic Honey" },
      ],
    });
  });

  it("drops blank names and renumbers positions", () => {
    const result = buildBreadcrumbJsonLd([
      { name: "  Home  ", url: "https://example.com/" },
      { name: "   " },
      { name: "Deals" },
    ]);
    expect(result?.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
      { "@type": "ListItem", position: 2, name: "Deals" },
    ]);
  });

  it("returns null for an empty trail so no script tag renders", () => {
    expect(buildBreadcrumbJsonLd([])).toBeNull();
    expect(buildBreadcrumbJsonLd([{ name: " " }])).toBeNull();
  });
});
