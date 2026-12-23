import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/layout/Footer";
import ProductGrid from "@/app/components/products/ProductGrid";
import { VendorProfileHeader } from "@/app/components/vendors/VendorProfileHeader";
import { fetchVendorBySlug } from "@/services/public-vendor.service";
import { getProducts } from "@/services/product.service";
import { getSiteUrl } from "@/lib/site-url";
import { buildItemListJsonLd } from "@/lib/structured-data";

type VendorProfilePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: VendorProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await fetchVendorBySlug(slug);

  if (!vendor) {
    return { title: "Vendor not found", robots: { index: false, follow: false } };
  }

  const title = `${vendor.shopName} - Sustainable Products`;
  const description =
    vendor.bio?.trim() ||
    `Shop sustainable products from ${vendor.shopName} on EcoMarket, a trusted independent vendor.`;
  const canonical = `/vendors/${vendor.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | EcoMarket`,
      description,
      type: "website",
      url: canonical,
      images: vendor.coverImageUrl ? [{ url: vendor.coverImageUrl, alt: vendor.shopName }] : undefined,
    },
    twitter: { card: "summary_large_image", title: `${title} | EcoMarket`, description },
  };
}

export default async function VendorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vendor = await fetchVendorBySlug(slug);

  if (!vendor) {
    notFound();
  }

  // Structured data is progressive enhancement: a product fetch failure
  // must never take the shop page itself down with it.
  let itemListJsonLd = null;
  try {
    const { products } = await getProducts({ vendorId: vendor.id, limit: 24 });
    itemListJsonLd = buildItemListJsonLd(
      `Products by ${vendor.shopName}`,
      products.map((product) => ({
        name: product.title,
        url: `${getSiteUrl()}/product/${product.slug}`,
      }))
    );
  } catch {
    itemListJsonLd = null;
  }

  return (
    <>
      {itemListJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <Navbar />
      <main className="w-full bg-surface py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <VendorProfileHeader vendor={vendor} />

          <section className="mt-10">
            <h2 className="mb-6 text-2xl font-bold text-foreground">Products by {vendor.shopName}</h2>
            <ProductGrid
              filters={{ categories: [], vendors: [vendor.id], ratings: [], price: { min: 0, max: Number.MAX_SAFE_INTEGER } }}
            />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
