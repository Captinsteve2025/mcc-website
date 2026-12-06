import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

checkMigrationPage({
  path: "/caribbean-yacht-charters",
  content: "#caribbean-charters-content",
  heading: "Private Caribbean Yacht Charters for Families, Couples & Groups",
  title: "Caribbean Yacht Charters | Crewed, All-Inclusive & Bareboat",
  description: "Compare private crewed, all-inclusive, captain-only, bareboat and cabin yacht charters. Explore Caribbean destinations and request a tailored yacht proposal.",
  canonical: "https://www.mycaribbeancharters.com/caribbean-yacht-charters/",
  callsToAction: [
    { name: "Browse charter yachts", href: "/charter-yachts" },
    { name: "Request a yacht proposal", href: "/request-my-yacht-proposal?origin=%2Fcaribbean-yacht-charters%2F#enquire" },
    { name: "Explore BVI Sail & Stay", href: "/sail-stay-bvi" },
    { name: "Explore Luxury Yachts", href: "/charters/luxury" },
  ],
});

test("Caribbean hub passes the BVI context to the existing captain-only proposal journey", async ({ page }) => {
  await page.goto("/caribbean-yacht-charters");
  await page.getByRole("link", { name: "Ask about captain-only charters", exact: true }).click();

  await expect(page).toHaveURL(/\/request-my-yacht-proposal\?destination=british-virgin-islands&origin=%2Fcaribbean-yacht-charters%2F#enquire$/);
  await expect(page.locator("#enquire").getByLabel("Cruising area")).toHaveValue("british-virgin-islands");
  await expect(page.locator('#enquire option[value="captain-only"]')).toHaveText("Captain-only charter");
});
