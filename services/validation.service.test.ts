import { describe, expect, it } from "vitest";
import { getPasswordStrengthError, isValidEmail } from "@/services/validation.service";

describe("isValidEmail", () => {
  it("accepts well-formed addresses", () => {
    expect(isValidEmail("masfi@example.com")).toBe(true);
    expect(isValidEmail("first.last+tag@sub.domain.co")).toBe(true);
    expect(isValidEmail("  padded@example.com  ")).toBe(true);
  });

  it("rejects malformed addresses", () => {
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("missing@domain")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
    expect(isValidEmail("spaces in@example.com")).toBe(false);
    expect(isValidEmail("two@@example.com")).toBe(false);
  });
});

describe("getPasswordStrengthError", () => {
  it("rejects passwords shorter than 8 characters", () => {
    expect(getPasswordStrengthError("")).toBe("Password must be at least 8 characters long.");
    expect(getPasswordStrengthError("abc123")).toBe("Password must be at least 8 characters long.");
    expect(getPasswordStrengthError("abcd123")).toBe("Password must be at least 8 characters long.");
  });

  it("rejects passwords without a letter or without a number", () => {
    expect(getPasswordStrengthError("12345678")).toBe(
      "Password must include at least one letter and one number."
    );
    expect(getPasswordStrengthError("abcdefgh")).toBe(
      "Password must include at least one letter and one number."
    );
  });

  it("accepts passwords with 8+ characters, a letter and a number", () => {
    expect(getPasswordStrengthError("abcd1234")).toBeNull();
    expect(getPasswordStrengthError("Str0ng!Pass")).toBeNull();
    expect(getPasswordStrengthError("a1b2c3d4e5")).toBeNull();
  });
});
