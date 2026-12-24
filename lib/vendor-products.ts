export type VendorProductStatus =
  | "draft"
  | "pending_review"
  | "active"
  | "inactive"
  | "rejected";

/** Statuses a vendor may set on their own product. `rejected` is an
 * admin moderation outcome — a vendor resubmits by choosing
 * `pending_review` (or another status) instead of setting it. */
export const EDITABLE_PRODUCT_STATUSES: VendorProductStatus[] = [
  "draft",
  "pending_review",
  "active",
  "inactive",
];

export const PRODUCT_STATUS_LABELS: Record<VendorProductStatus, string> = {
  draft: "Draft",
  pending_review: "Pending review",
  active: "Active",
  inactive: "Inactive",
  rejected: "Rejected",
};

export type VendorProductEditInput = {
  title: string;
  price: number;
  salePrice: number | null;
  stock: number;
  status: VendorProductStatus;
};

/** Returns a user-facing error message, or null when the edit is valid. */
export function validateVendorProductEdit(input: VendorProductEditInput): string | null {
  if (!input.title.trim()) return "Product title is required.";
  if (input.title.trim().length > 200) return "Product title must be 200 characters or fewer.";
  if (!Number.isFinite(input.price) || input.price < 0) {
    return "Price must be a number of 0 or more.";
  }
  if (input.salePrice !== null) {
    if (!Number.isFinite(input.salePrice) || input.salePrice < 0) {
      return "Sale price must be a number of 0 or more, or left empty.";
    }
    if (input.salePrice > input.price) return "Sale price cannot be higher than the regular price.";
  }
  if (!Number.isInteger(input.stock) || input.stock < 0) {
    return "Stock must be a whole number of 0 or more.";
  }
  if (!EDITABLE_PRODUCT_STATUSES.includes(input.status)) {
    return "Choose a status: draft, pending review, active or inactive.";
  }
  return null;
}
