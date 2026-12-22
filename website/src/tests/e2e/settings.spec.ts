import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { dismissToasts } from "./helpers";

const html = (page: Page) => page.locator("html");
const looks = (page: Page) => page.getByRole("group", { name: "Aussehen wählen" });
const reloadButton = (page: Page) => page.getByRole("button", { name: "Alles neu laden" });

/** Invented data for every row of „Was dieser Browser sich merkt“. */
const remember = (page: Page) =>
  page.addInitScript(() => {
    if (sessionStorage.getItem("filled")) return;
    sessionStorage.setItem("filled", "1");
    localStorage.setItem(
      "schnellsuche-verlauf",
      JSON.stringify(["jieper", "molle", "kieken", "x"]),
    );
    localStorage.setItem("bonStats:highScore", "7");
    localStorage.setItem(
      "vorschlag:profile",
      JSON.stringify({ email: "kim@example.org", name: "Kim Beispiel" }),
    );
    localStorage.setItem("bs-word-feedback-remember", "yes");
  });

const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).include("main").analyze()).violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
  );

test.describe("Einstellungen (/settings)", () => {
  for (const path of ["/settings", "/settings/cache", "/anki/danke"]) {
    test(`${path} is noindex with a single robots tag`, async ({ page }) => {
      await page.goto(path);
      const robots = page.locator('meta[name="robots"]');
      await expect(robots).toHaveCount(1);
      await expect(robots).toHaveAttribute("content", /^noindex\b.*noai, noimageai$/);
    });
  }

  for (const [path, title, crumbs] of [
    ["/settings", "Einstellungen", ["Start", "Einstellungen"]],
    ["/settings/cache", "Offline-Daten", ["Start", "Einstellungen", "Offline-Daten"]],
  ] as const) {
    test(`${path} renders its head and the noscript line on the server`, async ({
      page,
      request,
    }) => {
      const source = await (await request.get(path)).text();
      expect(source).toContain(`${title}</h1>`);
      expect(source).toContain("Zum Ändern braucht diese Seite JavaScript.");
      expect(source).not.toContain("Benachrichtigungen</h2>");
      await page.goto(path);
      await expect(page).toHaveTitle(new RegExp(`^${title}`));
      const nav = page.locator(".c-settings-page nav").first();
      for (const crumb of crumbs) await expect(nav).toContainText(crumb);
      await expect(nav).not.toContainText("Cache");
    });
  }

  test("shows the sections in order, without the notifications", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.locator("main").getByRole("heading", { level: 2 })).toHaveText([
      "Aussehen",
      "App und offline",
      "Besuche zählen",
      "Was dieser Browser sich merkt",
    ]);
    await expect(page.getByRole("link", { name: /Offline-Daten/ })).toHaveAttribute(
      "href",
      "/settings/cache",
    );
  });

  test("the chosen look survives a reload", async ({ page }) => {
    await page.goto("/settings");
    await looks(page).getByText("Dunkel").click();
    await expect(looks(page).getByRole("radio", { name: "Dunkel" })).toBeChecked();
    await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
    await page.reload();
    await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
    await expect(looks(page).getByRole("radio", { name: "Dunkel" })).toBeChecked();
    await looks(page).getByText("Hell").click();
    await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
  });

  test("the visit switch shows the same state as on /datenschutz", async ({ page }) => {
    const box = () => page.getByRole("switch", { name: "Meinen Besuch mitzählen" });
    await page.goto("/settings");
    await expect(box()).toBeChecked();
    await page.getByText("An. Schalte es hier aus").click(); // the text belongs to the label
    await expect(box()).not.toBeChecked();
    await page.goto("/datenschutz");
    await expect(box()).not.toBeChecked();
    await box().click();
    await page.goto("/settings");
    await expect(box()).toBeChecked();
  });

  test("deletes a row, moves the focus on and brings it back", async ({ page }) => {
    await remember(page);
    await page.goto("/settings");
    await expect(page.getByText("jieper, molle, kieken und 1 weitere")).toBeVisible();
    await page.getByRole("button", { name: "Suchverlauf löschen" }).click();
    await expect(page.getByText("jieper, molle")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Spielstand löschen" })).toBeFocused();
    await expect(page.getByText("Suchverlauf jelöscht").first()).toBeVisible();
    await page.getByRole("button", { name: "Rückgängig" }).click();
    await expect(page.locator('[data-area="history"]')).toBeFocused();
    await expect(page.getByText("jieper, molle, kieken und 1 weitere")).toBeVisible();
  });

  test("deletes waiting suggestions and queues them again", async ({ page }) => {
    // Nothing may leave the browser here: no captcha, no submit.
    await page.route(/challenges\.cloudflare\.com/, (route) => route.abort());
    await page.goto("/settings");
    await page.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open("vorschlag-queue", 1);
          open.onupgradeneeded = () =>
            open.result.createObjectStore("items", { autoIncrement: true, keyPath: "id" });
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const tx = open.result.transaction("items", "readwrite");
            for (const word of ["knorke", "schnafte"])
              tx.objectStore("items").add({ payload: { userName: "Kim Beispiel", word } });
            tx.oncomplete = () => {
              open.result.close();
              localStorage.removeItem("vorschlag:queue-empty");
              resolve();
            };
          };
        }),
    );
    await page.reload();
    const row = page.getByText("2 Vorschläge warten auf Verbindung, mit Name und E-Mail.");
    await expect(row).toBeVisible();
    await page.getByRole("button", { name: "Wartende Vorschläge löschen" }).click();
    await expect(row).toHaveCount(0);
    await page.getByRole("button", { name: "Rückgängig" }).click();
    await expect(row).toBeVisible();
    await page.reload();
    await expect(row).toBeVisible();
  });

  test("the suggestion form takes over the saved name and address", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: "Name und E-Mail eintragen" }).click();
    await expect(page.locator("#settings-name")).toBeFocused();
    await page.keyboard.type("Kim Beispiel");
    await page.locator("#settings-email").fill("kim@example");
    await page.keyboard.press("Enter");
    await expect(page.locator("main").getByRole("alert")).toContainText(
      "Die E-Mail-Adresse sieht nicht vollständig aus.",
    );
    expect(await violations(page)).toEqual([]);
    await page.locator("#settings-email").fill("kim@example.org");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Name und E-Mail ändern" })).toBeFocused();
    await page.goto("/wort-vorschlagen");
    const values = () =>
      page
        .locator("main input")
        .evaluateAll((all) => all.map((i) => (i as HTMLInputElement).value));
    await expect.poll(values).toEqual(expect.arrayContaining(["Kim Beispiel", "kim@example.org"]));
  });

  for (const colorScheme of ["light", "dark"] as const) {
    for (const path of ["/settings", "/settings/cache"]) {
      test(`${path} passes axe and fits 320px (${colorScheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await page.setViewportSize({ height: 800, width: 320 });
        await remember(page);
        await page.goto(path);
        if (path === "/settings/cache") {
          const row = page.locator("summary", { hasText: "Besuchte Seiten" });
          // No reload: WebKit's ephemeral context drops the cache with the page. The page reads again on visibilitychange.
          await expect(async () => {
            await page.evaluate(async () => {
              await (await caches.open("pages")).put("/wort/stulle", new Response("x"));
              document.dispatchEvent(new Event("visibilitychange"));
            });
            await expect(row).toBeVisible({ timeout: 1000 });
          }).toPass();
          await row.click();
          await expect(
            page.getByRole("group", { name: "Inhalt von Besuchte Seiten" }),
          ).toBeVisible();
        } else await expect(page.getByText("jieper, molle, kieken")).toBeVisible();
        await dismissToasts(page);
        expect(await violations(page)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          320,
        );
      });
    }
  }
});

test.describe("Offline-Daten (/settings/cache)", () => {
  test("is empty without anything stored", async ({ page }) => {
    await page.addInitScript(() => {
      CacheStorage.prototype.keys = async () => [];
    });
    await page.goto("/settings/cache");
    await expect(page.getByRole("heading", { name: "Noch nichts gespeichert" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Zum Wörterbuch" })).toHaveAttribute(
      "href",
      "/wort",
    );
  });

  // Against the real service worker of the build. Playwright sees and answers the worker's own requests in Chromium only.
  test.describe("with the service worker", () => {
    test.skip(({ browserName }) => browserName !== "chromium", "service worker routing: Chromium");
    test.beforeEach(async ({ request }) => {
      test.skip(!(await request.get("/sw.js")).ok(), "`astro dev` has no service worker");
    });

    /** Waits for the worker and spoils one precached file, so a real refresh is visible. */
    const spoil = async (page: Page) => {
      await page.goto("/settings/cache");
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload(); // from here on the worker answers this page's requests, as for a returning visitor
      expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
      return page.evaluate(async () => {
        await caches.open("pages").then((c) => c.put("/spoiled", new Response("alt")));
        const name = (await caches.keys()).find((n) => n.startsWith("workbox-precache"))!;
        const cache = await caches.open(name);
        const keys = await cache.keys();
        const key = keys.find((k) => new URL(k.url).pathname.endsWith(".css"))!;
        await cache.put(key, new Response("spoiled"));
        return { count: keys.length, key: key.url, name, path: new URL(key.url).pathname };
      });
    };
    type Spoiled = Awaited<ReturnType<typeof spoil>>;
    const state = (page: Page, { key, name }: Spoiled) =>
      page.evaluate(
        async ({ key: url, name: cacheName }) => {
          const cache = await caches.open(cacheName);
          return {
            content: await (await cache.match(url))!.text(),
            count: (await cache.keys()).length,
            pages: await (await caches.open("pages")).match("/spoiled").then(Boolean),
            worker: Boolean((await navigator.serviceWorker.getRegistration())?.active),
          };
        },
        { key, name },
      );
    const failed = (page: Page) => page.getByText("Hat nich jeklappt", { exact: true });

    test("„Alles neu laden“ fetches the app files again and clears the rest", async ({ page }) => {
      const file = await spoil(page);
      const reloaded = page.waitForEvent("load");
      await reloadButton(page).click();
      await reloaded;
      const after = await state(page, file);
      expect(after.content.length).toBeGreaterThan(20);
      expect(after.content).not.toBe("spoiled");
      expect(after).toMatchObject({ count: file.count, pages: false, worker: true });
    });

    test("a dropped connection leaves every app file in place", async ({ page }) => {
      const file = await spoil(page);
      let dropped = 0;
      await page.context().route(/[?&]neu=/, (route) => {
        dropped += 1;
        return dropped > 20 ? route.abort() : route.continue();
      });
      await reloadButton(page).click();
      await expect(failed(page)).toBeVisible();
      expect(dropped).toBeGreaterThan(20);
      const untouched = { content: "spoiled", count: file.count, pages: true, worker: true };
      expect(await state(page, file)).toEqual(untouched);
      await expect(reloadButton(page)).toBeEnabled();
    });

    test("without /ping nothing is touched", async ({ page }) => {
      const file = await spoil(page);
      await page.context().route("**/ping", (route) => route.abort());
      await reloadButton(page).click();
      await expect(failed(page)).toBeVisible();
      expect(await state(page, file)).toMatchObject({ content: "spoiled", pages: true });
    });

    test("a file the server no longer has keeps its old copy", async ({ page }) => {
      const file = await spoil(page);
      await page.context().route(
        (url) => url.pathname === file.path && url.searchParams.has("neu"),
        (route) => route.fulfill({ body: "weg", status: 404 }),
      );
      const reloaded = page.waitForEvent("load");
      await reloadButton(page).click();
      await reloaded;
      expect(await state(page, file)).toMatchObject({ content: "spoiled", worker: true });
    });

    test("offline: locked, readable and free again", async ({ context, page }) => {
      await page.goto("/settings/cache");
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload();
      await expect(reloadButton(page)).toBeEnabled();
      await context.setOffline(true);
      await expect(page.getByText("Du bist gerade offline")).toBeVisible();
      await expect(reloadButton(page)).toBeDisabled();
      await page.locator("summary", { hasText: "App-Dateien" }).click();
      await expect(page.getByRole("group", { name: "Inhalt von App-Dateien" })).toBeVisible();
      await context.setOffline(false);
      await expect(reloadButton(page)).toBeEnabled();
    });

    test("the word list is found offline although it is older than 3 hours", async ({
      context,
      page,
    }) => {
      await page.goto("/settings/cache");
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload();
      const answer = () =>
        page.evaluate(() =>
          fetch("/api/search/index.json?v=2").then(
            (r) => r.ok,
            () => false,
          ),
        );
      expect(await answer()).toBe(true);
      const age = (hours: number) =>
        page.evaluate(async (h) => {
          const cache = await caches.open("api-search-index");
          const key = (await cache.keys())[0]!;
          const old = (await cache.match(key))!;
          const headers = new Headers(old.headers);
          headers.set("Date", new Date(Date.now() - h * 3_600_000).toUTCString());
          await cache.put(key, new Response(await old.blob(), { headers }));
        }, hours);
      await expect
        .poll(() =>
          page.evaluate(async () => (await (await caches.open("api-search-index")).keys()).length),
        )
        .toBe(1);
      // Without the HTTP cache, which may answer offline on its own (stale-while-revalidate): only the worker counts.
      await (await context.newCDPSession(page)).send("Network.clearBrowserCache");
      await age(24 * 6);
      await context.setOffline(true);
      expect(await answer()).toBe(true);
      await age(24 * 8);
      expect(await answer()).toBe(false);
      await context.setOffline(false);
      await page.goto("/settings/cache");
    });
  });
});
