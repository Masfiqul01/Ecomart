"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, Gift, Heart, LayoutGrid, ShoppingCart, Star, Zap } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { useWishlist } from "@/app/context/WishlistContext";
import type { Product } from "@/data/products";
import { getProducts, getEffectivePrice } from "@/services/product.service";
import { fetchTopVendors, type TopVendor } from "@/services/public-vendor.service";
import { trackRecentlyViewedProduct } from "@/services/recently-viewed.service";

const categoryCards = [
  { title: "Electronics", href: "/electronics", image: "/home/component4-im1.jpg", bg: "bg-[#e8f3ff]" },
  { title: "Fashion", href: "/marketplace", image: "/home/component2-im3.jpg", bg: "bg-[#ffe9ef]" },
  { title: "Home & Living", href: "/marketplace?category=Eco-Home", image: "/home/component2-im2.jpg", bg: "bg-[#fff1e2]" },
  { title: "Beauty & Personal Care", href: "/marketplace?category=Personal%20Care", image: "/home/component2-im4.jpg", bg: "bg-[#ffeef7]" },
  { title: "Sports & Fitness", href: "/marketplace", image: "/home/component4-im2.jpg", bg: "bg-[#eaf7ee]" },
  { title: "Books & Stationery", href: "/collections", image: "/home/component4-im3.jpg", bg: "bg-[#fff7df]" },
  { title: "Toys & Games", href: "/marketplace", image: "/home/component4-im4.jpg", bg: "bg-[#f1eaff]" },
  { title: "More", href: "/marketplace", image: "", bg: "bg-[#eef3ee]" },
];

function SectionHeading({ title, subtitle, href, linkLabel }: { title: string; subtitle: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div className="border-l-4 border-[#0a9b3c] pl-3">
        <h2 className="text-[26px] font-black leading-tight tracking-tight text-[#101812] sm:text-3xl">{title}</h2>
        <p className="mt-0.5 text-sm text-[#66756a]">{subtitle}</p>
      </div>
      {href && linkLabel && (
        <Link href={href} className="hidden shrink-0 items-center gap-1 text-sm font-bold text-[#078233] hover:underline sm:inline-flex">
          {linkLabel} <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function ProductTile({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const price = getEffectivePrice(product);
  const wishlisted = isWishlisted(product.id);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-[#e5eee6] bg-white shadow-[0_2px_10px_rgba(10,70,35,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[1.08] overflow-hidden bg-[#f7faf7]">
        <Link href={`/product/${product.slug}`} onClick={() => trackRecentlyViewedProduct(product)} aria-label={`View ${product.title}`}>
          <Image src={product.images[0]} alt={product.title} fill sizes="(min-width:1280px) 19vw, (min-width:768px) 30vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-110" />
        </Link>
        {product.discount > 0 && <span className="absolute left-0 top-3 rounded-r-md bg-[#e11d2e] px-2 py-0.5 text-[11px] font-black text-white">-{product.discount}%</span>}
        <button type="button" aria-label={wishlisted ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`} onClick={() => toggle(product)} className="absolute right-2.5 top-2.5 rounded-full bg-white/95 p-1.5 text-[#43544a] shadow-sm transition-transform hover:scale-110 hover:text-[#e11d2e]">
          <Heart aria-hidden="true" className={`h-4 w-4 ${wishlisted ? "fill-[#e11d2e] text-[#e11d2e]" : ""}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <Link href={`/product/${product.slug}`} onClick={() => trackRecentlyViewedProduct(product)} className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#17231a] hover:text-[#078233]">
          {product.title}
        </Link>
        <div className="mt-1.5 flex items-center gap-1 text-xs">
          <Star aria-hidden="true" className="h-3.5 w-3.5 fill-[#f59e0b] text-[#f59e0b]" />
          <span className="font-bold text-[#17231a]">{product.rating.toFixed(1)}</span>
          <span className="text-[#849087]">({product.reviews} reviews)</span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-black text-[#101812]">৳{price.toLocaleString("en-BD")}</span>
          {product.salePrice !== null && <span className="text-xs text-[#98a29a] line-through">৳{product.price.toLocaleString("en-BD")}</span>}
        </div>
        <button type="button" onClick={() => addItem(product, 1)} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0a9b3c] py-2.5 text-sm font-bold text-white transition-all hover:bg-[#078233] active:scale-[0.98]">
          <ShoppingCart aria-hidden="true" className="h-4 w-4" /> Add to Cart
        </button>
      </div>
    </article>
  );
}

type VendorTile = { id: string; name: string; slug: string; productCount: number; verified: boolean; logoUrl: string | null };

export default function ReferenceHomeSections() {
  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<TopVendor[]>([]);
  const [activeTab, setActiveTab] = useState("All");
  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    let active = true;
    // No category filter: catalog category names change with reseeds, and a
    // stale name here left Featured Products empty despite a full catalog.
    getProducts({ limit: 60, sort: "highest-rated" })
      .then((r) => { if (active) setProducts(r.products); })
      .catch(() => { if (active) setProducts([]); });
    fetchTopVendors(5)
      .then((result) => { if (active) setVendors(result); })
      .catch(() => setVendors([]));
    return () => { active = false; };
  }, []);

  const tabs = useMemo(() => ["All", ...Array.from(new Set(products.map((p) => p.category)))].slice(0, 5), [products]);
  const featured = useMemo(() => {
    const pool = products.filter((p) => p.featured || p.bestSeller);
    const base = pool.length >= 5 ? pool : products;
    const filtered = activeTab === "All" ? base : base.filter((p) => p.category === activeTab);
    const pool2 = filtered.length ? filtered : products.filter((p) => p.category === activeTab);
    return [...pool2].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 20);
  }, [products, activeTab]);

  const vendorTiles: VendorTile[] = useMemo(() => {
    if (vendors.length) {
      return vendors.map((v) => ({ id: v.id, name: v.shopName, slug: v.slug, productCount: v.productCount, verified: v.verificationStatus === "approved", logoUrl: v.logoUrl }));
    }
    const byVendor = new Map<string, VendorTile>();
    for (const p of products) {
      const existing = byVendor.get(p.vendor);
      if (existing) existing.productCount += 1;
      else byVendor.set(p.vendor, { id: p.vendorId || p.vendor, name: p.vendor, slug: "", productCount: 1, verified: false, logoUrl: null });
    }
    return Array.from(byVendor.values()).sort((a, b) => b.productCount - a.productCount).slice(0, 5);
  }, [vendors, products]);

  return (
    <main className="bg-white">
      {/* Shop by Category */}
      <section aria-labelledby="shop-categories-heading" className="mx-auto w-full max-w-[1400px] px-4 pb-4 pt-8 sm:px-6 lg:px-10">
        <div id="shop-categories-heading"><SectionHeading title="Shop by Category" subtitle="Find what you love" /></div>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
          {categoryCards.map((card) => (
            <Link key={card.title} href={card.href} className={`group flex flex-col items-center rounded-xl ${card.bg} px-2 py-4 text-center transition-all hover:-translate-y-1 hover:shadow-md`}>
              {card.image ? (
                <span className="relative h-12 w-full overflow-hidden rounded-lg sm:h-14">
                  <Image src={card.image} alt="" fill sizes="(min-width:1024px) 11vw, 22vw" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                </span>
              ) : (
                <span className="flex h-12 items-center justify-center sm:h-14"><LayoutGrid aria-hidden="true" className="h-9 w-9 text-[#43544a]" /></span>
              )}
              <span className="mt-2.5 text-[11px] font-bold leading-tight text-[#24352a] sm:text-xs">{card.title}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash sale banners */}
      <section aria-label="Promotions" className="mx-auto grid w-full max-w-[1400px] gap-4 px-4 py-5 sm:px-6 lg:grid-cols-2 lg:px-10">
        <Link href="/deals" className="group relative min-h-[190px] overflow-hidden rounded-2xl bg-[radial-gradient(120%_160%_at_85%_20%,#0a7a1e_0%,#04540f_45%,#022b08_100%)] p-6 text-white shadow-lg shadow-green-900/20 sm:min-h-[210px] sm:p-8">
          <Image src="/home/flash-headphones.png" alt="" width={1098} height={1055} className="pointer-events-none absolute -bottom-2 right-1 h-[104%] w-auto max-w-[47%] object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-[1.03] sm:right-4" />
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#39d353]/60 bg-black/25 px-4 py-1.5 text-sm font-bold sm:text-base"><Zap aria-hidden="true" className="h-5 w-5 fill-[#57e61e] text-[#57e61e]" /> Flash Sale</p>
            <p className="mt-3 text-3xl font-black tracking-tight sm:text-[38px] sm:leading-none">Up to <span className="text-[#57e61e]">60%</span> OFF</p>
            <p className="mt-2 text-sm font-medium text-white/85 sm:text-base">Limited Time Only!</p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#57c90e] px-6 py-2.5 text-sm font-black text-white shadow-lg shadow-green-500/30 transition-transform group-hover:scale-105"><ShoppingCart aria-hidden="true" className="h-4 w-4" /> Shop Now <ArrowRight aria-hidden="true" className="h-4 w-4" /></span>
          </div>
        </Link>
        <Link href="/deals" className="group relative min-h-[190px] overflow-hidden rounded-2xl border border-[#e3ece4] bg-[radial-gradient(90%_140%_at_95%_0%,#d9f7c9_0%,#ffffff_55%)] p-6 text-[#101812] shadow-lg shadow-green-900/5 sm:min-h-[210px] sm:p-8">
          <Image src="/home/leaf.png" alt="" width={1434} height={846} className="pointer-events-none absolute right-[38%] top-3 w-20 rotate-[-14deg] opacity-90 sm:w-24" />
          <Image src="/home/deals-bag.png" alt="" width={1406} height={994} className="pointer-events-none absolute -bottom-1 right-1 h-[102%] w-auto max-w-[50%] object-contain object-bottom drop-shadow-[0_16px_24px_rgba(4,61,14,0.18)] transition-transform duration-500 group-hover:scale-[1.03] sm:right-3" />
          <div className="relative z-10 max-w-[56%]">
            <p className="text-[26px] font-black leading-[1.12] tracking-tight sm:text-[34px]">Best Deals<br />from <span className="text-[#0a7a1e]">Top Sellers</span></p>
            <p className="mt-2 text-sm font-medium text-[#4c5a50] sm:text-base">Shop Smart, Save Big!</p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#043d0e] px-6 py-2.5 text-sm font-bold text-white transition-transform group-hover:scale-105">Explore Deals <ArrowRight aria-hidden="true" className="h-4 w-4" /></span>
          </div>
        </Link>
      </section>

      {/* Featured Products */}
      <section aria-labelledby="featured-products-heading" className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div id="featured-products-heading"><SectionHeading title="Featured Products" subtitle="Handpicked for you" /></div>
          <div className="mb-5 flex flex-wrap gap-1.5" role="tablist" aria-label="Featured product categories">
            {tabs.map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => { setActiveTab(tab); setVisibleCount(10); }} className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${activeTab === tab ? "bg-[#0a9b3c] text-white" : "bg-[#f0f4f0] text-[#43544a] hover:bg-[#e2f2e5] hover:text-[#078233]"}`}>
                {tab}
              </button>
            ))}
            <Link href="/marketplace" className="rounded-full bg-[#f0f4f0] px-3.5 py-1.5 text-xs font-bold text-[#43544a] hover:bg-[#e2f2e5] hover:text-[#078233]">More →</Link>
          </div>
        </div>
        {featured.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {featured.slice(0, visibleCount).map((product) => <ProductTile key={product.id} product={product} />)}
          </div>
        ) : null}
        {featured.length > visibleCount && (
          <div className="mt-6 text-center">
            <button type="button" onClick={() => setVisibleCount((c) => Math.min(c + 10, featured.length))} className="rounded-full bg-[#0a9b3c] px-8 py-3 text-sm font-black text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#078233]">
              Load More Products ({featured.length - visibleCount} more)
            </button>
          </div>
        )}
        {!featured.length && (
          <div className="rounded-xl border border-dashed border-[#cfe0d2] bg-[#f7fbf7] p-12 text-center text-sm text-[#66756a]">Loading featured products…</div>
        )}
      </section>

      {/* Top Vendors */}
      <section aria-labelledby="top-vendors-heading" className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 lg:px-10">
        <div id="top-vendors-heading"><SectionHeading title="Top Vendors" subtitle="Shop from trusted and verified sellers" href="/vendors" linkLabel="View All Vendors" /></div>
        <div className="relative">
          <span aria-hidden="true" className="absolute -left-3 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#43544a] shadow-md ring-1 ring-[#e5eee6] lg:flex"><ChevronLeft className="h-5 w-5" /></span>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {vendorTiles.map((vendor, index) => {
              const hues = ["bg-[#e8f3ff] text-[#1473c9]", "bg-[#ffe9ef] text-[#d6336c]", "bg-[#eaf7ee] text-[#078233]", "bg-[#fff1e2] text-[#d97706]", "bg-[#f1eaff] text-[#7c3aed]"];
              const card = (
                <>
                  {vendor.logoUrl ? (
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg"><Image src={vendor.logoUrl} alt="" fill sizes="44px" className="object-cover" /></span>
                  ) : (
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-lg font-black ${hues[index % hues.length]}`}>{vendor.name.charAt(0).toUpperCase()}</span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-black text-[#17231a]">{vendor.name}</span>
                    <span className="block text-xs text-[#849087]">{vendor.productCount.toLocaleString("en-BD")} Products</span>
                    {vendor.verified && <span className="mt-0.5 flex items-center gap-1 text-[11px] font-bold text-[#078233]"><BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" /> Verified</span>}
                  </span>
                </>
              );
              const className = "flex items-center gap-3 rounded-xl border border-[#e5eee6] bg-white p-3.5 shadow-[0_2px_10px_rgba(10,70,35,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-md";
              return vendor.slug ? (
                <Link key={vendor.id} href={`/vendors/${vendor.slug}`} className={className}>{card}</Link>
              ) : (
                <Link key={vendor.id} href="/vendors" className={className}>{card}</Link>
              );
            })}
            {!vendorTiles.length && <div className="col-span-full rounded-xl border border-dashed border-[#cfe0d2] bg-[#f7fbf7] p-10 text-center text-sm text-[#66756a]">Vendors are joining soon.</div>}
          </div>
          <span aria-hidden="true" className="absolute -right-3 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#43544a] shadow-md ring-1 ring-[#e5eee6] lg:flex"><ChevronRight className="h-5 w-5" /></span>
        </div>
      </section>

      {/* Join banner */}
      <section aria-labelledby="join-marketplace-heading" className="mx-auto w-full max-w-[1400px] px-4 pb-8 pt-4 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#063d1e] via-[#0a7a34] to-[#12b76a] px-6 py-7 text-white sm:px-10">
          <Gift aria-hidden="true" className="absolute -left-3 bottom-0 h-28 w-28 text-white/15 sm:left-6" />
          <div className="relative flex flex-wrap items-center justify-between gap-5 pl-0 sm:pl-28">
            <div>
              <h2 id="join-marketplace-heading" className="text-2xl font-black sm:text-3xl">Join EcoMarket Today!</h2>
              <p className="mt-1 text-sm text-white/85">Get exclusive deals, early access and more.</p>
            </div>
            <Link href="/login" className="rounded-full bg-[#12c95e] px-7 py-3 text-sm font-black text-white shadow-lg shadow-black/20 ring-1 ring-white/40 transition-all hover:-translate-y-0.5 hover:bg-[#0a9b3c]">
              Create Account →
            </Link>
            <span aria-hidden="true" className="hidden text-right font-black italic leading-tight text-white/90 lg:block">Shop<br />Smarter!</span>
          </div>
        </div>
      </section>
    </main>
  );
}
