import { expect, test } from "@playwright/test";
import { charterStyleHref, charterStyles } from "../../src/lib/charter-styles";
import { checkMigrationPage } from "./check-page";

test.beforeEach(async ({ page }) => {
  await page.route("https://fixture-images.invalid/**", (route) => route.fulfill({
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"/>',
  }));
});

for (const charter of charterStyles) {
  const path = charterStyleHref(charter.slug);

  checkMigrationPage({
    path,
    content: "main article",
    heading: charter.name,
    title: `Caribbean ${charter.name} | My Caribbean Charters`,
    description: charter.description,
    canonical: `https://www.mycaribbeancharters.com${path}/`,
    callsToAction: [
      { name: "Plan my charter", href: "#enquire" },
      ...(charter.slug === "luxury" ? [{ name: "Yacht Search", href: "/charter-yachts" }] : []),
      {
        name: "Request a yacht proposal",
        href: `/request-my-yacht-proposal?origin=${encodeURIComponent(path + "/")}#enquire`,
      },
    ],
  });
}

test("homepage cards open their charter guides", async ({ page }) => {
  for (const charter of charterStyles) {
    await page.goto("/");
    const card = page.locator("#charter-styles").getByRole("link", { name: new RegExp(charter.name) });
    await expect(card).toHaveAttribute("href", charterStyleHref(charter.slug));
    await card.click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(charter.name);
    const faq = page.locator("main article details").first();
    await faq.locator("summary").click();
    await expect(faq).toHaveAttribute("open", "");
  }
});

test("Luxury Yachts features Caribbean listings strictly over 100 feet", async ({ page }) => {
  await page.goto("/charters/luxury");
  const selection = page.getByRole("region", { name: "Featured yachts over 100 feet" });
  const listings = selection.getByRole("list", { name: "Featured yacht listings" });
  await expect(listings.getByRole("heading")).toHaveText([
    "Fixture Motor Yacht",
    "Fixture Sailing Yacht",
    "Fixture Superyacht",
  ]);
  await expect(listings.getByText("39 m", { exact: true })).toBeVisible();
  await expect(listings.getByRole("link", { name: /Fixture Motor Yacht/ })).toHaveAttribute(
    "href", "/charter-yachts/710000000000000000000001",
  );
  const search = selection.getByRole("link", { name: "Yacht Search" });
  await expect(search.locator("xpath=../preceding-sibling::ul")).toHaveAttribute("aria-label", "Featured yacht listings");
  await search.click();
  await expect(page).toHaveURL(/\/charter-yachts$/);
});

test("other charter guides omit the luxury yacht selection", async ({ page }) => {
  await page.goto("/charters/crewed");
  await expect(page.getByRole("heading", { name: "Featured yachts over 100 feet" })).toHaveCount(0);
});
