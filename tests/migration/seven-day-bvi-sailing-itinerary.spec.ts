import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

const path = "/the-best-caribbean-yacht-charter-itineraries-for-families/";
const heading = "7-Day BVI Yacht Charter Itinerary for Families";
const proposal = "/request-my-yacht-proposal?destination=british-virgin-islands#enquire";

checkMigrationPage({
  path,
  content: "main article",
  heading,
  title: `${heading} | MCC`,
  description: "Plan a seven-day family yacht charter from Tortola to Norman Island, Cooper Island, Virgin Gorda, Anegada weather permitting, and Jost Van Dyke.",
  canonical: `https://www.mycaribbeancharters.com${path}`,
  callsToAction: [
    { name: "Plan my BVI charter", href: proposal },
    { name: "See the seven days", href: "#day-by-day" },
    { name: "Request a BVI proposal", href: proposal },
  ],
});

test("renders the seven ordered stops and the weather alternative", async ({ page, isMobile }) => {
  test.skip(Boolean(isMobile), "Check the rendered itinerary and article metadata once");
  const response = await page.goto(path);
  expect(response?.status()).toBe(200);

  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `https://www.mycaribbeancharters.com${path}`);
  const structuredData = await page.locator('article script[type="application/ld+json"]').textContent();
  expect(JSON.parse(structuredData ?? "{}")).toMatchObject({
    "@type": "Article",
    headline: heading,
    mainEntityOfPage: `https://www.mycaribbeancharters.com${path}`,
  });
  const route = page.getByRole("list", { name: "Seven-day sailing route" });
  await expect(route.getByRole("heading", { level: 3 })).toHaveText([
    "Tortola to Norman Island",
    "Norman Island to Cooper Island",
    "The Baths and North Sound",
    "Anegada, weather permitting",
    "Little Jost Van Dyke and Sandy Spit",
    "White Bay and Great Harbour",
    "Return to Tortola",
  ]);
  await expect(route.getByText("Sample overnight")).toHaveCount(6);

  const anegada = page.getByRole("link", { name: "4. Anegada", exact: true });
  await anegada.scrollIntoViewIfNeeded();
  await anegada.focus();
  expect(await anegada.evaluate((link) => link.matches(":focus-visible"))).toBe(true);
  await anegada.press("Enter");
  await expect(page).toHaveURL(/#anegada$/);
  await expect(page.locator("#anegada")).toBeInViewport();
  await expect(page.locator("#anegada")).toContainText("spend another night in North Sound");
});

for (const name of ["Plan my BVI charter", "Request a BVI proposal"]) {
  test(`${name} opens the unified proposal with BVI selected`, async ({ page, isMobile }) => {
    await page.setViewportSize({ width: isMobile ? 320 : 1440, height: 900 });
    await page.goto(path);
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(/\/request-my-yacht-proposal\/?\?destination=british-virgin-islands#enquire$/);
    const form = page.getByRole("form", { name: "Charter enquiry" });
    await expect(form).toBeVisible();
    await expect(form.getByLabel("Cruising area")).toHaveValue("british-virgin-islands");
  });
}
