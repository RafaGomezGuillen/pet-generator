import react from "@vitejs/plugin-react";
import browserslistToEsbuild from "browserslist-to-esbuild";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === "android" ? "/" : "/pet-generator/",
  build: {
    target: browserslistToEsbuild(),
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "polyfills", test: /node_modules\/core-js\// },
            {
              name: "ionic",
              test: /node_modules\/@ionic\/core\//,
              maxSize: 400_000,
            },
            {
              name: "react",
              test: /node_modules\/(react|react-dom|scheduler)\//,
            },
          ],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
  },
}));
