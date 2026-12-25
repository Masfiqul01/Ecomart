import { describe, expect, it } from "vitest";
import {
  getCheckoutEmailError,
  getCheckoutNameError,
  getCheckoutPhoneError,
  getCheckoutStreetError,
  getCheckoutZipError,
} from "./checkout-validation";

describe("getCheckoutEmailError", () => {
  it("stays quiet for empty and valid addresses", () => {
    expect(getCheckoutEmailError("")).toBeNull();
    expect(getCheckoutEmailError("  ")).toBeNull();
    expect(getCheckoutEmailError("masfi@example.com")).toBeNull();
  });

  it("flags malformed addresses", () => {
    expect(getCheckoutEmailError("not-an-email")).toContain("valid email");
    expect(getCheckoutEmailError("missing@domain")).toContain("valid email");
  });
});

describe("getCheckoutPhoneError", () => {
  it("accepts local and international formats", () => {
    expect(getCheckoutPhoneError("")).toBeNull();
    expect(getCheckoutPhoneError("+880 1814-634028")).toBeNull();
    expect(getCheckoutPhoneError("(555) 123-4567")).toBeNull();
    expect(getCheckoutPhoneError("01814634028")).toBeNull();
  });

  it("flags letters and wrong digit counts", () => {
    expect(getCheckoutPhoneError("call-me")).toContain("only contain");
    expect(getCheckoutPhoneError("12345")).toContain("7 to 15 digits");
    expect(getCheckoutPhoneError("1234567890123456")).toContain("7 to 15 digits");
  });
});

describe("checkout name, street and postal code rules", () => {
  it("stays quiet for empty and valid values", () => {
    expect(getCheckoutNameError("")).toBeNull();
    expect(getCheckoutNameError("Masfiqul Islam")).toBeNull();
    expect(getCheckoutStreetError("House 12, Road 5, Khulna")).toBeNull();
    expect(getCheckoutZipError("9100")).toBeNull();
    expect(getCheckoutZipError("")).toBeNull();
  });

  it("flags too-short or malformed values", () => {
    expect(getCheckoutNameError("M")).toContain("full name");
    expect(getCheckoutNameError("12345")).toContain("letters");
    expect(getCheckoutStreetError("abc")).toContain("street address");
    expect(getCheckoutZipError("!!")).toContain("postal code");
    expect(getCheckoutZipError("12345678901")).toContain("postal code");
  });
});
