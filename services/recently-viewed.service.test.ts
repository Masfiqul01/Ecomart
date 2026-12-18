import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Product } from "@/data/products";

const STORAGE_KEY = "ecomarket:recently-viewed:v1";

function makeProduct(id: string): Product {
  return {
    id,
    title: `Product ${id}`,
    slug: `product-${id}`,
    category: "Fresh Produce",
    subcategory: "Pantry",
    vendor: "Eco Vendor",
    vendorId: "vendor-1",
    price: 100,
    salePrice: null,
    stock: 5,
    rating: 4.5,
    reviews: 10,
    discount: 0,
    featured: false,
    bestSeller: false,
    newArrival: true,
    images: ["https://picsum.photos/seed/x/400/400"],
    description: "Test product",
    status: "active",
    type: "product",
    createdAt: "2026-12-01T00:00:00Z",
    updatedAt: "2026-12-01T00:00:00Z",
  };
}

function installWindowStub() {
  const store = new Map<string, string>();
  const dispatched: string[] = [];
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  };
  vi.stubGlobal("window", {
    localStorage,
    dispatchEvent: (event: Event) => {
      dispatched.push(event.type);
      return true;
    },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
  return { store, dispatched };
}

async function loadService() {
  vi.resetModules();
  return import("@/services/recently-viewed.service");
}

describe("recently-viewed.service", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns an empty list when nothing is stored", async () => {
    installWindowStub();
    const { getRecentlyViewedProducts } = await loadService();
    expect(getRecentlyViewedProducts()).toEqual([]);
  });

  it("returns an empty list on the server (no window)", async () => {
    const { getRecentlyViewedProducts, getServerRecentlyViewedProducts } = await loadService();
    expect(getRecentlyViewedProducts()).toEqual([]);
    expect(getServerRecentlyViewedProducts()).toEqual([]);
  });

  it("puts the most recently tracked product first", async () => {
    installWindowStub();
    const { trackRecentlyViewedProduct, getRecentlyViewedProducts } = await loadService();
    trackRecentlyViewedProduct(makeProduct("a"));
    trackRecentlyViewedProduct(makeProduct("b"));
    expect(getRecentlyViewedProducts().map((p) => p.id)).toEqual(["b", "a"]);
  });

  it("dedupes by moving a re-viewed product to the front", async () => {
    installWindowStub();
    const { trackRecentlyViewedProduct, getRecentlyViewedProducts } = await loadService();
    trackRecentlyViewedProduct(makeProduct("a"));
    trackRecentlyViewedProduct(makeProduct("b"));
    trackRecentlyViewedProduct(makeProduct("a"));
    expect(getRecentlyViewedProducts().map((p) => p.id)).toEqual(["a", "b"]);
  });

  it("caps the stored list at 8 products", async () => {
    const { store } = installWindowStub();
    const { trackRecentlyViewedProduct, getRecentlyViewedProducts } = await loadService();
    for (let i = 1; i <= 10; i += 1) trackRecentlyViewedProduct(makeProduct(`p${i}`));
    const ids = getRecentlyViewedProducts().map((p) => p.id);
    expect(ids).toHaveLength(8);
    expect(ids[0]).toBe("p10");
    expect(ids).not.toContain("p1");
    expect(JSON.parse(store.get(STORAGE_KEY) ?? "[]")).toHaveLength(8);
  });

  it("dispatches a change event when tracking and clearing", async () => {
    const { dispatched } = installWindowStub();
    const { trackRecentlyViewedProduct, clearRecentlyViewedProducts, getRecentlyViewedProducts } =
      await loadService();
    trackRecentlyViewedProduct(makeProduct("a"));
    clearRecentlyViewedProducts();
    expect(dispatched).toEqual(["ecomarket:recently-viewed-change", "ecomarket:recently-viewed-change"]);
    expect(getRecentlyViewedProducts()).toEqual([]);
  });

  it("ignores malformed stored entries instead of crashing", async () => {
    const { store } = installWindowStub();
    store.set(STORAGE_KEY, JSON.stringify([makeProduct("ok"), { id: 42 }, null, "junk"]));
    const { getRecentlyViewedProducts } = await loadService();
    expect(getRecentlyViewedProducts().map((p) => p.id)).toEqual(["ok"]);
  });

  it("returns an empty list for non-JSON stored values", async () => {
    const { store } = installWindowStub();
    store.set(STORAGE_KEY, "not-json{{{");
    const { getRecentlyViewedProducts } = await loadService();
    expect(getRecentlyViewedProducts()).toEqual([]);
  });
});
