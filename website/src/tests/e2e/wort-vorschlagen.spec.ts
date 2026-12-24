import { test, expect } from "@playwright/test";

test.describe("Wort vorschlagen (/wort-vorschlagen)", () => {
  test("Seite zeigt Formular, Seitenspalte und nur zwei Pflichtfelder", async ({ page }) => {
    await page.goto("/wort-vorschlagen");

    await expect(page).toHaveTitle(/Wort vorschlagen/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wort vorschlagen");
    await expect(page.getByRole("heading", { name: "Was danach passiert" })).toBeVisible();
    await expect(page.getByLabel("Berliner Wort oder Redewendung")).toBeVisible();
    await expect(page.getByLabel("Bedeutung auf Hochdeutsch")).toBeVisible();
    await expect(page.locator("form [required]")).toHaveCount(2);
    await expect(page.getByText("Wenn du mehr weißt")).toBeVisible();
    await expect(page.getByRole("button", { name: "Vorschlag senden" })).toBeVisible();
  });

  test("?wort= füllt das Wortfeld", async ({ page }) => {
    await page.goto("/wort-vorschlagen?wort=Kiezkrawall");
    await expect(page.getByLabel("Berliner Wort oder Redewendung")).toHaveValue("Kiezkrawall");
  });

  test("leeres Formular wird nicht abgeschickt und nennt die fehlenden Angaben", async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on("request", (r) => r.method() === "POST" && requests.push(r.url()));
    await page.goto("/wort-vorschlagen");
    const meaning = page.getByLabel("Bedeutung auf Hochdeutsch");
    const untouched = await meaning.evaluate((el) => getComputedStyle(el).borderTopColor);

    await page.getByRole("button", { name: "Vorschlag senden" }).click();

    await expect(meaning).not.toHaveCSS("border-top-color", untouched);
    await expect(page.getByRole("alert")).toContainText("Zwei Angaben fehlen noch.");
    expect(
      requests.filter((u) => !/analytics|matomo|sentry|challenges\.cloudflare\.com/i.test(u)),
    ).toEqual([]);
  });

  // The send empties the required fields, but the browser still counts the form as submitted (:user-invalid).
  test("nach dem Senden sind die leeren Felder nicht als Fehler markiert", async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { turnstile: object }).turnstile = {
        render: (_el: string, o: { callback: (t: string) => void }) => {
          setTimeout(() => o.callback("test-token"), 0);
          return "w1";
        },
        reset: () => {},
      };
    });
    await page.route("**/api/suggest-word", (route) => route.fulfill({ json: {} }));
    await page.goto("/wort-vorschlagen");
    const word = page.getByLabel("Berliner Wort oder Redewendung");
    const meaning = page.getByLabel("Bedeutung auf Hochdeutsch");
    const borderOf = () => meaning.evaluate((el) => getComputedStyle(el).borderTopColor);
    const untouched = await borderOf();
    // The border colour fades: without the transition a sample cannot catch the old colour.
    await page.addStyleTag({ content: "input { transition: none !important; }" });

    // The island must be hydrated, or the typed text is lost.
    await expect(page.locator("astro-island:has(form.c-vorschlag-form)")).not.toHaveAttribute(
      "ssr",
    );
    await word.fill("Kiezkrawall");
    await meaning.fill("Lärm im Viertel");
    await page.getByRole("button", { name: "Vorschlag senden" }).click();

    // .first(): the toast text is repeated in a live region.
    // WebKit on the shared runner needs more than 5s for first-loaded chunks.
    await expect(page.getByText("Vorschlag is raus").first()).toBeVisible({ timeout: 15_000 });
    await expect(meaning).toHaveValue("");
    // Hover would paint the border too.
    await page.mouse.move(0, 0);
    await expect.poll(borderOf).toBe(untouched);
  });

  // The link under the word list: header, menu and footer go to the page, links in the content open the modal.
  test("ein Link zur Seite öffnet das Modal, Esc schließt es und der Entwurf bleibt", async ({
    page,
  }) => {
    await page.goto("/wort");
    await page.getByRole("main").getByRole("link", { name: "Wort vorschlagen" }).click();

    const dialog = page.getByRole("dialog", { name: "Wort vorschlagen" });
    // The first open loads the form chunks: WebKit on the shared runner needs more than 5s.
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await dialog.getByLabel("Berliner Wort oder Redewendung").fill("Kiezkrawall");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByRole("main").getByRole("link", { name: "Wort vorschlagen" }).click();
    await expect(dialog.getByLabel("Berliner Wort oder Redewendung")).toHaveValue("Kiezkrawall");
  });

  test("Schließen mit Esc lädt die Seite nicht neu", async ({ page }) => {
    await page.goto("/wort");
    const pages: string[] = [];
    // Only the page itself: the Turnstile widget's iframe is a document request too.
    page.on(
      "request",
      (r) =>
        r.resourceType() === "document" && r.frame() === page.mainFrame() && pages.push(r.url()),
    );
    page.on(
      "response",
      (r) =>
        r.request().resourceType() === "fetch" &&
        /\/wort(\?|$)/.test(r.url()) &&
        pages.push(r.url()),
    );

    await page.getByRole("main").getByRole("link", { name: "Wort vorschlagen" }).click();
    await expect(page.getByRole("dialog", { name: "Wort vorschlagen" })).toBeVisible({
      timeout: 15_000,
    });
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Wort vorschlagen" })).toBeHidden();

    expect(pages).toEqual([]);
    await expect(page).toHaveURL(/\/wort$/);
  });
});
