import type { Payload } from "payload";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { getTestPayload } from "./helpers/payload";

// Invented words only.
// Payload names the invalid field in its error, not the validator text.
const NEW_ROW_1 = "Alternative Words 1 > Art";
const NEW_ROW_2 = "Alternative Words 2 > Art";

let payload: Payload;
const slug = "alt-kind-test";
const clean = () => payload.delete({ collection: "words", where: { slug: { equals: slug } } });

beforeAll(async () => {
  payload = await getTestPayload();
  await clean();
}, 60_000);
afterAll(clean);

describe("words.alternativeWords[].kind", () => {
  it("rejects a new entry without a kind, but keeps an existing one with null saveable", async () => {
    const data = { berlinerisch: "Kindwort", slug, _status: "published" as const };
    await expect(
      payload.create({
        collection: "words",
        data: { ...data, alternativeWords: [{ alternativeWord: "Kindwart" }] },
      }),
    ).rejects.toThrow(NEW_ROW_1);

    const created = await payload.create({
      collection: "words",
      data: { ...data, alternativeWords: [{ alternativeWord: "Kindwart", kind: "spelling" }] },
    });
    expect(created.alternativeWords?.[0]?.kind).toBe("spelling");

    // An existing row from before v23 holds null: saving the word again must still work.
    const row = created.alternativeWords![0]!;
    const saved = await payload.update({
      collection: "words",
      id: created.id,
      data: {
        alternativeWords: [{ alternativeWord: row.alternativeWord, id: row.id, kind: null }],
        berlinerisch: "Kindwort2",
      },
    });
    expect(saved.alternativeWords?.[0]?.kind ?? null).toBeNull();

    // A new row next to it is still checked.
    await expect(
      payload.update({
        collection: "words",
        id: created.id,
        data: { alternativeWords: [...saved.alternativeWords!, { alternativeWord: "Neu" }] },
      }),
    ).rejects.toThrow(NEW_ROW_2);
  });
});
