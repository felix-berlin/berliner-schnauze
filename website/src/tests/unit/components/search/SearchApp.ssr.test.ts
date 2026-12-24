// @vitest-environment node
import SearchApp from "@components/search/SearchApp.vue";
import { beforeAll, describe, expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

import { meta, result, state } from "./fixtures";

describe("SearchApp on the server", () => {
  let html: string;
  beforeAll(async () => {
    html = await renderToString(
      createSSRApp(SearchApp, {
        meta,
        result: result(["Aalwurm", "Abendbrot"]),
        state: state({ q: "aal" }),
      }),
    );
  });

  it("renders the first rows without touching browser globals", () => {
    expect(html).toContain('role="combobox"');
    expect(html).toContain('id="treffer-aalwurm"');
    expect(html).toContain('href="/wort/abendbrot"');
  });

  it("lets the server rows give the list its height (no estimated size, no size containment)", () => {
    const root = /<div[^>]*id="treffer"[^>]*>/.exec(html)![0];
    expect(root).toContain("height:auto");
    expect(root).toContain("contain:none");
  });
});
