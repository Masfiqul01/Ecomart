import { describe, expect, it } from "vitest";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "./structured-data";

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

describe("buildItemListJsonLd", () => {
  it("builds a positioned ItemList with a count", () => {
    expect(
      buildItemListJsonLd("Products by GreenLeaf Co.", [
        { name: "Organic Honey", url: "https://ecomart.masfiqul.me/product/organic-honey" },
        { name: "Raw Almonds", url: "https://ecomart.masfiqul.me/product/raw-almonds" },
      ])
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Products by GreenLeaf Co.",
      numberOfItems: 2,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Organic Honey",
          url: "https://ecomart.masfiqul.me/product/organic-honey",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Raw Almonds",
          url: "https://ecomart.masfiqul.me/product/raw-almonds",
        },
      ],
    });
  });

  it("drops blank entries and duplicate URLs", () => {
    const result = buildItemListJsonLd("Shop", [
      { name: "Honey", url: "https://example.com/product/honey" },
      { name: " ", url: "https://example.com/product/blank" },
      { name: "No link", url: " " },
      { name: "Honey again", url: "https://example.com/product/honey" },
    ]);
    expect(result?.numberOfItems).toBe(1);
    expect(result?.itemListElement[0].name).toBe("Honey");
  });

  it("returns null when nothing usable remains", () => {
    expect(buildItemListJsonLd("Shop", [])).toBeNull();
    expect(buildItemListJsonLd("Shop", [{ name: "", url: "" }])).toBeNull();
  });
});
