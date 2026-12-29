import { expect, test } from "@playwright/test";

const title = "Best BVI crewed charters";
const brochureRoot = "https://cya.sfo3.cdn.digitaloceanspaces.com/yachts";
const yachts = [
  { name: "AQUANIMITY", id: "6a02975bce6b8709506dffee", specs: "48.23 ft · 8 guests · 4 cabins",
    path: "/managed-yachts/aquanimity", photo: "brochure1_20260520145003_fc01b3f8.jpg" },
  { name: "ATLAS", id: "6ad1205f98bf0985e90c6763", specs: "54 ft · 8 guests · 4 cabins",
    path: "/managed-yachts/atlas", photo: "1792756778_6adb4c2a08d12_6ad1205f98bf0985e90c6763_main_image.jpg" },
  { name: "ATHENA", id: "6a873c1014a03f6e63589afd", specs: "50 ft · 10 guests · 5 cabins",
    path: "/charter-yachts/6a873c1014a03f6e63589afd", photo: "1796669695_6b1700ff8ced6_6a873c1014a03f6e63589afd_main_image.jpg" },
  { name: "ESCAPADE", id: "6af35196bf0715879cfe009e", specs: "51 ft · 8 guests · 4 cabins",
    path: "/charter-yachts/6af35196bf0715879cfe009e", photo: "1794332317_6af3569d79519_6af35196bf0715879cfe009e_main_image.jpg" },
];

for (const width of [1440, 768, 390, 320]) {
  test(`managed fleet at ${width}px`, async ({ page, isMobile, browserName }, testInfo) => {
    test.skip(Boolean(isMobile) !== (width <= 390), "Run at the matching desktop or mobile device profile");
    await page.setViewportSize({ width, height: 900 });
    await page.route(url => url.hostname === "fixture-images.invalid" || url.href.startsWith(brochureRoot + "/"), (route) => route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#061625"/><text x="200" y="150" fill="white" text-anchor="middle">CYA photo fixture</text></svg>',
    }));

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("My Caribbean Charters | Luxury Yacht Charters in the Caribbean");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your Caribbean Yacht Charter Starts Here");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /^Discover the Caribbean's finest yacht charters/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");

    const section = page.getByRole("region", { name: title });
    await expect(section.getByRole("heading", { name: title, level: 2, exact: true })).toBeVisible();
    const list = section.getByRole("list", { name: "Featured yachts" });
    const links = list.getByRole("link");
    await expect(list.getByRole("heading", { level: 3 })).toHaveText(yachts.map(({ name }) => name));
    await expect(list.getByText("MCC Managed", { exact: true })).toHaveCount(4);
    await expect(list.getByText("From $24,000 / week", { exact: true })).toHaveCount(4);
    await expect(section.getByText("SONGBIRD")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Featured Yacht Collections" })).toHaveCount(0);

    const all = section.getByRole("link", { name: "View All Managed Yachts" });
    await expect(all).toHaveAttribute("href", "/managed-yachts");
    await expect(list.getByRole("link", { name: "View All Managed Yachts" })).toHaveCount(0);

    for (const [index, { id, name, specs, path, photo }] of yachts.entries()) {
      const card = links.nth(index);
      await expect(card).toHaveAttribute("href", path);
      await expect(card.getByText(specs, { exact: true })).toBeVisible();
      const image = list.getByRole("img", { name: `${name} yacht` });
      if (index === 0 || width === 1440) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
      }
      await expect(image).toHaveAttribute("src", `${brochureRoot}/${id}/${photo}`);
      await expect(image).toHaveAttribute("width", "400");
      await expect(image).toHaveAttribute("height", "300");
      await expect(image).toHaveAttribute("loading", "lazy");
    }

    await expect.poll(() => list.evaluate((element) => {
      const viewport = element.getBoundingClientRect();
      return [...element.children].filter((card) => {
        const bounds = card.getBoundingClientRect();
        return bounds.left >= viewport.left - 1 && bounds.right <= viewport.right + 1;
      }).length;
    })).toBe(width === 1440 ? 4 : width === 768 ? 2 : 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await testInfo.attach(`managed-fleet-${width}px`, {
      body: await section.screenshot(),
      contentType: "image/png",
    });

    if (width < 1440) {
      const previous = section.getByRole("button", { name: "Previous yachts" });
      const next = section.getByRole("button", { name: "Next yachts" });
      await expect(previous).toBeDisabled();
      await expect(next).toBeEnabled();
      await next.focus();
      await page.keyboard.press("Enter");
      await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
      await previous.click();
      await expect(previous).toBeDisabled();

      if (isMobile && browserName === "chromium") {
        await list.scrollIntoViewIfNeeded();
        const box = await list.boundingBox();
        expect(box).not.toBeNull();
        const x = Math.round(box!.x + box!.width * 0.75);
        const y = Math.round(box!.y + box!.height * 0.45);
        const session = await page.context().newCDPSession(page);
        await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
        for (const offset of [30, 65, 110, 160, 200]) {
          await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - offset, y }] });
        }
        await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
      }
    } else {
      await expect(section.getByRole("button", { name: "Next yachts" })).toBeHidden();
    }

    await links.first().click();
    await expect(page).toHaveURL(yachts[0].path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aquanimity");

    await page.goBack();
    await page.getByRole("region", { name: title }).getByRole("link", { name: "View All Managed Yachts" }).click();
    await expect(page).toHaveURL("/managed-yachts");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Managed Yachts");
    await expect(page.getByRole("list", { name: "MCC full-management fleet" }).getByRole("heading", { level: 2 }))
      .toHaveText([
        ...yachts.map(({ name }) => name),
        "AD ASTRA",
        "AQUATIC ODYSSEY",
        "SEA MONKEYS",
        "LYRA",
        "MAIA",
        "CYRUS",
        "BIA",
        "FOXY LADY",
      ]);
  });
}
