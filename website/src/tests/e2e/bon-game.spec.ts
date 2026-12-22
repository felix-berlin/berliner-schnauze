import { test, expect, type Page } from "@playwright/test";

const GAME = "/games/berliner-oder-nicht";
const LEADERBOARD = `${GAME}/rangliste`;
const startButton = (page: Page) => page.getByRole("button", { name: /^Los jeht/ });
// The card is a region named by its word (aria-labelledby); the feedback card has no accessible name.
const playCard = (page: Page) => page.locator(".c-bon-card").getByRole("region");
const feedback = (page: Page) => page.locator(".c-bon-feedback section");
const resultTitle = (page: Page) => page.getByRole("heading", { level: 1, name: /^Aus die Maus/ });
// Feedback ignores input while the card flies out and flips in (Spec §7, 480 ms).
const LOCK_MS = 520;

// The page is server rendered: a click before the island has hydrated does nothing. The trial card
// of the start has the same answer buttons, so wait for the game card.
const startGame = async (page: Page) => {
  await expect(page.locator('astro-island[ssr][component-url*="BerlinerOderNicht"]')).toHaveCount(
    0,
  );
  await startButton(page).click();
  await expect(playCard(page)).toBeVisible();
};

// Answers "Ja" every time; the stack mixes real and invented words, so three mistakes come soon.
// In the feedback phase a key press skips the wait, once the input lock is over.
const playUntilResult = async (page: Page) => {
  for (let i = 0; i < 80; i++) {
    if (await resultTitle(page).isVisible()) return;
    if (await playCard(page).isVisible()) await page.keyboard.press("ArrowRight");
    else if (await feedback(page).isVisible()) {
      await page.waitForTimeout(LOCK_MS);
      await page.keyboard.press("Enter");
    }
    await page.waitForTimeout(100);
  }
  await expect(resultTitle(page)).toBeVisible();
};

const expectNoOverflow = (page: Page) =>
  expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);

// POST /api/bon/start is limited to 20 per 10 minutes per IP (in memory) and every project runs this
// file in parallel against one server, so: one project, and as few games as possible (3 per run).
test.describe("Berliner oder nicht (/games/berliner-oder-nicht)", () => {
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "starts a ranked game per test, the server limits those per IP",
  );

  test("Spiel 1: ein h1 und kein Überlauf in jeder Phase bei 390px und 1280px", async ({
    page,
  }) => {
    const sizes = [390, 1280];
    const each = async (check: () => Promise<void>) => {
      for (const width of sizes) {
        await page.setViewportSize({ height: 900, width });
        await check();
        await expectNoOverflow(page);
      }
    };
    await page.goto(GAME);
    await each(async () => {
      await expect(page.locator("h1")).toHaveText("Berliner oder nich?");
    });

    await startGame(page);
    await expect(page.getByLabel("Noch 3 Leben von 3")).toBeVisible();
    await expect(page.getByText(/^Karte \d+$/)).toHaveText("Karte 1");
    // The sections of the start are hidden while playing.
    await expect(page.getByRole("heading", { name: "So jeht’s" })).toBeHidden();
    await each(async () => {
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toContainText("Spiel läuft");
    });

    await page.waitForTimeout(400); // answers stay locked until the first card has risen
    await page.keyboard.press("ArrowRight");
    await expect(feedback(page)).toBeVisible();
    // Right after the fly-out, not polled: the hidden ghost card must not widen the page.
    await page.waitForTimeout(450);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await each(() => expect(page.locator("h1")).toHaveCount(1));

    await playUntilResult(page);
    await each(() => expect(page.locator("h1")).toHaveCount(1));

    // Same game: the round, the cookies, the leaderboard, the share link.
    const round = page.getByRole("region", { name: "Deine Runde" });
    await expect(round.getByRole("heading", { level: 2, name: "Deine Runde" })).toBeVisible();
    expect(await round.getByRole("listitem").count()).toBeGreaterThanOrEqual(3);
    await expect(page.getByText("richtig", { exact: true })).toBeVisible();
    await expect(page.getByText("beste Serie", { exact: true })).toBeVisible();
    const names = (await page.context().cookies()).map((c) => c.name);
    expect(names.filter((n) => !/^(bon_|bs_)/.test(n))).toEqual([]);

    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined }));
    const points = await page.locator(".c-bon-result [data-test=points]").innerText();
    await page.getByRole("button", { name: "Ergebnis teilen" }).click();
    await expect(page.getByRole("button", { name: "Text kopiert" })).toBeVisible();
    const link = (await page.evaluate(() => navigator.clipboard.readText())).match(
      /https?:\/\/\S+/,
    )![0];

    // Rename on the result: all games of the player change, the leaderboard shows the new name.
    await page.getByRole("textbox", { name: "Wie willst du hier heißen?" }).fill("E2E Kalle");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Ändern" })).toBeFocused();

    await page.getByRole("link", { name: "Ganze Rangliste" }).click();
    await expect(page).toHaveURL(new RegExp(`${LEADERBOARD}$`));
    await expect(page.getByRole("heading", { level: 1, name: "Rangliste" })).toBeVisible();
    await expect(page.getByRole("main").locator('[aria-current="true"]')).toBeVisible();
    await expect(
      page.getByRole("main").locator('[aria-current="true"]').getByText("E2E Kalle"),
    ).toBeVisible();

    await page.getByRole("button", { name: "Insgesamt" }).click();
    await expect(page.getByRole("button", { name: "Insgesamt" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("heading", { name: "Rangliste Insgesamt" })).toBeAttached();
    await expect(page.getByRole("main").locator('[aria-current="true"]')).toBeVisible();

    await page.goto(new URL(link).pathname + new URL(link).search);
    await expect(page.locator(".c-bon-share-view")).toContainText(`${points} Punkte`);
  });

  test("Spiel 2: Wischen auf 390px, Knopf, Aufhören-Frage, reduzierte Bewegung", async ({
    page,
  }) => {
    await page.setViewportSize({ height: 844, width: 390 });
    await page.goto(GAME);
    await startGame(page);
    await expect(page.getByRole("button", { name: /^Ja Berlinerisch/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Nee/ })).toBeVisible();

    // Swipe: answers are locked until the first card has risen (320 ms).
    await page.waitForTimeout(400);
    const box = (await playCard(page).boundingBox())!;
    const y = box.y + box.height / 2;
    const x = box.x + box.width / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 200, y, { steps: 8 });
    await page.mouse.up();
    await expect(feedback(page)).toBeVisible();
    await expect(feedback(page).getByRole("status")).toContainText(/^(Richtig|Daneben)!/);

    // It moves on by itself (1.4 s right, 3.2 s wrong), then the button answers.
    await page.mouse.move(0, 0);
    await expect(playCard(page)).toBeVisible({ timeout: 6000 });
    await expect(page.getByText(/^Karte \d+$/)).toHaveText("Karte 2");
    // Reduced motion: no ghost card, no flip, no view transition. Two answers leave one life at
    // least, so the round is still running for the question below.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(400);
    // Nothing below the card moves between question and feedback (SPEC N8).
    const answers = page.locator(".c-bon-card .answers");
    const before = await answers.boundingBox();
    await page.getByRole("button", { name: /^Ja Berlinerisch/ }).click();
    await expect(feedback(page)).toBeVisible();
    expect((await answers.boundingBox())!.y).toBeCloseTo(before!.y, 0);
    await expect(page.locator(".c-bon-feedback .ghost")).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.matches(":active-view-transition")),
    ).toBe(false);
    expect(await feedback(page).evaluate((el) => getComputedStyle(el).animationName)).toBe("none");

    // The question stands until it is answered; Escape goes back to the game.
    await expect(playCard(page)).toBeVisible({ timeout: 6000 });
    await page.getByRole("button", { name: "Runde beenden" }).click();
    const ask = page.getByRole("alertdialog", { name: /Aufhören\?/ });
    await expect(ask.getByRole("button", { name: "Weiterspielen" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(ask).toBeHidden();
    await page.getByRole("button", { name: "Runde beenden" }).click();
    await ask.getByRole("button", { name: "Runde beenden" }).click();
    await expect(resultTitle(page)).toBeFocused();
    await expect(page.getByRole("heading", { name: "Ohne Wertung" })).toBeVisible();
  });
});

test.describe("Startansicht ohne JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("Überschrift und Abschnitte stehen im HTML", async ({ page }) => {
    await page.goto(GAME);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Berliner oder nich?");
    await expect(page.getByRole("heading", { level: 2, name: "So jeht’s" })).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Echt oder ausgedacht?" }),
    ).toBeVisible();
  });
});
