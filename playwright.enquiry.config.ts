import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";

const baseURL = "http://127.0.0.1:3171";
const chromium = process.env.PLAYWRIGHT_LOCAL_CHROMIUM;

function server(port: number, previewUrl?: string, concierge = false) {
  const url = `http://127.0.0.1:${port}`;
  return {
    command: `node --require ./tests/fixtures/cya.cjs ${concierge ? "--require ./tests/fixtures/concierge-cya.cjs" : ""} --require ./tests/fixtures/charter-enquiry.cjs ./node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${port}`,
    url,
    reuseExistingServer: false,
    env: {
      CYA_API_BASE: `https://cya-fixture-${randomUUID()}.invalid`,
      CYA_API_KEY: "fixture",
      CYA_ALLOWED_ORIGIN: url,
      MCC_PUBLIC_SITE_URL: "",
      SUPABASE_URL: process.env.ENQUIRY_FIXTURE_URL ?? "",
      SUPABASE_SERVICE_ROLE_KEY: process.env.ENQUIRY_FIXTURE_KEY ?? "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      RESEND_API_KEY: "fixture-no-network",
      CHARTER_ENQUIRY_RECOVERY_TOKEN: "fixture-staff",
      PREVIEW_ENQUIRY_RECOVERY_TOKEN: "fixture-preview-staff",
      CHARTER_ENQUIRY_INTAKE_PAUSED: "",
      ENQUIRY_FIXTURE_EMAIL_LOG: process.env.ENQUIRY_FIXTURE_EMAIL_LOG ?? "",
      VERCEL_ENV: previewUrl ? "preview" : "",
      VERCEL_TARGET_ENV: previewUrl ? "preview" : "",
      HOLD_REQUESTS_ENABLED: previewUrl ? "true" : "",
      PREVIEW_ENQUIRY_SUPABASE_URL: previewUrl ?? "",
      PREVIEW_ENQUIRY_SUPABASE_SERVICE_ROLE_KEY: process.env.ENQUIRY_FIXTURE_KEY ?? "",
    },
  };
}

const sample = server(3175, "https://abababababababababab.supabase.co");
Object.assign(sample.env, {
  VERCEL_GIT_COMMIT_REF: "codex/bvi-ai-charter-funnel",
  CYA_API_BASE: "", CYA_API_KEY: "", MCC_CONCIERGE_SIGNING_KEY: randomUUID(),
  PREVIEW_ENQUIRY_SUPABASE_URL: "", PREVIEW_ENQUIRY_SUPABASE_SERVICE_ROLE_KEY: "",
});

export default defineConfig({
  testDir: "./tests",
  testMatch: ["charter-enquiry.spec.ts", "charter-concierge.spec.ts", "charter-advisor.spec.ts"],
  workers: 1,
  outputDir: ".playwright/enquiry-results",
  reporter: "list",
  use: { baseURL, launchOptions: chromium ? { executablePath: chromium } : undefined, trace: "retain-on-failure" },
  webServer: [
    sample,
    server(3171),
    server(3174, undefined, true),
    // Give the synthetic latency and calendar cases an independent CYA request window.
    server(3176, undefined, true),
    // Keep the full BVI sample within its own provider request window.
    server(3177, undefined, true),
    server(3172, "https://abababababababababab.supabase.co"),
    server(3173, "https://namxtdeusrcwrwffqxte.supabase.co"),
  ],
});
