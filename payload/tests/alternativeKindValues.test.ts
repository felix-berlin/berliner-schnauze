import type { Payload } from "payload";

import { sql } from "@payloadcms/db-postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { up } from "../src/migrations/20261206_120000_alternative_word_kind_values";
import { getTestPayload } from "./helpers/payload";

let payload: Payload;
let wordId: number;

const kinds = async () => {
  const { docs } = await payload.find({
    collection: "words",
    where: { id: { equals: wordId } },
    draft: true,
  });
  return Object.fromEntries(
    (docs[0]?.alternativeWords ?? []).map((a) => [a.alternativeWord, a.kind ?? null]),
  );
};

beforeAll(async () => {
  payload = await getTestPayload();
  await payload.delete({ collection: "words", where: { slug: { equals: "kind-values-wort" } } });
  wordId = (
    await payload.create({
      collection: "words",
      data: {
        berlinerisch: "Bummeln",
        slug: "kind-values-wort",
        _status: "published",
        alternativeWords: [
          { alternativeWord: "Bummelei", kind: "spelling" },
          { alternativeWord: "Bummler", kind: "short" },
          { alternativeWord: "unbekannt", kind: "short" },
        ],
      } as never,
    })
  ).id;
  // Words from before the field have no kind.
  const db = payload.db.drizzle;
  await db.execute(
    sql`UPDATE "words_alternative_words" SET "kind" = NULL WHERE "_parent_id" = ${wordId} AND "alternative_word" <> 'Bummler'`,
  );
  await db.execute(
    sql`UPDATE "_words_v_version_alternative_words" a SET "kind" = NULL FROM "_words_v" w WHERE a."_parent_id" = w."id" AND w."parent_id" = ${wordId} AND a."alternative_word" <> 'Bummler'`,
  );
}, 60_000);

afterAll(async () => {
  await payload.delete({ collection: "words", where: { id: { equals: wordId } } });
});

describe("alternative_word_kind_values migration", () => {
  it("fills empty kinds from the reviewed list, leaves unknown rows and set kinds alone, and is repeatable", async () => {
    const args = { db: payload.db.drizzle, payload } as never;
    await up(args);
    await up(args);
    expect(await kinds()).toEqual({ Bummelei: "family", Bummler: "short", unbekannt: null });
  });
});
