import { describe, expect, it } from "vitest";
import { validateVendorProductEdit, type VendorProductEditInput } from "@/lib/vendor-products";

const valid: VendorProductEditInput = {
  title: "Organic Honey 500g",
  price: 650,
  salePrice: 550,
  stock: 20,
  status: "active",
};

describe("validateVendorProductEdit", () => {
  it("accepts a valid edit", () => {
    expect(validateVendorProductEdit(valid)).toBeNull();
    expect(validateVendorProductEdit({ ...valid, salePrice: null, stock: 0 })).toBeNull();
  });

  it("rejects an empty title", () => {
    expect(validateVendorProductEdit({ ...valid, title: "  " })).toMatch(/title/i);
  });

  it("rejects negative or non-numeric prices", () => {
    expect(validateVendorProductEdit({ ...valid, price: -1 })).toMatch(/price/i);
    expect(validateVendorProductEdit({ ...valid, price: Number.NaN })).toMatch(/price/i);
  });

  it("rejects a sale price above the regular price", () => {
    expect(validateVendorProductEdit({ ...valid, salePrice: 700 })).toMatch(/sale price/i);
  });

  it("rejects fractional or negative stock", () => {
    expect(validateVendorProductEdit({ ...valid, stock: 1.5 })).toMatch(/stock/i);
    expect(validateVendorProductEdit({ ...valid, stock: -2 })).toMatch(/stock/i);
  });

  it("rejects vendors setting the admin-only rejected status", () => {
    expect(validateVendorProductEdit({ ...valid, status: "rejected" })).toMatch(/status/i);
  });
});
