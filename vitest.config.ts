import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts"],
    setupFiles: ["src/test/setup.ts"],
    coverage: {
      provider: "v8",
      include: [
        "src/lib/helpers/**",
        "src/lib/validations/**",
        "src/app/api/**",
      ],
      exclude: ["**/__tests__/**", "**/*.test.ts"],
    },
  },
});
