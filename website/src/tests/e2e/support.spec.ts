import { expect, test, type Page } from "@playwright/test";
import jsQR from "jsqr";

import { company } from "../../../../payload/src/seed/siteData";
import { axeViolations, dismissToasts } from "./helpers";

// /unterstuetzen (docs/design/unterstuetzen-v1/SPEC.md) against the e2e seed: platforms and wallets of `company`, invented
// costs and a test image; the e2e server pins Wakapi to 120 h since 2022-10-28.
const PAYPAL = company.platforms.find((p) => p.name === "PayPal")!.link;
const main = (page: Page) => page.getByRole("main");
const pay = (page: Page) => main(page).locator(`a[data-platform="PayPal"]`);
const wide = (page: Page) => (page.viewportSize()?.width ?? 0) >= 808;

test.beforeEach(async ({ page }) => {
  await dismissToasts(page);
});

test.describe("/unterstuetzen", () => {
  test("redirects /spenden permanently", async ({ request }) => {
    const response = await request.get("/spenden", { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers()["location"]).toBe("/unterstuetzen");
  });

  test("has the headings in order, the crumbs and the new SEO texts", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Haste ma ’nen Euro?");
    await expect(main(page).getByRole("heading", { level: 2 })).toHaveText([
      "Was dahintersteckt",
      "Mit Krypto",
      "Ohne Geld helfen",
      "Gut zu wissen",
    ]);
    await expect(page.getByRole("navigation", { name: "Brotkrumen" })).toContainText(
      "Unterstützen",
    );
    await expect(page).toHaveTitle(/Berliner Schnauze unterstützen/);
    const description = page.locator('meta[property="og:description"]');
    await expect(description).toHaveAttribute("content", /Wenn dir das Wörterbuch gefällt/);
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
      "content",
      "1200",
    );
    expect(await page.content()).not.toMatch(/werbefrei|k(ei|ee)ne (Werbung|Tracker)/i);
  });

  test("changes label and link of the PayPal button with the amount", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await expect(pay(page)).toHaveAttribute("href", `${PAYPAL}/4EUR`);
    for (const [name, label, href] of [
      [/Schrippe/, "1 € mit PayPal geben", `${PAYPAL}/1EUR`],
      [/Monat Server/, "20 € mit PayPal geben", `${PAYPAL}/20EUR`],
      [/Anderer Betrag/, "Mit PayPal geben", PAYPAL],
      [/Molle/, "4 € mit PayPal geben", `${PAYPAL}/4EUR`],
    ] as const) {
      await main(page).locator("label").filter({ hasText: name }).click();
      await expect(pay(page)).toContainText(label);
      await expect(pay(page)).toHaveAttribute("href", href);
    }
    await page.getByRole("radio", { name: /Molle/ }).press("ArrowRight");
    await expect(pay(page)).toHaveAttribute("href", `${PAYPAL}/20EUR`);
  });

  test("lists the other platforms and tracks the chosen one", async ({ page }) => {
    await page.goto("/unterstuetzen");
    for (const host of ["github.com/sponsors", "ko-fi.com", "buymeacoffee.com"]) {
      await expect(main(page).locator(`a[href*="${host}"]`)).toHaveAttribute("target", "_blank");
    }
    const link = main(page).locator('a[data-platform="Ko-fi"]');
    await link.evaluate((a) => a.addEventListener("click", (e) => e.preventDefault()));
    await link.click();
    expect(await page.evaluate(() => JSON.stringify(window._paq ?? []))).toContain(
      '"Donation","open-platform","Ko-fi"',
    );
  });

  test("shows hours and computed costs with the bon as a table", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await expect(main(page).getByText("120", { exact: true })).toBeVisible();
    await expect(main(page)).toContainText("Gemessen mit Wakapi seit Oktober 2022, live.");
    await expect(main(page)).toContainText("Kosten seit dem Start am 22. Januar 2022");
    const bon = main(page).getByRole("table");
    await expect(bon.getByRole("rowheader")).toHaveText([
      "Server",
      "Domain",
      "Backups",
      "Summe",
      "Zeit, 120 Std",
    ]);
    await expect(bon).toContainText("12,00 €");
    await expect(main(page)).toContainText("Stand 12/2026");
    await expect(main(page)).not.toContainText(/Beispielzahlen|Monat Jahr/);
  });

  test("keeps the paper of the bon light in dark mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/unterstuetzen");
    await page.evaluate(() => document.documentElement.classList.add("dark"));
    const paper = main(page).getByRole("table").locator("..");
    await expect(paper).toHaveCSS("background-color", "rgb(255, 248, 240)");
  });

  test("puts the image beside the head when wide, uncut below the payment ways else", async ({
    page,
  }) => {
    await page.goto("/unterstuetzen");
    const image = main(page).getByRole("img", { name: /Leierkasten/ });
    await expect(image).toHaveAttribute("width", /\d+/);
    await expect(image).toHaveAttribute("height", /\d+/);
    const box = (await image.boundingBox())!;
    const link = (await main(page).getByRole("link", { name: "Zu den Adressen" }).boundingBox())!;
    if (wide(page)) {
      expect(box.x).toBeGreaterThan(link.x + link.width);
      await expect(image).not.toHaveCSS("rotate", "none");
    } else {
      expect(box.y).toBeGreaterThan(link.y);
      expect(box.width).toBeCloseTo(page.viewportSize()!.width, 0);
      await expect(image).toHaveCSS("rotate", "none");
    }
  });

  test("fits the PayPal button into the first screen at 390 × 844", async ({ page }) => {
    await page.setViewportSize({ height: 844, width: 390 });
    await page.goto("/unterstuetzen");
    await expect(pay(page)).toBeInViewport({ ratio: 1 });
  });

  test("has no sideways scrolling at 320px and only tap targets of 44px", async ({ page }) => {
    await page.setViewportSize({ height: 700, width: 320 });
    await page.goto("/unterstuetzen");
    await page.locator("#krypto").scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", { name: /Adresse für Bitcoin/ })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
    const small = await page
      .locator(".c-donation-page :is(a, button, summary, label)")
      .evaluateAll((elements) =>
        elements
          .filter((el) => !el.closest(".c-breadcrumbs"))
          .map((el) => ({ box: el.getBoundingClientRect(), html: el.outerHTML.slice(0, 80) }))
          .filter(({ box }) => box.height > 0 && box.height < 44)
          .map(({ html }) => html),
      );
    expect(small).toEqual([]);
  });

  test("copies exactly the address from the CMS, also when selected by hand", async ({
    browserName,
    context,
    isMobile,
    page,
  }) => {
    test.skip(browserName !== "chromium" || isMobile, "clipboard permissions: desktop chromium");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/unterstuetzen");
    await page.locator("#krypto").scrollIntoViewIfNeeded();
    for (const [index, { address, chains }] of company.wallets.entries()) {
      await page.getByRole("button", { name: `Adresse für ${chains.join(", ")} kopieren` }).click();
      // The announcement follows the write: only then the clipboard is filled.
      await expect(page.locator(".c-donation-wallets [role=status]")).toHaveText(
        `${chains[0]}-Adresse kopiert`,
      );
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
      await page.evaluate(() => navigator.clipboard.writeText(""));
      // Click a group, not the empty rest of the block: that selects the whole address.
      await page.locator(".c-donation-wallets code").nth(index).locator("span").first().click();
      await page.keyboard.press("ControlOrMeta+C");
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
    }
    expect(await page.evaluate(() => JSON.stringify(window._paq ?? []))).toContain(
      '"Donation","copy-address","Bitcoin"',
    );
  });

  test("centres the symbol of the copy button on narrow screens", async ({ page }) => {
    await page.setViewportSize({ height: 844, width: 390 });
    await page.goto("/unterstuetzen");
    const button = main(page)
      .getByRole("button", { name: /^Adresse für .* kopieren$/ })
      .first();
    // The island hydrates in view; until then its buttons are hidden.
    await page.locator("#krypto").scrollIntoViewIfNeeded();
    await expect(button.locator("svg")).toBeVisible();
    const offset = await button.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const icon = el.querySelector("svg")!.getBoundingClientRect();
      return icon.left + icon.width / 2 - (box.left + box.width / 2);
    });
    expect(Math.abs(offset)).toBeLessThan(1);
  });

  test("opens one readable QR code at a time, none on narrow screens", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await page.locator("#krypto").scrollIntoViewIfNeeded();
    // Before hydration the buttons are hidden anyway.
    await expect(page.locator(".c-donation-wallets")).toHaveAttribute("data-state", "ready");
    if (!wide(page)) {
      await expect(page.getByRole("button", { name: /QR-Code für/ })).toHaveCount(0);
      return;
    }
    for (const { address, chains } of company.wallets) {
      await page.getByRole("button", { name: `QR-Code für ${chains[0]}` }).click();
      const code = page.getByRole("img", { name: `QR-Code mit der ${chains[0]}-Adresse` });
      await expect(code).toBeVisible();
      await expect(page.locator(".c-donation-wallets .code")).toHaveCount(1);
      // Draw the SVG as the screen shows it and read it like a camera would.
      const pixels = await code.locator("svg").evaluate(async (svg) => {
        const source = new XMLSerializer().serializeToString(svg);
        const image = new Image(528, 528);
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 528;
        const context = canvas.getContext("2d")!;
        context.drawImage(image, 0, 0, 528, 528);
        return Array.from(context.getImageData(0, 0, 528, 528).data);
      });
      expect(jsQR(new Uint8ClampedArray(pixels), 528, 528)?.data).toBe(address);
    }
  });

  test("counts and reveals the further networks", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await page.locator("#krypto").scrollIntoViewIfNeeded();
    const more = page.getByRole("button", { name: "auch für 7 weitere Netze" });
    await more.click();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(main(page).getByText("Arbitrum", { exact: true })).toBeVisible();
  });

  test("opens the suggestion form as a dialog", async ({ page }) => {
    await page.goto("/unterstuetzen");
    await main(page).getByRole("link", { name: "Wort vorschlagen" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page).toHaveURL(/\/unterstuetzen|\/wort-vorschlagen/);
  });

  test("shares the start page, or copies its link", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async (data: ShareData) => {
          (window as unknown as { shared: string }).shared = data.url!;
        },
      });
    });
    await page.goto("/unterstuetzen");
    const button = main(page).getByRole("button", { name: "Seite weitersagen" });
    await button.click();
    expect(await page.evaluate(() => (window as unknown as { shared: string }).shared)).toBe(
      new URL("/", page.url()).href,
    );
    await page.evaluate(() => {
      Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
      Object.defineProperty(navigator.clipboard, "writeText", { value: async () => {} });
    });
    await button.click();
    await expect(page.getByText("Link kopiert").first()).toBeVisible();
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`has no axe findings (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto("/unterstuetzen");
      await page.evaluate(
        (dark) => document.documentElement.classList.toggle("dark", dark),
        colorScheme === "dark",
      );
      await page.locator("#krypto").scrollIntoViewIfNeeded();
      await expect(page.getByRole("button", { name: /Adresse für Bitcoin/ })).toBeVisible();
      await main(page).getByText("Bekomme ich eine Spendenquittung?").click();
      expect(await axeViolations(page, "main")).toEqual([]);
    });
  }

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("offers PayPal with 4 €, platforms, addresses and questions", async ({ page }) => {
      await page.goto("/unterstuetzen");
      await expect(pay(page)).toHaveAttribute("href", `${PAYPAL}/4EUR`);
      await expect(main(page).getByRole("group")).toHaveCount(4); // the four questions only
      await expect(page.getByRole("radio")).toHaveCount(0);
      await expect(page.locator(".c-donation-wallets")).toContainText(company.wallets[1]!.address);
      await expect(page.getByRole("button", { name: /Adresse für/ })).toHaveCount(0);
      await main(page).getByRole("link", { name: "Wort vorschlagen" }).click();
      await expect(page).toHaveURL(/\/wort-vorschlagen$/);
    });
  });
});
