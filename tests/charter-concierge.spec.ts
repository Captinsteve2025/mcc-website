import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const origin = "http://127.0.0.1:3174";
const api = origin + "/api/charter-concierge";
const bvi = "british-virgin-islands";
const atlas = "6ad1205f98bf0985e90c6763";
const songbird = "6ab6870ed2f6223ab118f2ff";
const trip = { destination: bvi, guests: 6, preferences: [], requirements: [] };

function records(reference: string) {
  return execFileSync("docker", ["exec", process.env.ENQUIRY_FIXTURE_PG!, "psql", "-U", "postgres", "-Atc",
    `select enquiry_kind, count(*) from public.yacht_enquiries where client_request_id = '${reference}' group by enquiry_kind`],
  { encoding: "utf8" }).trim();
}

function mail(reference: string) {
  return readFileSync(process.env.ENQUIRY_FIXTURE_EMAIL_LOG!, "utf8").trim().split("\n").filter(Boolean)
    .map(line => JSON.parse(line)).filter(item => item.key.includes(reference));
}

test("filters date conflicts and verifies the managed register and onboard diving", async ({ request }) => {
  const search = async (data: Record<string, unknown>) => {
    const response = await request.post(api + "/search", { data: { trip: data } });
    expect(response.ok()).toBeTruthy();
    return response.json();
  };
  const first = await search(trip);
  expect(first.matches).toHaveLength(3);
  expect(first.matches).toContainEqual(expect.objectContaining({ id: atlas, managed: true, amount: 25000 }));
  expect(first.matches).toContainEqual(expect.objectContaining({ id: songbird, managed: false }));
  expect(first.matches.map((match: { id: string }) => match.id)).not.toContain("300000000000000000000001");
  expect(first.matches.every((match: { availability: string }) => match.availability.includes("to be confirmed"))).toBeTruthy();

  const dive = await search({ ...trip, requirements: ["Onboard diving"] });
  expect(dive.matches).toEqual([expect.objectContaining({ name: "Onboard Diver" })]);
  const dated = await search({ ...trip, start: "2098-04-02", end: "2098-04-09" });
  expect(dated.matches.map((match: { id: string }) => match.id)).not.toContain(atlas);
  expect((await search({ ...trip, destination: "bahamas" })).matches).toHaveLength(1);
  expect((await search({ ...trip, cabins: 4 })).matches).toHaveLength(0);
});

for (const width of [1440, 768, 390, 320]) {
  test(`homepage shows comparable concierge rates before requesting email at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(origin);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your Caribbean Yacht Charter Starts Here");
    await page.getByRole("button", { name: "Find my perfect Yacht", exact: true }).click();
    const concierge = page.getByRole("dialog", { name: "MCC AI Charter Concierge" });
    await concierge.getByRole("button", { name: "British Virgin Islands", exact: true }).click();
    await concierge.getByRole("button", { name: "6 guests", exact: true }).click();
    const match = concierge.getByRole("article").filter({ has: page.getByRole("heading", { name: "ATLAS", exact: true }) });
    await expect(match.getByText("USD $25,000 per week", { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(match.getByText("About $595 per guest per night", { exact: true })).toBeVisible();
    await expect(match.getByText("Based on 6 guests and 7 nights", { exact: true })).toBeVisible();
    await expect(match.getByText("With 3 guest cabins, ATLAS accommodates your group of 6. Our BVI team manages this yacht directly.", { exact: true })).toBeVisible();
    await expect(match.getByText("Plus 5% advance provisioning allowance (APA)", { exact: true })).toBeVisible();
    await match.getByText("Published rate terms", { exact: true }).click();
    await expect(match.getByText("Crew gratuity is excluded.", { exact: true })).toBeVisible();
    await expect(concierge.getByRole("textbox", { name: "Email address" })).toHaveCount(0);

    await concierge.getByRole("button", { name: "6 guests · Change", exact: true }).click();
    await concierge.getByRole("button", { name: "4 guests", exact: true }).click();
    await expect(match.getByText("From USD $25,000 / week · All-inclusive · Party rate on request")).toBeVisible({ timeout: 15_000 });
    await expect(match.getByText("per guest per night")).toHaveCount(0);
  });
}

test("sends a guest-only shortlist and retries a failed email without duplicate intake", async ({ request }) => {
  const shortlist = await (await request.post(api + "/search", { data: { trip } })).json();
  const reference = randomUUID();
  const email = `guest-fail-${reference}@example.test`;
  const data = { kind: "shortlist", trip, reference, email, shortlist: shortlist.shortlist };
  const send = () => request.post(api + "/requests", { data, headers: { "x-vercel-forwarded-for": "192.0.2.63" } });
  expect((await send()).status()).toBe(202);
  await expect.poll(async () => (await send()).status(), { timeout: 10_000 }).toBe(200);
  expect((await send()).status()).toBe(200);
  expect(records(reference)).toBe("concierge-shortlist|1");
  expect(mail(reference)).toHaveLength(2);
  expect(mail(reference).map(item => item.audience)).toEqual(["guest", "guest"]);
  const message = mail(reference)[1].message;
  expect(message.to).toEqual([email]);
  expect(message.text).toContain("USD $25,000 / week");
  expect(message.text).toContain("https://mcc-website-one.vercel.app/charter-yachts/" + atlas);
  expect(message.text).toContain("Accommodates 6 guests");
});

for (const width of [1440, 768, 390, 320]) {
  test(`launches and carries the guest’s trip into requests at ${width}px`, async ({ page }) => {
    const email = `concierge-${width}-${randomUUID()}@example.test`;
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("https://fixture-images.invalid/**", route => route.fulfill({
      contentType: "image/png",
      body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF90AAAAASUVORK5CYII=", "base64"),
    }));
    await page.goto(origin + (width === 1440 ? "/" : "/destinations/british-virgin-islands"));
    const launcher = page.getByRole("button", { name: "Start Planning", exact: true });
    await launcher.click();
    const panel = page.getByRole("dialog");
    await expect(panel.getByRole("heading", { name: width === 1440 ? "Where would you like to sail?" : "How many guests are coming?" })).toBeVisible();
    await expect(panel.getByRole("button", { name: "Close concierge" })).toBeFocused();
    await panel.getByRole("textbox", { name: "Tell us about your trip" }).fill("Four adults and two kids in the BVI next Easter, and two of us dive");
    await panel.getByRole("button", { name: "Send", exact: true }).click();
    await expect(panel.getByRole("button", { name: /6 guests · 2 children/ })).toBeVisible();
    await expect(panel.getByRole("button", { name: /next Easter/ })).toBeVisible();
    await expect(panel.getByRole("button", { name: "Family", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(panel.getByRole("button", { name: "Scuba diving", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(panel.getByRole("heading", { name: "ATLAS", exact: true })).toBeVisible({ timeout: 15_000 });
    expect(await panel.evaluate(element => element.scrollWidth <= element.clientWidth)).toBeTruthy();
    await page.keyboard.press("Escape");
    await expect(launcher).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(panel.getByRole("button", { name: /6 guests · 2 children/ })).toBeVisible();
    if (width === 768 || width === 320) return;

    await panel.getByRole("button", { name: "Email initial recommendations" }).click();
    await panel.getByRole("textbox", { name: "Email address" }).fill(email);
    await panel.getByRole("button", { name: "Continue" }).click();
    await panel.getByRole("button", { name: "Send shortlist" }).click();
    await expect(panel.getByText("Your shortlist is on its way.")).toBeVisible();
    await panel.getByRole("button", { name: "Back to yachts" }).click();
    await panel.getByRole("button", { name: "Check availability for ATLAS" }).click();
    await expect(panel.getByText(email)).toBeVisible();
    await expect(panel.getByRole("button", { name: "Edit email" })).toBeVisible();
    await panel.getByRole("button", { name: "Send availability request" }).click();
    await expect(panel.getByText(/Availability request received for ATLAS/)).toBeVisible();
    await panel.getByRole("button", { name: "Back to yachts" }).click();

    await panel.getByRole("link", { name: "Explore yacht ATLAS" }).click();
    await page.getByRole("button", { name: "Request a courtesy hold" }).click();
    const hold = page.getByRole("dialog");
    await expect(hold.getByText("When would you like to start?")).toBeVisible();
    await hold.getByLabel("Start date").fill("2098-04-15");
    await hold.getByRole("button", { name: "Continue" }).click();
    await expect(hold.getByText("When would you like to return?")).toBeVisible();
    await hold.getByLabel("End date").fill("2098-04-22");
    await hold.getByRole("button", { name: "Continue" }).click();
    await expect(hold.getByText(email)).toBeVisible();
    await expect(hold.getByText("ATLAS · Apr 15, 2098 to Apr 22, 2098")).toBeVisible();
    const saved = page.waitForResponse(response => response.url().endsWith("/charter-concierge/requests") && response.request().method() === "POST");
    await hold.getByRole("button", { name: "Request hold", exact: true }).dblclick();
    await expect(hold.getByText("Hold requested for ATLAS, Apr 15, 2098 to Apr 22, 2098. MCC will email you when the hold is confirmed.")).toBeVisible();
    const { reference } = await (await saved).json();
    expect(records(reference)).toBe("concierge-hold|1");
    const messages = mail(reference);
    expect(messages).toHaveLength(2);
    expect(messages.find(item => item.audience === "broker").message).toMatchObject({ to: ["bookings@mycaribbeancharters.com"] });
    expect(messages.find(item => item.audience === "broker").message.text).toContain("expiry date, time and time zone");
  });
}

test("Crewed Charters shares concierge answers and yacht suggestions between its buttons", async ({ page }) => {
  await page.goto(origin + "/charters/crewed");
  const heroButton = page.getByRole("button", { name: "Find Yachts for My Trip", exact: true });
  const introButton = page.getByRole("button", { name: "Ask Our Concierge", exact: true });
  await heroButton.click();

  const dialog = page.getByRole("dialog", { name: "MCC AI Charter Concierge" });
  const results = dialog.getByRole("region", { name: "Yacht matches" });
  await expect(results).toHaveCount(0);
  await dialog.getByRole("button", { name: "British Virgin Islands", exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "How many guests are coming?" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(heroButton).toBeFocused();

  await introButton.click();
  await expect(dialog.getByRole("button", { name: "British Virgin Islands · Change", exact: true })).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "How many guests are coming?" })).toBeVisible();
  await expect(results).toHaveCount(0);
  await dialog.getByRole("button", { name: "6 guests", exact: true }).click();

  const match = results.getByRole("link", { name: "Explore yacht ATLAS", exact: true });
  await expect(match).toHaveAttribute(
    "href", "/charter-yachts/" + atlas + "?concierge=1&guests=6&destination=" + bvi,
    { timeout: 15_000 },
  );
  await page.keyboard.press("Escape");
  await expect(introButton).toBeFocused();

  await heroButton.click();
  await expect(match).toBeVisible();
});
