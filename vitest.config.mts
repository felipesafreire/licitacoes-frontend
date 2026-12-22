import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { environment: "jsdom", globals: true, setupFiles: "./tests/preparo.ts", include: ["tests/unit/**/*.test.{ts,tsx}"] },
});
