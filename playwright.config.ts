import { defineConfig, devices } from "@playwright/test";

// Sem E2E_URL, testa o build local contra a API falsa. Com E2E_URL, testa a stack real.
const real = process.env.E2E_URL;
// E2E_PORTA separa duas execuções simultâneas, uma por projeto.
const porta = Number(process.env.E2E_PORTA ?? 4010);

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: real ?? `http://localhost:${porta}`, trace: "retain-on-failure", locale: "pt-BR", timezoneId: "America/Sao_Paulo" },
  projects: [
    { name: "computador", use: devices["Desktop Chrome"] },
    { name: "celular", use: devices["Pixel 7"] },
  ],
  webServer: real ? undefined : [
    { command: "node tests/e2e/api-falsa.mjs", port: porta },
    { command: `npx next start -p ${porta + 1}`, port: porta + 1, env: { API_INTERNAL_URL: `http://127.0.0.1:${porta}` } },
  ],
});
