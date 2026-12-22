import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// /anki (docs/design/anki-v1). The Lite link comes from the GitHub releases API: tests that need it skip without one.

// The service worker's „offline ready“ toast would cover ours on mobile, where only the newest is shown.
test.use({ serviceWorkers: "block" });

const card = (page: Page) => page.getByRole("group", { name: "Übungskarte zum Ausprobieren" });
const flipButton = (page: Page) => card(page).getByRole("button", { name: "Antwort zeigen" });
/** Cards left today. The deck holds up to five, as many as there are fitting words (the E2E seed has fewer). */
const cardsLeft = async (page: Page) =>
  Number(
    /\d+/.exec(
      await card(page)
        .getByText(/^Noch \d heute$/)
        .innerText(),
    )?.[0],
  );

const top = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

const open = async (page: Page) => {
  await page.goto("/anki");
  await card(page).scrollIntoViewIfNeeded();
  await expect(flipButton(page)).toBeVisible();
  // Positions are compared exactly: a late web font must not move them.
  await page.evaluate(() => document.fonts.ready);
};

/** Turns and sorts the top card by keyboard only; the next control has the focus afterwards. */
const sortByKeyboard = async (page: Page, compartment: RegExp) => {
  await expect(flipButton(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(card(page).getByRole("button", { name: "Nochmal, gleich" })).toBeFocused();
  await card(page).getByRole("button", { name: compartment }).press("Enter");
};

test("plays the practice deck through by keyboard without moving the page below", async ({
  page,
}) => {
  await open(page);
  await expect(card(page).locator(":focus")).toHaveCount(0);
  const before = await top(page, "#preise");
  const remaining = card(page).getByText(/^Noch \d heute$/);
  const total = await cardsLeft(page);
  expect(total).toBeGreaterThan(1);
  expect(total).toBeLessThanOrEqual(5);

  await flipButton(page).focus();
  await sortByKeyboard(page, /^Nochmal/);
  await expect(remaining).toHaveText(`Noch ${total} heute`);
  await expect(card(page).getByText(/siehst du gleich nochmal\.$/)).toBeVisible();
  for (let left = total - 1; left >= 1; left -= 1) {
    await sortByKeyboard(page, /^Gut/);
    await expect(remaining).toHaveText(`Noch ${left} heute`);
    expect(await top(page, "#preise")).toBe(before);
  }
  await sortByKeyboard(page, /^Einfach/);
  await expect(card(page).getByText("Fertig für heute.")).toBeVisible();
  await expect(card(page).getByText(/Die nächsten warten schon im Kasten\./)).toBeVisible();
  expect(await top(page, "#preise")).toBe(before);

  await card(page).getByRole("button", { name: "Nochmal von vorn" }).click();
  await expect(flipButton(page)).toBeFocused();
  await expect(remaining).toHaveText(`Noch ${total} heute`);
});

test("counts a double click once, with and without motion", async ({ page }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await open(page);
    const total = await cardsLeft(page);
    await flipButton(page).click();
    await card(page).getByRole("button", { name: /^Gut/ }).dblclick();
    await expect(card(page).getByText(`Noch ${total - 1} heute`)).toBeVisible();
    await expect(flipButton(page)).toBeVisible();
  }
});

test("every Lite link downloads and shows one toast that leads to the steps", async ({
  browserName,
  page,
}) => {
  await page.route("https://github.com/**/*.apkg", (route) =>
    route.fulfill({
      body: "deck",
      headers: { "content-disposition": 'attachment; filename="lite.apkg"' },
    }),
  );
  await page.goto("/anki");
  const links = page.locator("a[data-lite]");
  test.skip((await links.count()) === 0, "no Lite release reachable");
  // WebKit cannot download a routed response: there the click stops at the window, after the page's own handlers.
  // The download itself is proven in the other browsers.
  if (browserName === "webkit") {
    await page.evaluate(() =>
      window.addEventListener("click", (e) => {
        if ((e.target as Element).closest("a[data-lite][download]")) e.preventDefault();
      }),
    );
  }

  const toast = page.getByText("Deck wird jeladen", { exact: true });
  for (const link of await links.all()) {
    const download = browserName === "webkit" ? undefined : page.waitForEvent("download");
    await link.click();
    await download;
    await expect(toast).toHaveCount(1);
  }
  await page.getByRole("button", { name: "So geht’s weiter" }).click();
  await expect(page.locator("#los h2")).toBeFocused();
  await expect(page.locator("#los h2")).toBeInViewport();
});

test("tracks link clicks by their data-track and a FAQ only when it opens", async ({ page }) => {
  await page.goto("/anki", { waitUntil: "networkidle" });
  // After the page's own handler on the document: nothing navigates or downloads.
  await page.evaluate(() =>
    window.addEventListener("click", (e) => {
      if ((e.target as Element).closest("a")) e.preventDefault();
    }),
  );
  const links = page.locator("a[data-track]:visible");
  const expected: string[][] = [];
  for (const link of await links.all()) {
    expected.push(["Anki", ...(await link.getAttribute("data-track"))!.split("|")]);
    await link.click();
  }
  expect(expected.length).toBeGreaterThan(0);
  const summary = page.locator(".c-anki-faq summary").filter({ hasText: "Lite?" });
  await summary.click();
  await summary.click();
  expected.push(["Anki", "FAQ Open", (await summary.innerText()).trim()]);
  const tracked = await page.evaluate(() =>
    ((window as { _paq?: unknown[][] })._paq ?? [])
      .filter((e) => e[0] === "trackEvent" && e[1] === "Anki")
      .map((e) => e.slice(1)),
  );
  expect(tracked).toEqual(expected);
});

test("marks the review days and reads only the legend aloud", async ({ page }) => {
  await page.goto("/anki");
  const calendar = page.locator(".c-anki-calendar");
  const due = await calendar
    .locator("[aria-hidden] span")
    .evaluateAll((cells) =>
      cells.flatMap((cell, day) => (cell.getAttribute("data-state") === "due" ? [day] : [])),
    );
  expect(due).toEqual([0, 1, 4, 11, 32, 92]);
  await expect(calendar.getByRole("listitem")).toHaveCount(6);
});

test("shows the question only without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL}/anki`);
  await expect(card(page).getByText(/^Noch \d heute$/)).toBeVisible();
  await expect(card(page).getByRole("button")).toHaveCount(0);
  await expect(card(page).locator("[aria-live]")).toHaveCount(0);
  await page.getByText("Welche Wörter sind in der Lite?").click();
  await expect(page.getByText(/Rund 10 % des Wortschatzes/)).toBeVisible();
  await context.close();
});

test.describe("mobile", () => {
  test.use({ viewport: { height: 844, width: 390 } });

  test("shows heading, main button and the card without scrolling", async ({ page }) => {
    await page.goto("/anki");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".c-anki-page .c-button").first()).toBeInViewport({ ratio: 1 });
    await expect(card(page)).toBeInViewport();
  });

  test("has targets of at least 44px and no sideways scroll at 320px", async ({ page }) => {
    await open(page);
    await flipButton(page).click();
    // Links inside running text are exempt (SPEC A).
    const small = await page
      .locator(".c-anki-page, .c-footer-callout")
      .locator("button, summary, a:not(p a)")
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

for (const colorScheme of ["light", "dark"] as const) {
  test(`passes axe (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await open(page);
    const scan = () =>
      new AxeBuilder({ page }).include(".c-anki-page").include(".c-footer-callout").analyze();
    expect((await scan()).violations).toEqual([]);
    await flipButton(page).click();
    expect((await scan()).violations).toEqual([]);
  });
}
