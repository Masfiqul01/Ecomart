import { describe, expect, it } from "vitest";
import {
  describeVendorDocumentError,
  isMissingBucketError,
  validateVendorDocumentFile,
  VENDOR_DOCUMENT_MAX_BYTES,
} from "@/lib/vendor-documents";

describe("validateVendorDocumentFile", () => {
  it("accepts jpg, png and pdf within the size limit", () => {
    expect(validateVendorDocumentFile({ name: "nid.jpg", size: 1024, type: "image/jpeg" })).toBeNull();
    expect(validateVendorDocumentFile({ name: "license.png", size: 1024, type: "image/png" })).toBeNull();
    expect(
      validateVendorDocumentFile({ name: "cheque.pdf", size: VENDOR_DOCUMENT_MAX_BYTES, type: "application/pdf" })
    ).toBeNull();
  });

  it("accepts a pdf with a generic mime type via its extension", () => {
    expect(validateVendorDocumentFile({ name: "cheque.pdf", size: 1024, type: "" })).toBeNull();
  });

  it("rejects other file types", () => {
    expect(validateVendorDocumentFile({ name: "notes.txt", size: 1024, type: "text/plain" })).toMatch(/JPG, PNG or PDF/);
    expect(validateVendorDocumentFile({ name: "photo.gif", size: 1024, type: "image/gif" })).toMatch(/JPG, PNG or PDF/);
  });

  it("rejects empty and oversized files", () => {
    expect(validateVendorDocumentFile({ name: "nid.jpg", size: 0, type: "image/jpeg" })).toMatch(/empty/);
    expect(
      validateVendorDocumentFile({ name: "nid.jpg", size: VENDOR_DOCUMENT_MAX_BYTES + 1, type: "image/jpeg" })
    ).toMatch(/10MB/);
  });
});

describe("missing bucket handling", () => {
  it("detects bucket-not-found storage errors", () => {
    expect(isMissingBucketError("Bucket not found")).toBe(true);
    expect(isMissingBucketError("The bucket does not exist")).toBe(true);
    expect(isMissingBucketError("new row violates row-level security policy")).toBe(false);
  });

  it("explains a missing bucket without failing registration", () => {
    expect(describeVendorDocumentError("Bucket not found")).toMatch(/not set up yet/);
    expect(describeVendorDocumentError("network error")).toBe("network error");
  });
});
