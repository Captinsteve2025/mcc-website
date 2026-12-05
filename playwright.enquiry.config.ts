import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";

const port = 3171;
const baseURL = `http://127.0.0.1:${port}`;
const chromium = process.env.PLAYWRIGHT_LOCAL_CHROMIUM;

export default defineConfig({
  testDir: "./tests",
  testMatch: "charter-enquiry.spec.ts",
  workers: 1,
  outputDir: ".playwright/enquiry-results",
  reporter: "list",
  use: { baseURL, launchOptions: chromium ? { executablePath: chromium } : undefined, trace: "retain-on-failure" },
  webServer: {
    command: `node --require ./tests/fixtures/cya.cjs --require ./tests/fixtures/charter-enquiry.cjs ./node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    env: {
      CYA_API_BASE: `https://cya-fixture-${randomUUID()}.invalid`,
      CYA_API_KEY: "fixture",
      CYA_ALLOWED_ORIGIN: baseURL,
      SUPABASE_URL: process.env.ENQUIRY_FIXTURE_URL ?? "",
      SUPABASE_SERVICE_ROLE_KEY: process.env.ENQUIRY_FIXTURE_KEY ?? "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      RESEND_API_KEY: "fixture-no-network",
      CHARTER_ENQUIRY_RECOVERY_TOKEN: "fixture-staff",
      ENQUIRY_FIXTURE_EMAIL_LOG: process.env.ENQUIRY_FIXTURE_EMAIL_LOG ?? "",
      VERCEL_ENV: "",
      VERCEL_TARGET_ENV: "",
    },
  },
});
