import "server-only";

const productionProjectRef = "namxtdeusrcwrwffqxte";

export function isNonProductionVercel(): boolean {
  return (Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production")
    || (Boolean(process.env.VERCEL_TARGET_ENV) && process.env.VERCEL_TARGET_ENV !== "production")
    || (process.env.VERCEL === "1" && process.env.VERCEL_ENV !== "production");
}

export function isIsolatedPreviewDatabase(value: string): boolean {
  // Require a hosted project URL, excluding aliases that could hide the live project.
  const match = /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/.exec(value);
  return Boolean(match && match[1] !== productionProjectRef);
}
