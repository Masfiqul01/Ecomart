import type { Product } from "@/data/products";

const STORAGE_KEY = "ecomarket:recently-viewed:v1";
const CHANGE_EVENT = "ecomarket:recently-viewed-change";
const MAX_RECENT_PRODUCTS = 8;
const EMPTY_PRODUCTS: Product[] = [];
let lastStoredValue: string | null | undefined;
let cachedProducts = EMPTY_PRODUCTS;

function isStoredProduct(value: unknown): value is Product {
  if (typeof value !== "object" || value === null) return false;
  const product = value as Record<string, unknown>;

  return (
    typeof product.id === "string" &&
    typeof product.title === "string" &&
    typeof product.slug === "string" &&
    typeof product.category === "string" &&
    typeof product.subcategory === "string" &&
    typeof product.vendor === "string" &&
    typeof product.vendorId === "string" &&
    typeof product.price === "number" &&
    (product.salePrice === null || typeof product.salePrice === "number") &&
    typeof product.stock === "number" &&
    typeof product.rating === "number" &&
    typeof product.reviews === "number" &&
    typeof product.discount === "number" &&
    typeof product.featured === "boolean" &&
    typeof product.bestSeller === "boolean" &&
    typeof product.newArrival === "boolean" &&
    Array.isArray(product.images) &&
    product.images.every((image) => typeof image === "string")
  );
}

export function getRecentlyViewedProducts(): Product[] {
  if (typeof window === "undefined") return EMPTY_PRODUCTS;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === lastStoredValue) return cachedProducts;
    lastStoredValue = stored;
    if (!stored) {
      cachedProducts = EMPTY_PRODUCTS;
      return cachedProducts;
    }

    const parsed: unknown = JSON.parse(stored);
    cachedProducts = Array.isArray(parsed)
      ? parsed.filter(isStoredProduct).slice(0, MAX_RECENT_PRODUCTS)
      : EMPTY_PRODUCTS;
    return cachedProducts;
  } catch (error) {
    console.warn("Could not read recently viewed products.", error);
    return EMPTY_PRODUCTS;
  }
}

export function getServerRecentlyViewedProducts(): Product[] {
  return EMPTY_PRODUCTS;
}

export function trackRecentlyViewedProduct(product: Product): void {
  if (typeof window === "undefined") return;

  try {
    const recent = getRecentlyViewedProducts().filter((item) => item.id !== product.id);
    const stored = JSON.stringify([product, ...recent].slice(0, MAX_RECENT_PRODUCTS));
    window.localStorage.setItem(STORAGE_KEY, stored);
    lastStoredValue = stored;
    cachedProducts = [product, ...recent].slice(0, MAX_RECENT_PRODUCTS);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.warn("Could not save recently viewed product.", error);
  }
}

export function clearRecentlyViewedProducts(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
    lastStoredValue = null;
    cachedProducts = EMPTY_PRODUCTS;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.warn("Could not clear recently viewed products.", error);
  }
}

export function subscribeToRecentlyViewed(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}
