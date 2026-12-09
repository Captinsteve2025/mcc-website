import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

checkMigrationPage({
  path: "/contact-us",
  content: "main article",
  heading: "Contact Us",
  title: "Plan Your Caribbean Yacht Charter | My Caribbean Charters",
  description: "Speak with My Caribbean Charters about your ideal private yacht holiday. Get expert help choosing the right yacht, destination and charter experience.",
  canonical: "https://www.mycaribbeancharters.com/contact-us",
  callsToAction: [
    { name: "Request a yacht proposal", href: "/request-my-yacht-proposal?origin=%2Fcontact-us%2F#enquire" },
    { name: "bookings@mycaribbeancharters.com", href: "mailto:bookings@mycaribbeancharters.com" },
    { name: "+1 284 342 3268", href: "tel:+12843423268" },
  ],
});

checkMigrationPage({
  path: "/all-inclusive-crewed-yacht-charters-in-the-caribbean",
  content: "main article",
  heading: "All-Inclusive Crewed Yacht Charters in the Caribbean",
  title: "All-Inclusive Caribbean Crewed Yacht Charters | Browse the Fleet",
  linkCheckTimeout: 90_000,
  description: "Discover crewed Caribbean yacht charters with professional captains and crews. Explore all-inclusive catamarans, private yachts and personalized island itineraries.",
  canonical: "https://www.mycaribbeancharters.com/all-inclusive-crewed-yacht-charters-in-the-caribbean",
  callsToAction: [
    { name: "Request a crewed yacht proposal", href: "/request-my-yacht-proposal?origin=%2Fall-inclusive-crewed-yacht-charters-in-the-caribbean%2F#enquire" },
    { name: "Explore crewed yachts", href: "/charters/crewed#featured-crewed-yachts" },
  ],
});

test.describe("Privacy Policy", () => {
  for (const width of [1440, 768, 390, 320]) {
    test(`policy is readable at ${width}px`, async ({ page, isMobile }) => {
      test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
      await page.setViewportSize({ width, height: 900 });
      expect((await page.goto("/privacy-policy"))?.status()).toBe(200);

      await expect(page).toHaveTitle("Privacy Policy | My Caribbean Charters");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.mycaribbeancharters.com/privacy-policy");
      const policy = page.locator("main article");
      await expect(policy.getByRole("heading", { level: 1 })).toHaveText("Privacy Policy");
      await expect(policy.getByRole("heading", { name: "Charter enquiries" })).toBeVisible();
      await expect(policy.getByRole("heading", { name: "Website analytics and browser storage" })).toBeVisible();
      await expect.poll(() => page.evaluate(() =>
        Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth,
      )).toBe(0);

      await policy.getByRole("link", { name: "Contact Us" }).click();
      await expect(page.getByRole("heading", { level: 1, name: "Contact Us" })).toBeVisible();
    });
  }
});
