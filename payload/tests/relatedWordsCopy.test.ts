import type { Payload } from "payload";

import { sql } from "@payloadcms/db-postgres/drizzle";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { up } from "../src/migrations/20261205_170000_related_words_to_related";
import { getTestPayload } from "./helpers/payload";

// Goes with the expand step of the relatedWords -> related move; delete it together with the contract
// (`drop_words_related_words`), which removes the columns it seeds.
const slugs = ["rwc-a", "rwc-b", "rwc-c"];
let payload: Payload;
let a: number;
let b: number;
let c: number;
let version: number;

const rows = async (query: ReturnType<typeof sql>) =>
  (await payload.db.drizzle.execute(query)).rows as Record<string, unknown>[];

beforeAll(async () => {
  payload = await getTestPayload();
  await payload.delete({ collection: "words", where: { slug: { in: slugs } } });
  const make = async (slug: string, extra: object = {}) =>
    (
      await payload.create({
        collection: "words",
        data: { _status: "published", berlinerisch: slug, slug, ...extra },
      })
    ).id;
  c = await make(slugs[2]!);
  b = await make(slugs[1]!);
  a = await make(slugs[0]!, { related: [{ relation: "gleich", word: c }] });
  version = (
    await rows(sql`SELECT id FROM "_words_v" WHERE parent_id = ${a} ORDER BY id DESC LIMIT 1`)
  )[0]!.id as number;
  // The old field: a self link, a duplicate, a word already in `related`, a dangling row
  await payload.db.drizzle.execute(sql`
    INSERT INTO "words_rels" ("order", "parent_id", "path", "words_id") VALUES
      (1, ${a}, 'relatedWords', ${a}), (2, ${a}, 'relatedWords', ${b}), (3, ${a}, 'relatedWords', ${c}),
      (4, ${a}, 'relatedWords', ${b}), (5, ${a}, 'relatedWords', NULL)`);
  await payload.db.drizzle.execute(sql`
    INSERT INTO "_words_v_rels" ("order", "parent_id", "path", "words_id") VALUES
      (1, ${version}, 'version.relatedWords', ${a}), (2, ${version}, 'version.relatedWords', ${b}),
      (3, ${version}, 'version.relatedWords', ${c})`);
}, 60_000);

afterAll(async () => {
  await payload.delete({ collection: "words", where: { slug: { in: slugs } } });
});

describe("related_words_to_related migration", () => {
  it("copies new links after the existing rows and skips self links, duplicates and known words, twice over", async () => {
    const args = { db: payload.db.drizzle, payload } as never;
    await up(args);
    await up(args);
    const main = await rows(
      sql`SELECT word_id, relation, _order, id FROM "words_related" WHERE _parent_id = ${a} ORDER BY _order`,
    );
    expect(main.map((r) => [r.word_id, r.relation, r._order])).toEqual([
      [c, "gleich", 1],
      [b, "verwandt", 2],
    ]);
    expect(String(main[1]!.id)).toHaveLength(24);
    const versions = await rows(
      sql`SELECT word_id, relation, _order, _uuid FROM "_words_v_version_related" WHERE _parent_id = ${version} ORDER BY _order`,
    );
    expect(versions.map((r) => [r.word_id, r.relation, r._order])).toEqual([
      [c, "gleich", 1],
      [b, "verwandt", 2],
    ]);
    expect(String(versions[1]!._uuid)).toHaveLength(24);
  });

  it("finds the words that list a word as related", async () => {
    const { docs } = await payload.find({
      collection: "words",
      depth: 0,
      where: { "related.word": { in: [b] } },
    });
    expect(docs.map((d) => d.id)).toEqual([a]);
  });
});
