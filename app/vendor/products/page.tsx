"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2, PackageSearch, Pencil, Plus, Search } from "lucide-react";
import { useVendorAuth } from "@/app/context/VendorAuthContext";
import { VendorPageShell } from "@/app/components/vendor/dashboard/VendorPageShell";
import {
  fetchVendorProducts,
  updateVendorProduct,
  type VendorProduct,
} from "@/services/product-management.service";
import {
  EDITABLE_PRODUCT_STATUSES,
  PRODUCT_STATUS_LABELS,
  type VendorProductStatus,
} from "@/lib/vendor-products";

const inputClass =
  "w-24 rounded-lg border border-outline-variant bg-background px-2 py-1.5 text-sm text-foreground outline-none focus:border-primary";

const statusBadgeStyles: Record<VendorProductStatus, string> = {
  draft: "bg-surface-container-high text-on-surface-variant",
  pending_review: "bg-tertiary-container text-on-tertiary-container",
  active: "bg-secondary-container text-on-secondary-container",
  inactive: "bg-surface-container-high text-on-surface-variant",
  rejected: "bg-error-container text-on-error-container",
};

function ProductRow({
  vendorId,
  product,
  onSaved,
}: {
  vendorId: string;
  product: VendorProduct;
  onSaved: (updated: VendorProduct) => void;
}) {
  const [price, setPrice] = useState(String(product.price));
  const [salePrice, setSalePrice] = useState(product.salePrice === null ? "" : String(product.salePrice));
  const [stock, setStock] = useState(String(product.stock));
  const [status, setStatus] = useState<VendorProductStatus>(product.status);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    price !== String(product.price) ||
    salePrice !== (product.salePrice === null ? "" : String(product.salePrice)) ||
    stock !== String(product.stock) ||
    status !== product.status;

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    const updates = {
      title: product.title,
      sku: product.sku ?? "",
      description: product.description ?? "",
      price: Number(price),
      salePrice: salePrice.trim() === "" ? null : Number(salePrice),
      stock: Number(stock),
      status,
    };
    try {
      await updateVendorProduct(vendorId, product.id, updates);
      onSaved({ ...product, ...updates, sku: updates.sku || null, description: updates.description || null });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr className="align-top">
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-container">
            {product.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <PackageSearch aria-hidden="true" className="h-5 w-5 text-outline" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-foreground">{product.title}</p>
            <p className="text-xs text-on-surface-variant">
              {product.sku ? `SKU: ${product.sku}` : "No SKU"}
              {product.categoryName ? ` · ${product.categoryName}` : ""}
            </p>
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadgeStyles[product.status]}`}
            >
              {PRODUCT_STATUS_LABELS[product.status]}
            </span>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
      </td>
      <td className="p-4">
        <label className="sr-only" htmlFor={`price-${product.id}`}>
          Price for {product.title}
        </label>
        <input
          id={`price-${product.id}`}
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          className={inputClass}
        />
      </td>
      <td className="p-4">
        <label className="sr-only" htmlFor={`sale-price-${product.id}`}>
          Sale price for {product.title}
        </label>
        <input
          id={`sale-price-${product.id}`}
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          placeholder="—"
          value={salePrice}
          onChange={(event) => setSalePrice(event.target.value)}
          className={inputClass}
        />
      </td>
      <td className="p-4">
        <label className="sr-only" htmlFor={`stock-${product.id}`}>
          Stock for {product.title}
        </label>
        <input
          id={`stock-${product.id}`}
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          value={stock}
          onChange={(event) => setStock(event.target.value)}
          className={`${inputClass} w-20 ${Number(stock) <= 0 ? "font-bold text-error" : ""}`}
        />
      </td>
      <td className="p-4">
        <label className="sr-only" htmlFor={`status-${product.id}`}>
          Status for {product.title}
        </label>
        <select
          id={`status-${product.id}`}
          value={status}
          onChange={(event) => setStatus(event.target.value as VendorProductStatus)}
          className="rounded-lg border border-outline-variant bg-background px-2 py-1.5 text-sm text-foreground outline-none focus:border-primary"
        >
          {product.status === "rejected" && (
            <option value="rejected" disabled>
              Rejected — choose a new status to resubmit
            </option>
          )}
          {EDITABLE_PRODUCT_STATUSES.map((option) => (
            <option key={option} value={option}>
              {PRODUCT_STATUS_LABELS[option]}
            </option>
          ))}
        </select>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={!dirty || saving}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-on-primary transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? (
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : saved && !dirty ? (
              <Check aria-hidden="true" className="h-4 w-4" />
            ) : null}
            {saved && !dirty ? "Saved" : "Save"}
          </button>
          <Link
            href={`/vendor/products/${product.id}/edit`}
            className="flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 text-sm font-semibold text-on-surface-variant transition-colors hover:text-primary"
          >
            <Pencil aria-hidden="true" className="h-4 w-4" />
            Edit
          </Link>
        </div>
      </td>
    </tr>
  );
}

export default function VendorProductsPage() {
  const { vendor, isLoading } = useVendorAuth();
  const router = useRouter();
  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<VendorProductStatus | "all">("all");

  useEffect(() => {
    if (!isLoading && !vendor) router.replace("/vendor/login?next=%2Fvendor%2Fproducts");
  }, [isLoading, vendor, router]);

  const load = useCallback(async (vendorId: string) => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await fetchVendorProducts(vendorId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!vendor) return;
    let active = true;
    fetchVendorProducts(vendor.id)
      .then((rows) => {
        if (active) setProducts(rows);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load your products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [vendor]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      if (statusFilter !== "all" && product.status !== statusFilter) return false;
      if (!q) return true;
      return `${product.title} ${product.sku ?? ""} ${product.categoryName ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [products, query, statusFilter]);

  if (isLoading || !vendor) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <VendorPageShell
      title="My Products"
      subtitle="Edit price, stock and status inline, or open a product for full editing."
      actions={
        <Link
          href="/vendor/products/new"
          className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-on-primary shadow-md transition-opacity hover:opacity-90"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          <span className="hidden sm:inline">New Product</span>
          <span className="sm:hidden">New</span>
        </Link>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1 sm:max-w-md">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your products…"
            aria-label="Search your products"
            className="w-full rounded-full border border-outline-variant bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as VendorProductStatus | "all")}
          aria-label="Filter by status"
          className="rounded-full border border-outline-variant bg-surface px-4 py-2.5 text-sm font-medium text-foreground outline-none focus:border-primary"
        >
          <option value="all">All statuses</option>
          {(Object.keys(PRODUCT_STATUS_LABELS) as VendorProductStatus[]).map((status) => (
            <option key={status} value={status}>
              {PRODUCT_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <p className="text-sm text-on-surface-variant">
          {filtered.length} of {products.length} products
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/20 bg-error-container px-4 py-3 text-sm text-on-error-container"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load(vendor.id)}
            className="rounded-lg border border-current px-3 py-1 font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-outline-variant bg-surface">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-on-surface-variant">
            <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin text-primary" />
            Loading your products…
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <PackageSearch aria-hidden="true" className="h-10 w-10 text-outline" />
            <p className="font-semibold text-foreground">
              {products.length === 0 ? "You have not added any products yet." : "No products match your search."}
            </p>
            {products.length === 0 && (
              <Link
                href="/vendor/products/new"
                className="flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary"
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Add your first product
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="bg-surface-container-low text-xs uppercase tracking-wide text-on-surface-variant">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Price (৳)</th>
                  <th className="p-4">Sale price (৳)</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filtered.map((product) => (
                  <ProductRow
                    key={product.id}
                    vendorId={vendor.id}
                    product={product}
                    onSaved={(updated) =>
                      setProducts((prev) => prev.map((row) => (row.id === updated.id ? updated : row)))
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </VendorPageShell>
  );
}
