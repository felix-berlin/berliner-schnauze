import AxeBuilder from "@axe-core/playwright";
import { type Page, type TestInfo, expect, test } from "@playwright/test";

/**
 * Closes toasts whenever one blocks an action, also after reloads and navigations.
 * Unsupported browsers (e.g. Playwright's iOS 15 WebKit) get a persistent
 * "browser outdated" toast that covers the header and intercepts clicks.
 */
export const dismissToasts = async (page: Page): Promise<void> => {
  const closeButtons = page.getByRole("button", { name: "Benachrichtigung schließen" });
  // noWaitAfter: by default Playwright waits after the handler until `.first()` is hidden, which a
  // toast appearing meanwhile ("offline ready" ~1.5 s after load) never lets happen. Without the wait
  // the handler simply runs again before the next action. All toasts go in one DOM call.
  await page.addLocatorHandler(
    closeButtons.first(),
    () => closeButtons.evaluateAll((buttons) => buttons.forEach((b) => (b as HTMLElement).click())),
    { noWaitAfter: true, times: 20 },
  );
};

/** Chrome's Prompt API, mocked: the model is there and picks the first two candidates. */
export const mockLanguageModel = () => {
  const w = window as unknown as { LanguageModel: unknown; aiPrompts: number };
  w.aiPrompts = 0;
  const session = {
    clone: async () => session,
    destroy() {},
    prompt: async (text: string) => {
      w.aiPrompts++;
      const candidates = JSON.parse(text.split("als JSON: ")[1]!) as { slug: string }[];
      return JSON.stringify({ slugs: candidates.slice(0, 2).map((c) => c.slug) });
    },
  };
  w.LanguageModel = { availability: async () => "available", create: async () => session };
};

/** Turnstile without Cloudflare: the widget hands out a token right away. */
export const stubTurnstile = (page: Page) =>
  page.addInitScript(() => {
    (window as unknown as { turnstile: object }).turnstile = {
      render: (_el: string, o: { callback: (t: string) => void }) => {
        setTimeout(() => o.callback("test-token"), 0);
        return "w1";
      },
      reset: () => {},
    };
  });

/** Waits until no island is left unhydrated; the failure message names the pending ones. */
const readyIslands = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll("astro-island[ssr]")].map((i) =>
          i.getAttribute("component-url"),
        ),
      ),
    )
    .toEqual([]);

/** Brings every pending client:visible island into view so it hydrates (stepwise scrolling misses observers in WebKit). */
export const hydrateIslands = async (page: Page): Promise<void> => {
  await page.evaluate(async () => {
    for (const island of document.querySelectorAll("astro-island[ssr]")) {
      (island.firstElementChild ?? island).scrollIntoView({ behavior: "instant", block: "center" });
      // Stay until it hydrated: an observer callback that arrives after scrolling on never fires again. Up to 10 s: on a
      // busy runner WebKit takes over 3 s for that callback right after the page has loaded.
      for (let i = 0; i < 200 && island.hasAttribute("ssr"); i++)
        // oxlint-disable-next-line no-await-in-loop -- one island after another
        await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo({ behavior: "instant", top: 0 });
  });
  await readyIslands(page);
};

/** Axe findings inside `include` (the whole page without it), one readable line per rule. */
export const axeViolations = async (page: Page, ...include: string[]): Promise<string[]> => {
  const builder = new AxeBuilder({ page });
  for (const selector of include) builder.include(selector);
  const { violations } = await builder.analyze();
  return violations.map(
    (v) =>
      `${v.id}: ${v.nodes.map((n) => `${n.target.join(" ")} (${n.failureSummary})`).join(" | ")}`,
  );
};

export const skipMobileAxe = (testInfo: TestInfo) =>
  test.skip(
    testInfo.project.name.startsWith("Mobile"),
    "axe sets its own viewport: the desktop project of the same engine covers it",
  );

/** Named elements inside main drawn as pills, as "parent class > tag.class name". */
export const pillsIn = (page: Page): Promise<string[]> =>
  // A pill: a box with a name (text or aria-label; the Morse dashes and the sidebar's section stroke are decoration)
  // with border-radius >= height / 2, wider than tall (a round play button is the audio sign, not a pill) and a
  // visible rim or fill.
  page.locator("main").evaluate((main) => {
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
        const rim =
          parseFloat(css.borderTopWidth) > 0 &&
          css.borderTopStyle !== "none" &&
          visible(css.borderTopColor);
        return (
          parseFloat(css.borderTopLeftRadius) >= box.height / 2 &&
          box.width > box.height + 1 &&
          (rim || visible(css.backgroundColor))
        );
      })
      .map((el) => {
        const name = el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 30);
        return `${el.parentElement?.className} > ${el.tagName.toLowerCase()}.${el.className} ${name}`;
      });
  });
