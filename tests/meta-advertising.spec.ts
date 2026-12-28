import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { request } from "node:http";
import { createServer, type Server } from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";

const athena = "/charter-yachts/6a873c1014a03f6e63589afd";
const paidAthena = `${athena}?utm_source=facebook&utm_medium=paid`;
const pixelFrame = 'iframe[src="/api/meta-pixel"]';

test.use({ ignoreHTTPSErrors: true });

let httpsFixture: Server;
let httpsOrigin: string;

test.beforeAll(async ({ baseURL }) => {
  const upstream = new URL(baseURL!);
  const certificateDir = mkdtempSync(join(tmpdir(), "mcc-meta-fixture-"));
  try {
    const keyPath = join(certificateDir, "key.pem");
    const certPath = join(certificateDir, "cert.pem");
    execFileSync("openssl", [
      "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=127.0.0.1",
      "-addext", "subjectAltName=IP:127.0.0.1", "-keyout", keyPath, "-out", certPath,
    ], { stdio: "ignore" });
    // WebKit applies Secure cookie rules to the browser transport. Keep the
    // existing fixture behind HTTPS while leaving the site's cookie intact.
    httpsFixture = createServer({ key: readFileSync(keyPath), cert: readFileSync(certPath) }, (incoming, outgoing) => {
      const proxy = request(upstream, {
        method: incoming.method,
        path: incoming.url,
        headers: { ...incoming.headers, host: upstream.host },
      }, (response) => {
        outgoing.writeHead(response.statusCode ?? 502, response.headers);
        response.pipe(outgoing);
      });
      proxy.on("error", () => outgoing.destroy());
      incoming.pipe(proxy);
    });
  } finally {
    rmSync(certificateDir, { recursive: true, force: true });
  }
  httpsFixture.listen(0, "127.0.0.1");
  await once(httpsFixture, "listening");
  const address = httpsFixture.address();
  if (!address || typeof address === "string") throw new Error("Missing Meta fixture HTTPS port");
  httpsOrigin = `https://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  if (httpsFixture?.listening) {
    const closed = once(httpsFixture, "close");
    httpsFixture.close();
    httpsFixture.closeAllConnections();
    await closed;
  }
});

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/(connect\.facebook\.net|www\.facebook\.com)\//, route => route.abort());
});

test("organic visits offer preferences without prompting", async ({ page }) => {
  const panel = page.getByRole("region", { name: "Optional Meta advertising" });
  const preferences = page.getByRole("button", { name: "Advertising preferences" });

  for (const query of ["", "?fbclid=organic-click-id-12345", "?utm_source=instagram&utm_medium=social", "?utm_source=google&utm_medium=cpc"]) {
    await page.goto(`${httpsOrigin}/privacy-policy${query}`);
    await expect(preferences).toBeVisible();
    await expect(panel).toHaveCount(0);
    await expect(page.locator(pixelFrame)).toHaveCount(0);
  }

  await preferences.click();
  await expect(panel).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(preferences).toBeFocused();
  await expect(panel).toHaveCount(0);
});

test("the paid Athena prompt stays in the page flow and respects consent", async ({ page }) => {
  const panel = page.getByRole("region", { name: "Optional Meta advertising" });
  await page.goto(httpsOrigin + paidAthena);
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS("position", "static");
  await expect(page.locator(pixelFrame)).toHaveCount(0);
  await page.getByRole("button", { name: "Decline", exact: true }).click();
  await expect(panel).toHaveCount(0);
  await expect.poll(() => page.context().cookies(httpsOrigin)).toContainEqual(expect.objectContaining({
    name: "__Host-mcc-meta-consent", value: "denied", secure: true,
  }));

  await page.reload();
  await expect(page.getByRole("button", { name: "Advertising preferences" })).toBeVisible();
  await expect(panel).toHaveCount(0);
  await expect(page.locator(pixelFrame)).toHaveCount(0);

  await page.getByRole("button", { name: "Advertising preferences" }).click();
  await page.getByRole("button", { name: "Allow Meta advertising" }).click();
  await expect(page.locator(pixelFrame)).toHaveCount(1);
  await expect(panel).toHaveCount(0);
});

test("the Athena prompt fits small viewports and can be accepted on arrival", async ({ page }) => {
  await page.goto(httpsOrigin + paidAthena);
  const panel = page.getByRole("region", { name: "Optional Meta advertising" });
  await expect(panel).toBeVisible();

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 720 });
    const bounds = await panel.boundingBox();
    const main = await page.locator("#main-content").boundingBox();
    expect(bounds).not.toBeNull();
    expect(main).not.toBeNull();
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    expect(bounds!.height).toBeLessThanOrEqual(120);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(main!.y);
  }

  await page.getByRole("button", { name: "Allow Meta advertising" }).click();
  await expect(page.locator(pixelFrame)).toHaveCount(1);
  await expect(panel).toHaveCount(0);
});

test("paid arrivals have the right space before Next.js starts and keep it through hydration", async ({ page }) => {
  const panel = page.getByRole("region", { name: "Optional Meta advertising" });
  const main = page.locator("#main-content");
  const preferences = page.getByRole("button", { name: "Advertising preferences" });
  const advisor = "/bvi-charter-advisor?utm_source=fb&utm_medium=paid_social";
  const entry = page.locator("#mcc-meta-consent-entry");

  for (const [path, prompt] of [
    [advisor, true],
    ["/?utm_source=ig&utm_medium=paid_social", true],
    ["/privacy-policy?utm_source=facebook&utm_medium=social", false],
    [paidAthena, true],
  ] as const) {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const chunks = /\/_next\/static\/.*\.js(\?|$)/;
    await page.route(chunks, async route => {
      await gate;
      await route.continue();
    });
    try {
      const response = await page.goto(httpsOrigin + path, { waitUntil: "commit" });
      expect(response?.status()).toBe(200);
      await expect(main).toBeVisible();
      await expect(entry).toBeAttached();
      await expect(panel).toBeVisible({ visible: prompt });
      await expect(preferences).toHaveCount(0);
      await expect(page.locator(pixelFrame)).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      const before = await main.evaluate((el: HTMLElement) => el.offsetTop);
      if (prompt) expect(before).toBeGreaterThan(0);
      else expect(before).toBe(0);
      release();
      await expect(preferences).toBeVisible();
      await expect(panel).toBeVisible({ visible: prompt });
      expect(await main.evaluate((el: HTMLElement) => el.offsetTop)).toBe(before);

      // A streamed Suspense replacement can move the page even before hydration.
      // Check the wire order, not just the final position in the DOM.
      const html = await response!.text();
      const start = html.indexOf('<main id="main-content"');
      expect(start).toBeGreaterThan(0);
      expect(html.slice(0, start)).toContain('id="mcc-meta-consent-entry"');
    } finally {
      release();
      await page.unroute(chunks);
    }
  }
});

test("paid Advisor visits preserve attribution and send one PageView only after consent", async ({ page }) => {
  const click = "fixture-click-1234567890";
  const url = httpsOrigin + "/bvi-charter-advisor?utm_source=ig&utm_medium=paid_social&fbclid=" + click;
  const cookies = () => page.context().cookies(httpsOrigin);
  const panel = page.getByRole("region", { name: "Optional Meta advertising" });
  const preferences = page.getByRole("button", { name: "Advertising preferences" });
  // The SDK request is blocked. Inspect only the messages queued by our real frame.
  const events = () => page.frameLocator(pixelFrame).locator("body").evaluate(() => {
    const pixel = (window as Window & { fbq?: { queue: IArguments[] } }).fbq;
    return pixel?.queue.filter(args => args[0] === "trackSingle").map(args => args[2]);
  });

  await page.goto(url);
  await expect(preferences).toBeVisible();
  await expect(panel).toBeVisible();
  await expect(page.locator(pixelFrame)).toHaveCount(0);
  expect(await cookies()).not.toContainEqual(expect.objectContaining({ name: "_fbc" }));

  await page.getByRole("button", { name: "Allow Meta advertising" }).click();
  await expect(panel).toHaveCount(0);
  await expect.poll(events).toEqual(["PageView"]);
  expect(await cookies()).toContainEqual(expect.objectContaining({
    name: "_fbc", value: expect.stringContaining("." + click), secure: true,
  }));

  await page.reload();
  await expect(preferences).toBeVisible();
  await expect(panel).toHaveCount(0);
  await expect.poll(events).toEqual(["PageView"]);
  await preferences.click();
  await page.getByRole("button", { name: "Decline", exact: true }).click();
  await expect(page.locator(pixelFrame)).toHaveCount(0);
  expect(await cookies()).not.toContainEqual(expect.objectContaining({ name: "_fbc" }));
  await page.reload();
  await expect(preferences).toBeVisible();
  await expect(panel).toHaveCount(0);
  await expect(page.locator(pixelFrame)).toHaveCount(0);
});
