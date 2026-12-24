import { supabase } from "@/lib/supabase";
import { describeVendorDocumentError, validateVendorDocumentFile } from "@/lib/vendor-documents";

export type VendorKyc = {
  tradeLicenseNumber: string;
  tin: string;
  verificationStatus: "pending" | "approved" | "rejected" | null;
};

export async function fetchVendorKyc(vendorId: string): Promise<VendorKyc | null> {
  const { data } = await supabase
    .from("vendor_profiles")
    .select("trade_license_number, tin, verification_status")
    .eq("id", vendorId)
    .single();
  if (!data) return null;
  return {
    tradeLicenseNumber: data.trade_license_number ?? "",
    tin: data.tin ?? "",
    verificationStatus: data.verification_status,
  };
}

export async function updateVendorKycNumbers(
  vendorId: string,
  updates: { tradeLicenseNumber?: string; tin?: string }
): Promise<void> {
  const payload: Record<string, string> = {};
  if (updates.tradeLicenseNumber !== undefined) payload.trade_license_number = updates.tradeLicenseNumber;
  if (updates.tin !== undefined) payload.tin = updates.tin;
  await supabase.from("vendor_profiles").update(payload).eq("id", vendorId);
}

export type VendorDocumentType = "trade_license" | "id_front" | "id_back" | "business_registration" | "payout_verification" | "selfie";

export type VendorDocument = {
  docType: VendorDocumentType;
  filePath: string;
  status: "pending" | "approved" | "rejected";
  uploadedAt: string;
};

export async function fetchVendorDocuments(vendorId: string): Promise<VendorDocument[]> {
  const { data, error } = await supabase
    .from("vendor_documents")
    .select("doc_type, file_path, status, uploaded_at")
    .eq("vendor_id", vendorId);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    docType: row.doc_type,
    filePath: row.file_path,
    status: row.status,
    uploadedAt: row.uploaded_at,
  }));
}

/**
 * Uploads a KYC document to the private `vendor-documents` bucket and records
 * it in `vendor_documents` (linked to the vendor profile) for admin review.
 * The bucket is private, so the stored value is the object path — never a
 * public URL. Returns that path. Replaces any previous document of the same
 * type. Throws a user-facing message when the file is invalid or storage is
 * not set up yet, so callers can warn without failing registration.
 */
export async function uploadVendorDocument(
  vendorId: string,
  file: File,
  docType: VendorDocumentType
): Promise<string> {
  const validationError = validateVendorDocumentFile(file);
  if (validationError) throw new Error(validationError);

  const extension = (file.name.split(".").pop() ?? "pdf").toLowerCase();
  const path = `${vendorId}/${docType}-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("vendor-documents")
    .upload(path, file, { contentType: file.type || undefined });
  if (uploadError) throw new Error(describeVendorDocumentError(uploadError.message));

  const { data: previous } = await supabase
    .from("vendor_documents")
    .select("id, file_path")
    .eq("vendor_id", vendorId)
    .eq("doc_type", docType);

  const { error } = await supabase
    .from("vendor_documents")
    .insert({ vendor_id: vendorId, doc_type: docType, file_path: path, status: "pending" });
  if (error) {
    // Do not leave an unrecorded KYC file behind in storage.
    await supabase.storage.from("vendor-documents").remove([path]);
    throw new Error(describeVendorDocumentError(error.message));
  }

  if (previous && previous.length > 0) {
    await supabase
      .from("vendor_documents")
      .delete()
      .in(
        "id",
        previous.map((row) => row.id)
      );
    await supabase.storage
      .from("vendor-documents")
      .remove(previous.map((row) => row.file_path).filter((oldPath) => oldPath !== path));
  }

  return path;
}

/** Short-lived signed URL for viewing a private vendor document (owning
 * vendor or admin, per storage RLS). */
export async function getVendorDocumentSignedUrl(filePath: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from("vendor-documents")
    .createSignedUrl(filePath, 60 * 10);
  if (error || !data) throw new Error(describeVendorDocumentError(error?.message ?? "Could not open this document."));
  return data.signedUrl;
}

export type VendorPolicies = { returnPolicy: string; refundPolicy: string };

export async function fetchVendorPolicies(vendorId: string): Promise<VendorPolicies> {
  const { data } = await supabase
    .from("vendor_profiles")
    .select("return_policy, refund_policy")
    .eq("id", vendorId)
    .single();
  return {
    returnPolicy: data?.return_policy ?? "",
    refundPolicy: data?.refund_policy ?? "",
  };
}

export async function updateVendorPolicies(vendorId: string, policies: VendorPolicies): Promise<void> {
  await supabase
    .from("vendor_profiles")
    .update({ return_policy: policies.returnPolicy, refund_policy: policies.refundPolicy })
    .eq("id", vendorId);
}

export type ShippingRate = { id: string; label: string; hint: string; price: number };

export type ShippingSettings = {
  rates: ShippingRate[];
  freeShippingEnabled: boolean;
  freeShippingThreshold: number | null;
};

export async function fetchShippingSettings(vendorId: string): Promise<ShippingSettings> {
  const { data } = await supabase
    .from("vendor_profiles")
    .select("shipping_rates, free_shipping_enabled, free_shipping_threshold")
    .eq("id", vendorId)
    .single();
  return {
    rates: (data?.shipping_rates as ShippingRate[]) ?? [],
    freeShippingEnabled: data?.free_shipping_enabled ?? false,
    freeShippingThreshold: data?.free_shipping_threshold !== null && data?.free_shipping_threshold !== undefined ? Number(data.free_shipping_threshold) : null,
  };
}

export async function updateShippingSettings(vendorId: string, settings: ShippingSettings): Promise<void> {
  await supabase
    .from("vendor_profiles")
    .update({
      shipping_rates: settings.rates,
      free_shipping_enabled: settings.freeShippingEnabled,
      free_shipping_threshold: settings.freeShippingThreshold,
    })
    .eq("id", vendorId);
}
