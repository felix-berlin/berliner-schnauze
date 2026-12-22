import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// /anki/danke (docs/design/anki-danke-v1). The purchase count is read from the Matomo queue: analytics is off in E2E.

// A service worker would fetch past page.route.
test.use({ serviceWorkers: "block" });

const purchases = (page: Page) =>
  page.evaluate(
    () =>
      ((window as { _paq?: unknown[][] })._paq ?? []).filter((e) => e[2] === "Purchase Full")
        .length,
  );

test("counts a purchase once per checkout, and none without checkout_id", async ({ page }) => {
  await page.goto("/anki/danke?checkout_id=e2e-test", { waitUntil: "networkidle" });
  await expect.poll(() => purchases(page)).toBe(1);
  await page.reload({ waitUntil: "networkidle" });
  expect(await purchases(page)).toBe(0);
  await page.goto("/anki/danke", { waitUntil: "networkidle" });
  expect(await purchases(page)).toBe(0);
});

test("reports the price of the deck as the value of the purchase", async ({ page }) => {
  // E2E has no Polar price: put one where the server would.
  await page.route("**/anki/danke?checkout_id=e2e-price", async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace(/ data-price="[^"]*"/, "")
      .replace('class="c-anki-thanks"', 'class="c-anki-thanks" data-price="5.99"');
    expect(body).toContain('data-price="5.99"');
    await route.fulfill({ body, response });
  });
  await page.goto("/anki/danke?checkout_id=e2e-price", { waitUntil: "networkidle" });
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as { _paq?: unknown[][] })._paq?.find((e) => e[2] === "Purchase Full"),
      ),
    )
    .toEqual(["trackEvent", "Anki", "Purchase Full", "full-deck", 5.99]);
});

test("has no purchase button, no support column and no callout", async ({ page }) => {
  // Clicking while the page still loads, WebKit can drop the smooth scroll to the anchor.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/anki/danke?checkout_id=e2e-links", { waitUntil: "networkidle" });
  const main = page.locator(".c-anki-thanks");
  await expect(main.locator("[data-variant*='primary'], a[download]")).toHaveCount(0);
  await expect(page.getByText("Unterstütz dit Projekt")).toHaveCount(0);
  await expect(page.locator(".c-footer-callout")).toHaveCount(0);
  // The checkout id is neither shown nor passed on.
  expect(await main.innerHTML()).not.toContain("e2e-links");
  await page.getByRole("link", { name: "So funktioniert Anki" }).click();
  await expect(page).toHaveURL(/\/anki#anki$/);
  await expect(page.locator("#anki")).toBeInViewport();
});

test.describe("mobile", () => {
  test.use({ viewport: { height: 844, width: 390 } });

  test("shows heading and first step without scrolling, stamp but no card box", async ({
    page,
  }) => {
    await page.goto("/anki/danke");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".c-anki-steps li").first()).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".c-anki-thanks .stamp")).toBeVisible();
    await expect(page.getByText("Full", { exact: true })).toBeHidden();
    // The full-width button centers its label.
    expect(
      await page
        .getByRole("link", { name: "Zum Wörterbuch" })
        .evaluate((el) => getComputedStyle(el).justifyContent),
    ).toBe("center");
  });

  test("has 44px targets and no sideways scroll at 320px", async ({ page }) => {
    await page.goto("/anki/danke");
    const small = await page
      .locator(".c-anki-thanks")
      .locator("a:not(p a)")
      .evaluateAll((els) =>
        els
          .filter((el) => el.getBoundingClientRect().height < 44)
          .map((el) => el.textContent?.trim()),
      );
    expect(small).toEqual([]);
    await page.setViewportSize({ height: 700, width: 320 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});

test("puts card box and note on the right on desktop", async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1280 });
  await page.goto("/anki/danke");
  const x = (selector: string) =>
    page.locator(selector).evaluate((el) => el.getBoundingClientRect().left);
  const list = await x(".c-anki-steps");
  expect(await x(".c-anki-thanks .card")).toBeGreaterThan(list + 400);
  expect(await x(".c-anki-note")).toBeGreaterThan(list + 400);
});

test("moves the stamp only without reduced motion", async ({ page }) => {
  const animation = () =>
    page.locator(".c-anki-thanks .stamp").evaluate((el) => getComputedStyle(el).animationName);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/anki/danke");
  expect(await animation()).toBe("anki-thanks-stamp");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await animation()).toBe("none");
});

test("is complete without JavaScript and stays out of the sitemap", async ({
  browser,
  baseURL,
  request,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL}/anki/danke`);
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(3);
  await expect(page.getByRole("link", { name: "Zum Wörterbuch" })).toBeVisible();
  await context.close();
  const sitemap = await request.get("/sitemap-index.xml");
  const urls = await Promise.all(
    [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(async ([, url]) =>
      (await request.get(new URL(url!).pathname)).text(),
    ),
  );
  expect(urls.join()).toContain("/anki<");
  expect(urls.join()).not.toContain("/anki/danke");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`passes axe (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/anki/danke");
    const { violations } = await new AxeBuilder({ page }).include(".c-anki-thanks").analyze();
    expect(violations).toEqual([]);
  });
}
