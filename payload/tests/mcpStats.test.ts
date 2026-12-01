import type { Payload } from "payload";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { bonStats, getStatsTool } from "../src/lib/mcpStats";
import { getTestPayload } from "./helpers/payload";

// A month nobody else writes to, so the counts are exactly what this file seeds.
const range = { from: "2018-03-01", to: "2018-03-31" };
const at = "2018-03-10T10:00:00.000Z";
const prefix = "mcp-stats-";

let payload: Payload;

/** `n` cards of one word, the first `right` answered correctly, the rest wrong. */
const cards = (word: string, isReal: boolean, n: number, right: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: i,
    word,
    isReal,
    answer: i < right ? isReal : !isReal,
  }));

const game = (n: number, data: Record<string, unknown>) =>
  payload.create({
    collection: "bon-games",
    data: {
      visitor: `${prefix}v${n}`,
      token: `${prefix}t${n}`,
      playerName: "Erika Geheim",
      batches: [],
      createdAt: at,
      ...data,
    } as never,
  });

beforeAll(async () => {
  payload = await getTestPayload();
  await game(1, {
    status: "finished",
    finishedAt: at,
    score: 100,
    bestStreak: 8,
    cards: [...cards("Schrippe", true, 12, 9), ...cards("Kiez", true, 3, 3)],
  });
  await game(2, { status: "finished", finishedAt: at, score: 40, bestStreak: 2, cards: [] });
  await game(3, { status: "playing", cards: [{ id: 0, word: "Schrippe", isReal: true }] });
}, 60_000);

afterAll(async () => {
  await payload.delete({ collection: "bon-games", where: { visitor: { like: prefix } } });
});

describe("bonStats", () => {
  it("counts finished and running games of the range", async () => {
    const stats = await bonStats(payload, range);
    expect(stats.games).toEqual({ finished: 2, playing: 1 });
    expect(stats.score.max).toBe(100);
    expect(stats.bestStreak.max).toBe(8);
  });

  it("gives dealt, answered and correct per word, from 10 answers on", async () => {
    const stats = await bonStats(payload, range);
    expect(stats.words).toEqual([
      { word: "Schrippe", slug: null, isReal: true, dealt: 13, answered: 12, correct: 9 },
    ]);
  });

  it("names no player", async () => {
    expect(JSON.stringify(await bonStats(payload, range))).not.toMatch(
      /Geheim|visitor|token|playerName|mcp-stats-/,
    );
  });
});

describe("getStats tool", () => {
  const run = async (args: Record<string, unknown>) =>
    JSON.parse((await getStatsTool.handler(args, { payload } as never)).content[0]!.text) as Record<
      string,
      unknown
    >;

  it("answers the bon section for a range", async () => {
    const out = await run({ section: "bon", from: range.from, to: range.to });
    expect(out.range).toEqual(range);
    expect((out.bon as { games: unknown }).games).toEqual({ finished: 2, playing: 1 });
  });

  it("answers the overview with the admin stats totals", async () => {
    const out = await run({ section: "overview", from: range.from, to: range.to });
    expect(Object.keys(out.overview as object).sort()).toEqual(
      ["reactionSplit", "topLiked", "topSay", "topViewed", "totals"].sort(),
    );
  });

  it("answers trending and feedback without visitor data", async () => {
    for (const section of ["trending", "feedback"]) {
      const out = await run({ section });
      expect(out[section]).toBeDefined();
      expect(JSON.stringify(out)).not.toMatch(/visitor/);
    }
  });
});
