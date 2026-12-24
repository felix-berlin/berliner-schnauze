// @vitest-environment node
import BonStartSections from "@components/games/BonStartSections.astro";
import { beforeAll, describe, expect, it } from "vitest";

import { createAstroRender } from "../../helpers/astro";

const row = (rank: number) => ({ name: `Testname ${rank}`, rank, score: 100 - rank });

describe("BonStartSections", () => {
  let render: Awaited<ReturnType<typeof createAstroRender>>;
  beforeAll(async () => {
    render = await createAstroRender(BonStartSections);
  }, 30_000);

  it("renders the week's first three on the server", async () => {
    const html = await render({ top: [row(1), row(2), row(3)] });
    expect(html).toContain("Diese Woche vorn");
    expect(html).toContain("Testname 3");
  });

  it("says so for an empty week and drops the section without data", async () => {
    expect(await render({ top: [] })).toContain("Der erste Platz ist frei.");
    const none = await render({});
    expect(none).not.toContain("Diese Woche vorn");
    expect(none).toContain("Echt oder ausgedacht?");
  });
});
