import type { Metadata } from "next";
import { getEffectivePrice, getProductBySlug } from "@/services/product.service";
import { ProductPageClient } from "./ProductPageClient";

const FALLBACK_METADATA: Metadata = {
  title: "Product",
  description: "Explore sustainable products from EcoMarket sellers.",
};

function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

async function loadProduct(slug: string) {
  try {
    return await getProductBySlug(slug);
  } catch {
    // Metadata and structured data are progressive enhancement: a data
    // outage must never take the product page itself down with it.
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) return FALLBACK_METADATA;

  const description =
    product.shortDescription ?? product.description.slice(0, 160);
  const image = product.images[0];

  return {
    title: product.title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.title,
      description,
      type: "website",
      url: `${siteUrl()}/product/${product.slug}`,
      ...(image ? { images: [{ url: image, alt: product.title }] } : {}),
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await loadProduct(slug);

  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.title,
        description: product.shortDescription ?? product.description,
        image: product.images,
        sku: product.sku,
        brand: { "@type": "Brand", name: product.vendor },
        offers: {
          "@type": "Offer",
          url: `${siteUrl()}/product/${product.slug}`,
          priceCurrency: product.priceCurrency ?? "BDT",
          price: getEffectivePrice(product),
          availability:
            product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        },
        ...(product.reviews > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: product.rating,
                reviewCount: product.reviews,
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <ProductPageClient slug={slug} />
    </>
  );
}
