// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../helpers";

vi.mock("@layouts/Layout.astro", async () => {
  const { default: MockLayout } = await import("../helpers/MockLayout.astro");
  return { default: MockLayout };
});

describe("wort-vorschlagen.astro", () => {
  let Page: unknown;
  let render: Awaited<ReturnType<typeof createAstroRender>>;

  beforeAll(async () => {
    ({ default: Page } = await import("@/pages/wort-vorschlagen.astro"));
    render = await createAstroRender(Page);
  }, 30_000);

  it("renders the heading, the form island and the 'what happens next' column", async () => {
    const html = await render();
    expect(html).toContain("Wort vorschlagen");
    expect(html).toContain("Was danach passiert");
    expect(html).toContain("Wort schon da?");
    expect(html).toContain("VorschlagForm");
  });

  it("hands the trimmed ?wort= to the form", async () => {
    const html = await render(
      {},
      undefined,
      new Request("http://localhost/wort-vorschlagen?wort=%20Kiezkram%20"),
    );
    expect(html).toContain("Kiezkram");
  });
});
