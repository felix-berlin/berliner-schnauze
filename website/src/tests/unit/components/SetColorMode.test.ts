// @vitest-environment node
import { describe, expect, it, beforeAll } from "vitest";

import { createAstroRender } from "../helpers";

describe("SetColorMode.astro", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;

  beforeAll(async () => {
    const { default: SetColorMode } = await import("@components/SetColorMode.astro");
    render = await createAstroRender(SetColorMode);
  }, 30_000);

  // What the script does with the stored choice is run in stores/setColorMode.test.ts.
  it("renders a script that follows view transitions and the system colour scheme", async () => {
    const result = await render({});
    expect(result).toContain("<script");
    expect(result).toContain("astro:before-swap");
    expect(result).toContain("astro:after-swap");
    expect(result).toContain("prefers-color-scheme");
  });
});
