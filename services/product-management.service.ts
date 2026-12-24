import { supabase } from "@/lib/supabase";
import { slugify, uniqueSlug } from "@/services/vendor.service";
import { validateVendorProductEdit, type VendorProductStatus } from "@/lib/vendor-products";

export type CategoryOption = { id: string; name: string; slug: string };

export async function fetchTopLevelCategories(): Promise<CategoryOption[]> {
  const { data } = await supabase
    .from("categories")
    .select("id, name, slug")
    .is("parent_id", null)
    .order("sort_order");
  return data ?? [];
}

export async function fetchSubcategories(parentId: string): Promise<CategoryOption[]> {
  const { data } = await supabase
    .from("categories")
    .select("id, name, slug")
    .eq("parent_id", parentId)
    .order("sort_order");
  return data ?? [];
}

/** Creates the subcategory row on the fly if the vendor typed a new one that
 * doesn't exist yet under the chosen category — keeps the category picker
 * usable without requiring an admin to pre-seed every subcategory. */
export async function findOrCreateSubcategory(parentId: string, name: string): Promise<string> {
  const trimmed = name.trim();
  const existing = await fetchSubcategories(parentId);
  const match = existing.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
  if (match) return match.id;

  const slug = uniqueSlug(trimmed, existing.map((c) => c.slug));
  const { data, error } = await supabase
    .from("categories")
    .insert({ name: trimmed, slug, parent_id: parentId })
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not create sub-category.");
  return data.id;
}

export type ProductInput = {
  id: string;
  vendorId: string;
  title: string;
  sku: string;
  description: string;
  categoryId: string | null;
  subcategoryId: string | null;
  videoUrl: string;
  metaTitle: string;
  metaDescription: string;
  slug: string;
  status: "draft" | "pending_review" | "active";
  price: number;
  stock: number;
};

export async function saveProduct(input: ProductInput): Promise<void> {
  const { error } = await supabase.from("products").upsert({
    id: input.id,
    vendor_id: input.vendorId,
    title: input.title,
    sku: input.sku || null,
    description: input.description || null,
    short_description: input.metaDescription || null,
    meta_title: input.metaTitle || null,
    category_id: input.categoryId,
    subcategory_id: input.subcategoryId,
    video_url: input.videoUrl || null,
    slug: input.slug,
    status: input.status,
    price: input.price,
    stock: input.stock,
  });
  if (error) throw new Error(error.message);
}

export async function uploadProductImage(vendorId: string, productId: string, file: File, index: number): Promise<string> {
  const extension = file.name.split(".").pop() ?? "jpg";
  const path = `${vendorId}/${productId}/${index}-${Date.now()}.${extension}`;

  const { error } = await supabase.storage.from("product-images").upload(path, file, { upsert: true });
  if (error) throw new Error(error.message);

  const {
    data: { publicUrl },
  } = supabase.storage.from("product-images").getPublicUrl(path);
  return publicUrl;
}

export async function replaceProductImages(
  productId: string,
  images: { url: string; isPrimary: boolean }[]
): Promise<void> {
  await supabase.from("product_images").delete().eq("product_id", productId);
  if (images.length === 0) return;

  const { error } = await supabase.from("product_images").insert(
    images.map((image, index) => ({
      product_id: productId,
      url: image.url,
      sort_order: index,
      is_primary: image.isPrimary,
    }))
  );
  if (error) throw new Error(error.message);
}

export type VariantGroupInput = {
  name: string;
  options: { value: string; priceDelta: number; stock: number | null; sku: string }[];
};

export async function replaceProductVariants(productId: string, groups: VariantGroupInput[]): Promise<void> {
  await supabase.from("product_variant_groups").delete().eq("product_id", productId);
  if (groups.length === 0) return;

  for (let i = 0; i < groups.length; i += 1) {
    const group = groups[i];
    const { data: groupRow, error: groupError } = await supabase
      .from("product_variant_groups")
      .insert({ product_id: productId, name: group.name, sort_order: i })
      .select("id")
      .single();
    if (groupError || !groupRow) throw new Error(groupError?.message ?? "Could not save variant group.");

    if (group.options.length === 0) continue;

    const { error: optionsError } = await supabase.from("product_variant_options").insert(
      group.options.map((option, index) => ({
        group_id: groupRow.id,
        value: option.value,
        price_delta: option.priceDelta,
        stock: option.stock,
        sku: option.sku || null,
        sort_order: index,
      }))
    );
    if (optionsError) throw new Error(optionsError.message);
  }
}

export async function generateUniqueProductSlug(title: string, vendorId: string): Promise<string> {
  const base = slugify(title) || "product";
  const { data } = await supabase.from("products").select("slug").like("slug", `${base}%`).neq("vendor_id", vendorId);
  return uniqueSlug(title, (data ?? []).map((row) => row.slug));
}

export type { VendorProductStatus };

export type VendorProduct = {
  id: string;
  title: string;
  slug: string;
  sku: string | null;
  description: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  status: VendorProductStatus;
  categoryName: string | null;
  imageUrl: string | null;
  updatedAt: string;
};

type VendorProductRow = {
  id: string;
  title: string;
  slug: string;
  sku: string | null;
  description: string | null;
  price: number | string;
  sale_price: number | string | null;
  stock: number;
  status: VendorProductStatus;
  updated_at: string;
  categories: { name: string } | { name: string }[] | null;
  product_images: { url: string; is_primary: boolean; sort_order: number }[] | null;
};

const VENDOR_PRODUCT_SELECT =
  "id, title, slug, sku, description, price, sale_price, stock, status, updated_at, categories!products_category_id_fkey ( name ), product_images ( url, is_primary, sort_order )";

function toVendorProduct(row: VendorProductRow): VendorProduct {
  const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  const images = [...(row.product_images ?? [])].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order
  );
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    sku: row.sku,
    description: row.description,
    price: Number(row.price),
    salePrice: row.sale_price === null ? null : Number(row.sale_price),
    stock: row.stock,
    status: row.status,
    categoryName: category?.name ?? null,
    imageUrl: images[0]?.url ?? null,
    updatedAt: row.updated_at,
  };
}

/** The signed-in vendor's own products, newest edit first. Scoped by
 * vendor_id here and by the products RLS policies in the database. */
export async function fetchVendorProducts(vendorId: string): Promise<VendorProduct[]> {
  const { data, error } = await supabase
    .from("products")
    .select(VENDOR_PRODUCT_SELECT)
    .eq("vendor_id", vendorId)
    .order("updated_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as VendorProductRow[]).map(toVendorProduct);
}

/** One of the vendor's own products, or null when it does not exist or
 * belongs to another vendor. */
export async function fetchVendorProduct(
  vendorId: string,
  productId: string
): Promise<VendorProduct | null> {
  const { data, error } = await supabase
    .from("products")
    .select(VENDOR_PRODUCT_SELECT)
    .eq("vendor_id", vendorId)
    .eq("id", productId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toVendorProduct(data as unknown as VendorProductRow) : null;
}

export type VendorProductUpdate = {
  title: string;
  sku: string;
  description: string;
  price: number;
  salePrice: number | null;
  stock: number;
  status: VendorProductStatus;
};

/** Updates title/SKU/description/price/sale price/stock/status on a product
 * the vendor owns. The vendor_id filter plus RLS (`products_update_own_or_admin`)
 * stop a vendor editing another vendor's product; a missing row surfaces as
 * an error instead of a silent no-op. */
export async function updateVendorProduct(
  vendorId: string,
  productId: string,
  updates: VendorProductUpdate
): Promise<void> {
  const validationError = validateVendorProductEdit(updates);
  if (validationError) throw new Error(validationError);

  const { data, error } = await supabase
    .from("products")
    .update({
      title: updates.title.trim(),
      sku: updates.sku.trim() || null,
      description: updates.description.trim() || null,
      price: updates.price,
      sale_price: updates.salePrice,
      stock: updates.stock,
      status: updates.status,
    })
    .eq("id", productId)
    .eq("vendor_id", vendorId)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Product not found, or you do not have permission to edit it.");
}
