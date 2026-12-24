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
  await game(2, {
    status: "finished",
    finishedAt: at,
    score: 40,
    bestStreak: 2,
    // 10 answers are enough for the list (hardest first: 4 of 10 right), 9 are not
    cards: [...cards("Kneipe", true, 10, 4), ...cards("Bulette", true, 9, 9)],
  });
  await game(3, { status: "playing", cards: [{ id: 0, word: "Schrippe", isReal: true }] });
  // Berlin days, not UTC: 23:30 on 31 March (CEST) is in the range, 22:30 UTC on 28 Feb and 00:30 on 1 April are not
  await game(4, { status: "playing", cards: [], createdAt: "2018-02-28T22:30:00.000Z" });
  await game(5, { status: "playing", cards: [], createdAt: "2018-03-31T21:30:00.000Z" });
  await game(6, { status: "playing", cards: [], createdAt: "2018-03-31T22:30:00.000Z" });
}, 60_000);

afterAll(async () => {
  await payload.delete({ collection: "bon-games", where: { visitor: { like: prefix } } });
});

describe("bonStats", () => {
  it("counts finished and running games of the range", async () => {
    const stats = await bonStats(payload, range);
    expect(stats.games).toEqual({ finished: 2, playing: 2 }); // game 3 and the one at the end of the range
    expect(stats.score).toEqual({ p50: 70, p90: 94, max: 100 });
    expect(stats.bestStreak).toEqual({ p50: 5, max: 8 });
  });

  it("gives null, not 0, when no game finished in the range", async () => {
    const stats = await bonStats(payload, { from: "2018-05-01", to: "2018-05-31" });
    expect(stats.games).toEqual({ finished: 0, playing: 0 });
    expect(stats.score).toEqual({ p50: null, p90: null, max: null });
    expect(stats.bestStreak).toEqual({ p50: null, max: null });
  });

  it("gives dealt, answered and correct per word, from 10 answers on, hardest first", async () => {
    const stats = await bonStats(payload, range);
    expect(stats.words).toEqual([
      { word: "Kneipe", slug: null, isReal: true, dealt: 10, answered: 10, correct: 4 },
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
    expect(out.bon).toMatchObject({ games: { finished: 2, playing: 2 }, wordsTotal: 2 });
  });

  it("lists only the 50 hardest words and counts all", async () => {
    const at = "2018-07-15T10:00:00.000Z";
    const many = Array.from({ length: 60 }, (_, i) => cards(`Wort ${i}`, true, 10, 5)).flat();
    await game(7, { status: "finished", finishedAt: at, createdAt: at, cards: many });
    const out = await run({ section: "bon", from: "2018-07-01", to: "2018-07-31" });
    const bon = out.bon as { words: unknown[]; wordsTotal: number };
    expect([bon.words.length, bon.wordsTotal]).toEqual([50, 60]);
  });

  it("answers the overview with the admin stats totals", async () => {
    const out = await run({ section: "overview", from: range.from, to: range.to });
    expect(Object.keys(out.overview as object).sort()).toEqual(
      ["reactionSplit", "topLiked", "topSay", "topViewed", "totals"].sort(),
    );
  });

  it("answers trending and feedback without visitor data and without a range they ignore", async () => {
    for (const section of ["trending", "feedback"]) {
      const out = await run({ section });
      expect(out[section]).toBeDefined();
      expect(out).not.toHaveProperty("range");
      expect(JSON.stringify(out)).not.toMatch(/visitor/);
    }
  });

  it("completes a single bound instead of calling the range invalid", async () => {
    const onlyFrom = await run({ section: "bon", from: "2018-03-01" });
    expect(JSON.stringify(onlyFrom.notice)).not.toMatch(/ungültig/);
    const onlyTo = await run({ section: "bon", to: range.to });
    expect(onlyTo.range).toEqual({ from: "2018-03-02", to: range.to });
    expect(onlyTo.notice).toBeNull();
  });
});
