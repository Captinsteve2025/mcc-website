import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

const path = "/family-friendly-luxury-how-to-plan-the-perfect-yacht-vacation-with-kids";
const proposal = `/request-my-yacht-proposal?origin=${encodeURIComponent(`${path}/`)}#enquire`;
const proposalLabel = "Request a family yacht charter proposal";

checkMigrationPage({
  path,
  content: "article[data-blog-article]",
  heading: "Family-Friendly Luxury: How to Plan the Perfect Yacht Vacation with Kids",
  title: "Family Yacht Charter in the BVI & Caribbean | MCC",
  description: "Plan a family yacht charter in the BVI and Caribbean with practical guidance on destinations, yacht choice, activities, itineraries, timing and costs.",
  canonical: `https://www.mycaribbeancharters.com${path}`,
  callsToAction: [
    { name: "destination comparison", href: "#destinations" },
    { name: "sample BVI itinerary", href: "#bvi-itinerary" },
    { name: "yacht and crew checklist", href: "#yacht-and-crew" },
    { name: "Read the full seven-day BVI family itinerary", href: "/the-best-caribbean-yacht-charter-itineraries-for-families" },
    { name: proposalLabel, href: proposal },
  ],
});

test("helps families compare destinations, check the itinerary and open the proposal form", async ({ page }) => {
  await page.goto(path);
  const article = page.locator("article[data-blog-article]");
  const comparison = article.getByRole("table", { name: "Family yacht charter destination comparison" });

  await expect(comparison.getByRole("rowheader")).toHaveText([
    "British Virgin Islands",
    "US Virgin Islands",
    "Bahamas (Exumas)",
    "ABC Islands (Aruba, Bonaire and Curaçao)",
  ]);
  const itinerary = article.locator("#bvi-itinerary ~ ol").getByRole("listitem");
  await expect(itinerary).toHaveCount(7);
  await expect(itinerary.nth(3)).toContainText("stay in North Sound");
  await expect(article.getByRole("heading", { name: "Ask how the crew runs a family charter" })).toBeVisible();
  await expect(article).not.toContainText(/Holiday window|Dec 1, 2025/);

  await article.getByText("See yacht layout and equipment examples", { exact: true }).click();
  await expect(article.getByRole("heading", { name: /Semper Fidelis/ })).toBeVisible();
  await article.getByRole("link", { name: proposalLabel }).click();
  await expect(page).toHaveURL(new URL(proposal, page.url()).href);
  await expect(page.getByRole("form", { name: "Charter enquiry" })).toBeVisible();
});
