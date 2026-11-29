import { defineConfig, devices } from "@playwright/test";
import process from "node:process";

const ci = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e-real",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  reporter: "list",
  outputDir: "test-results/real-backend",
  use: {
    baseURL: "http://localhost:5174",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium-real-backend",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "node e2e/ollamaStub.js",
      url: "http://127.0.0.1:11435/health",
      reuseExistingServer: !ci,
      timeout: 30_000,
    },
    {
      command: "node scripts/start-e2e.js",
      cwd: "../nexhealth-back",
      url: "http://127.0.0.1:3334/api/health",
      reuseExistingServer: !ci,
      timeout: 60_000,
    },
    {
      command: "npm run dev -- --host 127.0.0.1 --port 5174",
      url: "http://localhost:5174",
      reuseExistingServer: !ci,
      timeout: 60_000,
      env: {
        VITE_API_URL: "http://localhost:3334/api",
      },
    },
  ],
});
