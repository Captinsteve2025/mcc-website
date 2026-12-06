// Preloaded only in the isolated test server. Never make a live Resend call.
const { appendFileSync } = process.getBuiltinModule("node:fs");
const { createHash } = process.getBuiltinModule("node:crypto");
const upstream = globalThis.fetch;
const log = process.env.ENQUIRY_FIXTURE_EMAIL_LOG;
const attempts = new Map();
const lostSaves = new Set();

globalThis.fetch = async function (input, init) {
  let url = new URL(input instanceof Request ? input.url : input, "http://localhost");
  if (url.hostname === "abababababababababab.supabase.co") {
    url = new URL(url.pathname + url.search, process.env.SUPABASE_URL);
  }
  if (url.hostname === "namxtdeusrcwrwffqxte.supabase.co") {
    appendFileSync(log + ".unexpected-live-access", "blocked\n");
    throw new Error("The isolated fixture blocks production database requests");
  }
  if (url.origin === process.env.SUPABASE_URL && url.pathname.startsWith("/rest/v1/")) {
    url.pathname = url.pathname.slice("/rest/v1".length);
    if (!url.pathname.endsWith("/rpc/submit_charter_enquiry")) return upstream(url, init);
    const { p_enquiry: enquiry } = JSON.parse(init.body);
    if (enquiry.email.startsWith("db-timeout-")) {
      const signal = init.signal;
      await new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));
    }
    if (enquiry.email.startsWith("db-down-")) return Response.json({ code: "fixture_db_outage" }, { status: 503 });
    if (enquiry.email.startsWith("lost-save-") && !lostSaves.has(enquiry.client_request_id)) {
      lostSaves.add(enquiry.client_request_id);
      const saved = await upstream(url, init);
      if (saved.ok) throw new Error("Fixture dropped the committed database response");
      return saved;
    }
    return upstream(url, init);
  }

  if (url.hostname !== "api.resend.com") return upstream(input, init);
  if (url.pathname.startsWith("/emails/")) return Response.json({ last_event: "delivered" });
  if (url.pathname !== "/emails" || init.method !== "POST") throw new Error("Unexpected fixture email request");

  const message = JSON.parse(init.body);
  const key = new Headers(init.headers).get("idempotency-key");
  const audience = key.split("/").at(-1);
  const attempt = (attempts.get(key) ?? 0) + 1;
  attempts.set(key, attempt);
  appendFileSync(log, JSON.stringify({ key, audience, attempt, message }) + "\n");
  const failure = message.to[0].startsWith(audience + "-fail-") || message.text.includes("<" + audience + "-fail-");
  if ((failure || message.to[0].startsWith("both-fail-") || /both-fail-/.test(message.text)) && attempt === 1) return Response.json({ name: "validation_error" }, { status: 422 });
  await new Promise(resolve => setTimeout(resolve, 100));
  const id = createHash("sha256").update(key).digest("hex");
  if (message.to[0].startsWith("lost-mail-") && attempt === 1) throw new Error("Fixture dropped the provider response");
  return Response.json({ id });
};
