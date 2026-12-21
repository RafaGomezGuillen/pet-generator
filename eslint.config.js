import process from "node:process";
import js from "@eslint/js";
import react from "@eslint-react/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["dist/", "coverage/", "android/", "ios/"]),
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "no-console": process.env.NODE_ENV === "production" ? "warn" : "off",
      "no-debugger": "error",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [react.configs["recommended-typescript"]],
    rules: {
      "@eslint-react/rules-of-hooks": "error",
      "@eslint-react/exhaustive-deps": "error",
    },
  }
);
