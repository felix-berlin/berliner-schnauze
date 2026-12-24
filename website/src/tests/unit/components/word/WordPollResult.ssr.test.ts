// @vitest-environment node
import type { PollResult } from "@lib/pollResult.ts";

import WordPollResult from "@components/word/WordPollResult.vue";
import { describe, expect, it } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

const result: PollResult = {
  byAge: [{ key: "20-29", n: 20, selbst: 40 }],
  byRegion: [
    { key: "ost", n: 20, selbst: 74 },
    { key: "west", n: 9, selbst: 55 },
  ],
  matrix: [
    ...Array<"say">(63).fill("say"),
    ...Array<"know">(31).fill("know"),
    ...Array<"never">(6).fill("never"),
  ],
  shares: { kenn: 31, nie: 6, selbst: 63 },
  total: 100,
};
const render = (over: Record<string, unknown> = {}) =>
  renderToString(
    createSSRApp(WordPollResult, {
      answers: {},
      deleteFailed: false,
      label: "Quarkwolke",
      online: true,
      own: null,
      pending: false,
      refreshing: false,
      result,
      stale: false,
      unsynced: false,
      ...over,
    }),
  );

describe("WordPollResult on the server", () => {
  it("renders the shares and the big enough groups without touching browser globals", async () => {
    const html = await render();
    expect(html).toContain("63 %");
    expect(html).toContain('data-group="region"');
    expect(html).toContain('data-group="age"');
    expect(html).toContain("74 %");
    expect(html).not.toContain("55 %"); // 9 votes: below the smallest group shown
    expect(html).not.toContain("deine Stimme");
    expect(html).not.toContain('id="word-poll-confirm"');
  });

  it("marks the own vote and lists the own answers", async () => {
    const html = await render({ answers: { age: "20-29" }, own: "say" });
    expect(html).toContain("deine Stimme");
    expect(html).toContain("Deine Angaben:");
  });

  it.each([
    [{ unsynced: true }, "Is jespeichert, Zahlen laden gleich nach."],
    [{ stale: true }, "Zahlen konnten nich aktualisiert werden."],
    [{ deleteFailed: true }, "Löschen hat nich jeklappt."],
  ])("shows the notice for %o", async (over, text) => {
    expect(await render(over)).toContain(text);
  });

  it("leaves the group column out without a big enough group", async () => {
    expect(await render({ result: { ...result, byAge: [], byRegion: [] } })).not.toContain(
      "Wer sagt’s noch?",
    );
  });
});
