import { test, expect, type Page } from "@playwright/test";

// Word page v22 (docs wortseite-v22 SPEC §9-§11, §13, §20) against the e2e seed: `abjang` is the full word (voices,
// Form und Klang rows, topics, poll votes), `wa` the minimal one (empty sections). Runs on a built server.
test.use({ serviceWorkers: "block" });

const FULL = "/wort/abjang";
const EMPTY = "/wort/wa";

const open = async (page: Page, path: string, width: number) => {
  await page.setViewportSize({ height: 900, width });
  await page.goto(path);
  // The sidebar and the head are islands: wait until they are interactive.
  await expect(
    page.locator(".c-word-toc").locator("xpath=ancestor::astro-island[@ssr]"),
  ).toHaveCount(0);
};

const scrollTo = (page: Page, top: number) =>
  page.evaluate((y) => window.scrollTo({ behavior: "instant", top: y }), top);

for (const dark of [false, true]) {
  test.describe(`${dark ? "dark" : "light"} theme`, () => {
    test.beforeEach(async ({ page }) => {
      if (dark) await page.emulateMedia({ colorScheme: "dark" });
    });

    test("desktop 1280: sidebar marks the section, Wort-Ausweis after the head, sticky rail", async ({
      page,
    }) => {
      await open(page, FULL, 1280);
      const toc = page.locator(".c-word-toc");
      const nav = toc.getByRole("navigation", { name: "Auf dieser Seite" });
      await expect(toc.getByTestId("word-badge")).toHaveCount(0);
      await expect(toc.getByRole("button", { name: "Teilen" })).toBeVisible();
      await expect(toc.getByRole("button", { name: "Zitieren" })).toBeVisible();
      await expect(toc.getByText("Fehler melden")).toHaveCount(0);

      await nav.getByRole("link", { name: "Wissenswertes" }).click();
      await expect(nav.locator('a[aria-current="true"]')).toContainText("Wissenswertes");
      const badge = toc.getByTestId("word-badge");
      await expect(badge).toBeVisible();
      await expect(badge.getByRole("link", { name: /Abjang/ })).toHaveAttribute(
        "href",
        "#bedeutung",
      );
      await expect(badge.getByText(/jesagt \d+\s+%/)).toBeVisible();

      // The rail heading of a long section stays at the top while its content scrolls (SPEC §3.1).
      const heading = page.getByRole("heading", { level: 2, name: "Verwandte Wörter" });
      const section = page.locator("#verwandt");
      const start = await section.evaluate((el) => el.getBoundingClientRect().top + scrollY);
      await scrollTo(page, start + 200);
      await expect
        .poll(() => heading.evaluate((el) => Math.round(el.getBoundingClientRect().top)))
        .toBeLessThan(40);

      // Zitieren in the sidebar opens the citing panel of the page end.
      await toc.getByRole("button", { name: "Zitieren" }).click();
      await expect(page.getByRole("region", { name: "Zitieren" })).toBeVisible();
      // The page end shows the reactions only: Teilen and ⋮ live in the sidebar (SPEC §8).
      await expect(
        page.locator("main .c-word-actions").getByRole("button", { exact: true, name: "Mehr" }),
      ).toBeHidden();
      await expect(page.getByText("War ditt hilfreich?")).toBeVisible();
      await expect(page.getByText("Steht in")).toBeVisible();
    });

    test("desktop 1280: exactly two pills remain, the thumbs (SPEC §14, §15, §20)", async ({
      page,
    }) => {
      await open(page, FULL, 1280);
      // A pill: a box with a name (text or aria-label; the Morse dashes and the sidebar's section stroke are decoration)
      // with border-radius >= height / 2, wider than tall (a round play button is the audio sign, not a pill) and a
      // visible rim or fill.
      const pills = await page.locator("main").evaluate((main) => {
        const visible = (c: string) => c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c);
        return [...main.querySelectorAll<HTMLElement>("*")]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            if (box.height === 0 || el.checkVisibility({ visibilityProperty: true }) === false)
              return false;
            if (
              el.closest('[aria-hidden="true"]') ||
              !(el.getAttribute("aria-label") || el.textContent?.trim())
            )
              return false;
            const css = getComputedStyle(el);
            const radius = parseFloat(css.borderTopLeftRadius);
            const rim =
              parseFloat(css.borderTopWidth) > 0 &&
              css.borderTopStyle !== "none" &&
              visible(css.borderTopColor);
            return (
              radius >= box.height / 2 &&
              box.width > box.height + 1 &&
              (rim || visible(css.backgroundColor))
            );
          })
          .map((el) => {
            const { height, width } = el.getBoundingClientRect();
            const name = el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 30);
            return `${el.tagName.toLowerCase()}.${el.className} (${el.parentElement?.className}) ${Math.round(width)}x${Math.round(height)} ${name}`;
          });
      });
      expect(pills).toHaveLength(2);
      expect(pills.join(" ")).toMatch(/Daumen hoch.*Daumen runter|Daumen runter.*Daumen hoch/);
    });

    test("desktop 1280: short screens can scroll the sidebar and open Mehr beside its button", async ({
      page,
    }) => {
      await open(page, FULL, 1280);
      await page.setViewportSize({ height: 768, width: 1280 });
      const toc = page.locator(".o-word-v18 > .toc");
      await expect
        .poll(() => toc.evaluate((el) => el.getBoundingClientRect().bottom))
        .toBeLessThanOrEqual(768);
      expect(await toc.evaluate((el) => el.scrollHeight)).toBeGreaterThan(
        await toc.evaluate((el) => el.clientHeight),
      );

      const menuButton = page.locator('.c-word-toc [data-word-action="menu"]');
      await menuButton.click();
      const menu = page.getByRole("menu", { exact: true, name: "Mehr" });
      await expect(menu.getByRole("menuitem", { name: /Link kopieren/ })).toBeVisible();
      const menuBox = await menu.boundingBox();
      expect(menuBox).not.toBeNull();
      expect(menuBox!.x).toBeGreaterThanOrEqual(0);
      expect(menuBox!.y).toBeGreaterThanOrEqual(0);
      expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(1280);
      expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(768);
    });

    test("desktop 1280: long words do not add horizontal scroll to the sidebar", async ({
      page,
    }) => {
      await open(page, "/wort/rinnsteinschwalbenbeobachtungsposten", 1280);
      await scrollTo(page, 600);
      const toc = page.locator(".o-word-v18 > .toc");
      const badge = toc.getByTestId("word-badge");
      await expect(badge).toBeVisible();
      // scrollWidth still counts clipped symbols: assert the clip instead (no horizontal scroll, bar inside the badge).
      const [tocOverflowX, badgeWidth, morseOverflow] = await Promise.all([
        toc.evaluate((el) => getComputedStyle(el).overflowX),
        badge.evaluate((el) => el.getBoundingClientRect().width),
        badge.locator(".morse").evaluate((el) => el.getBoundingClientRect().width),
      ]);
      // Other engines compute clip to hidden next to overflow-y: auto; both mean no horizontal scrolling.
      expect(["clip", "hidden"]).toContain(tocOverflowX);
      expect(morseOverflow).toBeLessThanOrEqual(badgeWidth);
    });

    test("desktop 1280: empty sections say fehlt and the gaps open their form", async ({
      page,
    }) => {
      await open(page, EMPTY, 1280);
      const toc = page.locator(".c-word-toc");
      await expect(toc.getByRole("link", { name: /Beispiele/ })).toContainText("fehlt");
      const gaps = toc.getByText("Hier fehlt noch wat").locator("..");
      await gaps.getByRole("link", { name: /Wissenswertes ergänzen/ }).click();
      await expect(page.locator("#contribute-fact")).toBeVisible();
      await expect(page.locator("#wissenswertes")).toBeInViewport();
    });

    test("tablet 834: text tabs without pills, orange line, 44px targets, figures in one row", async ({
      page,
    }) => {
      await open(page, FULL, 834);
      const nav = page.locator(".c-word-toc").getByRole("navigation", { name: "Auf dieser Seite" });
      const tabs = nav.getByRole("link");
      await expect(tabs.first()).toBeVisible();
      for (const tab of await tabs.all()) {
        const box = await tab.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(43.5);
        const look = await tab.evaluate((el) => {
          const s = getComputedStyle(el);
          return { bg: s.backgroundColor, border: s.borderTopWidth };
        });
        expect(look).toEqual({ bg: "rgba(0, 0, 0, 0)", border: "0px" });
      }
      await page.locator("#jeschichten").scrollIntoViewIfNeeded();
      await nav.getByRole("link", { name: /Jeschichten/ }).click();
      const active = nav.locator('a[aria-current="true"]');
      await expect(active).toContainText("Jeschichten");
      expect(await active.evaluate((el) => getComputedStyle(el).fontWeight)).toBe("700");
      expect(await active.evaluate((el) => getComputedStyle(el).boxShadow)).toContain("inset");

      // Every "+ Ergänzen" and the page end buttons are 44px.
      for (const button of await page.getByRole("button", { name: /Ergänzen/ }).all()) {
        if (!(await button.isVisible())) continue;
        expect((await button.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(43.5);
      }
      await expect(page.getByRole("button", { exact: true, name: "Mehr" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Teilen" }).last()).toBeVisible();

      const figures = page.locator("#zahlen dl > div");
      await expect(figures).toHaveCount(4);
      const tops = await figures.evaluateAll((els) =>
        els.map((el) => Math.round(el.getBoundingClientRect().top)),
      );
      expect(new Set(tops).size).toBe(1);
    });

    test("tablet 768 (iPad portrait): the tab bar is there and stays on top while scrolling", async ({
      page,
    }) => {
      await open(page, FULL, 768);
      const toc = page.locator(".o-word-v18 > .toc");
      await expect(toc.getByRole("link", { name: /Beispiele/ })).toBeVisible();
      await scrollTo(page, 1500);
      await expect
        .poll(() => toc.evaluate((el) => Math.round(el.getBoundingClientRect().top)))
        .toBe(0);
    });

    test("mobile 390: heading and + Ergänzen in one row, one Form und Klang fold, share at the end", async ({
      page,
    }) => {
      await open(page, FULL, 390);
      const heading = page.getByRole("heading", { level: 2, name: "Beispiele" });
      const add = page
        .locator("#beispiele")
        .getByRole("button", { name: /Ergänzen/ })
        .first();
      const [h, a] = await Promise.all([heading.boundingBox(), add.boundingBox()]);
      expect(
        Math.abs((h?.y ?? 0) + (h?.height ?? 0) / 2 - ((a?.y ?? 0) + (a?.height ?? 0) / 2)),
      ).toBeLessThan(12);
      expect(a?.x ?? 0).toBeGreaterThan(h?.x ?? 0);

      const folds = page.locator("#analyse summary");
      await expect(folds).toHaveCount(1);
      await expect(folds).toHaveText("Form und Klang");
      await expect(page.locator(".c-word-toc")).toBeHidden();

      await page.getByText("War ditt hilfreich?").scrollIntoViewIfNeeded();
      await expect(page.getByRole("button", { name: "Teilen" })).toBeVisible();
      await expect(page.getByRole("button", { exact: true, name: "Mehr" })).toBeVisible();
    });
  });
}

test.describe("Morse underline (SPEC §13)", () => {
  test("shows the tooltip on hover", async ({ page }) => {
    if (!(await page.evaluate(() => matchMedia("(hover: hover)").matches))) test.skip();
    await open(page, FULL, 1280);
    await underline(page).hover();
    await expect(underline(page).getByText("„Abjang“ in Morsezeichen")).toBeVisible();
  });

  test("keeps looping until the pronunciation duration is known", async ({ page }) => {
    // A playback that never reports progress: do not freeze on its first symbol while duration is unknown.
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () => Promise.resolve();
    });
    await open(page, FULL, 1280);
    await expect(page.locator("h1").locator("xpath=ancestor::astro-island[@ssr]")).toHaveCount(0);
    await expect(underline(page)).not.toHaveAttribute("data-state", "run");
    await page.locator("h1").locator("..").getByRole("button", { name: "Abjang anhören" }).click();
    await expect(underline(page)).toHaveAttribute("data-loop", "");
    await expect(underline(page)).not.toHaveAttribute("data-state", "run");
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("does not animate", async ({ page }) => {
      await open(page, FULL, 1280);
      await page.waitForTimeout(1500); // the loop would start after 1.2 s
      const running = await underline(page).evaluate(
        (el) => el.getAnimations({ subtree: true }).length,
      );
      expect(running).toBe(0);
    });
  });
});

test.describe("Morse underline on touch", () => {
  test.skip(
    ({ browserName }) => browserName === "firefox",
    "Playwright Firefox does not support isMobile",
  );
  test.use({ hasTouch: true, isMobile: true });

  test("has no tooltip", async ({ page }) => {
    await open(page, FULL, 390);
    await expect(underline(page)).toBeAttached();
    await expect(page.getByText("„Abjang“ in Morsezeichen")).toHaveCount(0);
  });
});

function underline(page: Page) {
  return page.locator("h1 .c-morse-underline");
}
