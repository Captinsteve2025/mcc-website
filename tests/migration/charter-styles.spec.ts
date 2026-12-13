import { expect, test } from "@playwright/test";
import { charterStyleHref, charterStyles } from "../../src/lib/charter-styles";
import { checkMigrationPage } from "./check-page";
import { selectFeaturedCandidates } from "../../src/app/charters/featured-yachts";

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
    canonical: `https://www.mycaribbeancharters.com${path}`,
    // The catalogue and each linked yacht share the fixture server's rate limit.
    linkCheckTimeout: charter.slug === "crewed" || charter.slug === "luxury" ? 120_000 : undefined,
    callsToAction: [
      ...(charter.slug !== "crewed" ? [{ name: "Plan my charter", href: "#enquire" }] : []),
      ...(charter.slug === "luxury" || charter.slug === "crewed"
        ? [{ name: "Yacht Search", href: "/charter-yachts" }] : []),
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

test("homepage advice buttons share the Start Planning conversation and restore focus", async ({ page }) => {
  await page.goto("/");
  const findYacht = page.getByRole("button", { name: "Find my perfect Yacht", exact: true });
  const expertsGuide = page.getByRole("button", { name: "Let our experts guide you", exact: true });
  const startPlanning = page.getByRole("button", { name: "Start Planning", exact: true });
  const concierge = page.getByRole("dialog", { name: "MCC AI Charter Concierge" });

  await findYacht.click();
  await expect(concierge.getByRole("heading", { name: "Where would you like to sail?" })).toBeVisible();
  await concierge.getByRole("button", { name: "Bahamas", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(findYacht).toBeFocused();

  for (const launcher of [expertsGuide, startPlanning]) {
    await launcher.click();
    await expect(concierge.getByRole("heading", { name: "How many guests are coming?" })).toBeVisible();
    await expect(concierge.getByRole("button", { name: "Bahamas · Change", exact: true })).toBeVisible();
    await concierge.getByRole("button", { name: "Close concierge" }).click();
    await expect(launcher).toBeFocused();
  }
  await expect(page).toHaveURL(/\/$/);
});

test("homepage concierge prices verified weekly matches before requesting an email", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Find my perfect Yacht", exact: true }).click();
  const concierge = page.getByRole("dialog", { name: "MCC AI Charter Concierge" });
  await concierge.getByRole("button", { name: "British Virgin Islands", exact: true }).click();
  await concierge.getByRole("button", { name: "2 guests", exact: true }).click();
  const match = concierge.getByRole("article").filter({ has: page.getByRole("heading", { name: "Fixture Catamaran" }) });
  await expect(match.getByText("USD $12,000 per week", { exact: true })).toBeVisible();
  await expect(match.getByText("About $857 per guest per night", { exact: true })).toBeVisible();
  await expect(match.getByText("Based on 2 guests and 7 nights", { exact: true })).toBeVisible();
  await expect(match.getByText("Fits 2 guests in 4 cabins", { exact: true })).toBeVisible();
  await expect(match.getByText("Plus 5% advance provisioning allowance (APA)", { exact: true })).toBeVisible();
  await match.getByText("Published rate terms", { exact: true }).click();
  await expect(match.getByText("Minimum seven nights. Confirm holiday dates before booking.")).toBeVisible();
  await expect(concierge.getByRole("textbox", { name: "Email address" })).toHaveCount(0);

  await concierge.getByRole("button", { name: "2 guests · Change", exact: true }).click();
  await concierge.getByRole("button", { name: "4 guests", exact: true }).click();
  await expect(match.getByText("From USD $12,000 / week · All-inclusive · Party rate on request")).toBeVisible();
  await expect(match.getByText("per guest per night")).toHaveCount(0);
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

test("Crewed Charters features six catamarans with a published captain and chef", async ({ page }) => {
  await page.goto("/charters/crewed");
  const selection = page.getByRole("region", { name: "Featured catamarans over 50 feet" });
  const listings = selection.getByRole("list", { name: "Featured yacht listings" });
  await expect(listings.getByRole("heading")).toHaveText([
    "Fixture Crewed Power Cat",
    "Fixture Crewed Sailing Cat",
    "Fixture Crewed Catamaran",
    "Fixture Crewed Catamaran Five",
    "Fixture Crewed Catamaran Six",
    "Fixture Crewed Catamaran Seven",
  ]);
  await expect(listings.getByText("26 m", { exact: true })).toBeVisible();
  await expect(listings.getByRole("link", { name: /Fixture Crewed Power Cat/ })).toHaveAttribute(
    "href", "/charter-yachts/720000000000000000000001",
  );
  const search = selection.getByRole("link", { name: "Yacht Search" });
  await expect(search.locator("xpath=../preceding-sibling::ul")).toHaveAttribute("aria-label", "Featured yacht listings");
  await search.click();
  await expect(page).toHaveURL(/\/charter-yachts$/);
});

test("crewed samples enforce the length cutoff and exclude incompatible catalogue records", async ({ isMobile }) => {
  test.skip(Boolean(isMobile), "Run catalogue filter checks once on desktop");
  const base = { yachtType: "catamaran", length: 55, units: "ft", seasonAreas: ["Bahamas"] };
  const entries = [
    { yachtName: "Fifty feet", length: 50 },
    { yachtName: "Exact metre equivalent", length: 15.24, units: "m" },
    { yachtName: "Unknown unit", units: "" },
    { yachtName: "Motor yacht", yachtType: "power" },
    { yachtName: "Trimaran", yachtType: "trimaran" },
    { yachtName: "Bareboat", charter_type: "Bareboat", pricing_basis: "Inclusive" },
    { yachtName: "Captain-only", pricing_basis: "Captain-only" },
    { yachtName: "Mediterranean catamaran", seasonAreas: ["Western Mediterranean"] },
    { yachtName: "Just over 50 feet", length: 50.01 },
    { yachtName: "Just over 15.24 metres", length: 15.25, units: "m" },
  ].map((entry, index) => ({ ...base, id: (index + 1).toString(16).padStart(24, "0"), ...entry }));

  expect(selectFeaturedCandidates(entries, "crewed").map(({ name }) => name)).toEqual([
    "Just over 15.24 metres",
    "Just over 50 feet",
  ]);
});

test("Crewed Charters shows all eligible Caribbean and Bahamas offers", async ({ page }) => {
  await page.goto("/charters/crewed");
  const selection = page.getByRole("region", { name: "Caribbean Special Offers" });
  const cards = selection.getByRole("listitem");
  await expect(cards.getByRole("heading")).toHaveText([
    "Fixture Crewed Power Cat", "Fixture Crewed Sailing Cat", "Fixture Crewed Catamaran",
    "Fixture Offer Alpha", "Fixture Offer Bravo", "Fixture Offer Charlie", "Fixture Offer Delta",
    "Fixture Crewed Catamaran Five", "Fixture Offer Open End", "Fixture Offer Mixed Area",
    "Fixture Offer Belize", "Fixture Offer Windwards", "Fixture Offer Final Caribbean", "Fixture Offer Bahamas",
  ]);
  await expect(cards.getByText("Special Offer", { exact: true })).toHaveCount(14);
  await expect(cards.filter({ hasText: "Fixture Offer Bahamas" }).getByText("Bahamas", { exact: true })).toBeVisible();
  await expect(cards.filter({ hasText: "Fixture Offer Mixed Area" }).getByText("Caribbean Windwards", { exact: true })).toBeVisible();
  await expect(cards.getByText("Western Mediterranean", { exact: true })).toHaveCount(0);
  const enquiry = selection.getByRole("link", { name: "Ask about the special offer on Fixture Crewed Power Cat" });
  await expect(enquiry).toHaveAttribute("href", "/charter-yachts/720000000000000000000001#enquire");
  await enquiry.click();
  await expect(page.locator("#enquire")).toBeVisible();
});

for (const width of [1440, 768, 390, 320]) {
  test(`Crewed Charters offer photos open their listings at ${width}px`, async ({ page, isMobile }) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run on the matching device profile");
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/charters/crewed");

    const offers = page.getByRole("region", { name: "Caribbean Special Offers" });
    const photo = offers.getByRole("link", { name: "View Fixture Crewed Power Cat", exact: true }).locator("img");
    await expect(photo).toBeVisible();
    if (isMobile) await photo.tap();
    else await photo.click();
    await expect(page).toHaveURL(/\/charter-yachts\/720000000000000000000001$/);
  });
}

for (const width of [1440, 768, 390, 320]) {
  test(`Crewed Charters opens the concierge from both buttons at ${width}px`, async ({ page, isMobile }) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run on the matching device profile");
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/charters/crewed");

    const concierge = page.getByRole("region", { name: "Find crewed yachts for your trip" });
    const offers = concierge.locator("xpath=following-sibling::*[1]");
    await expect(offers).toHaveAccessibleName("Caribbean Special Offers");
    await expect(offers.locator("xpath=following-sibling::*[1]")).toHaveAccessibleName("Featured catamarans over 50 feet");
    await expect(concierge.getByRole("link")).toHaveCount(0);
    await expect(concierge.getByRole("button")).toHaveCount(1);

    const hero = page.locator("main article > section").first();
    const heroButton = hero.getByRole("button", { name: "Find Yachts for My Trip", exact: true });
    await expect(hero.getByText("Free yacht recommendations · No obligation", { exact: true })).toBeVisible();
    const introButton = concierge.getByRole("button", { name: "Ask Our Concierge", exact: true });
    const textBox = await concierge.getByRole("heading").boundingBox();
    const buttonBox = await introButton.boundingBox();
    if (!textBox || !buttonBox) throw new Error("Expected the heading and concierge button to have visible bounds");
    expect(buttonBox.x).toBeGreaterThanOrEqual(0);
    expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(width);
    if (width >= 768) expect(buttonBox.x).toBeGreaterThanOrEqual(textBox.x + textBox.width);
    else expect(buttonBox.y).toBeGreaterThanOrEqual(textBox.y + textBox.height);

    const dialog = page.getByRole("dialog", { name: "MCC AI Charter Concierge" });
    for (const button of [heroButton, introButton]) {
      await button.click();
      await expect(dialog.getByRole("heading", { name: "Where would you like to sail?" })).toBeVisible();
      await expect(page).toHaveURL(/\/charters\/crewed\/?$/);
      await page.keyboard.press("Escape");
      await expect(button).toBeFocused();
    }
  });
}

test("Bareboat Charters leaves out the featured listings and search button", async ({ page }) => {
  await page.goto("/charters/bareboat");
  await expect(page.getByRole("list", { name: "Featured yacht listings" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Yacht Search", exact: true })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Caribbean Special Offers" })).toHaveCount(0);
});
