import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

const path = "/about-andrea-expert-caribbean-yacht-broker/";
const proposal = "/request-my-yacht-proposal?origin=%2Fabout-andrea-expert-caribbean-yacht-broker%2F#enquire";

checkMigrationPage({
  path,
  content: "main article",
  heading: "About My Caribbean Charters",
  title: "About My Caribbean Charters | Caribbean Yacht Charter Experts",
  description:
    "Meet My Caribbean Charters and learn about our BVI-based yacht charter expertise, professional industry experience and personalized approach to planning private charters.",
  canonical: `https://www.mycaribbeancharters.com${path}`,
  callsToAction: [
    { name: "Request a yacht proposal", href: proposal },
    { name: "How to book a yacht charter", href: "/booking-process" },
    { name: "Read guest reviews", href: "/reviews" },
  ],
});

test("shows only the joint owner photo and opens the proposal form", async ({ page }) => {
  await page.goto(path);
  const content = page.getByRole("article");
  await expect(content.locator("img")).toHaveCount(1);
  await expect(content.getByRole("img", { name: "Steve Varrow and Andrea González together" })).toBeVisible();
  await expect(content.locator("figcaption")).toHaveText("Owners Steve Varrow & Andrea González");
  await expect(content.getByRole("heading", { name: "Andrea González", exact: true })).toBeVisible();
  await expect(content.getByRole("heading", { name: "Steve Varrow", exact: true })).toBeVisible();
  await content.getByRole("link", { name: "Request a yacht proposal", exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname.replace(/\/$/, "") === "/request-my-yacht-proposal" && url.hash === "#enquire");
  await expect(page.getByRole("form", { name: "Charter enquiry" })).toBeVisible();
});
