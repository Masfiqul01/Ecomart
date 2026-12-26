import { describe, expect, it } from "vitest";
import {
  applySavedAddress,
  isSavedAddressApplied,
  savedAddressSummary,
  sortSavedAddresses,
  type SavedAddressLike,
  type ShippingLike,
} from "./checkout-address";

const home: SavedAddressLike = {
  id: "1",
  label: "Home",
  fullName: "Masfi",
  phone: "01800000000",
  street: "Road 5, Sonadanga",
  city: "Khulna",
  state: "Khulna",
  zipCode: "9100",
  isDefault: false,
};
const office: SavedAddressLike = { ...home, id: "2", label: "Office", isDefault: true };

const blank: ShippingLike = {
  fullName: "",
  email: "shopper@example.com",
  phone: "",
  street: "",
  city: "",
  state: "",
  zipCode: "",
};

describe("sortSavedAddresses", () => {
  it("puts the default address first without mutating the input", () => {
    const input = [home, office];
    expect(sortSavedAddresses(input).map((a) => a.id)).toEqual(["2", "1"]);
    expect(input.map((a) => a.id)).toEqual(["1", "2"]);
  });
});

describe("applySavedAddress", () => {
  it("fills shipping fields and keeps the typed email", () => {
    const applied = applySavedAddress(home, blank);
    expect(applied.fullName).toBe("Masfi");
    expect(applied.city).toBe("Khulna");
    expect(applied.email).toBe("shopper@example.com");
  });

  it("recognises when the form matches a saved address", () => {
    const applied = applySavedAddress(home, blank);
    expect(isSavedAddressApplied(home, applied)).toBe(true);
    expect(isSavedAddressApplied(office, { ...applied, street: "Elsewhere" })).toBe(false);
  });
});

describe("savedAddressSummary", () => {
  it("joins street, city and postal code, skipping blanks", () => {
    expect(savedAddressSummary(home)).toBe("Road 5, Sonadanga, Khulna, 9100");
    expect(savedAddressSummary({ ...home, zipCode: " " })).toBe("Road 5, Sonadanga, Khulna");
  });
});
