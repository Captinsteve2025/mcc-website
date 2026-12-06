import { expect, test } from "@playwright/test";
import { charterStyleHref, charterStyles } from "../../src/lib/charter-styles";
import { checkMigrationPage } from "./check-page";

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
      {
        name: "Request a yacht proposal",
        href: `/request-my-yacht-proposal/?origin=${encodeURIComponent(path + "/")}#enquire`,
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
