import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { requestBrokerChat } from "../src/lib/concierge/human-chat";

const base = "http://127.0.0.1:3174";
const edgeSearch = "http://127.0.0.1:3176/api/charter-concierge/search";
const path = "/bvi-charter-advisor";
const endpoint = base + "/api/charter-concierge/favourites";
const preview = "http://127.0.0.1:3172";
const atlas = "6ad1205f98bf0985e90c6763";
const songbird = "6ab6870ed2f6223ab118f2ff";
const ids = ["cya:" + atlas, "cya:" + songbird];
const trip = { destination: "british-virgin-islands", guests: 6, start: "2098-05-01", end: "2098-05-08" };
const storage = "mcc-favourites-v1";
const landing = base + path;
const button = (page: Page, name: string | RegExp) => page.getByRole("dialog").getByRole("button", { name, exact: true });

function mail(reference: string) {
  return readFileSync(process.env.ENQUIRY_FIXTURE_EMAIL_LOG!, "utf8").split("\n")
    .filter(Boolean).map(line => JSON.parse(line)).filter(item => item.key.includes(reference));
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.hostname !== "127.0.0.1") return route.abort();
    return route.continue();
  });
});

async function launch(page: Page, url = landing) {
  await page.goto(url);
  await page.getByRole("button", { name: "Find My Perfect Yacht" }).click();
  await expect(button(page, "British Virgin Islands · Change")).toBeVisible();
  await button(page, "6 guests").click();
  await expect(button(page, "Save ATLAS to Favourites")).toBeVisible({ timeout: 15000 });
}

test("mobile guest changes areas, retains hearts across navigation, compares, removes and returns", async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await launch(page);
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText(/Indicative rate · Availability to be confirmed/).first()).toBeVisible();
  await expect(dialog.getByText(/Catamaran · 6 guests · 3 cabins/).first()).toBeVisible();
  await expect(dialog.locator('input[type="email"]')).toHaveCount(0);
  const heart = button(page, "Save ATLAS to Favourites");
  expect((await heart.boundingBox())!.width).toBeGreaterThanOrEqual(44);
  await heart.click();
  await button(page, "British Virgin Islands · Change").click();
  await button(page, "Bahamas").click();
  await button(page, "Save Bahamas One to Favourites").click();
  await expect(button(page, /Favourites 2/)).toBeVisible();
  await dialog.getByRole("link", { name: "Explore yacht Bahamas One" }).click();
  await expect(page).toHaveURL(/\/charter-yachts\/300000000000000000000004/);
  await expect(page.getByRole("heading", { level: 1, name: "Bahamas One" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove Bahamas One from Favourites" })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await page.getByRole("link", { name: /Favourites 2/ }).click();
  await expect(dialog.getByRole("checkbox", { name: "ATLAS" })).toBeChecked();
  await button(page, "Compare").click();
  const table = dialog.getByRole("table");
  await expect(table).toContainText("Caribbean Virgin Islands (BVI)");
  await expect(table).toContainText("Bahamas One");
  await expect(table).toContainText("All-inclusive");
  expect(await dialog.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  await button(page, "Remove Bahamas One from Favourites").click();
  await expect(table).not.toContainText("Bahamas One");
  await button(page, "Back to Advisor").click();
  await expect(button(page, "Bahamas · Change")).toBeVisible();
  await button(page, /Favourites 1/).click();
  await button(page, "Remove ATLAS from Favourites").click();
  await expect(dialog.getByText("No Favourites yet")).toBeVisible();
  const other = await context.newPage();
  await other.goto(landing);
  await expect(other.getByRole("button", { name: /Favourites 0/ })).toBeVisible();
});

test("an explicit subset is the only content of public links, guest mail and broker intake", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  const campaign = { utm_source: "facebook", utm_medium: "community", utm_campaign: "bvi", utm_content: "chat", utm_term: "sailing" };
  await launch(page, landing + "?" + new URLSearchParams(campaign));
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Dates, budget & trip details").click();
  await dialog.getByLabel("Total budget (USD)").fill("50000");
  await dialog.getByLabel("Minimum guest cabins").fill("3");
  await dialog.getByLabel("My dates are flexible").check();
  await button(page, "Apply preferences").click();
  await expect(dialog.locator("summary").filter({ hasText: "Dates, budget & trip details" })).toBeFocused();
  await button(page, "Save ATLAS to Favourites").click();
  await button(page, "Save SONGBIRD to Favourites").click();
  const third = button(page, /^Save .+ to Favourites$/);
  const thirdName = (await third.getAttribute("aria-label"))!.slice(5, -14);
  await third.click();
  await button(page, /Favourites 3/).click();
  await dialog.getByRole("checkbox", { name: thirdName }).uncheck();
  await button(page, "Share").click();
  await button(page, "Copy link").click();
  await expect(dialog.getByText("Link copied")).toBeVisible();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toContain(landing + "/shortlist#");
  const payload = JSON.parse(Buffer.from(new URL(url).hash.slice(1).split(".")[0], "base64url").toString());
  expect(Object.keys(payload).sort()).toEqual(["expires", "ids"]);
  expect(payload.ids).toEqual(ids);
  expect(payload.expires - Date.now()).toBeGreaterThan(6 * 86400000);
  const shared = await context.newPage();
  await shared.goto(url);
  await expect(shared.getByRole("table")).toContainText("ATLAS");
  await expect(shared.getByRole("table")).not.toContainText(thirdName);
  await expect(shared.getByRole("button", { name: /Remove/ })).toHaveCount(0);
  await shared.close();
  await button(page, "Back to Favourites").click();
  await button(page, "Email").click();
  const email = "test-" + randomUUID() + "@example.test";
  await dialog.getByLabel("Email address").fill(email);
  await button(page, "Continue").click();
  const emailResult = page.waitForResponse(r => r.url().endsWith("/charter-concierge/requests"));
  await button(page, "Send shortlist").click();
  await expect(dialog.getByText("Your shortlist is on its way.")).toBeVisible();
  const receipt = await (await emailResult).json();
  const messages = mail(receipt.reference);
  expect(messages).toHaveLength(1);
  expect(messages[0].message.text).toContain(atlas);
  expect(messages[0].message.text).toContain(songbird);
  expect(messages[0].message.text).not.toContain(thirdName);
  await button(page, "Back to Favourites").click();
  await button(page, "Enquire about selected yachts").click();
  const form = page.getByRole("form", { name: "Charter enquiry" });
  await expect(form).toContainText("ATLAS, SONGBIRD");
  await expect(form.getByLabel(/Total charter budget/)).toHaveValue("50000");
  await expect(form.getByLabel("Number of guests")).toHaveValue("6");
  await expect(form.getByLabel("My dates are flexible")).toBeChecked();
  await form.getByLabel("Full name").fill("Fixture Visitor");
  await form.getByLabel(/Phone or WhatsApp/).fill("+1 202 555 0100");
  await form.getByLabel(/I agree/).check();
  const result = page.waitForResponse(r => r.url().endsWith("/api/yacht-enquiries"));
  await button(page, "Send enquiry").click();
  const { reference } = await (await result).json();
  await expect(dialog.getByText("Your enquiry is in")).toBeVisible();
  const broker = mail(reference).find(item => item.audience === "broker").message.text;
  expect(broker).toContain("ATLAS (CYA " + atlas + ")");
  expect(broker).toContain("SONGBIRD (CYA " + songbird + ")");
  expect(broker).not.toContain(thirdName);
  expect(broker).toContain("Minimum guest cabins: 3");
  expect(broker).toContain("Originating page: /bvi-charter-advisor/");
  expect(reference).toMatch(/^[a-f0-9-]{36}$/);
  const saved = execFileSync("docker", ["exec", process.env.ENQUIRY_FIXTURE_PG!, "psql", "-U", "postgres", "-Atc",
    "select utm_params from public.yacht_enquiries where client_request_id = '" + reference + "'"], { encoding: "utf8" });
  expect(JSON.parse(saved)).toEqual(campaign);
  const events = await page.evaluate(() => (window as Window & { dataLayer?: { event: string }[] }).dataLayer ?? []);
  for (const event of ["mcc_enquiry_submitted", "mcc_advisor_landing_viewed", "mcc_advisor_shortlist_shared", "mcc_concierge_opened"]) {
    expect(events.filter(item => item.event === event)).toHaveLength(1);
  }
  expect(JSON.stringify(events)).not.toMatch(/example\.test|Fixture Visitor|555 0100|50000[",}]/);
});

test("invalid, stale and duplicate storage records are harmless and removable", async ({ page }) => {
  await page.addInitScript(({ storage, ids }) => {
    localStorage.setItem(storage, JSON.stringify([null, 1, { name: "Forged" }, ids[0], ids[0].toUpperCase(), "cya:" + "0".repeat(24)]));
  }, { storage, ids });
  await page.goto(landing);
  await page.getByRole("button", { name: /Favourites 2/ }).click();
  await expect(page.getByText(/No longer listed/)).toBeVisible();
  await expect(page.getByText("Forged")).toHaveCount(0);
  await button(page, /Remove listing ending 000000/).click();
  await expect(page.getByRole("checkbox", { name: "ATLAS" })).toBeChecked();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), storage)).toEqual(ids.slice(0, 1));
});

test("storage denied keeps hearts usable, a failed search clears old results and allows retry", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get: () => { throw new Error("Storage blocked"); } });
  });
  await launch(page);
  await button(page, "Save ATLAS to Favourites").click();
  await expect(page.getByText(/Browser storage is off/)).toBeVisible();
  await page.route("**/api/charter-concierge/search", route => route.fulfill({ status: 503, json: { error: "Catalogue offline" } }), { times: 1 });
  await button(page, "6 guests · Change").click();
  await button(page, "4 guests").click();
  await expect(page.getByText("Catalogue offline")).toBeVisible();
  await expect(button(page, /Remove ATLAS/)).toHaveCount(0);
  await button(page, "Try again").click();
  await expect(button(page, /Remove ATLAS/)).toBeVisible();
});

test("catalogue cards, managed details and the server use canonical keys", async ({ page }) => {
  await page.goto(base + "/charter-yachts");
  await page.getByRole("button", { name: "Save ATLAS to Favourites" }).click();
  await page.goto(base + "/managed-yachts/atlas");
  await expect(page.getByRole("button", { name: "Remove ATLAS from Favourites" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: /Favourites 1/ })).toBeVisible();
});

test("IDs, signed payloads and private data are separated and bounded", async ({ request }) => {
  const resolve = (data: unknown) => request.post(endpoint, { data });
  for (const invalid of [[], [ids[0], ids[0]], ["other:atlas"], ["cya:bad"], Array(7).fill(ids[0])]) {
    expect((await resolve({ ids: invalid })).status()).toBe(400);
  }
  expect((await request.post(endpoint, { data: { ids }, headers: { "sec-fetch-site": "cross-site" } })).status()).toBe(400);
  expect((await resolve({ ids, junk: "x".repeat(5000) })).status()).toBe(400);
  const result = await (await resolve({ ids, trip, name: "Forged" })).json();
  expect(result.rows[0].yacht.name).toBe("ATLAS");
  expect((await resolve({ share: result.shortlist })).status()).toBe(400);
  expect((await resolve({ share: result.share + "x" })).status()).toBe(400);
  const shared = await (await resolve({ share: result.share, trip })).json();
  expect(shared.shortlist).toBeNull();
  expect(shared.share).toBeNull();
  const partial = await (await resolve({ ids: [ids[0], "cya:" + "9".repeat(24)] })).json();
  expect(partial.rows[1].unavailable).toBeTruthy();
  expect(partial.shortlist).toBeNull();
  const data = { kind: "shortlist", favourites: true, email: "blocked@example.test", reference: randomUUID(), trip };
  for (const shortlist of [result.share, result.shortlist + "x", "invalid"]) {
    expect((await request.post(base + "/api/charter-concierge/requests", { data: { ...data, shortlist } })).status()).toBe(400);
  }
});

test("Preview blocks holds and suppresses all email, even with a valid signed selection", async ({ request }) => {
  const { shortlist } = await (await request.post(endpoint, { data: { ids, trip } })).json();
  const reference = randomUUID();
  const data = { trip, reference, kind: "hold", yachtId: atlas, email: "preview-" + reference + "@example.test" };
  const post = (body: object) => request.post(preview + "/api/charter-concierge/requests", { data: body });
  const blocked = await post(data);
  expect(blocked.status()).toBe(503);
  expect((await blocked.json()).error).toContain("Preview");
  expect((await request.post(preview + "/api/hold-requests", { data: {} })).status()).toBe(503);
  expect((await post({ ...data, kind: "shortlist", favourites: true, shortlist })).status()).toBe(202);
  expect(mail(reference)).toHaveLength(0);
  const proposal = { client_request_id: randomUUID(), enquiry_kind: "general", email: data.email, full_name: "Fixture Guest",
    guest_count: 6, cruising_area: trip.destination, charter_type: "crewed", privacy_consent: true, favourites: shortlist };
  const submit = (data: object) => request.post(preview + "/api/yacht-enquiries", { data });
  expect((await submit({ ...proposal, privacy_consent: false })).status()).toBe(400);
  expect((await submit({ ...proposal, favourites: "forged" })).status()).toBe(400);
  expect((await submit(proposal)).status()).toBe(202);
  expect(mail(proposal.client_request_id)).toHaveLength(0);
});

test("only a reviewed, loaded, production widget could receive an open command", () => {
  let opens = 0;
  const sdk = { widget: { status: () => ({ loaded: true }), open: () => { opens++; } } };
  expect(requestBrokerChat(sdk, false, "www.mycaribbeancharters.com")).toBe(false);
  expect(requestBrokerChat(sdk, true, "preview.vercel.app")).toBe(false);
  expect(requestBrokerChat(undefined, true, "www.mycaribbeancharters.com")).toBe(false);
  expect(requestBrokerChat(sdk, true, "www.mycaribbeancharters.com")).toBe(true);
  expect(opens).toBe(1);
});

test("a weekly USD budget rules out higher starting prices when no party rate is published", async ({ request }) => {
  const browse = async (nights: number, budget: number | null = 30000) => (await request.post(edgeSearch, {
    data: { advisor: true, trip: { guests: 4, destination: "bahamas", budget, nights } },
  })).json();
  expect((await browse(7, null)).matches.map((m: { name: string }) => m.name).sort()).toEqual(["Bahamas One", "Euro yacht"]);
  expect((await browse(7)).matches).toEqual([]);
  expect((await browse(7, 40000)).matches).toMatchObject([{ name: "Bahamas One" }]);
  const short = await browse(5);
  expect(short.matches[0].rate).toContain("From USD $32,000 / week");
  expect(short.matches[0].amount).toBeNull();
});

test("dated Advisor checks every displayed result including additional matches", async ({ request }) => {
  const response = await request.post(edgeSearch, {
    data: { advisor: true, trip: { ...trip, destination: "antigua", start: "2098-04-02", end: "2098-04-09" } },
  });
  const { matches, additional } = await response.json();
  expect(matches).toHaveLength(3);
  expect(additional).toHaveLength(1);
  const reads = readFileSync(process.env.ENQUIRY_FIXTURE_EMAIL_LOG + ".calendars", "utf8").trim().split("\n");
  expect(reads).toHaveLength(5);
  expect(reads).toContain("400000000000000000000001");
  for (const yacht of [...matches, ...additional]) {
    expect(yacht.name).not.toBe("Leewards 1");
    expect(reads).toContain(yacht.id);
    expect(yacht.availability).toContain("to be confirmed");
  }
});

test("a stalled Advisor read times out with a retry and expert option, not a false empty result", async ({ request }) => {
  const response = await request.post(edgeSearch, {
    data: { advisor: true, trip: { guests: 6, destination: "grenadines" } }, timeout: 12000,
  });
  expect(response.status()).toBe(503);
  expect((await response.json()).error).toContain("MCC expert");
});

test("feature Preview without CYA or a database supports review and refuses intake", async ({ page, request, context }) => {
  const origin = "http://127.0.0.1:3175";
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + path);
  await page.getByRole("button", { name: "Find My Perfect Yacht" }).click();
  await button(page, "6 guests").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: /^Save .+ to Favourites$/ })).toHaveCount(3);
  await expect(dialog.getByText(/26,000/).first()).toBeVisible();
  await button(page, "Save AQUANIMITY to Favourites").click();
  await button(page, /^Save .+ to Favourites$/).first().click();
  await button(page, /Favourites 2/).click();
  await button(page, "Compare").click();
  await expect(dialog.getByRole("table")).toContainText("AQUANIMITY");
  await button(page, "Share").click();
  const url = await dialog.getByLabel("Read-only shortlist link").inputValue();
  const other = await context.newPage();
  await other.goto(url);
  await expect(other.getByRole("table")).toContainText("AQUANIMITY");
  await other.close();
  await button(page, "Back to Favourites").click();
  await button(page, "Enquire about selected yachts").click();
  await expect(dialog.getByRole("form", { name: "Charter enquiry" })).toContainText("AQUANIMITY");
  const reference = randomUUID();
  const data = { trip, reference, kind: "availability", yachtId: atlas, email: "preview-" + reference + "@example.test" };
  expect((await request.post(origin + "/api/charter-concierge/requests", { data })).status()).toBe(503);
  expect(mail(reference)).toHaveLength(0);
  const search = async (destination: string) => (await request.post(origin + "/api/charter-concierge/search", {
    data: { advisor: true, trip: { guests: 6, destination, budget: 30000, style: "crewed" } },
  })).json();
  expect((await search("bahamas")).matches).toEqual([]);
  const limited = await search("british-virgin-islands");
  expect(limited.partial).toBe(true);
  expect(limited.matches).toHaveLength(1);
  expect(limited.matches[0].name).toBe("AQUANIMITY");
  await page.goto(origin + "/charter-yachts/" + atlas);
  await expect(page.getByText(/Courtesy holds are disabled/)).toBeVisible();
  await expect(page.getByText(/A request for MCC to check and arrange a provisional courtesy hold, subject to confirmation./)).toBeVisible();
});

test("eight-guest BVI Advisor balances the sample and rewards a closer fit", async ({ request }) => {
  const search = async (preferences: string[]) => {
    const response = await request.post("http://127.0.0.1:3177/api/charter-concierge/search", {
      data: { advisor: true, trip: { destination: "british-virgin-islands", guests: 8, preferences } },
    });
    expect(response.ok()).toBeTruthy();
    const { matches, additional } = await response.json();
    return [...matches, ...additional];
  };
  const results = await search([]);
  expect(new Set(results.map(item => item.id)).size).toBe(14);
  expect(results.slice(0, 12).filter(item => item.managed)).toHaveLength(5);
  expect(results.slice(0, 3).filter(item => item.managed)).toHaveLength(2);
  const divers = await search(["Scuba diving"]);
  expect(divers.slice(0, 3).filter(item => !item.managed)).toHaveLength(3);
});
