import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Keep production consoles quiet: warn/error stay available for
      // genuine runtime problems, stray debug logging is flagged.
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  {
    // CLI import scripts report progress on stdout by design.
    files: ["scripts/**"],
    rules: { "no-console": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
