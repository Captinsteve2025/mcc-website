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

for (const charter of charterStyles.filter(({ slug }) => slug !== "sail-stay")) {
  const path = charterStyleHref(charter.slug);

  test.describe(charter.name, () => {
    if (charter.slug === "crewed") test.describe.configure({ timeout: 90_000 });

    checkMigrationPage({
      path,
      content: "main article",
      heading: charter.name,
      title: `Caribbean ${charter.name} | My Caribbean Charters`,
      description: charter.description,
      canonical: `https://www.mycaribbeancharters.com${path}/`,
      callsToAction: [
        { name: "Plan my charter", href: "#enquire" },
        ...(charter.slug === "luxury" || charter.slug === "crewed"
          ? [{ name: "Yacht Search", href: "/charter-yachts" }] : []),
        {
          name: "Request a yacht proposal",
          href: `/request-my-yacht-proposal?origin=${encodeURIComponent(path + "/")}#enquire`,
        },
      ],
    });
  });
}

test("homepage cards open their charter guides", async ({ page }) => {
  for (const charter of charterStyles) {
    await page.goto("/");
    const card = page.locator("#charter-styles").getByRole("link", { name: new RegExp(charter.name) });
    await expect(card).toHaveAttribute("href", charterStyleHref(charter.slug));
    await card.click();
    if (charter.slug === "sail-stay") {
      await expect(page).toHaveURL(/\/sail-stay-bvi$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("SAIL+STAY");
      continue;
    }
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

test("Crewed Charters features catamarans with a published captain and chef", async ({ page }) => {
  await page.goto("/charters/crewed");
  const selection = page.getByRole("region", { name: "Featured catamarans over 50 feet" });
  const listings = selection.getByRole("list", { name: "Featured yacht listings" });
  await expect(listings.getByRole("heading")).toHaveText([
    "Fixture Crewed Power Cat",
    "Fixture Crewed Sailing Cat",
    "Fixture Crewed Catamaran",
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

test("Bareboat Charters leaves out the featured listings and search button", async ({ page }) => {
  await page.goto("/charters/bareboat");
  await expect(page.getByRole("list", { name: "Featured yacht listings" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Yacht Search", exact: true })).toHaveCount(0);
});


test("the former Sail & Stay guide permanently redirects to the existing BVI page", async ({ page, request }) => {
  const query = "?utm_source=charters&interest=ad-astra-5-4";
  const response = await request.get(`/charters/sail-stay${query}`, { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe(`/sail-stay-bvi${query}`);

  await page.goto("/");
  await expect(page.locator("footer").getByRole("link", { name: "Sail & Stay Experiences", exact: true }))
    .toHaveAttribute("href", "/sail-stay-bvi");
});
