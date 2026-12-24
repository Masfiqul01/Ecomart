/** Matches the private `vendor-documents` storage bucket limits
 * (see supabase/migrations/20260725151223_storage_buckets_identity.sql). */
export const VENDOR_DOCUMENT_MAX_BYTES = 10 * 1024 * 1024;
export const VENDOR_DOCUMENT_MIME_TYPES = ["image/jpeg", "image/png", "application/pdf"];
export const VENDOR_DOCUMENT_ACCEPT = "image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf";

type FileMeta = { name: string; size: number; type: string };

/** Returns a user-facing error message, or null when the file can be uploaded. */
export function validateVendorDocumentFile(file: FileMeta): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const typeOk =
    VENDOR_DOCUMENT_MIME_TYPES.includes(file.type) ||
    // Some browsers report an empty/generic type for PDFs; fall back to the extension.
    ((file.type === "" || file.type === "application/octet-stream") &&
      ["jpg", "jpeg", "png", "pdf"].includes(extension));
  if (!typeOk) return "Please upload a JPG, PNG or PDF file.";
  if (file.size <= 0) return "That file is empty. Please choose another file.";
  if (file.size > VENDOR_DOCUMENT_MAX_BYTES) return "File is too large. Maximum size is 10MB.";
  return null;
}

/** True when a Supabase Storage error means the bucket has not been created
 * yet (migration not applied), so callers can degrade gracefully instead of
 * failing the whole registration. */
export function isMissingBucketError(message: string): boolean {
  const text = message.toLowerCase();
  return text.includes("bucket not found") || text.includes("bucket does not exist");
}

export function describeVendorDocumentError(message: string): string {
  if (isMissingBucketError(message)) {
    return "Document storage is not set up yet, so this file could not be saved. You can upload it later from Vendor Settings once it is enabled.";
  }
  return message;
}
