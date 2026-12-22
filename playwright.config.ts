import { defineConfig, devices } from "@playwright/test";

// Sem E2E_URL, testa o build local contra a API falsa. Com E2E_URL, testa a stack real.
const real = process.env.E2E_URL;

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: real ?? "http://localhost:4010", trace: "retain-on-failure", locale: "pt-BR", timezoneId: "America/Sao_Paulo" },
  projects: [
    { name: "computador", use: devices["Desktop Chrome"] },
    { name: "celular", use: devices["Pixel 7"] },
  ],
  webServer: real ? undefined : [
    { command: "node tests/e2e/api-falsa.mjs", port: 4010 },
    { command: "npx next start -p 4011", port: 4011, env: { API_INTERNAL_URL: "http://127.0.0.1:4010" } },
  ],
});
