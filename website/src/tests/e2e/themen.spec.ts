import { test, expect } from "@playwright/test";

test.describe("Themen (/themen)", () => {
  test("Übersicht listet die Themen", async ({ page }) => {
    await page.goto("/themen");

    await expect(
      page.getByRole("heading", { level: 1, name: "Berlinerisch nach Themen" }),
    ).toBeVisible();
    // The seed has ten Themen; „Arbeit & Geld“ has no words and is hidden.
    expect(await page.locator('main a[href^="/themen/"]').count()).toBe(9);
    await expect(page.locator('main a[href="/themen/arbeit-geld"]')).toHaveCount(0);
  });

  test("Themenseite zeigt passende Wörter", async ({ page }) => {
    await page.goto("/themen");
    const link = page.locator('main a[href^="/themen/"]').first();
    const href = await link.getAttribute("href");

    await link.click();

    await expect(page).toHaveURL(new RegExp(`${href}$`), { timeout: 15_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('main a[href^="/wort/"]').first()).toBeVisible();
    // Below 20 words a Thema is noindex.
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex, follow/);
  });
});
