import { defineConfig, devices } from "@playwright/test";

import {
  E2E_BASE_URL,
  E2E_DATABASE_URL,
  E2E_EDITOR_STATE,
  E2E_PORT,
  E2E_SUPER_ADMIN_STATE,
} from "./e2e/env";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "test-results",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  use: {
    baseURL: E2E_BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  globalSetup: "./e2e/global-setup.ts",
  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "public",
      testMatch: /(public|inquiry|performance)\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "guest-auth",
      testMatch: /auth\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "admin",
      testMatch: /admin-cms\.spec\.ts/,
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: E2E_SUPER_ADMIN_STATE,
      },
    },
    {
      name: "editor",
      testMatch: /editor\.spec\.ts/,
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: E2E_EDITOR_STATE,
      },
    },
    {
      name: "mobile",
      testMatch: /(responsive|accessibility)\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: `pnpm start --port ${E2E_PORT}`,
    url: E2E_BASE_URL,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      NODE_ENV: "production",
      APP_URL: E2E_BASE_URL,
      DATABASE_URL: E2E_DATABASE_URL,
      AUTH_SECRET:
        process.env.AUTH_SECRET ??
        "e2e-only-secret-value-not-for-production",
      MEDIA_STORAGE_DIR: "./storage/e2e-media",
    },
  },
});
