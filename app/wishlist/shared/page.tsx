import type { Metadata } from "next";
import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import { parseWishlistShareParam, WISHLIST_IDS_PARAM } from "@/lib/wishlist-share";
import { summarizeSharedWishlist } from "@/lib/shared-wishlist-summary";
import { getEffectivePrice, getProductsByIds, getStockStatus } from "@/services/product.service";
import type { Product } from "@/data/products";
import { AddAllToCartButton } from "./AddAllToCartButton";
import { AddToCartButton } from "./AddToCartButton";

export const metadata: Metadata = {
  title: "Shared Wishlist",
  description: "Products someone saved on EcoMarket and shared with you.",
  // The list comes from the link itself, so there is nothing stable for
  // search engines to index here.
  robots: { index: false, follow: true },
};

type SharedWishlistPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function SharedProductCard({ product }: { product: Product }) {
  const outOfStock = getStockStatus(product) === "out-of-stock";
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl">
      <Link
        href={`/product/${product.slug}`}
        aria-label={`View ${product.title}`}
        className="relative block aspect-square bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Image
          src={product.images[0]}
          alt={product.title}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-1 text-[11px] font-bold text-on-surface-variant">
            Out of stock
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
          {product.category}
        </p>
        <h2 className="truncate text-sm font-semibold text-foreground">
          <Link
            href={`/product/${product.slug}`}
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {product.title}
          </Link>
        </h2>
        <p className="text-sm text-on-surface-variant">{product.vendor}</p>
        <p className="mt-auto flex flex-wrap items-baseline gap-2 pt-2">
          <span className="text-base font-bold text-primary">
            ৳{getEffectivePrice(product).toLocaleString("en-BD")}
          </span>
          {product.discount > 0 && product.salePrice !== null ? (
            <>
              <span className="text-sm text-on-surface-variant line-through">
                ৳{product.price.toLocaleString("en-BD")}
              </span>
              <span className="rounded-full bg-secondary-container px-2 py-0.5 text-[11px] font-bold text-on-secondary-container">
                -{product.discount}%
              </span>
            </>
          ) : null}
        </p>
        <div className="pt-2">
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}

export default async function SharedWishlistPage({ searchParams }: SharedWishlistPageProps) {
  const params = await searchParams;
  const rawIds = params[WISHLIST_IDS_PARAM];
  const ids = parseWishlistShareParam(Array.isArray(rawIds) ? rawIds.join(",") : rawIds);

  let products: Product[] = [];
  try {
    const fetched = await getProductsByIds(ids);
    const byId = new Map(fetched.map((product) => [product.id, product]));
    products = ids
      .map((id) => byId.get(id))
      .filter((product): product is Product => Boolean(product));
  } catch {
    products = [];
  }

  const summary = summarizeSharedWishlist(
    products.map((product) => ({
      stock: product.stock,
      effectivePrice: getEffectivePrice(product),
    })),
    ids.length
  );

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">EcoMarket</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">Shared wishlist</h1>
          <p className="mt-2 max-w-2xl text-on-surface-variant">
            Someone saved these products and shared them with you. Prices and stock are live.
          </p>
          {products.length > 0 ? (
            <>
              <p role="status" className="mt-3 text-sm text-on-surface-variant">
                {summary.found} {summary.found === 1 ? "product" : "products"} ·{" "}
                {summary.inStock} in stock
                {summary.inStock > 0 ? (
                  <> · ৳{summary.inStockTotal.toLocaleString("en-BD")} for everything in stock</>
                ) : null}
                {summary.unavailable > 0 ? (
                  <> · {summary.unavailable} no longer available</>
                ) : null}
              </p>
              <div className="mt-5">
                <AddAllToCartButton products={products} />
              </div>
            </>
          ) : null}
        </header>

        {products.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-outline-variant bg-white px-6 py-16 text-center">
            <div
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container"
            >
              <Heart className="h-8 w-8 text-primary" />
            </div>
            <p className="max-w-md text-base font-medium text-on-surface-variant">
              This shared wishlist is empty, or its products are no longer available.
            </p>
            <Link
              href="/marketplace"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <SharedProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
