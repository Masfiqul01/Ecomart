import { describe, expect, it } from "vitest";
import { getCheckoutEmailError, getCheckoutPhoneError } from "./checkout-validation";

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
