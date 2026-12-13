import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

const path = "/the-bahamas";
const canonical = "https://www.mycaribbeancharters.com/the-bahamas";
const fleet = "/charter-yachts?destination=bahamas";
const proposal = "/request-my-yacht-proposal?destination=bahamas";
// The fixture catalogue shares a 60-second CYA request window with the suite.
const catalogueTestTimeout = 120_000;

checkMigrationPage({
  path,
  content: "#main-content article",
  heading: "Bahamas Yacht Charter",
  title: "Bahamas Yacht Charter | Luxury Crewed & Private Yachts",
  description: "Plan a private Bahamas yacht charter with My Caribbean Charters. Discover Nassau, Palm Cay, the Exumas and the Abacos, and browse Bahamas charter yachts.",
  canonical,
  linkCheckTimeout: catalogueTestTimeout,
  callsToAction: [
    { name: "Browse Bahamas yachts", href: fleet },
    { name: "Open the Bahamas fleet", href: fleet },
    { name: "Request a yacht proposal", href: proposal },
    { name: "Get a Bahamas proposal", href: proposal },
    { name: "See the sample Exumas itinerary", href: "#exumas-itinerary" },
  ],
});

test("the previous Bahamas URL permanently redirects and preserves attribution", async ({ request, isMobile }) => {
  test.skip(Boolean(isMobile), "Run the HTTP redirect check once on desktop");

  const query = "?utm_source=partner&utm_content=cays&utm_content=marina";
  const response = await request.get(`/destinations/bahamas${query}`, { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe(`${path}${query}`);
  const follow = await request.get(response.headers().location, { maxRedirects: 0 });
  expect(follow.status()).toBe(200);
});

test("Bahamas inventory and proposal links carry through the destination", async ({ page, isMobile }) => {
  test.setTimeout(catalogueTestTimeout);
  await page.setViewportSize(isMobile ? { width: 320, height: 844 } : { width: 1440, height: 900 });
  await page.goto(path);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
  await page.getByRole("link", { name: "Browse Bahamas yachts", exact: true }).click();
  await expect(page).toHaveURL(/\/charter-yachts\?destination=bahamas$/, { timeout: 75_000 });
  await expect(page.getByRole("combobox", { name: "Destination", exact: true })).toHaveValue("bahamas");

  await page.goto(path);
  await page.getByRole("link", { name: "Get a Bahamas proposal", exact: true }).click();
  await expect(page).toHaveURL(/\/request-my-yacht-proposal\/?\?destination=bahamas$/);
  await expect(page.getByRole("heading", { name: "Request a yacht proposal", level: 1 })).toBeVisible();
  await expect(page.locator('select[name="area"]')).toHaveValue("bahamas");
});

test("the sample leads to day-eight disembarkation and planning questions work by keyboard", async ({ page }) => {
  await page.goto(path);
  const content = page.locator("#main-content article");
  await content.getByRole("link", { name: "See the sample Exumas itinerary" }).click();
  await expect(page).toHaveURL(/#exumas-itinerary$/);
  await expect(content.getByText("Day 8", { exact: true })).toBeVisible();
  await expect(content.getByRole("heading", { name: "Disembarkation" })).toBeVisible();

  const question = content.getByText("What should I confirm before booking flights?", { exact: true });
  const answer = content.getByText(/Confirm the boarding and disembarkation marinas/);
  await expect(answer).toBeHidden();
  await question.focus();
  await expect(question).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(answer).toBeHidden();
});
