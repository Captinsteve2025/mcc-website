import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";
import { browserOrigins } from "../fixtures/browser-origins";

test.use({ baseURL: browserOrigins.crawl });

const path = "/bvi-charter-advisor";
const hero = "/images/cabin-charter/lagoon-51-hero.webp";
checkMigrationPage({
  path, content: "#charter-advisor",
  heading: "Find Your Perfect Crewed Yacht in the BVI",
  title: "BVI Crewed Yacht Charter Advisor | My Caribbean Charters",
  description: "Discover luxury crewed catamarans in the BVI with MCC's AI Charter Advisor. Compare yachts, save your favourites and speak with local charter experts.",
  canonical: "https://www.mycaribbeancharters.com" + path,
  expectNoIndex: true,
  // The homepage footer crawl loads 16 routes, including all the catalogue
  // sections. Allow a full fixture request window for the complete crawl.
  linkCheckTimeout: 120_000,
  callsToAction: [
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Guest Reviews", href: "/reviews" },
    { name: "Log in", href: "/login" },
  ],
});

test("shows the complete homepage footer, including contact links and accreditations", async ({ page }) => {
  const footer = page.locator("footer");
  const contents = () => footer.evaluate((element: HTMLElement) => ({
    text: element.innerText.replace(/\s+/g, " ").trim(),
    links: Array.from(element.querySelectorAll("a"), link => [link.getAttribute("href"), link.getAttribute("aria-label")]),
    images: Array.from(element.querySelectorAll("img"), image => [image.getAttribute("src"), image.alt]),
  }));
  await page.goto("/");
  const expected = await contents();
  await page.goto(path);
  await expect(footer).toHaveCount(1);
  expect(await contents()).toEqual(expected);
});

test("uses the approved photo, keeps the vessel in frame and restores focus", async ({ page, isMobile }) => {
  const width = isMobile ? 390 : 768;
  await page.setViewportSize({ width, height: 844 });
  await page.goto(path + "?utm_source=facebook");
  const image = page.getByRole("img", { name: /Lagoon 51/ });
  const src = await image.evaluate((img: HTMLImageElement) => new URL(img.currentSrc).searchParams.get("url"));
  expect(src).toBe(hero);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://www.mycaribbeancharters.com" + hero);
  const frame = await image.boundingBox();
  expect(frame?.width).toBeCloseTo(width, 0);
  // The hull extends to 71% of the original image height.
  expect(frame!.height / width).toBeGreaterThan(0.47);
  const launch = page.getByRole("button", { name: "Find My Perfect Yacht" });
  await expect(launch).toBeInViewport();
  await launch.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: /British Virgin Islands · Change/ })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close concierge" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(launch).toBeFocused();
  const expert = page.getByRole("button", { name: "Talk to a Charter Expert" });
  await expert.click();
  await expect(dialog.getByText(/Live chat is offline/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Start a live chat" })).toBeDisabled();
  await expect(dialog.getByRole("form", { name: "Charter enquiry" })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Request a charter proposal" }).click();
  await expect(dialog.getByRole("form", { name: "Charter enquiry" })).toBeVisible();
  await expect(page.locator('script[src*="hs-scripts"], iframe[src*="hubspot"]')).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(expert).toBeFocused();
});

test("empty and malformed local storage never become yacht facts", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mcc-favourites-v1", "{malformed"));
  await page.goto(path);
  await page.getByRole("button", { name: /Favourites 0/ }).click();
  await expect(page.getByText("No Favourites yet")).toBeVisible();
  await page.getByRole("button", { name: "Find yachts with the Advisor" }).click();
  await expect(page.getByText("How many guests are coming?")).toBeVisible();
});
