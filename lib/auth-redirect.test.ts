import { describe, expect, it } from "vitest";
import { getSafeInternalPath } from "@/lib/auth-redirect";

describe("getSafeInternalPath", () => {
  it("returns the fallback for missing values", () => {
    expect(getSafeInternalPath(null)).toBe("/account");
    expect(getSafeInternalPath("")).toBe("/account");
  });

  it("honours a custom fallback", () => {
    expect(getSafeInternalPath(null, "/login")).toBe("/login");
    expect(getSafeInternalPath("https://evil.example", "/login")).toBe("/login");
  });

  it("allows plain internal paths", () => {
    expect(getSafeInternalPath("/account/orders")).toBe("/account/orders");
    expect(getSafeInternalPath("/")).toBe("/");
  });

  it("preserves query string and hash on internal paths", () => {
    expect(getSafeInternalPath("/marketplace?category=Groceries#top")).toBe(
      "/marketplace?category=Groceries#top"
    );
  });

  it("rejects absolute external URLs (open-redirect guard)", () => {
    expect(getSafeInternalPath("https://evil.example/phish")).toBe("/account");
    expect(getSafeInternalPath("http://evil.example")).toBe("/account");
  });

  it("rejects protocol-relative URLs", () => {
    expect(getSafeInternalPath("//evil.example/phish")).toBe("/account");
    expect(getSafeInternalPath("///evil.example")).toBe("/account");
  });

  it("rejects backslash tricks browsers normalise into hosts", () => {
    expect(getSafeInternalPath("/\\evil.example")).toBe("/account");
    expect(getSafeInternalPath("\\\\evil.example")).toBe("/account");
    expect(getSafeInternalPath("/account\\@evil.example")).toBe("/account");
  });

  it("rejects values that do not start with a slash", () => {
    expect(getSafeInternalPath("account/orders")).toBe("/account");
    expect(getSafeInternalPath("javascript:alert(1)")).toBe("/account");
    expect(getSafeInternalPath("data:text/html,hi")).toBe("/account");
  });

  it("normalises dot segments instead of echoing them back", () => {
    expect(getSafeInternalPath("/account/../marketplace")).toBe("/marketplace");
    expect(getSafeInternalPath("/./deals")).toBe("/deals");
  });
});

import { getPostLoginPath } from "@/lib/auth-redirect";

describe("getPostLoginPath", () => {
  it("sends admins to the admin area by default", () => {
    expect(getPostLoginPath("admin", null)).toBe("/admin");
    expect(getPostLoginPath("admin", "/account")).toBe("/admin");
  });

  it("preserves admin deep links for admins", () => {
    expect(getPostLoginPath("admin", "/admin")).toBe("/admin");
    expect(getPostLoginPath("admin", "/admin?tab=vendors")).toBe("/admin?tab=vendors");
  });

  it("never sends customers or vendors into the admin area", () => {
    expect(getPostLoginPath("customer", "/admin")).toBe("/account");
    expect(getPostLoginPath("vendor", "/admin")).toBe("/vendor/dashboard");
  });

  it("honours safe next paths for customers and vendors", () => {
    expect(getPostLoginPath("customer", "/account/orders")).toBe("/account/orders");
    expect(getPostLoginPath("customer", null)).toBe("/account");
    expect(getPostLoginPath("vendor", "/vendor/products")).toBe("/vendor/products");
    expect(getPostLoginPath("vendor", "/vendor/login")).toBe("/vendor/dashboard");
    expect(getPostLoginPath("vendor", null)).toBe("/vendor/dashboard");
  });

  it("rejects external next values for every role", () => {
    expect(getPostLoginPath("admin", "https://evil.example/admin")).toBe("/admin");
    expect(getPostLoginPath("customer", "//evil.example")).toBe("/account");
    expect(getPostLoginPath("vendor", "https://evil.example/vendor/products")).toBe("/vendor/dashboard");
  });
});
