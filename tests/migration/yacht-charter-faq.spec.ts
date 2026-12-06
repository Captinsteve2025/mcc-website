import { expect, test } from "@playwright/test";
import { checkMigrationPage } from "./check-page";

const path = "/faq";
const canonical = "https://www.mycaribbeancharters.com/faq/";
const content = "#main-content article";
const proposalHref = "/request-my-yacht-proposal/?origin=%2Ffaq%2F#enquire";

checkMigrationPage({
  path,
  content,
  heading: "Yacht Charter FAQs",
  title: "Yacht Charter FAQ | My Caribbean Charters",
  description: "Find answers to common Caribbean yacht charter questions about crewed, bareboat and cabin charters, costs, inclusions, family travel and booking.",
  canonical,
  callsToAction: [
    { name: "Explore the FAQs", href: "#charter-faq-topics" },
    { name: "Request a yacht proposal", href: proposalHref },
    { name: "Browse charter yachts", href: "/charter-yachts" },
  ],
});

test("topic links and FAQ disclosures work with the keyboard", async ({ page }) => {
  await page.goto(path);
  const article = page.locator(content);
  await article.getByRole("link", { name: "Explore the FAQs" }).click();
  await expect(page).toHaveURL(/#charter-faq-topics$/);
  await article.getByRole("navigation", { name: "FAQ topics" }).getByRole("link", { name: "Costs and inclusions" }).click();
  await expect(page).toHaveURL(/#costs-and-inclusions$/);
  await expect(article.getByRole("heading", { name: "Costs and inclusions", exact: true })).toBeVisible();

  const question = article.locator("summary").filter({ hasText: "What is an advance provisioning allowance (APA)?" });
  const answer = article.getByText(/Some yachts quote a base rate plus an allowance/);
  await expect(answer).toBeHidden();
  await question.focus();
  await expect(question).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(answer).toBeHidden();
});

test("FAQ metadata uses the public URL and the proposal link opens the existing form", async ({ page }) => {
  await page.goto(path);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
  const article = page.locator(content);
  const schema = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent ?? "{}")).find((entry) => entry["@type"] === "FAQPage"),
  );
  expect(schema.mainEntity).toHaveLength(await article.locator("summary").count());

  await article.getByRole("link", { name: "Request a yacht proposal", exact: true }).click();
  await expect(page).toHaveURL(/\/request-my-yacht-proposal\/?\?origin=%2Ffaq%2F#enquire$/);
  await expect(page.getByRole("heading", { name: "Request a yacht proposal", level: 1 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Request form" })).toBeVisible();
});
