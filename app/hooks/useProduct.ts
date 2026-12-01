"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/data/products";
import type { ProductDetail } from "@/app/types/product";
import { getProductBySlug, getRelatedProducts } from "@/services/product.service";

type ProductState = {
  slug: string | null;
  product: ProductDetail | null;
  relatedProducts: Product[];
  notFound: boolean;
  loadError: boolean;
};

const INITIAL_STATE: ProductState = {
  slug: null,
  product: null,
  relatedProducts: [],
  notFound: false,
  loadError: false,
};

export function useProduct(slug: string) {
  const [state, setState] = useState<ProductState>(INITIAL_STATE);

  useEffect(() => {
    let cancelled = false;

    getProductBySlug(slug).then(async (product) => {
      if (cancelled) return;

      if (!product) {
        setState({ slug, product: null, relatedProducts: [], notFound: true, loadError: false });
        return;
      }

      let relatedProducts: Product[] = [];
      try {
        relatedProducts = await getRelatedProducts(product, 8);
      } catch (error) {
        console.warn("Could not load related products.", error);
      }
      if (cancelled) return;

      setState({ slug, product, relatedProducts, notFound: false, loadError: false });
    }).catch((error: unknown) => {
      if (cancelled) return;
      console.warn("Could not load product details.", error);
      setState({ slug, product: null, relatedProducts: [], notFound: false, loadError: true });
    });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  return {
    product: state.product,
    relatedProducts: state.relatedProducts,
    notFound: state.notFound,
    loadError: state.loadError,
    isLoading: state.slug !== slug,
  };
}
