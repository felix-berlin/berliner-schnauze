import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The same invented texts the e2e seed writes into Payload.
import { LEGAL_BLOCKS } from "../../../../payload/src/seed/legalContent";
import { dismissToasts } from "./helpers";

const squash = (value: string) => value.replace(/\s+/g, "");
const article = (page: Page) => page.locator(".c-legal-pages");

for (const slug of ["datenschutz", "impressum"] as const) {
  test(`/${slug} shows every sentence of the CMS text and one h1`, async ({ page }) => {
    await page.goto(`/${slug}`);
    const shown = squash((await article(page).textContent()) ?? "");
    const missing = LEGAL_BLOCKS[slug]
      .flatMap(([, value]) => value)
      // The number of a heading stands in its own column, without the dot.
      .map((sentence) => squash(sentence.replace(/^(\d+)\. /, "$1 ")))
      .filter((sentence) => !shown.includes(sentence));
    console.log(`${slug}: missing sentences: ${JSON.stringify(missing)}`);
    expect(missing).toEqual([]);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`/${slug} passes axe and fits 320px (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.setViewportSize({ height: 800, width: 320 });
      await page.goto(`/${slug}`);
      const { violations } = await new AxeBuilder({ page }).include("main").analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
      ).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
      );
    });
  }
}

test("the switch sits in the Matomo section, sets the cookie and keeps the focus", async ({
  context,
  page,
}) => {
  await page.goto("/datenschutz");
  await dismissToasts(page);
  const box = page
    .locator("section", { has: page.getByRole("heading", { name: /Matomo/ }) })
    .getByRole("switch", { name: "Meinen Besuch mitzählen" });
  await expect(box).toBeChecked();
  // The house switch at the size of SPEC D, its knob drawn in the off state too.
  await expect(box).toHaveCSS("width", "52px");
  await expect(box).toHaveCSS("height", "30px");
  await expect(box).toHaveCSS("appearance", "none");
  await box.click();
  await expect(box).not.toBeChecked();
  expect(await box.evaluate((el) => getComputedStyle(el, "::after").opacity)).toBe("1");
  await expect(box).toBeFocused();
  expect((await context.cookies()).map((c) => c.name)).toContain("mtm_consent_removed");
  await box.click();
  await expect(box).toBeChecked();
});

for (const viewport of [
  { height: 720, width: 1280 },
  { height: 844, width: 390 },
]) {
  test(`the last entry of the contents is reachable at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/datenschutz");
    await dismissToasts(page);
    if (viewport.width < 808) await page.getByText("Inhalt, 6 Punkte").click();
    const last = page
      .getByRole("navigation", { name: "Inhalt" })
      .getByRole("link", { name: /Sicherheit/ });
    await last.click();
    // By class: on narrow screens the list that carries the mark is hidden.
    await expect(page.locator(".js-legal-toc a").last()).toHaveAttribute(
      "aria-current",
      "location",
    );
    await expect(page.getByRole("heading", { name: /Sicherheit/ })).toBeFocused();
    if (viewport.width < 808)
      await expect(page.locator(".js-legal-toc-mobile")).not.toHaveAttribute("open");
    await expect(page).toHaveURL(/#6-sicherheit/);
    await expect(page.getByRole("heading", { name: /Sicherheit/ })).toBeFocused();
    await expect(page.getByRole("heading", { name: /Sicherheit/ })).toBeInViewport();
  });
}

test("names the switch's purpose without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/datenschutz");
  const hint = page.locator("#matomo-opt-out");
  await expect(hint.getByText("Zum Abschalten braucht diese Seite JavaScript.")).toBeVisible();
  await expect(hint.getByRole("link", { name: "mail@berliner-schnauze.wtf" })).toBeVisible();
  await context.close();
});

test("only the imprint shows the letterbox", async ({ page }) => {
  const name = /Hofbriefkasten/;
  await page.goto("/impressum");
  await expect(page.getByRole("img", { name })).toBeVisible();
  await page.goto("/datenschutz");
  await expect(page.getByRole("img", { name })).toHaveCount(0);
});

test("the footer keeps its farewell here", async ({ page }) => {
  await page.goto("/datenschutz");
  await expect(page.getByRole("contentinfo").getByText("Tschüssi, wa!")).toBeAttached();
});
