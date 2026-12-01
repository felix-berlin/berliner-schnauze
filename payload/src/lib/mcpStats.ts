import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload, PayloadRequest } from "payload";

import { sql } from "@payloadcms/db-postgres/drizzle";
import { z } from "zod";

import type { Range } from "./statsRange";

import { addDays, berlinDay, dayStart } from "./berlinTime";
import { loadSearchStats } from "./searchStatsLoad";
import { loadStats } from "./statsQueries";
import { parseRange } from "./statsRange";
import { TREND_TYPES, trending } from "./wordStats";

export type BonWord = {
  word: string;
  slug: string | null;
  isReal: boolean;
  dealt: number;
  answered: number;
  correct: number;
};
export type BonStats = {
  games: { finished: number; playing: number };
  score: { p50: number; p90: number; max: number };
  bestStreak: { p50: number; max: number };
  /** Hardest first (lowest share correct); words with fewer than `MIN_ANSWERS` answers are left out. */
  words: BonWord[];
};

const MIN_ANSWERS = 10;
const n = (value: unknown) => Number(value ?? 0);

/**
 * BON game aggregates of the games started in `range` (Berlin days), for tuning the game. Raw SQL over `bon_games`
 * (columns must follow any rename, `statsQueries.test.ts` checks); never a visitor, token or player name.
 */
export const bonStats = async (payload: Payload, range: Range): Promise<BonStats> => {
  const { drizzle } = payload.db as unknown as PostgresAdapter;
  const from = dayStart(range.from).toISOString();
  const to = dayStart(addDays(range.to, 1)).toISOString();
  const inRange = sql`g.created_at >= ${from} and g.created_at < ${to}`;
  const [summary] = (
    await drizzle.execute(sql`select
        count(*) filter (where g.status = 'finished') as finished,
        count(*) filter (where g.status = 'playing') as playing,
        percentile_cont(0.5) within group (order by g.score) filter (where g.status = 'finished') as score_p50,
        percentile_cont(0.9) within group (order by g.score) filter (where g.status = 'finished') as score_p90,
        max(g.score) filter (where g.status = 'finished') as score_max,
        percentile_cont(0.5) within group (order by g.best_streak) filter (where g.status = 'finished') as streak_p50,
        max(g.best_streak) filter (where g.status = 'finished') as streak_max
      from bon_games g where ${inRange}`)
  ).rows as Record<string, unknown>[];
  const words = (
    await drizzle.execute(sql`select c->>'word' as word, max(c->>'slug') as slug,
        (c->>'isReal')::boolean as is_real,
        count(*) as dealt,
        count(*) filter (where c ? 'answer') as answered,
        count(*) filter (where (c->>'answer')::boolean = (c->>'isReal')::boolean) as correct
      from bon_games g cross join lateral jsonb_array_elements(g.cards) c
      where ${inRange}
      group by 1, 3
      having count(*) filter (where c ? 'answer') >= ${MIN_ANSWERS}
      order by count(*) filter (where (c->>'answer')::boolean = (c->>'isReal')::boolean)::float
        / count(*) filter (where c ? 'answer'), 1`)
  ).rows as Record<string, unknown>[];
  return {
    games: { finished: n(summary?.finished), playing: n(summary?.playing) },
    score: { p50: n(summary?.score_p50), p90: n(summary?.score_p90), max: n(summary?.score_max) },
    bestStreak: { p50: n(summary?.streak_p50), max: n(summary?.streak_max) },
    words: words.map((w) => ({
      word: String(w.word),
      slug: (w.slug as string | null) ?? null,
      isReal: Boolean(w.is_real),
      dealt: n(w.dealt),
      answered: n(w.answered),
      correct: n(w.correct),
    })),
  };
};

/** id → { slug, berlinerisch } for the words a list names. */
const wordNames = async (payload: Payload, ids: number[]) => {
  if (!ids.length) return new Map<number, { slug?: string | null; berlinerisch?: string }>();
  const { docs } = await payload.find({
    collection: "words",
    where: { id: { in: ids } },
    select: { slug: true, berlinerisch: true },
    limit: ids.length,
    pagination: false,
  });
  return new Map(docs.map((d) => [d.id, { slug: d.slug, berlinerisch: d.berlinerisch }]));
};

const SECTIONS = ["overview", "trending", "feedback", "bon"] as const;
const params = {
  section: z.enum(SECTIONS),
  from: z.string().optional(),
  to: z.string().optional(),
};

const section = async (payload: Payload, name: (typeof SECTIONS)[number], range: Range) => {
  if (name === "overview") {
    const { daily: _daily, ...rest } = await loadStats(payload, range);
    return rest;
  }
  if (name === "bon") return bonStats(payload, range);
  if (name === "trending") {
    const lists = await Promise.all(
      TREND_TYPES.map((type) => trending(payload, { type, days: 7, limit: 20 })),
    );
    const names = await wordNames(
      payload,
      lists.flat().map((r) => r.word),
    );
    return Object.fromEntries(
      TREND_TYPES.map((type, i) => [
        type,
        lists[i]!.map((r) => Object.assign(r, names.get(r.word))),
      ]),
    );
  }
  const top = [...(await loadSearchStats(payload))]
    .filter(([, s]) => s.usage)
    .sort(([, a], [, b]) => (b.usage?.votes ?? 0) - (a.usage?.votes ?? 0))
    .slice(0, 50);
  const names = await wordNames(
    payload,
    top.map(([id]) => id),
  );
  return top.map(([id, s]) => Object.assign({ word: id }, names.get(id), s));
};

/** Read-only MCP tool over the admin stats; a checkbox per key like every custom tool (default off, see `mcp.ts`). */
export const getStatsTool = {
  name: "getStats",
  description:
    "Statistik (nur lesen): overview = Summen und Top-Listen wie /admin/stats; trending = Trends der letzten 7 Tage; feedback = Wörter mit den meisten Umfrage-Antworten (sagt man/sagt man nicht, nach Ost/West, Bezirk, Alter); bon = BON-Spiele: Anzahl, Punkte, und pro Wort Trefferquote (schwerste zuerst). from/to als YYYY-MM-DD, ohne: letzte 30 Tage (trending und feedback ignorieren den Zeitraum).",
  parameters: params,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { section: name, from, to } = z.object(params).parse(args);
    const { range, notice } = parseRange({ von: from, bis: to }, berlinDay());
    const result = await section(req.payload, name, range);
    return {
      content: [{ type: "text" as const, text: JSON.stringify({ range, notice, [name]: result }) }],
    };
  },
};
