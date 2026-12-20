import { defineConfig, devices } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { browserOrigins } from "./tests/fixtures/browser-origins";

const baseURL = browserOrigins.default;
const chromiumPath = process.env.PLAYWRIGHT_LOCAL_CHROMIUM;
const chromiumOptions = chromiumPath ? { launchOptions: { executablePath: chromiumPath } } : {};

function fixtureServer(origin: string) {
  const port = new URL(origin).port;
  return {
    command: `node --require ./tests/fixtures/cya.cjs ./node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${port}`,
    // Prime the sitemap once. Other processes start on a static route.
    url: origin + (origin === baseURL ? "/sitemap-yachts.xml" : "/privacy-policy"),
    reuseExistingServer: false,
    env: {
      // Next can retain fetch responses between runs of the same build.
      CYA_API_BASE: `https://cya-fixture-${randomUUID()}.invalid`,
      CYA_API_KEY: "fixture",
      CYA_ALLOWED_ORIGIN: origin,
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      MCC_META_ENABLED: "true",
      META_CONVERSIONS_API_ACCESS_TOKEN: "fixture-token",
      META_EVENT_ID_SECRET: "fixture-secret-for-local-browser-tests",
    },
  };
}

export default defineConfig({
  // Run one browser at a time against the local fixtures in CI.
  workers: process.env.CI ? 1 : undefined,
  testDir: "./tests",
  testMatch: ["fixture-smoke.spec.ts", "meta-advertising.spec.ts", "**/migration/*.spec.ts"],
  outputDir: ".playwright/fixture-results",
  reporter: [["list"], ["html", { open: "never", outputFolder: ".playwright/fixture-report" }]],
  use: { baseURL, trace: "retain-on-failure" },
  webServer: Object.values(browserOrigins).map(fixtureServer),
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], ...chromiumOptions } },
    { name: "mobile", use: { ...devices["Pixel 7"], ...chromiumOptions } },
    { name: "mobile-webkit", use: { ...devices["iPhone 14"] } },
  ],
});
