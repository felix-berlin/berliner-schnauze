import { test, expect } from "@playwright/test";

const SHARE = "/games/berliner-oder-nicht/share";
const hash = (payload: object) =>
  `00000000-0000-4000-8000-000000000000.${Buffer.from(JSON.stringify(payload)).toString("base64url")}`;

test.describe("BON Share-Ansicht", () => {
  test("gültiger Link zeigt das Spielergebnis", async ({ page }) => {
    const r = hash({
      bestStreak: 5,
      correctAnswers: 8,
      date: "2026-01-15T12:00:00.000Z",
      playerName: "Lena",
      score: 120,
      totalAnswered: 10,
    });

    await page.goto(`${SHARE}?r=${r}`);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lena fordert dich raus");
    const view = page.locator(".c-bon-share-view");
    await expect(view).toContainText("120 Punkte");
    await expect(view).toContainText("8 von 10 richtig, beste Serie 5");
    await expect(view).toContainText("Gespielt am 15. Januar 2026");
    await expect(view).toHaveAttribute("data-content-piece", "Spielergebnis");
    await expect(page.getByRole("link", { name: "Herausforderung annehmen" })).toHaveAttribute(
      "href",
      "/games/berliner-oder-nicht#los",
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("ungültiger oder fehlender Link zeigt eine Fehlermeldung", async ({ page }) => {
    for (const url of [
      SHARE,
      `${SHARE}?r=kaputt`,
      `${SHARE}?r=abc.%%%`,
      `${SHARE}?r=${hash({ score: -1 })}`,
    ]) {
      await page.goto(url);

      await expect(
        page.getByRole("alert").filter({ hasText: "unvollständig oder wurde verändert" }),
      ).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dit Ergebnis is weg");
    }
  });
});
