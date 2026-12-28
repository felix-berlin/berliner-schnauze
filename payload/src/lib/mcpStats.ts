import type { Payload, PayloadRequest } from "payload";

import { sql } from "@payloadcms/db-postgres/drizzle";
import { z } from "zod-v3";

import type { Range } from "./statsRange";

import { addDays, berlinDay, dayStart } from "./berlinTime";
import { textResult } from "./mcpResult";
import { queryRows } from "./requestDb";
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
  /** `null` when no game finished in the range (not 0: that would read as a real score). */
  score: { p50: number | null; p90: number | null; max: number | null };
  bestStreak: { p50: number | null; max: number | null };
  /** Hardest first (lowest share correct); words with fewer than `MIN_ANSWERS` answers are left out. */
  words: BonWord[];
};

const MIN_ANSWERS = 10;
const nullable = (value: unknown) => (value == null ? null : Number(value));
const n = (value: unknown) => nullable(value) ?? 0;

/**
 * BON game aggregates of the games started in `range` (Berlin days), for tuning the game. Raw SQL over `bon_games`
 * (columns must follow any rename, `statsQueries.test.ts` checks); never a visitor, token or player name.
 */
export const bonStats = async (payload: Payload, range: Range): Promise<BonStats> => {
  const from = dayStart(range.from).toISOString();
  const to = dayStart(addDays(range.to, 1)).toISOString();
  const inRange = sql`g.created_at >= ${from} and g.created_at < ${to}`;
  const [[summary], words] = await Promise.all([
    queryRows<Record<string, unknown>>(
      payload,
      sql`select
        count(*) filter (where g.status = 'finished') as finished,
        count(*) filter (where g.status = 'playing') as playing,
        percentile_cont(0.5) within group (order by g.score) filter (where g.status = 'finished') as score_p50,
        percentile_cont(0.9) within group (order by g.score) filter (where g.status = 'finished') as score_p90,
        max(g.score) filter (where g.status = 'finished') as score_max,
        percentile_cont(0.5) within group (order by g.best_streak) filter (where g.status = 'finished') as streak_p50,
        max(g.best_streak) filter (where g.status = 'finished') as streak_max
      from bon_games g where ${inRange}`,
    ),
    queryRows<Record<string, unknown>>(
      payload,
      sql`select c->>'word' as word, max(c->>'slug') as slug,
        (c->>'isReal')::boolean as is_real,
        count(*) as dealt,
        count(*) filter (where c ? 'answer') as answered,
        count(*) filter (where (c->>'answer')::boolean = (c->>'isReal')::boolean) as correct
      from bon_games g cross join lateral jsonb_array_elements(g.cards) c
      where ${inRange}
      group by 1, 3
      having count(*) filter (where c ? 'answer') >= ${MIN_ANSWERS}
      order by count(*) filter (where (c->>'answer')::boolean = (c->>'isReal')::boolean)::float
        / count(*) filter (where c ? 'answer'), 1`,
    ),
  ]);
  return {
    games: { finished: n(summary?.finished), playing: n(summary?.playing) },
    score: {
      p50: nullable(summary?.score_p50),
      p90: nullable(summary?.score_p90),
      max: nullable(summary?.score_max),
    },
    bestStreak: { p50: nullable(summary?.streak_p50), max: nullable(summary?.streak_max) },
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

/** id → { slug, berlinerisch } for the words a list names (trashed ones too; a word that is gone is marked `deleted`). */
const wordNames = async (payload: Payload, ids: number[]) => {
  if (!ids.length) return new Map<number, { slug?: string | null; berlinerisch?: string }>();
  const { docs } = await payload.find({
    collection: "words",
    where: { id: { in: ids } },
    select: { slug: true, berlinerisch: true },
    trash: true,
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

type Section = { ranged: boolean; run: (payload: Payload, range: Range) => Promise<unknown> };

/** `ranged` sections answer for the from/to range and echo it; the others ignore it. */
const sections = {
  overview: {
    ranged: true,
    run: async (payload, range) => {
      const { daily: _daily, ...rest } = await loadStats(payload, range);
      return rest;
    },
  },
  bon: {
    ranged: true,
    run: async (payload, range) => {
      const { words, ...rest } = await bonStats(payload, range);
      return { ...rest, wordsTotal: words.length, words: words.slice(0, 50) };
    },
  },
  trending: {
    ranged: false,
    run: async (payload) => {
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
          lists[i]!.map((r) => Object.assign(r, names.get(r.word) ?? { deleted: true })),
        ]),
      );
    },
  },
  feedback: {
    ranged: false,
    run: async (payload) => {
      const top = [...(await loadSearchStats(payload))]
        .filter(([, s]) => s.usage)
        .sort(([, a], [, b]) => (b.usage?.votes ?? 0) - (a.usage?.votes ?? 0))
        .slice(0, 50);
      const names = await wordNames(
        payload,
        top.map(([id]) => id),
      );
      return top.map(([id, s]) =>
        Object.assign({ word: id }, names.get(id) ?? { deleted: true }, s),
      );
    },
  },
} satisfies Record<(typeof SECTIONS)[number], Section>;

/** Read-only MCP tool over the admin stats; a checkbox per key like every custom tool (default off, see `mcp.ts`). */
export const getStatsTool = {
  name: "getStats",
  description:
    "Statistik (nur lesen): overview = Summen und Top-Listen wie /admin/stats; trending = Trends der letzten 7 Tage; feedback = Wörter mit den meisten Umfrage-Antworten (sagt man/sagt man nicht, nach Ost/West, Bezirk, Alter); bon = BON-Spiele: Anzahl, Punkte, und pro Wort Trefferquote (die 50 schwersten, wordsTotal = alle). from/to als YYYY-MM-DD, ohne: letzte 30 Tage (trending und feedback ignorieren den Zeitraum und geben keinen range aus; nur eine Grenze: die andere wird aus 30 Tagen bzw. heute ergänzt).",
  parameters: params,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { section: name, from, to } = z.object(params).parse(args);
    const today = berlinDay();
    // A single bound is completed to a 30-day window instead of tripping the "invalid range" fallback.
    const { range, notice } = parseRange(
      {
        von: from ?? (to ? addDays(to, 1 - 30) : undefined),
        bis: to ?? (from ? today : undefined),
      },
      today,
    );
    const { ranged, run } = sections[name];
    const result = await run(req.payload, range);
    return textResult(ranged ? { range, notice, [name]: result } : { [name]: result });
  },
};
