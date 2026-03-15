import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    include: [
      "apps/**/*.test.ts",
      "apps/**/*.spec.ts",
      "packages/**/*.test.ts",
      "packages/**/*.spec.ts"
    ],
    testTimeout: 30_000
  }
});
