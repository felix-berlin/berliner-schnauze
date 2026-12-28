/**
 * Fills a seeded throwaway database up to a production-like size for the load test (`website/scripts/load-test.mjs`):
 * ~6000 invented words plus statistics, votes and Jeschichten. The words are the same on every run, also when an aborted
 * one is resumed; the statistics cover the 90 days before the run.
 * Usage: `seed:e2e` first (themen, media, globals), then `pnpm --filter payload-app seed:load`.
 */
import type { PostgresAdapter } from "@payloadcms/db-postgres";

import { sql } from "@payloadcms/db-postgres/drizzle";
import { getPayload } from "payload";

import config from "../payload.config";
import { assertLocalDatabase } from "./assertLocalDatabase";

const WORDS = 6000;
const PARALLEL = 8;
const PREFIX = "last-";

assertLocalDatabase(process.env.DATABASE_URL);

/** mulberry32: the same words on every run, so two measurements compare the same data. */
let state = 42;
const random = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;

const ONSETS = ["b", "d", "f", "g", "h", "j", "k", "kl", "kn", "l", "m", "n", "p", "qu", "r", "s"];
const MORE = ["sch", "schl", "schn", "sp", "st", "str", "t", "tr", "w", "z"];
const VOWELS = ["a", "e", "i", "o", "u", "ä", "ü", "au", "ee", "ie", "oo"];
const CODAS = ["", "", "l", "ll", "n", "nk", "r", "rk", "s", "tt", "tz", "ck", "ch", "mm", "pp"];
const ENDINGS = ["e", "en", "er", "ich", "ig", "ke", "keen", "le", "sel", "te"];
const syllable = () => pick([...ONSETS, ...MORE]) + pick(VOWELS) + pick(CODAS);
const invent = () => (random() < 0.5 ? syllable() : syllable() + syllable()) + pick(ENDINGS);
const sentence = (n: number) => `${Array.from({ length: n }, invent).join(" ")}.`;
const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

const richText = (value: string) => ({
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: "normal",
            style: "",
            text: value,
            type: "text",
            version: 1,
          },
        ],
        direction: "ltr",
        format: "",
        indent: 0,
        textFormat: 0,
        type: "paragraph",
        version: 1,
      },
    ],
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    type: "root",
    version: 1,
  },
});

const payload = await getPayload({ config });
const { docs: themen } = await payload.find({ collection: "themen", depth: 0, pagination: false });
if (!themen.length) throw new Error("No themen: run seed:e2e first");
const { docs: existing } = await payload.find({
  collection: "words",
  depth: 0,
  pagination: false,
  select: { slug: true },
});
const known = new Map(existing.map((w) => [w.slug, w.id]));

const ids: number[] = [];
const wordData = (i: number) => {
  const berlinerisch = invent();
  return {
    _status: "published" as const,
    alternativeWords:
      random() < 0.3 ? [{ alternativeWord: invent(), kind: "spelling" as const }] : [],
    berlinerisch,
    examples:
      random() < 0.6
        ? times(1 + Math.floor(random() * 2), () => ({
            example: sentence(7),
            exampleExplanation: sentence(8),
          }))
        : [],
    facts: random() < 0.2 ? [{ kind: "herkunft" as const, text: richText(sentence(30)) }] : [],
    publishedAt: new Date(Date.UTC(2020, 0, 1 + (i % 2000))).toISOString(),
    related: ids.length
      ? times(Math.floor(random() * 4), () => ({ relation: "verwandt" as const, word: pick(ids) }))
      : [],
    slug: `${PREFIX}${i}`,
    themen: times(Math.floor(random() * 3), () => pick(themen).id),
    translations: times(1 + Math.floor(random() * 3), () => ({ translation: invent() })),
  };
};

// The data is drawn for every word, also a known one, and `ids` keeps its order: else all later words would change.
let added = 0;
for (let i = existing.filter((w) => !w.slug?.startsWith(PREFIX)).length; i < WORDS; i += PARALLEL) {
  const batch = times(Math.min(PARALLEL, WORDS - i), () => 0).map((_, n) => wordData(i + n));
  // oxlint-disable-next-line no-await-in-loop -- batches: later words link to earlier ones
  const batchIds = await Promise.all(
    batch.map(async (data) => {
      const id = known.get(data.slug);
      if (id !== undefined) return id;
      added++;
      return (await payload.create({ collection: "words", data, depth: 0 })).id;
    }),
  );
  ids.push(...batchIds);
}

// Rows without hooks go in as plain SQL: 90 days of views per word in seconds.
const { drizzle } = payload.db as unknown as PostgresAdapter;
await drizzle.execute(sql`
  insert into word_stats (word_id, day, views, audio, shares, clicks)
  select w.id, to_char(current_date - d, 'YYYY-MM-DD'), 1 + (w.id * 7 + d) % 40, (w.id + d) % 3, (w.id + d) % 2, d % 4
  from words w cross join generate_series(0, 89) d
  where w.slug like ${`${PREFIX}%`}
  on conflict do nothing
`);
await drizzle.execute(sql`
  insert into word_feedback (word_id, visitor, usage, created_at, updated_at)
  select w.id, 'load-' || md5((w.id * 100 + n)::text), 'say', now() - (n || ' days')::interval, now()
  from words w cross join generate_series(1, 10) n
  where w.slug like ${`${PREFIX}%`}
  on conflict do nothing
`);
await drizzle.execute(sql`
  insert into comments (word_id, text, status, created_at, updated_at)
  select w.id, 'Erfundene Jeschichte ' || n, 'published', now() - (n || ' days')::interval, now()
  from words w cross join generate_series(1, 2) n
  where w.slug like ${`${PREFIX}%`} and not exists (select 1 from comments c where c.word_id = w.id)
`);
await drizzle.execute(sql`analyze`);

console.log(`[seed] load data ready: ${added} words added`);
process.exit(0);
