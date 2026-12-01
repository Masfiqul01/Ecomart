import type { Metadata } from "next";
import { ProductPageClient } from "./ProductPageClient";

export const metadata: Metadata = {
  title: "Product",
  description: "Explore sustainable products from EcoMarket sellers.",
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductPageClient slug={slug} />;
}
