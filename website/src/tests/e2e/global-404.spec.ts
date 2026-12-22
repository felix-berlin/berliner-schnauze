import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

import { dismissToasts } from "./helpers";

test.describe("404-Seite", () => {
  test("unbekannte URL liefert 404 mit Header und Footer", async ({ page }) => {
    const response = await page.goto("/nope-xyz");

    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(/Seite konnte nicht gefunden werden/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Blöd jelaufen, die Seite gibt’s nicht.",
    );
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });

  test("Logo führt von der 404-Seite zurück zur Startseite", async ({ page }) => {
    await page.goto("/nope-xyz");
    await dismissToasts(page);

    await page.getByRole("banner").getByRole("link", { name: "Berliner Schnauze" }).click();

    await expect(page).toHaveURL(/\/$/, { timeout: 15_000 });
  });

  test("shows the stop, the search and no farewell", async ({ page }) => {
    await page.goto("/nope-xyz?utm=1");
    const content = page.locator("[data-not-found]");
    await expect(content.getByText("/nope-xyz")).toBeVisible();
    await expect(content.getByText("utm")).toHaveCount(0);
    await expect(content.getByRole("navigation", { name: "Ersatzverkehr" })).toBeVisible();
    await expect(content.getByRole("link", { name: /Wort-Index/ })).toHaveAttribute(
      "href",
      "/wort",
    );
    await expect(page.getByText("Tschüssi, wa!")).toHaveCount(0);
  });

  test("searches without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/nope-xyz");
    await page.getByLabel("Such im Wörterbuch").fill("aasen");
    await page.getByRole("button", { exact: true, name: "Suchen" }).click();
    await expect(page).toHaveURL(/\/wort\?q=aasen$/);
    await context.close();
  });

  test("suggests words for an unknown one, and offers to suggest it", async ({ page }) => {
    const response = await page.goto("/wort/aasem");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("„aasem“ kenn ick nich.");
    const content = page.locator("[data-not-found]");
    await expect(content.locator('a[href="/wort/aasen"]')).toBeVisible();
    await expect(content.getByRole("link", { name: "„aasem“ vorschlagen" })).toHaveAttribute(
      "href",
      "/wort-vorschlagen?wort=aasem",
    );
  });

  test("works without any suggestion and for a sub path", async ({ page }) => {
    await page.goto("/wort/qqqqqqqqqqqqqqqq");
    await expect(
      page.getByRole("heading", { level: 2, name: "Meinst du eins davon?" }),
    ).toHaveCount(0);
    await page.goto("/wort/a/b");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Blöd jelaufen, die Seite gibt’s nicht.",
    );
  });

  test("renders a hostile address as text only", async ({ page }) => {
    let dialogs = 0;
    page.on("dialog", (dialog) => {
      dialogs++;
      void dialog.dismiss();
    });
    for (const path of ["/wort/%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E%22'", "/%22%3Cscript%3E"]) {
      await page.goto(path);
      await expect(page.locator("[data-not-found] img, [data-not-found] script")).toHaveCount(0);
      await expect(page.locator("[data-not-found] s")).toContainText('"');
    }
    expect(dialogs).toBe(0);
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`passes axe and does not scroll sideways at 320px (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.setViewportSize({ height: 800, width: 320 });
      await page.goto("/wort/aasem");
      const { violations } = await new AxeBuilder({ page }).include("main").analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
      ).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
      );
    });
  }
});
