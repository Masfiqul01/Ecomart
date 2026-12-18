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
