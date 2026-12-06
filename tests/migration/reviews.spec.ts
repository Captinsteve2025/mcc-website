import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

checkMigrationPage({
  path: "/reviews",
  content: "main article",
  heading: "Yacht Charter Reviews",
  title: "Yacht Charter Reviews | My Caribbean Charters",
  description: "Read guest reviews and experiences with My Caribbean Charters and discover our personalized approach to private yacht charter planning in the Caribbean.",
  canonical: "https://www.mycaribbeancharters.com/reviews/",
  callsToAction: [
    { name: "Request a yacht proposal", href: "/request-my-yacht-proposal/?origin=%2Freviews%2F#enquire" },
  ],
});

test("preserves the imported testimonials and their sources", async ({ page }) => {
  await page.goto("/reviews");
  const reviews = page.getByRole("region", { name: "What People Say!" });
  await expect(reviews.locator("blockquote")).toHaveCount(16);
  await expect(reviews.getByRole("link", { name: / on Facebook$/ })).toHaveCount(16);
  await expect(reviews.locator('blockquote[lang="es"]')).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Guest Reviews", exact: true })).toHaveAttribute("href", "/reviews");
});
