import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl } from "./site-url";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  vi.unstubAllEnvs();
});

describe("getSiteUrl", () => {
  it("prefers an explicit NEXT_PUBLIC_SITE_URL and strips the trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://shop.example.com/");
    expect(getSiteUrl()).toBe("https://shop.example.com");
  });

  it("falls back to the Vercel production domain", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "ecomart-puce.vercel.app");
    expect(getSiteUrl()).toBe("https://ecomart-puce.vercel.app");
  });

  it("uses the canonical production domain in production builds", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(getSiteUrl()).toBe("https://ecomart.masfiqul.me");
  });

  it("only uses localhost outside production", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });
});
