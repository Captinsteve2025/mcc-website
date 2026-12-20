import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";
import { browserOrigins } from "../fixtures/browser-origins";

test.use({ baseURL: browserOrigins.navigation });

const path = "/the-ultimate-7-night-bahamas-yacht-charter-itinerary";
const canonical = `https://www.mycaribbeancharters.com${path}`;
const proposal = "/request-my-yacht-proposal?destination=bahamas";
const fleet = "/charter-yachts?destination=bahamas";
const destination = "/destinations/bahamas";

checkMigrationPage({
  path,
  content: "main article",
  heading: "The Ultimate 7-Night Bahamas Yacht Charter Itinerary",
  title: "The Ultimate 7-Night Bahamas Yacht Charter Itinerary",
  description: "Plan seven nights aboard a crewed yacht from Nassau through the Exuma Cays. Explore Warderick Wells, Staniel Cay and Shroud Cay before disembarking on Day 8.",
  canonical,
  callsToAction: [
    { name: "Request a Bahamas proposal", href: proposal },
    { name: "Explore the itinerary", href: "#day-by-day" },
    { name: "Request your yacht proposal", href: proposal },
    { name: "Browse Bahamas yachts", href: fleet },
    { name: "Explore the Bahamas destination guide", href: destination },
  ],
});

test("the sailing plan has seven nights and keyboard access to Day 8 disembarkation", async ({ page }) => {
  await page.goto(path);
  const itinerary = page.getByRole("list", { name: "Day by day through the Exumas" });
  const days = itinerary.getByRole("listitem");
  await expect(days).toHaveCount(8);
  await expect(itinerary.getByText(/^Night \d+ ·/)).toHaveCount(7);

  for (const [index, day] of (await days.all()).entries()) {
    await expect(day.getByRole("heading")).toHaveAccessibleName(new RegExp(`^Day ${index + 1}\\b`));
  }

  await expect(days.nth(6)).toContainText("Night 7 · Nassau area");
  await expect(days.nth(6)).toContainText("seventh night aboard");
  const disembarkation = days.nth(7).getByRole("heading", { name: "Day 8 Disembark in Nassau" });
  await expect(disembarkation).toBeVisible();
  await expect(days.nth(7)).toContainText("confirmed marina");

  const dayEightLink = page.getByRole("navigation", { name: "Jump to an itinerary day" }).getByRole("link", { name: "Day 8", exact: true });
  await dayEightLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#day-8$/);
  await expect(disembarkation).toBeFocused();
});

test("the public URL and social metadata identify the same itinerary", async ({ page, isMobile }) => {
  test.skip(Boolean(isMobile), "Check the canonical and Open Graph once on desktop");

  const response = await page.goto(`${path}/`);
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://www.mycaribbeancharters.com/images/bahamas-exumas.webp");
});

test("Bahamas links open the filtered catalogue and prefilled unified enquiry", async ({ page, isMobile }) => {
  await page.setViewportSize(isMobile ? { width: 320, height: 844 } : { width: 1440, height: 900 });
  await page.goto(`${path}?utm_campaign=exumas-itinerary`);

  await page.getByRole("link", { name: "Request a Bahamas proposal" }).click();
  await expect(page).toHaveURL(/\/request-my-yacht-proposal\?destination=bahamas$/);
  await expect(page.getByLabel("Cruising area")).toHaveValue("bahamas");
  await expect(page.getByRole("form", { name: "Charter enquiry" })).toHaveAttribute("action", "/api/yacht-enquiries");

  await page.goBack();
  await page.getByRole("link", { name: "Browse Bahamas yachts" }).click();
  await expect(page).toHaveURL(/\/charter-yachts\?destination=bahamas$/);
  await expect(page.getByLabel("Destination", { exact: true })).toHaveValue("bahamas");
});
