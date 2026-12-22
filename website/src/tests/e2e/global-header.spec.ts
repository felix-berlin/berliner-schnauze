import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";

import { dismissToasts } from "./helpers";

const menuButton = (page: Page) =>
  page.getByRole("banner").getByRole("button", { exact: true, name: "Menü" });

test.describe("Header", () => {
  test("Logo-Link führt zur Startseite", async ({ page }) => {
    await page.goto("/wort/anmachen");
    await dismissToasts(page);

    await page.getByRole("banner").getByRole("link", { name: "Berliner Schnauze" }).click();

    await expect(page).toHaveURL(/\/$/, { timeout: 15_000 });
  });

  test("Farbschema im Menü bleibt nach Reload erhalten und lässt sich zurücknehmen", async ({
    page,
  }) => {
    await page.goto("/");
    await dismissToasts(page);
    const html = page.locator("html");
    const pickMode = async (name: string) => {
      await menuButton(page).click();
      await page.getByTitle(name, { exact: true }).click();
      await expect(page.getByRole("radio", { name })).toBeChecked();
      await page.keyboard.press("Escape");
    };

    await pickMode("Dunkel");
    await expect(html).toHaveClass(/(^|\s)dark(\s|$)/);
    expect(await page.evaluate(() => localStorage.getItem("darkMode"))).toBe("true");

    await page.reload();
    await expect(html).toHaveClass(/(^|\s)dark(\s|$)/);

    await pickMode("Hell");
    await expect(html).not.toHaveClass(/(^|\s)dark(\s|$)/);
    expect(await page.evaluate(() => localStorage.getItem("darkMode"))).toBe("false");
  });

  test("Menü zeigt die Navigation und schließt mit Escape", async ({ page }) => {
    await page.goto("/");
    await dismissToasts(page);

    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    // Full width, directly under the header.
    const sheet = (await panel(page).boundingBox())!;
    expect(sheet.x).toBe(0);
    expect(Math.abs(sheet.y - (await headerBottom(page)))).toBeLessThanOrEqual(1);
    for (const [name, href] of [
      [/Berliner oder nich/, "/games/berliner-oder-nicht"],
      ["Magazin", "/magazin"],
      ["Wort vorschlagen", "/wort-vorschlagen"],
      ["Wort Index", "/wort"],
      ["Einstellungen", "/settings"],
      ["Was ist neu?", "/changelog"],
    ] as const) {
      await expect(panel(page).getByRole("link", { name })).toHaveAttribute("href", href);
    }

    await page.keyboard.press("Escape");

    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("Menü-Link navigiert und schließt das Menü", async ({ page }) => {
    await page.goto("/");
    await dismissToasts(page);

    await menuButton(page).click();
    await panel(page)
      .getByRole("link", { name: /Wort.Index/ })
      .click();

    await expect(page).toHaveURL(/\/wort$/, { timeout: 15_000 });
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  });
});

const panel = (page: Page) => page.locator("#dropdown-main-menu");
const header = (page: Page) => page.locator(".o-header");
const headerBottom = async (page: Page) => {
  const box = (await header(page).boundingBox())!;
  return box.y + box.height;
};
const headerHeight = async (page: Page) => (await header(page).boundingBox())!.height;
const scrollBy = (page: Page, y: number) =>
  page.evaluate((dy) => window.scrollBy({ behavior: "instant", top: dy }), y);

/** Opens the menu once the island is hydrated. */
const openMenu = async (page: Page) => {
  await expect(page.locator("astro-island[ssr]:has(.c-header-control)")).toHaveCount(0);
  await menuButton(page).click();
  await expect(panel(page).getByRole("navigation", { name: "Hauptmenü" })).toBeVisible();
};

test.describe("Hauptmenü", () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
  });

  test("Escape schließt und gibt den Fokus an „Menü“ zurück", async ({ page }) => {
    await page.goto("/magazin");
    await openMenu(page);
    await panel(page).getByRole("link", { exact: true, name: "A" }).focus();

    await page.keyboard.press("Escape");

    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(menuButton(page)).toBeFocused();
  });

  test("Klick neben das Menü und auf „Menü“ schließt", async ({ page }) => {
    await page.setViewportSize({ height: 800, width: 1280 }); // below 808px the sheet fills the screen
    await page.goto("/magazin");
    await openMenu(page);
    const box = (await panel(page).boundingBox())!;

    // On the dimmed backdrop below the sheet.
    await page.mouse.click(20, box.y + box.height + 20);
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");

    await openMenu(page);
    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("Zurück im Browser schließt das Menü", async ({ page }) => {
    await page.goto("/magazin");
    await openMenu(page);
    await panel(page).getByRole("link", { name: "Projekt unterstützen" }).click();
    await expect(page).toHaveURL(/\/unterstuetzen$/);
    await openMenu(page);

    await page.goBack();

    await expect(page).toHaveURL(/\/magazin$/);
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  });

  test("„App installieren“ ist eine Textzeile, sobald der Browser es kann", async ({ page }) => {
    await page.goto("/magazin");
    await openMenu(page);
    await page.evaluate(() => window.dispatchEvent(new Event("beforeinstallprompt")));

    const row = panel(page).getByRole("button", { name: "App installieren" });
    await expect(row).toBeVisible();
    await expect(row).toHaveCSS("border-top-width", "0px");
    await expect(row).toHaveCSS("display", "flex");
  });

  test("Buchstabe auf /wort filtert und schließt das Menü", async ({ page }) => {
    await page.goto("/wort");
    await openMenu(page);

    await panel(page).getByRole("link", { exact: true, name: "A" }).click();

    await expect(page).toHaveURL(/\/wort\?buchstabe=a$/);
    await expect(
      page.getByRole("main").getByRole("button", { name: /^Filter entfernen: Buchstabe a$/i }),
    ).toBeVisible();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("Alphabet ist eine Tab-Station mit Pfeiltasten", async ({ page }) => {
    await page.goto("/magazin");
    await openMenu(page);
    const letter = (name: string) => panel(page).getByRole("link", { exact: true, name });

    await letter("A").focus();
    await page.keyboard.press("ArrowRight");
    await expect(letter("B")).toBeFocused();
    await page.keyboard.press("End");
    await expect(letter("Z")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(panel(page).getByRole("link", { name: /Wort.Index/ })).toBeFocused();
  });

  test("„/“ tauscht Menü gegen Suche, die Seite scrollt danach wieder", async ({ page }) => {
    await page.goto("/magazin");
    await expect(page.locator("astro-island[ssr]:has(.c-searchbar)")).toHaveCount(0);
    await openMenu(page);
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");

    await page.keyboard.press("/");
    await expect(page.getByRole("dialog", { name: "Schnellsuche" })).toBeVisible();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("Escape");
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  });

  // 640 × 400 CSS pixels is what 200% zoom leaves of 1280 × 800.
  for (const [width, height] of [
    [1280, 480],
    [640, 400],
  ] as const)
    test(`bei ${width} × ${height} ist alles erreichbar, die Seite dahinter steht`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, "needs a mouse wheel (not supported in mobile WebKit)");
      await page.setViewportSize({ height, width });
      await page.goto("/magazin");
      await openMenu(page);

      const box = (await panel(page).boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
      await panel(page).getByRole("radio", { name: "Dunkel" }).focus();
      await expect(panel(page).getByTitle("Dunkel")).toBeInViewport();
      await page.mouse.move(width / 2, height / 2);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(300); // nothing to wait for: the page must stay where it is
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });

  for (const width of [320, 390, 834, 1280])
    test(`kein waagerechtes Scrollen bei ${width}px, offen und zu`, async ({ page }) => {
      await page.setViewportSize({ height: 640, width });
      await page.goto("/magazin");
      const overflow = () =>
        page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(await overflow()).toBeLessThanOrEqual(0);
      await openMenu(page);
      expect(await overflow()).toBeLessThanOrEqual(0);
      expect(await panel(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });
});

test.describe("Header beim Scrollen", () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
  });

  test("weg beim Runterscrollen, sofort da beim Hochscrollen", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await expect(header(page)).toBeInViewport();

    await scrollBy(page, 600);
    await expect(header(page)).not.toBeInViewport();
    await scrollBy(page, -10);
    await expect(header(page)).toBeInViewport();
  });

  test("blendet auch nach einer Client-Navigation aus", async ({ page }) => {
    await page.goto("/magazin");
    await header(page).evaluate((el) => el.setAttribute("data-marker", "same element"));
    await openMenu(page);
    // The header shows itself on astro:page-load, which comes after the URL change: scroll only then.
    const loaded = page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          document.addEventListener("astro:page-load", () => resolve(), { once: true }),
        ),
    );
    await panel(page).getByRole("link", { name: "Projekt unterstützen" }).click();
    await expect(page).toHaveURL(/\/unterstuetzen$/);
    await expect(header(page)).toHaveAttribute("data-marker", "same element");
    await loaded;

    await scrollBy(page, 600);
    await expect(header(page)).not.toBeInViewport();
  });

  test("Tastaturfokus holt ihn zurück", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await scrollBy(page, 600);
    await expect(header(page)).not.toBeInViewport();

    await page
      .getByRole("banner")
      .getByRole("link", { name: "Berliner Schnauze" })
      .evaluate((el) =>
        (el as HTMLElement).focus({ focusVisible: true, preventScroll: true } as never),
      );
    await expect(header(page)).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(600);

    // Held while the focus stays inside.
    await scrollBy(page, 200);
    await expect(header(page)).toBeInViewport();
  });

  test("bleibt stehen, solange die Schnellsuche offen war und den Fokus zurückgab", async ({
    page,
  }) => {
    await page.goto("/unterstuetzen");
    await expect(page.locator("astro-island[ssr]:has(.c-searchbar)")).toHaveCount(0);
    await page.keyboard.press("/");
    await expect(page.getByRole("dialog", { name: "Schnellsuche" })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");

    await scrollBy(page, 600);
    await expect(header(page)).toBeInViewport();
  });

  test("ein Mausklick auf Suche und Schließen hält ihn nicht fest", async ({ page }) => {
    await page.setViewportSize({ height: 800, width: 1280 }); // a scrim to click beside the box
    await page.goto("/unterstuetzen");
    await expect(page.locator("astro-island[ssr]:has(.c-searchbar)")).toHaveCount(0);
    await page.getByRole("banner").getByRole("button", { name: "Wort suchen" }).click();
    const search = page.getByRole("dialog", { name: "Schnellsuche" });
    await expect(search).toBeVisible();
    await page.mouse.click(20, 700);
    await expect(search).toBeHidden();

    await scrollBy(page, 600);
    await expect(header(page)).not.toBeInViewport();
  });

  test("bleibt bei offenem Menü stehen", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await openMenu(page);
    // The page is locked for the user; a script (or a jump) may still move it.
    await scrollBy(page, 600);
    await expect(header(page)).toBeInViewport();
  });

  test("der Suchknopf schließt das Menü und öffnet die Suche", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await expect(page.locator("astro-island[ssr]:has(.c-searchbar)")).toHaveCount(0);
    await openMenu(page);
    await page.getByRole("banner").getByRole("button", { name: "Wort suchen" }).click();
    await expect(page.getByRole("dialog", { name: "Schnellsuche" })).toBeVisible();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  });

  for (const { width, rail } of [
    { rail: false, width: 834 },
    { rail: true, width: 1280 },
  ]) {
    test(`Wortseite ${width}px: Verzeichnis rückt mit dem Header`, async ({ page }) => {
      await page.setViewportSize({ height: 800, width });
      await page.goto("/wort/abjang");
      const toc = page.locator(".o-word-v18 > .toc");
      const top = async () => (await toc.boundingBox())!.y;
      const gap = rail ? 16 : 0;

      await scrollBy(page, 900);
      await expect(header(page)).not.toBeInViewport();
      await expect.poll(top).toBeCloseTo(gap, 0);

      await scrollBy(page, -20);
      await expect(header(page)).toBeInViewport();
      await expect.poll(top).toBeCloseTo((await headerHeight(page)) + gap, 0);
      // The rail ends inside the window in both states, so its last entry is reachable.
      // The poll above settled the transition: the rail ends inside the window, so its last entry is reachable.
      if (rail) expect((await top()) + (await toc.boundingBox())!.height).toBeLessThanOrEqual(800);
    });
  }
});

for (const scheme of ["light", "dark"] as const) {
  for (const width of [390, 834, 1280]) {
    test(`Header und Menü ohne axe-Befund (${scheme}, ${width}px)`, async ({ page }) => {
      await dismissToasts(page);
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.setViewportSize({ height: 800, width });
      await page.goto("/magazin");
      const scan = async () =>
        (await new AxeBuilder({ page }).include(".o-header").analyze()).violations;

      expect(await scan()).toEqual([]);
      await openMenu(page);
      expect(await scan()).toEqual([]);
    });
  }
}

test.describe("Header: Aufbau und Markierung", () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
  });

  const marked = (page: Page) => page.getByRole("banner").locator(".js-header-link[aria-current]");

  test("Direktlinks ab 1024px mit „Spiel“, darunter keine", async ({ page }) => {
    await page.setViewportSize({ height: 800, width: 1280 });
    await page.goto("/magazin");
    const nav = page.getByRole("navigation", { name: "Hauptnavigation" });
    await expect(nav.getByRole("link", { name: "Spiel" })).toBeVisible();
    await page.setViewportSize({ height: 800, width: 834 });
    await expect(nav).toBeHidden();
  });

  test("Markierung auf Unterseiten und nach Client-Navigation, nicht bei /wort-vorschlagen", async ({
    page,
  }) => {
    await page.setViewportSize({ height: 800, width: 1280 });
    await page.goto("/wort/anmachen");
    await expect(marked(page)).toHaveAttribute("href", "/wort");
    await expect(marked(page)).toHaveAttribute("aria-current", "true");

    await page.getByRole("banner").getByRole("link", { name: "Magazin" }).click();
    await expect(marked(page)).toHaveAttribute("href", "/magazin");
    await expect(marked(page)).toHaveAttribute("aria-current", "page");

    await page.goto("/wort-vorschlagen");
    await expect(marked(page)).toHaveCount(0);
  });

  test("„Wort vorschlagen“ im Menü führt auf die Seite, nicht ins Modal", async ({ page }) => {
    await page.goto("/magazin");
    await openMenu(page);

    await panel(page).getByRole("link", { name: "Wort vorschlagen" }).click();

    await expect(page).toHaveURL(/\/wort-vorschlagen$/);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("reduzierte Bewegung: keine Übergänge", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ height: 800, width: 1280 });
    await page.goto("/wort/abjang");
    const seconds = (selector: string) =>
      page.locator(selector).evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(await seconds(".o-header")).toBeLessThan(0.001);
    expect(await seconds(".o-word-v18 > .toc")).toBeLessThan(0.001);
  });

  for (const width of [390, 834, 1280]) {
    test(`Sprungziele auf der Wortseite liegen frei (${width}px)`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ height: 800, width });
      // Jumping up shows the header: the target must clear it (and the tab bar).
      await page.goto("/wort/abjang#analyse");
      await page.waitForLoadState("load");
      // The jump from the URL can land late in WebKit: let it happen first, or it overrides the next one.
      await expect(page.locator("#analyse")).toBeInViewport();
      await page.evaluate(() => document.querySelector("#bedeutung")!.scrollIntoView());
      await expect(header(page)).toBeInViewport();
      // How far the target sits below what covers the top; negative while the jump is still running.
      const clearance = async () => {
        const top = (await page.locator("#bedeutung").boundingBox())!.y;
        const bar =
          width === 834 ? (await page.locator(".o-word-v18 > .toc").boundingBox())! : null;
        return top - (bar ? bar.y + bar.height : await headerBottom(page));
      };
      await expect.poll(clearance).toBeGreaterThanOrEqual(0);
    });
  }

  for (const path of ["/datenschutz", "/themen/essen-trinken"]) {
    test(`Sprungziele auf ${path} liegen unter dem Header frei`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      // Every in-page target: jumping up to it shows the header, which must not cover it.
      const ids = await page
        .locator('main a[href^="#"]')
        .evaluateAll((links) => [...new Set(links.map((l) => l.getAttribute("href")!.slice(1)))]);
      const covered: string[] = [];
      let checked = 0;
      for (const id of ids.filter(Boolean).reverse()) {
        const gap = await page.evaluate(async (target) => {
          const el = document.getElementById(target);
          if (!el || el.getClientRects().length === 0) return null;
          el.scrollIntoView();
          await new Promise((done) => setTimeout(done, 100));
          const header = document.querySelector(".o-header")!.getBoundingClientRect();
          return el.getBoundingClientRect().top - Math.max(0, header.bottom);
        }, id);
        if (gap !== null) checked += 1;
        if (gap !== null && gap < -1) covered.push(`${id}: ${gap}`);
      }
      expect(checked).toBeGreaterThan(0);
      expect(covered).toEqual([]);
    });
  }

  test("Themenseite: der angesprungene Buchstabe ist der markierte", async ({ page }) => {
    await page.setViewportSize({ height: 500, width: 1280 });
    const links = page.locator(".abc a[data-letter]:visible");
    // The first seeded theme with two letters or more.
    for (const slug of [
      "alltag-wohnen",
      "essen-trinken",
      "bewegung-gehen",
      "berlin-orte",
      "tiere-natur",
    ]) {
      await page.goto(`/themen/${slug}`);
      if ((await links.count()) > 1) break;
    }
    expect(await links.count()).toBeGreaterThan(1);
    const last = links.last();
    const letter = (await last.getAttribute("data-letter"))!;

    await last.click();
    // The click marks the letter itself: wait for the jump to settle and the scroll spy to have its say.
    await expect
      .poll(async () => {
        const before = await page.evaluate(() => window.scrollY);
        await page.waitForTimeout(200);
        return before > 0 && before === (await page.evaluate(() => window.scrollY));
      })
      .toBe(true);

    await expect(page.locator(`.abc a[data-letter="${letter}"]`).first()).toHaveAttribute(
      "aria-current",
      "location",
    );
  });
});
