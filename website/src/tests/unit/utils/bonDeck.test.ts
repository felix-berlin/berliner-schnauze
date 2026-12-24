import { BATCH_SIZE, dealBatch, toPublic, type DealtCard } from "@utils/bonDeck.ts";
import { describe, expect, it } from "vitest";

const cards = (prefix: string, n: number, isReal: boolean): DealtCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${prefix}${i}`,
    isReal,
    word: `${prefix}${i}`,
    ...(isReal ? { translation: "t" } : {}),
  }));

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const pool = { fake: cards("f", 40, false), real: cards("r", 40, true) };

describe("dealBatch", () => {
  it("deals 20 cards, 10-15 real, no duplicates, none used", () => {
    const used = new Set(["r0", "r1", "f0"]);
    for (let seed = 0; seed < 200; seed++) {
      const batch = dealBatch(pool, used, seeded(seed));
      expect(batch).toHaveLength(BATCH_SIZE);
      const real = batch.filter((c) => c.isReal).length;
      expect(real).toBeGreaterThanOrEqual(10);
      expect(real).toBeLessThanOrEqual(15);
      expect(new Set(batch.map((c) => c.id)).size).toBe(BATCH_SIZE);
      expect(batch.some((c) => used.has(c.id))).toBe(false);
    }
  });

  it("shuffles (not always real first)", () => {
    const realFirst = Array.from({ length: 50 }, (_, s) =>
      dealBatch(pool, new Set(), seeded(s)),
    ).filter((b) => b.slice(0, b.filter((c) => c.isReal).length).every((c) => c.isReal));
    expect(realFirst.length).toBeLessThan(50);
  });

  it("throws when a side cannot supply its share", () => {
    expect(() => dealBatch({ ...pool, real: cards("r", 5, true) }, new Set())).toThrow(
      "pool too small",
    );
    expect(() => dealBatch({ ...pool, fake: cards("f", 3, false) }, new Set())).toThrow(
      "pool too small",
    );
    expect(() => dealBatch(pool, new Set(pool.real.map((c) => c.id)))).toThrow("pool too small");
  });
});

describe("toPublic", () => {
  it("exposes only the position as id and the word, no solution fields", () => {
    const card = {
      ...pool.real[0],
      answer: true,
      answeredAt: 1,
      category: "invented",
      slug: "kiez",
    } as DealtCard;
    expect(toPublic(card, 3)).toEqual({ id: "3", word: card.word });
  });
});
