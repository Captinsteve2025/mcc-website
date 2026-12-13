import { defineConfig, devices } from "@playwright/test";
import { randomUUID } from "node:crypto";

const port = 3170;
const baseURL = `http://127.0.0.1:${port}`;
const chromiumPath = process.env.PLAYWRIGHT_LOCAL_CHROMIUM;
const chromiumOptions = chromiumPath ? { launchOptions: { executablePath: chromiumPath } } : {};

export default defineConfig({
  // All projects share one fixture server and its CYA request budget.
  workers: process.env.CI ? 1 : undefined,
  testDir: "./tests",
  testMatch: ["fixture-smoke.spec.ts", "meta-advertising.spec.ts", "**/migration/*.spec.ts"],
  outputDir: ".playwright/fixture-results",
  reporter: [["list"], ["html", { open: "never", outputFolder: ".playwright/fixture-report" }]],
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: `node --require ./tests/fixtures/cya.cjs ./node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${port}`,
    // Generate the cached sitemap while the isolated CYA request budget is
    // still available. Later desktop cases share the same fixture server.
    url: `${baseURL}/sitemap-yachts.xml`,
    reuseExistingServer: false,
    env: {
      // Next can retain fetch responses between runs of the same build.
      CYA_API_BASE: `https://cya-fixture-${randomUUID()}.invalid`,
      CYA_API_KEY: "fixture",
      CYA_ALLOWED_ORIGIN: baseURL,
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      MCC_META_ENABLED: "true",
      META_CONVERSIONS_API_ACCESS_TOKEN: "fixture-token",
      META_EVENT_ID_SECRET: "fixture-secret-for-local-browser-tests",
    },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], ...chromiumOptions } },
    { name: "mobile", use: { ...devices["Pixel 7"], ...chromiumOptions } },
    { name: "mobile-webkit", use: { ...devices["iPhone 14"] } },
  ],
});
