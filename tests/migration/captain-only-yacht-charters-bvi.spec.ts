import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";
import { browserOrigins } from "../fixtures/browser-origins";

test.use({ baseURL: browserOrigins.navigation });

const path = "/captain-only-yacht-charters-bvi";
const proposalHref = "/request-my-yacht-proposal?destination=british-virgin-islands&origin=%2Fcaptain-only-yacht-charters-bvi%2F#enquire";
const catalogueHref = "/charter-yachts?destination=british-virgin-islands";

checkMigrationPage({
  path,
  content: "main article",
  heading: "Captain-Only Yacht Charters in the BVI",
  title: "Captain-Only Yacht Charter BVI | Private Catamarans",
  description: "Explore captain-only yacht charters in the British Virgin Islands. See how meals, provisioning and extra costs work, then request a private yacht proposal.",
  canonical: "https://www.mycaribbeancharters.com/captain-only-yacht-charters-bvi",
  // The Crewed Charters link streams live catalogue sections under the shared rate limit.
  linkCheckTimeout: 120_000,
  callsToAction: [
    { name: "Request a Captain-Only Yacht Proposal", href: proposalHref },
    { name: "Browse BVI yachts", href: catalogueHref },
    { name: "Plan my captain-only charter", href: proposalHref },
  ],
});

test("opens the existing enquiry with BVI selected and Captain-only available", async ({ page }) => {
  await page.goto(path);
  await page.getByRole("link", { name: "Request a Captain-Only Yacht Proposal", exact: true }).click();
  await expect(page).toHaveURL(new RegExp("/request-my-yacht-proposal\\?.*destination=british-virgin-islands.*#enquire$"));
  const form = page.getByRole("form", { name: "Charter enquiry" });
  await expect(form.getByLabel("Cruising area")).toHaveValue("british-virgin-islands");
  const charterType = form.getByLabel("Charter type");
  await charterType.selectOption({ label: "Captain-only charter" });
  await expect(charterType).toHaveValue("captain-only");
});

test("opens the yacht catalogue with the BVI filter selected", async ({ page }) => {
  await page.goto(path);
  await page.getByRole("link", { name: "Browse BVI yachts", exact: true }).click();
  await expect(page).toHaveURL(new RegExp("/charter-yachts\\?destination=british-virgin-islands$"));
  await expect(page.getByRole("combobox", { name: "Destination", exact: true })).toHaveValue("british-virgin-islands");
});
