import { test, expect } from "@playwright/test";

test.describe("Changelog (/changelog)", () => {
  test("listet Versionen und öffnet einen Eintrag", async ({ page }) => {
    await page.goto("/changelog");

    await expect(page.getByRole("heading", { level: 1, name: "Was ist neu" })).toBeVisible();
    const entries = page.locator('main a[href^="/changelog/"]');
    expect(await entries.count()).toBeGreaterThan(1);
    const href = await entries.first().getAttribute("href");

    await entries.first().click();

    await expect(page).toHaveURL(new RegExp(`${href}$`), { timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
