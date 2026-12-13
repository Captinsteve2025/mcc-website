import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

const path = "/booking-process";
const proposalLink = "/request-my-yacht-proposal?origin=%2Fbooking-process%2F#enquire";

checkMigrationPage({
  path,
  content: "main article",
  heading: "How to Book a Yacht Charter",
  title: "How to Book a Yacht Charter | My Caribbean Charters",
  description: "Learn how to book a Caribbean yacht charter, from requesting a proposal and comparing yachts to reviewing your agreement and getting ready to board.",
  canonical: "https://www.mycaribbeancharters.com/booking-process",
  callsToAction: [
    { name: "Request a Yacht Proposal", href: proposalLink },
    { name: "Browse Charter Yachts", href: "/charter-yachts" },
    { name: "Start Your Charter Enquiry", href: proposalLink },
    { name: "BVI-based team", href: "/about-andrea-expert-caribbean-yacht-broker" },
  ],
});

test("booking stages lead to the proposal form", async ({ page }) => {
  await page.goto(path);
  const article = page.locator("main article");
  await expect(article.getByRole("heading", { level: 3 })).toHaveText([
    "Tell us about your trip",
    "Compare yachts and quotes",
    "Review the agreement and confirm",
  ]);
  await article.getByRole("link", { name: "Request a Yacht Proposal", exact: true }).click();

  await expect(page).toHaveURL(/\/request-my-yacht-proposal\?origin=%2Fbooking-process%2F#enquire$/);
  await expect(page.getByRole("region", { name: "Request form" })).toBeVisible();
});
