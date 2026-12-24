"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { useVendorAuth } from "@/app/context/VendorAuthContext";
import { VendorPageShell } from "@/app/components/vendor/dashboard/VendorPageShell";
import {
  fetchVendorProduct,
  updateVendorProduct,
  type VendorProduct,
} from "@/services/product-management.service";
import {
  EDITABLE_PRODUCT_STATUSES,
  PRODUCT_STATUS_LABELS,
  type VendorProductStatus,
} from "@/lib/vendor-products";

const inputClass =
  "w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-secondary-container/50";

export default function EditVendorProductPage() {
  const { vendor, isLoading } = useVendorAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = typeof params.id === "string" ? params.id : "";

  const [product, setProduct] = useState<VendorProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [title, setTitle] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [stock, setStock] = useState("");
  const [status, setStatus] = useState<VendorProductStatus>("draft");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !vendor) router.replace("/vendor/login?next=%2Fvendor%2Fproducts");
  }, [isLoading, vendor, router]);

  useEffect(() => {
    if (!vendor || !productId) return;
    let active = true;
    fetchVendorProduct(vendor.id, productId)
      .then((row) => {
        if (!active) return;
        if (!row) {
          setNotFound(true);
          return;
        }
        setProduct(row);
        setTitle(row.title);
        setSku(row.sku ?? "");
        setDescription(row.description ?? "");
        setPrice(String(row.price));
        setSalePrice(row.salePrice === null ? "" : String(row.salePrice));
        setStock(String(row.stock));
        setStatus(row.status);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load this product.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [vendor, productId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!vendor || !product) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await updateVendorProduct(vendor.id, product.id, {
        title,
        sku,
        description,
        price: Number(price),
        salePrice: salePrice.trim() === "" ? null : Number(salePrice),
        stock: Number(stock),
        status,
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this product.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !vendor || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <VendorPageShell title="Edit Product" subtitle={product?.title}>
      <Link
        href="/vendor/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to My Products
      </Link>

      {notFound ? (
        <section className="rounded-2xl border border-outline-variant bg-surface p-8 text-center">
          <h2 className="text-lg font-bold text-foreground">Product not found</h2>
          <p className="mt-2 text-sm text-on-surface-variant">
            This product does not exist, or it belongs to another vendor.
          </p>
        </section>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mx-auto w-full max-w-3xl space-y-6 rounded-2xl border border-outline-variant bg-surface p-6 sm:p-8"
        >
          {product?.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt=""
              className="h-40 w-full rounded-xl object-cover sm:w-64"
            />
          )}

          <div className="space-y-1.5">
            <label htmlFor="edit-title" className="text-sm font-medium text-foreground">
              Title
            </label>
            <input
              id="edit-title"
              required
              maxLength={200}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className={inputClass}
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="edit-sku" className="text-sm font-medium text-foreground">
                SKU
              </label>
              <input
                id="edit-sku"
                value={sku}
                onChange={(event) => setSku(event.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-status" className="text-sm font-medium text-foreground">
                Status
              </label>
              <select
                id="edit-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as VendorProductStatus)}
                className={inputClass}
              >
                {product?.status === "rejected" && (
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
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-price" className="text-sm font-medium text-foreground">
                Price (৳)
              </label>
              <input
                id="edit-price"
                type="number"
                required
                min="0"
                step="0.01"
                inputMode="decimal"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-sale-price" className="text-sm font-medium text-foreground">
                Sale price (৳, optional)
              </label>
              <input
                id="edit-sale-price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={salePrice}
                onChange={(event) => setSalePrice(event.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-stock" className="text-sm font-medium text-foreground">
                Stock
              </label>
              <input
                id="edit-stock"
                type="number"
                required
                min="0"
                step="1"
                inputMode="numeric"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="edit-description" className="text-sm font-medium text-foreground">
              Description
            </label>
            <textarea
              id="edit-description"
              rows={6}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={inputClass}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}
          {saved && (
            <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-primary">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              Product saved.
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-full bg-primary px-8 py-3 font-bold text-on-primary shadow-md transition-opacity disabled:opacity-60"
            >
              {saving && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
              Save changes
            </button>
            <Link
              href="/vendor/products"
              className="rounded-full border border-outline-variant px-8 py-3 font-semibold text-on-surface-variant transition-colors hover:text-primary"
            >
              Cancel
            </Link>
          </div>
        </form>
      )}
    </VendorPageShell>
  );
}
