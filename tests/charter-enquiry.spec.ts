import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const endpoint = "/api/yacht-enquiries";
const recovery = endpoint + "/recovery";
const emailLog = process.env.ENQUIRY_FIXTURE_EMAIL_LOG;
const database = process.env.ENQUIRY_FIXTURE_PG;
if (!emailLog || !database) throw new Error("Run this suite using npm run test:enquiry.");

function proposal(prefix = "guest") {
  const reference = randomUUID();
  return {
    client_request_id: reference,
    enquiry_kind: "general",
    full_name: "Synthetic Guest",
    email: `${prefix}-${reference}@example.test`,
    preferred_dates: "Flexible dates",
    flexible_dates: true,
    guest_count: 4,
    budget_usd: 12000,
    privacy_consent: true,
    cruising_area: "bahamas",
    charter_type: "crewed",
    originating_page: "/destinations/bahamas",
    submission_page: "/request-my-yacht-proposal/",
    utm_params: { utm_source: "approved", utm_content: "someone@example.test", gclid: "ignored" },
  };
}

function sql(statement: string) {
  return execFileSync("docker", ["exec", database!, "psql", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-Atc", statement], { encoding: "utf8" }).trim();
}

function sent(reference: string) {
  return readFileSync(emailLog!, "utf8").trim().split("\n")
    .map(line => JSON.parse(line)).filter(item => item.key.includes(reference));
}

function post(request: APIRequestContext, data: ReturnType<typeof proposal> | Record<string, unknown>, ip = "192.0.2.1") {
  return request.post(endpoint, { data, headers: { "x-vercel-forwarded-for": ip } });
}

function recover(request: APIRequestContext, reference: string, action = "retry") {
  return request.post(recovery, { headers: { authorization: "Bearer fixture-staff", "x-enquiry-reference": reference, "x-enquiry-action": action } });
}

test("saves one conversion, filters attribution and sends branded notifications", async ({ request }) => {
  const data = proposal();
  const reference = data.client_request_id;
  const before = Number(sql("select coalesce(sum(conversions),0) from public.charter_enquiry_conversion_counts"));
  const response = await post(request, data);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ saved: true, reference, emailPending: false });
  expect(await (await post(request, data)).json()).toEqual({ saved: true, reference, emailPending: false });
  expect(Number(sql("select sum(conversions) from public.charter_enquiry_conversion_counts"))).toBe(before + 1);
  expect(sql(`select utm_params->>'utm_source', utm_params ? 'utm_content', utm_params ? 'gclid', yacht_name is null,
    budget_usd, originating_page, submission_page from public.yacht_enquiries where client_request_id = '${reference}'`))
    .toBe("approved|f|f|t|12000|/destinations/bahamas/|/request-my-yacht-proposal/");
  expect(sent(reference)).toHaveLength(2);
  expect(sent(reference).map(mail => mail.key).sort()).toEqual([`yacht-proposal/${reference}/broker`, `yacht-proposal/${reference}/guest`]);
  expect(sent(reference).find(mail => mail.audience === "broker").message.to).toEqual(["bookings@mycaribbeancharters.com"]);
  const acknowledgement = sent(reference).find(mail => mail.audience === "guest").message;
  expect(acknowledgement.html).toContain("My Caribbean Charters");
  expect(acknowledgement.text).toContain(reference);
  expect(acknowledgement.text).toContain("Cruising area: Bahamas");
  expect((await post(request, { ...data, guest_count: 5 })).status()).toBe(409);
  const status = await request.get(endpoint + "?reference=" + reference);
  expect(status.status()).toBe(405);
  expect((await request.post(recovery, { headers: { "x-enquiry-reference": reference } })).status()).toBe(401);
});

test("rejects invalid, oversized and cross-site requests before persistence", async ({ request }) => {
  const data = proposal();
  for (const changes of [{ email: "bad" }, { privacy_consent: false }, { cruising_area: "invalid" },
    { charter_type: "" }, { budget_usd: 10.5 }, { phone: "12" }, { guest_count: 101 }, { website: "populated" }]) {
    expect((await post(request, { ...data, ...changes })).status()).toBe(400);
  }
  expect((await post(request, { ...data, additional_requests: "x".repeat(17000) })).status()).toBe(413);
  expect((await request.post(endpoint, { data, headers: { "sec-fetch-site": "cross-site" } })).status()).toBe(403);
  expect(sql(`select count(*) from public.yacht_enquiries where client_request_id = '${data.client_request_id}'`)).toBe("0");
});

test("serializes concurrent submissions and attempts each message once", async ({ request }) => {
  const data = proposal();
  const replies = await Promise.all(Array.from({ length: 8 }, () => post(request, data)));
  for (const reply of replies) {
    expect([200, 202]).toContain(reply.status());
    expect(await reply.json()).toMatchObject({ saved: true, reference: data.client_request_id });
  }
  expect(sql(`select count(*) from public.yacht_enquiries where client_request_id = '${data.client_request_id}'`)).toBe("1");
  expect(sent(data.client_request_id)).toHaveLength(2);
});

test("reports database failure and replays after a lost save response", async ({ request }) => {
  const unavailable = proposal("db-down");
  const failure = await post(request, unavailable);
  expect(failure.status()).toBe(503);
  expect(await failure.json()).not.toHaveProperty("saved");
  expect(sql(`select count(*) from public.yacht_enquiries where client_request_id = '${unavailable.client_request_id}'`)).toBe("0");
  expect(sent(unavailable.client_request_id)).toHaveLength(0);

  const lost = proposal("lost-save");
  expect((await post(request, lost)).status()).toBe(503);
  expect(sent(lost.client_request_id)).toHaveLength(0);
  expect(sql(`select count(*) from public.yacht_enquiries where client_request_id = '${lost.client_request_id}'`)).toBe("1");
  expect((await post(request, lost)).status()).toBe(200);
  expect(sent(lost.client_request_id)).toHaveLength(2);
});

test("enforces hourly email and source limits without blocking a retry", async ({ request }) => {
  const data = proposal();
  const responses = await Promise.all(Array.from({ length: 6 }, () => post(request, { ...data, client_request_id: randomUUID() }, "192.0.2.14")));
  expect(responses.map(response => response.status()).sort()).toEqual([200, 200, 200, 200, 429, 429]);
  const first = proposal();
  const ip = "192.0.2.15";
  expect((await post(request, first, ip)).status()).toBe(200);
  const attempts = await Promise.all(Array.from({ length: 12 }, () => post(request, proposal(), ip)));
  expect(attempts.filter(response => response.status() === 429)).toHaveLength(1);
  expect(attempts.find(response => response.status() === 429)?.headers()["retry-after"]).toBe("3600");
  expect((await post(request, first, ip)).status()).toBe(200);
});

for (const audience of ["broker", "guest"]) {
  test(`staff recover only the missing ${audience} notification`, async ({ request }) => {
    const data = proposal(audience + "-fail");
    const reference = data.client_request_id;
    const response = await post(request, data);
    expect(response.status()).toBe(202);
    expect(await response.json()).toEqual({ saved: true, reference, emailPending: true });
    const inspect = await recover(request, reference, "inspect");
    expect((await inspect.json()).delivery[audience]).toEqual({ outcome: "failed", providerEvent: null });
    await expect.poll(async () => (await (await recover(request, reference)).json()).delivery[audience], { timeout: 8_000 }).toBe("accepted");
    const history = sent(reference);
    expect(history.filter(mail => mail.audience === audience)).toHaveLength(2);
    expect(history.filter(mail => mail.audience !== audience)).toHaveLength(1);
    expect((await (await recover(request, reference, "inspect")).json()).delivery[audience]).toEqual({ outcome: "accepted", providerEvent: "delivered" });
  });
}

test("adopts broker acceptance recorded by the previous endpoint", async ({ request }) => {
  const data = proposal("lost-save");
  const reference = data.client_request_id;
  expect((await post(request, data)).status()).toBe(503);
  sql(`update public.yacht_enquiries set proposal_broker_email_id = 'previous-endpoint-fixture'
    where client_request_id = '${reference}'`);
  expect((await (await recover(request, reference)).json()).delivery).toEqual({ broker: "accepted", guest: "accepted" });
  expect(sent(reference).map(mail => mail.audience)).toEqual(["guest"]);
  expect(sql(`select provider_message_id from public.charter_enquiry_notifications where reference = '${reference}' and audience = 'broker'`))
    .toBe("previous-endpoint-fixture");
});

test("replays an ambiguous provider attempt inside its window and freezes an old one", async ({ request }) => {
  const data = proposal("lost-mail");
  const reference = data.client_request_id;
  expect((await post(request, data)).status()).toBe(202);
  sql(`update public.charter_enquiry_notifications set lease_until = now() where reference = '${reference}'`);
  expect((await (await recover(request, reference)).json()).delivery.guest).toBe("accepted");
  expect(new Set(sent(reference).filter(mail => mail.audience === "guest").map(mail => mail.key)).size).toBe(1);

  const old = proposal("lost-mail");
  const oldReference = old.client_request_id;
  expect((await post(request, old)).status()).toBe(202);
  sql(`update public.charter_enquiry_notifications set lease_until = now(), first_attempt_at = now() - interval '24 hours'
    where reference = '${oldReference}' and audience = 'guest'`);
  expect((await (await recover(request, oldReference)).json()).delivery.guest).toBe("needs_review");
  expect(sent(oldReference).filter(mail => mail.audience === "guest")).toHaveLength(1);
});

test("legacy payloads keep yacht, Cabin Charter and Sail & Stay routing", async ({ request }) => {
  const cases = [
    ["cya-fixture", "Fixture Catamaran", null, "bookings@mycaribbeancharters.com", "yacht"],
    ["bvi-cabin-charter", "Lagoon 620", "+1 555 0100", "booking@mycaribbeancharters.com", "cabin"],
    ["sail-stay-bvi", "BVI Sail & Stay (yacht and villa to be matched)", null, "bookings@mycaribbeancharters.com", "sail-and-stay"],
  ] as const;
  for (const [slug, yacht, phone, recipient, kind] of cases) {
    const data = proposal();
    const { client_request_id, preferred_dates, guest_count, full_name, email } = data;
    const response = await post(request, { client_request_id, yacht_slug: slug, yacht_name: yacht, phone, preferred_dates, guest_count,
      full_name, email, privacy_consent: true, landing_page_url: "https://mcc.example.test/" + slug }, "192.0.2.25");
    expect(response.status(), slug).toBe(200);
    const result = await response.json();
    expect(result.saved).toBe(true);
    expect(result.brokerEmailPending).toBe(kind === "cabin" ? false : undefined);
    expect(sql(`select enquiry_kind from public.yacht_enquiries where client_request_id = '${client_request_id}'`)).toBe(kind);
    expect(sent(client_request_id).find(mail => mail.audience === "broker").message.to).toEqual([recipient]);
  }
});

async function fillGeneral(page: Page, email: string) {
  const form = page.getByRole("form", { name: "Charter enquiry" });
  await form.getByLabel("Charter type").selectOption("crewed");
  await form.getByLabel("Number of guests").fill("4");
  await form.getByLabel("Full name").fill("Synthetic Web Guest");
  await form.getByLabel("Email address").fill(email);
  await form.getByRole("checkbox").check();
  return form;
}

test.describe("browser", () => {
  test.beforeEach(async ({ page, baseURL }) => {
    await page.route("**/*", route => new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort());
    await page.route("**/api/yacht-enquiries", route => route.continue({ headers: { ...route.request().headers(), "x-vercel-forwarded-for": "192.0.2.72" } }));
  });

  test("carries destination attribution from the existing CTA to the proposal and confirms a real save", async ({ page }) => {
    const browserMessages: string[] = [];
    page.on("console", message => browserMessages.push(message.text()));
    await page.addInitScript(() => {
      (window as Window & { gtag?: (...args: unknown[]) => void }).gtag = (...args) => console.info(JSON.stringify(args));
    });
    await page.goto("/destinations/bahamas?utm_source=brochure&utm_campaign=winter");
    await page.getByRole("link", { name: "Contact Our Experts" }).click();
    await page.getByRole("link", { name: "Open the full proposal page" }).click();
    await expect(page.getByLabel("Cruising area")).toHaveValue("bahamas");
    const email = `browser-${randomUUID()}@example.test`;
    const form = await fillGeneral(page, email);
    const response = page.waitForResponse(resp => resp.url().endsWith(endpoint) && resp.request().method() === "POST");
    await form.getByRole("button", { name: "Send enquiry" }).click();
    const { reference } = await (await response).json();
    const receipt = page.getByRole("heading", { name: "Your enquiry is in" });
    await expect(receipt).toBeFocused();
    await expect(page.getByRole("status").filter({ hasText: reference })).toBeVisible();
    expect(sql(`select originating_page, submission_page, utm_params->>'utm_campaign'
      from public.yacht_enquiries where client_request_id = '${reference}'`)).toBe("/destinations/bahamas/|/request-my-yacht-proposal/|winter");
    expect(browserMessages.join("\n")).not.toContain(email);
  });

  test("homepage retries the same saved request after losing its response", async ({ page }) => {
    let first = true;
    const ids: string[] = [];
    await page.route("**/api/yacht-enquiries", async route => {
      ids.push(route.request().postDataJSON().client_request_id);
      const response = await route.fetch({ headers: { ...route.request().headers(), "x-vercel-forwarded-for": "192.0.2.72" } });
      if (first) {
        first = false;
        expect(response.ok()).toBe(true);
        await route.abort();
      } else {
        await route.fulfill({ response });
      }
    });
    await page.goto("/?destination=antigua#enquire");
    await expect(page.getByLabel("Cruising area")).toHaveValue("antigua");
    const form = await fillGeneral(page, `home-${randomUUID()}@example.test`);
    await form.getByRole("button", { name: "Send enquiry" }).click();
    await expect(form.getByRole("alert")).toBeFocused();
    await expect(page.getByRole("heading", { name: "Your enquiry is in" })).toHaveCount(0);
    await form.getByRole("button", { name: "Retry enquiry" }).click();
    await expect(page.getByRole("heading", { name: "Your enquiry is in" })).toBeFocused();
    expect(ids).toHaveLength(2);
    expect(ids[1]).toBe(ids[0]);
    expect(sent(ids[0])).toHaveLength(2);
  });

  test("catalogue yacht details keep the enquiry and branded receipt", async ({ page }) => {
    await page.goto("/charter-yachts/aaaaaaaaaaaaaaaaaaaaaaaa#enquire");
    const form = page.getByRole("form", { name: "Charter proposal request" });
    await form.getByLabel("Preferred charter dates").fill("February 2027");
    await form.getByLabel("Number of guests").fill("4");
    await form.getByLabel("Full name").fill("Fixture Yacht Guest");
    await form.getByLabel("Email address").fill(`yacht-${randomUUID()}@example.test`);
    await form.getByRole("checkbox", { name: /I agree/ }).check();
    await form.getByRole("button", { name: "Request a charter proposal" }).click();
    await expect(page.getByRole("heading", { name: "Your charter proposal request is in" })).toBeVisible();
  });

  test("Cabin Charter retains its selected yacht and accepts a quick enquiry", async ({ page }) => {
    await page.goto("/bvi-cabin-charter#enquire");
    const form = page.getByRole("form", { name: "Cabin charter enquiry" });
    await form.getByLabel("Yacht").selectOption({ label: "Lagoon 620" });
    await form.getByLabel("Name", { exact: true }).fill("Fixture Cabin Guest");
    await form.getByLabel("Email", { exact: true }).fill(`cabin-${randomUUID()}@example.test`);
    await form.getByLabel("Phone or WhatsApp").fill("+1 555 0101");
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Send cabin enquiry" }).click();
    await expect(page.getByRole("heading", { name: "Your request is in" })).toBeVisible();
  });

  test("Sail & Stay keeps the two-step enquiry and follow-up confirmation", async ({ page }) => {
    await page.goto("/sail-stay-bvi#lets-start-planning");
    const form = page.getByRole("form", { name: "Sail and Stay enquiry" });
    await form.getByRole("button", { name: "Continue" }).click();
    await form.getByLabel("Full Name").fill("Fixture Villa Guest");
    await form.getByLabel("Email Address").fill(`villa-${randomUUID()}@example.test`);
    await form.getByRole("button", { name: "Send my enquiry" }).click();
    await expect(page.getByRole("heading", { name: "Your request is in" })).toBeVisible();
  });

  for (const width of [1440, 768, 390, 320]) {
    test(`proposal and homepage form fit ${width}px`, async ({ page }) => {
      const screenshots = process.env.ENQUIRY_SCREEN_DIR;
      if (screenshots) mkdirSync(screenshots, { recursive: true });
      await page.setViewportSize({ width, height: width > 768 ? 980 : 850 });
      const response = await page.goto("/request-my-yacht-proposal/?destination=bahamas");
      expect(response?.status()).toBe(200);
      await expect(page.getByLabel("Cruising area")).toHaveValue("bahamas");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
      if (screenshots) await page.screenshot({ path: `${screenshots}/proposal-${width}.jpg`, quality: 82, fullPage: true, animations: "disabled" });
      await page.goto("/");
      const section = page.locator("#enquire");
      expect(await section.evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(width + 1);
      await expect(section.getByRole("form")).toBeVisible();
      if (screenshots) await section.screenshot({ path: `${screenshots}/homepage-enquiry-${width}.jpg`, quality: 82, animations: "disabled" });
    });
  }

  test("rejects unrecognised prefill", async ({ page }) => {
    await page.goto("/request-my-yacht-proposal/?destination=https%3A%2F%2Fexample.test&origin=//example.test");
    await expect(page.getByLabel("Cruising area")).toHaveValue("");
  });
});
