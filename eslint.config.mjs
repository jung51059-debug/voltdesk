import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-webpack/**", // Isolated Next production output used by local compatibility checks.
    ".next-us9-closure/**",
    "artifacts/**", // Local browser evidence, not application source.
    // Historical phase runners are preserved evidence. Maintenance extractors remain linted.
    "scripts/us*.mjs",
    "scripts/phase4-*.mjs",
    "scripts/_phase3c4-*.mjs",
    "out/**",
    "build/**",
    ".vercel/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
