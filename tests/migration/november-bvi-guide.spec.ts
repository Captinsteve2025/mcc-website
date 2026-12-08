import { expect, test } from "@playwright/test";
import guide from "../../src/content/blog/november-in-the-bvi-golden-light-yacht.json";
import { checkMigrationPage } from "./check-page";

const guidePath = `/${guide.slug}`;
const article = "[data-blog-article]";
const title = "Sailing the BVI in November: Weather, Winds and When to Book";

checkMigrationPage({
  path: guidePath,
  content: article,
  heading: title,
  title,
  description: guide.seo.description,
  canonical: guide.seo.canonical.replace(/\/$/, ""),
  callsToAction: [{ name: "Explore charter yachts", href: "/charter-yachts" }],
});

for (const [sourcePath, content] of [
  ["/5-perfect-secrets-of-autumn-sailing", article],
  ["/the-british-virgin-islands", 'section[aria-labelledby="bvi-planning"]'],
]) {
  test(`opens the November planning guide from ${sourcePath}`, async ({ page }) => {
    await page.goto(sourcePath);
    const link = page.locator(content).getByRole("link", { name: /^sailing the BVI in November$/i });
    await expect(link).toHaveAttribute("href", guidePath);
    await link.click();
    await expect(page).toHaveURL(guidePath);

    const guideArticle = page.locator(article);
    await expect(guideArticle.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(guideArticle.getByText(/^Sailing the BVI in November means/)).toBeVisible();
    const sections = guideArticle.getByRole("heading", { level: 2 });
    const planningHeadings = [
      "What is the weather like in the BVI in November?",
      "What are typical November sailing conditions?",
      "When should you book a November BVI charter?",
    ];
    for (const [index, heading] of planningHeadings.entries()) {
      await expect(sections.nth(index)).toHaveText(heading);
    }
  });
}
