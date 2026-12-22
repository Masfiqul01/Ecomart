import { describe, expect, it } from "vitest";
import {
  DEFAULT_DELIVERY_DISTRICT,
  parseStoredDistrict,
  readStoredDistrict,
  saveStoredDistrict,
} from "./delivery-district";

describe("parseStoredDistrict", () => {
  it("accepts known districts and returns the canonical casing", () => {
    expect(parseStoredDistrict("Khulna")).toBe("Khulna");
    expect(parseStoredDistrict(" khulna ")).toBe("Khulna");
    expect(parseStoredDistrict("OTHER DISTRICT")).toBe("Other district");
  });

  it("rejects unknown districts and non-strings", () => {
    expect(parseStoredDistrict("London")).toBeNull();
    expect(parseStoredDistrict("")).toBeNull();
    expect(parseStoredDistrict(null)).toBeNull();
    expect(parseStoredDistrict(42)).toBeNull();
    expect(parseStoredDistrict({ name: "Dhaka" })).toBeNull();
  });
});

describe("storage helpers without a browser", () => {
  it("reads the default district during SSR", () => {
    expect(readStoredDistrict()).toBe(DEFAULT_DELIVERY_DISTRICT);
  });

  it("saving during SSR is a safe no-op", () => {
    expect(() => saveStoredDistrict("Sylhet")).not.toThrow();
    expect(() => saveStoredDistrict("Nowhere")).not.toThrow();
  });
});
