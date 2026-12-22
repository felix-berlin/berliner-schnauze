import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { mockLanguageModel } from "./helpers";

// Quick search dialog (docs/design/suche-v1/SPEC.md §18–§27), against the seed:e2e words only.
test.use({ serviceWorkers: "block" });

const HISTORY_KEY = "schnellsuche-verlauf";
const dialog = (page: Page) => page.getByRole("dialog", { name: "Schnellsuche" });
const field = (page: Page) =>
  dialog(page).getByRole("combobox", { name: "Wort oder Bedeutung suchen" });
const trigger = (page: Page) =>
  page.getByRole("banner").getByRole("button", { name: "Wort suchen" });

/** Opens a page with the header island hydrated (client:idle) and an optional history. */
async function visit(page: Page, path = "/wort/anmachen", history?: string[]) {
  if (history)
    await page.addInitScript(
      ([key, list]) => localStorage.setItem(key as string, JSON.stringify(list)),
      [HISTORY_KEY, history] as const,
    );
  await page.goto(path);
  await expect(page.locator("astro-island[ssr]:has(.c-searchbar)")).toHaveCount(0);
}

/** Opens the dialog with the header button and waits for the panel (loaded on the first open). */
async function openDialog(page: Page) {
  await trigger(page).click();
  await expect(field(page)).toBeFocused();
}

/** Types and waits until the list answers that query. */
async function search(page: Page, q: string) {
  await field(page).fill(q);
  await expect(dialog(page).getByRole("option").last()).toContainText(/Treffer|vorschlagen/);
}

const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).include(".c-quick-search").analyze();
  return violations.map(
    (v) =>
      `${v.id}: ${v.nodes.map((n) => `${n.target.join(" ")} (${n.failureSummary})`).join(" | ")}`,
  );
};

/** Visible elements in the dialog with their own text below 13px (global constraint). */
const smallText = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".c-quick-search *")]
      .filter(
        (el) =>
          [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim()) &&
          el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          parseFloat(getComputedStyle(el).fontSize) < 13,
      )
      .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${getComputedStyle(el).fontSize}`),
  );

test.describe("quick search, desktop", () => {
  test.use({ viewport: { height: 900, width: 1280 } });

  test("opens with / and Ctrl+K, not from a field; the page behind is inert", async ({ page }) => {
    await visit(page);
    await page.keyboard.press("/");
    await expect(dialog(page)).toBeVisible();
    await expect(field(page)).toBeFocused();
    // Native modal: nothing behind it takes focus.
    const behind = await page.evaluate(() => {
      const link = document.querySelector<HTMLElement>("main a[href]")!;
      link.focus();
      return document.activeElement === link;
    });
    expect(behind).toBe(false);
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();

    await page.keyboard.press("Control+k");
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press("Escape");

    await visit(page, "/wort-vorschlagen");
    const input = page.getByRole("main").getByRole("textbox").first();
    await input.click();
    await page.keyboard.press("/");
    await expect(dialog(page)).toBeHidden();
    await expect(input).toHaveValue(/\//);
  });

  test("on the search page / focuses the page field, no dialog", async ({ page }) => {
    await visit(page, "/wort");
    await expect(page.locator("astro-island[ssr]:has(.c-search-app)")).toHaveCount(0, {
      timeout: 15_000,
    });
    await page.keyboard.press("/");
    await expect(
      page.getByRole("main").getByRole("combobox", { name: "Wort oder Bedeutung suchen" }),
    ).toBeFocused();
    await expect(dialog(page)).toBeHidden();
  });

  test("empty state: no row active, ↓ picks the first, Entf removes the history entry", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "needs a hardware keyboard (the Entf hint stays hidden on touch)");
    await visit(page, "/wort/anmachen", ["anmachen", "wa"]);
    await openDialog(page);
    const history = dialog(page).getByRole("group", { name: "Zuletzt jesucht" });
    await expect(history.getByRole("option")).toHaveCount(2);
    await expect(dialog(page).getByRole("group", { name: "Heute" })).toBeVisible();
    await expect(dialog(page).getByRole("group", { name: "Gerade beliebt" })).toBeVisible();
    await expect(field(page)).not.toHaveAttribute("aria-activedescendant");

    await page.keyboard.press("ArrowDown");
    await expect(field(page)).toHaveAttribute(
      "aria-activedescendant",
      (await history.getByRole("option").first().getAttribute("id"))!,
    );
    await expect(dialog(page).getByText("aus Verlauf entfernen")).toBeVisible();
    await page.keyboard.press("Delete");
    await expect(history.getByRole("option")).toHaveCount(1);
    await expect(history.getByRole("option")).toHaveText("wa");
    expect(await page.evaluate((k) => localStorage.getItem(k), HISTORY_KEY)).toBe('["wa"]');
  });

  test("hits: groups, Ctrl+Enter and „Alle 4 Treffer anzeigen“ go to /wort?q=", async ({
    page,
  }) => {
    await visit(page);
    await openDialog(page);
    await search(page, "anmach");
    await expect(
      dialog(page).getByRole("group", { name: "Im Wort" }).getByRole("option"),
    ).toHaveCount(4);
    const all = dialog(page).getByRole("option", { name: /Alle 4 Treffer anzeigen/ });
    await expect(all).toBeVisible();
    // First hit preselected (SPEC §21.2), with the ↵ key.
    await expect(field(page)).toHaveAttribute(
      "aria-activedescendant",
      (await dialog(page).getByRole("option").first().getAttribute("id"))!,
    );

    await page.keyboard.press("Control+Enter");
    await expect(page).toHaveURL(/\/wort\?q=anmach$/);
    await expect(dialog(page)).toBeHidden();

    // The header island hydrates again after the client navigation: a click before that opens nothing.
    await expect(page.locator("astro-island[ssr]:has(.c-searchbar)")).toHaveCount(0);
    await openDialog(page);
    await expect(field(page)).toHaveValue(""); // empty on reopen
    await search(page, "anmach");
    await all.click();
    await expect(page).toHaveURL(/\/wort\?q=anmach$/);
  });

  test("a term only in the meaning: group „In der Bedeutung“, no „Im Wort“", async ({ page }) => {
    await visit(page);
    await openDialog(page);
    await search(page, "forsch");
    const meaning = dialog(page).getByRole("group", { name: "In der Bedeutung" });
    await expect(meaning.getByRole("option").first()).toBeVisible();
    await expect(dialog(page).getByRole("group", { name: "Im Wort" })).toHaveCount(0);
    await expect(
      dialog(page).getByRole("option", { name: /Treffer auf der Suchseite ansehen/ }),
    ).toBeVisible();
  });

  test("Enter opens the word and puts the query into the history", async ({ page }) => {
    await visit(page, "/wort/wa");
    await openDialog(page);
    await search(page, "anmachen");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/wort\/anmachen$/);
    await expect(dialog(page)).toBeHidden();
    await openDialog(page);
    await expect(
      dialog(page).getByRole("group", { name: "Zuletzt jesucht" }).getByRole("option"),
    ).toHaveText(["anmachen"]);
  });

  test("Esc clears, then closes; focus goes back to the trigger; Tab stays inside", async ({
    page,
  }) => {
    await visit(page);
    await openDialog(page);
    await search(page, "anmach");
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(
        () => !!document.activeElement?.closest(".c-quick-search"),
      );
      expect(inside, `Tab ${i + 1} left the dialog`).toBe(true);
    }
    await field(page).focus();
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeVisible();
    await expect(field(page)).toHaveValue("");
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
  });

  test("the scrim closes on a click; the page behind is locked and keeps its scroll position", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "needs a mouse wheel (not supported in mobile WebKit)");
    await visit(page);
    await page.evaluate(() => scrollTo({ behavior: "instant", top: 300 }));
    // Guard against a vacuous check: without the lock this page really scrolls.
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 600),
    ).toBe(true);
    const before = await page.evaluate(() => scrollY);
    expect(before).toBeGreaterThan(0);
    // The header button is out of view down here (and a click would scroll it back): open with the key.
    await page.keyboard.press("Control+k");
    await expect(field(page)).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow))
      .toBe("hidden");
    await page.mouse.move(100, 700);
    await page.mouse.wheel(0, 600);
    await page.keyboard.press("Space");
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(before);
    await page.mouse.click(100, 700);
    await expect(dialog(page)).toBeHidden();
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow))
      .not.toBe("hidden");
    await page.mouse.move(640, 700); // the text column: the sidebar rail at the left scrolls itself
    await page.mouse.wheel(0, 200);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
  });

  // A CSS minifier once dropped the 3px line that sits before the @supports light-dark() blur (SPEC §20); no
  // screenshot test runs in CI, so check the computed value: some blur, never `none`.
  test("the scrim blurs the page behind", async ({ page }) => {
    await visit(page);
    await openDialog(page);
    const filter = await dialog(page).evaluate((el) => getComputedStyle(el).backdropFilter);
    expect(filter).toMatch(/^blur\(/);
  });

  test("the play tile is round, the other tiles stay square (wortseite-v22 SPEC §17)", async ({
    page,
  }) => {
    await visit(page, "/wort/anmachen", ["abjang"]);
    await openDialog(page);
    // The history entry's clock tile is no button: square.
    const clock = dialog(page).locator(".row .tile").first();
    await expect(clock).toBeVisible();
    const radius = (el: Element) => parseFloat(getComputedStyle(el).borderTopLeftRadius);
    expect(await clock.evaluate(radius)).toBeLessThan(16);
    await search(page, "abjang");
    const play = dialog(page).locator('.tile[data-variant="play"]').first();
    await expect(play).toBeVisible();
    const box = (await play.boundingBox())!;
    expect(await play.evaluate(radius)).toBeGreaterThanOrEqual(box.height / 2);
    expect(Math.round(box.width)).toBe(32);
    expect(Math.round(box.height)).toBe(32);
  });

  test("a click on a row keeps the focus in the field", async ({ page }) => {
    await visit(page);
    await openDialog(page);
    await search(page, "anmach");
    await dialog(page).getByRole("option").first().dispatchEvent("mousedown");
    await expect(field(page)).toBeFocused();
  });

  test("start page: no header button, Ctrl+K opens the dialog, / stays with the hero field", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("astro-island[ssr]:has(.c-quick-search)")).toHaveCount(0);
    await expect(trigger(page)).toHaveCount(0);
    await page.keyboard.press("Control+k");
    await expect(field(page)).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    // WebKit drops the focus from the closed dialog's field a beat after the dialog is hidden; a "/" before that
    // still targets an editable element, which the hero handler rightly ignores.
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.closest("dialog") ?? null))
      .toBeNull();
    await page.keyboard.press("/");
    await expect(dialog(page)).toBeHidden();
    await expect(page.getByRole("main").getByRole("combobox").first()).toBeFocused();
  });

  test("axe and font sizes: empty, typing, nothing found", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await visit(page, "/wort/anmachen", ["anmachen"]);
    await openDialog(page);
    await expect(dialog(page).getByRole("group", { name: "Zuletzt jesucht" })).toBeVisible();
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);
    await search(page, "anmach");
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);
    await search(page, "qqqxx");
    await expect(
      dialog(page).getByRole("heading", { name: "Nüscht jefunden für „qqqxx“" }),
    ).toBeVisible();
    await expect(dialog(page).locator('[aria-live="polite"]')).toHaveText("Keene Treffer");
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);
  });
});

test.describe("quick search, mobile 390", () => {
  test.use({ hasTouch: true, viewport: { height: 844, width: 390 } });

  test("the header button opens the full-screen dialog; Abbrechen closes; axe clean", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await visit(page, "/wort/anmachen", ["anmachen"]);
    await openDialog(page);
    const box = await dialog(page).getByRole("listbox").boundingBox();
    // Full screen: the list is as wide as the dialog, which covers the viewport (beside a classic scrollbar).
    const full = await dialog(page).boundingBox();
    expect(box!.width).toBe(full!.width);
    expect(full!.width).toBeGreaterThanOrEqual(375);
    await expect(field(page)).toHaveAttribute("placeholder", "Wort oder Bedeutung");
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);
    await search(page, "anmach");
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);
    await dialog(page).getByRole("button", { name: "Abbrechen" }).click();
    await expect(dialog(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
  });
});

// Meaning search rows (SPEC §21.2, §21.4). LanguageModel exists in Chrome only: the mock runs everywhere, the
// no-LanguageModel path is checked in every browser.
test.describe("quick search, meaning search", () => {
  test.use({ viewport: { height: 900, width: 1280 } });
  const KI = "sich jemandem nähern";

  test("without LanguageModel: no KI row or group, no KI code requested, Shift+Enter does nothing", async ({
    page,
  }) => {
    await page.addInitScript(() => delete (window as { LanguageModel?: unknown }).LanguageModel);
    const requested: string[] = [];
    page.on("request", (r) => /semantic|QuickSearchKi/i.test(r.url()) && requested.push(r.url()));
    await visit(page);
    await openDialog(page);
    await search(page, KI);
    await expect(dialog(page).getByRole("group", { name: "Nach Bedeutung" })).toHaveCount(0);
    await expect(dialog(page).getByRole("option", { name: /Nach Bedeutung suchen/ })).toHaveCount(
      0,
    );
    await field(page).press("Shift+Enter");
    await expect(dialog(page).getByRole("group", { name: "Nach Bedeutung" })).toHaveCount(0);
    expect(requested).toEqual([]);
  });

  test("with the mock: offer row from 3 words, Enter, group on top, Shift+Enter, axe, 13px", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "LanguageModel is mocked in the chromium run only");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(mockLanguageModel);
    await visit(page);
    await openDialog(page);

    await search(page, "anmachen"); // under 3 words the row sits with the actions
    const row = dialog(page).getByRole("option", { name: /Nach Bedeutung suchen: „anmachen“/ });
    await expect(row).toBeVisible();
    await expect(row).toHaveAttribute("aria-selected", "false");

    await search(page, KI);
    const offer = dialog(page).getByRole("option", { name: /Nach Bedeutung suchen/ });
    await expect(offer).toHaveAttribute("aria-selected", "true"); // preselected
    expect(await axe(page)).toEqual([]);
    await field(page).press("Enter");

    const group = dialog(page).getByRole("group", { name: "Nach Bedeutung" });
    await expect(group.getByRole("option")).toHaveCount(2);
    await expect(group.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
    await expect(dialog(page).getByText("Chrome-KI, lokal in deinem Browser")).toBeVisible();
    await expect(offer).toHaveCount(0); // the KI row is gone
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);

    // A new query drops the answer; Shift+Enter searches again, also under 3 words.
    await search(page, "anmachen");
    await expect(group).toHaveCount(0);
    await field(page).press("Shift+Enter");
    await expect(group.getByRole("option").first()).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { aiPrompts: number }).aiPrompts)).toBe(
      2,
    );

    // Enter on a KI hit opens the word.
    await field(page).press("Enter");
    await expect(page).toHaveURL(/\/wort\/[^/?]+$/);
  });
});

// KI row states that the plain mock never reaches: download offer, running with progress, error (SPEC §21.4).
test.describe("quick search, meaning search states", () => {
  test.use({ viewport: { height: 900, width: 1280 } });
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "LanguageModel is mocked in chromium only",
  );

  /** A LanguageModel whose download waits for `window.releaseKi()` and whose prompt can fail. */
  const mockStates = ({ availability, fail }: { availability: string; fail: boolean }) => {
    const w = window as unknown as { LanguageModel: unknown; releaseKi: () => void };
    const session = {
      clone: async () => session,
      destroy() {},
      prompt: async (text: string) => {
        if (fail) throw new Error("model gone");
        const candidates = JSON.parse(text.split("als JSON: ")[1]!) as { slug: string }[];
        return JSON.stringify({ slugs: candidates.slice(0, 2).map((c) => c.slug) });
      },
    };
    w.LanguageModel = {
      availability: async () => availability,
      create: async (o: { monitor?: (m: EventTarget) => void }) => {
        if (availability === "downloadable") {
          const target = new EventTarget();
          o.monitor?.(target);
          target.dispatchEvent(Object.assign(new Event("downloadprogress"), { loaded: 0.4 }));
          await new Promise<void>((r) => (w.releaseKi = r));
        }
        return session;
      },
    };
  };
  const KI = "sich jemandem nähern";
  const ki = (page: Page) =>
    dialog(page).getByRole("option", { name: /Nach Bedeutung suchen|KI-Modell|Ick such|jeklappt/ });

  test("offer, download question, running with progress, done: axe and 13px", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(mockStates, { availability: "downloadable", fail: false });
    await visit(page);
    await openDialog(page);
    await search(page, KI);
    await expect(ki(page)).toContainText("Nach Bedeutung suchen");
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);

    await field(page).press("Enter");
    await expect(ki(page)).toContainText("Einmal dit KI-Modell laden?");
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);

    await field(page).press("Enter");
    await expect(ki(page)).toContainText("Chrome lädt einmalig sein KI-Modell … 40 %");
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);

    await page.evaluate(() => (window as unknown as { releaseKi: () => void }).releaseKi());
    await expect(dialog(page).getByRole("group", { name: "Nach Bedeutung" })).toBeVisible();
    expect(await axe(page)).toEqual([]);
  });

  test("a failing model shows the error row, which is accessible and retries", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(mockStates, { availability: "available", fail: true });
    await visit(page);
    await openDialog(page);
    await search(page, KI);
    await field(page).press("Enter");
    await expect(ki(page)).toContainText("Hat nich jeklappt. Nochmal versuchen");
    expect(await axe(page)).toEqual([]);
    expect(await smallText(page)).toEqual([]);
    await field(page).press("Enter");
    await expect(ki(page)).toContainText("Hat nich jeklappt");
  });
});
