import { describe, expect, it } from "vitest";
import {
  buildVendorOptions,
  capVendorOptions,
  vendorOptionLabel,
} from "./vendor-options";

const products = [
  { vendorId: "v1", vendor: "Green Farms", category: "Fresh Produce" },
  { vendorId: "v1", vendor: "Green Farms", category: "Fresh Produce" },
  { vendorId: "v2", vendor: "Tech Hub", category: "Electronics" },
  { vendorId: "v3", vendor: "Alpha Organics", category: "Fresh Produce" },
  { vendorId: "", vendor: "No Id", category: "Fresh Produce" },
  { vendorId: "v4", vendor: "  ", category: "Fresh Produce" },
];

describe("buildVendorOptions", () => {
  it("counts products per vendor, fullest shop first", () => {
    expect(buildVendorOptions(products)).toEqual([
      { id: "v1", label: "Green Farms", count: 2 },
      { id: "v3", label: "Alpha Organics", count: 1 },
      { id: "v2", label: "Tech Hub", count: 1 },
    ]);
  });

  it("only counts the requested category", () => {
    expect(buildVendorOptions(products, "Electronics")).toEqual([
      { id: "v2", label: "Tech Hub", count: 1 },
    ]);
    expect(buildVendorOptions(products, "Missing")).toEqual([]);
  });
});

describe("vendorOptionLabel", () => {
  it("names a known vendor and returns null otherwise", () => {
    const options = buildVendorOptions(products);
    expect(vendorOptionLabel(options, "v2")).toBe("Tech Hub");
    expect(vendorOptionLabel(options, "nope")).toBeNull();
    expect(vendorOptionLabel(options, null)).toBeNull();
  });
});

describe("capVendorOptions", () => {
  it("caps the row but always keeps the active vendor", () => {
    const options = buildVendorOptions(products);
    expect(capVendorOptions(options, 2).map((o) => o.id)).toEqual(["v1", "v3"]);
    expect(capVendorOptions(options, 2, "v2").map((o) => o.id)).toEqual([
      "v1",
      "v3",
      "v2",
    ]);
    expect(capVendorOptions(options, 0)).toEqual([]);
  });
});
