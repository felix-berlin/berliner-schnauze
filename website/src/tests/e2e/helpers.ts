import type { Page } from "@playwright/test";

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
