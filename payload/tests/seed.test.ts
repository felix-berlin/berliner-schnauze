import type { Payload } from "payload";

import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { assertLocalDatabase } from "../src/seed/assertLocalDatabase";
import { E2E_WORD_SLUGS, SEED_WORD_SLUGS, SEEDED, seededSlugs, seedE2e } from "../src/seed/e2e";
import { seedHomeStats } from "../src/seed/homeStatsSeed";
import { getTestPayload } from "./helpers/payload";

let payload: Payload;

/** The test database is shared: take the seeded data out again, other test files create words like `aasen` themselves. */
const cleanup = async () => {
  const { themen, words } = seededSlugs();
  await payload.delete({ collection: "words", where: { slug: { in: words } } });
  await payload.delete({ collection: "themen", where: { slug: { in: themen } } });
  await payload.delete({ collection: "posts", where: { slug: { in: SEEDED.posts } } });
  await payload.delete({ collection: "pages", where: { slug: { in: SEEDED.pages } } });
  await payload.delete({
    collection: "changelogs",
    where: { version: { in: SEEDED.changelogs } },
  });
  await payload.delete({ collection: "media", where: { wpPath: { in: SEEDED.media } } });
};

beforeAll(async () => {
  payload = await getTestPayload();
  await cleanup();
  await seedE2e(payload);
  await seedE2e(payload); // twice: must not duplicate anything
}, 120_000);

afterAll(cleanup);

const slugs = async (collection: "words" | "themen" | "posts" | "pages") =>
  (
    await payload.find({ collection, depth: 0, draft: true, limit: 500, pagination: false })
  ).docs.map((d) => (d as { slug?: string | null }).slug);

describe("docs/test-words.md", () => {
  it("lists exactly the seed words", () => {
    const doc = readFileSync(new URL("../../docs/test-words.md", import.meta.url), "utf8");
    const listed = [...doc.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]!);
    for (const slug of SEED_WORD_SLUGS)
      expect(listed, `${slug} missing in docs/test-words.md`).toContain(slug);
    const table = doc.split("\n").filter((l) => l.startsWith("| `"));
    expect(
      table.length,
      "docs/test-words.md: expected table rows starting with | `slug` | (one row per seed word, slugs in backticks in the first cell)",
    ).toBeGreaterThan(0);
    const documented = table.flatMap((l) =>
      [...l.split("|")[1]!.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]!),
    );
    expect([...documented].sort()).toEqual([...SEED_WORD_SLUGS].sort());
  });
});

describe("seed word count", () => {
  // website/src/utils/wordOfTheDay.ts (pickWordOfTheDay) is not importable here (Astro aliases), so this repeats its
  // rule: sorted slugs, indexed by the UTC day number of E2E_PINNED_DAY (2026-01-19, Berlin) modulo the word count.
  it("has exactly 28 words and puts abjang on the pinned word-of-the-day index", () => {
    expect(SEED_WORD_SLUGS).toHaveLength(28);
    const sorted = [...SEED_WORD_SLUGS].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const dayNumber = Math.floor(Date.UTC(2026, 0, 19) / 86_400_000);
    expect(sorted[dayNumber % sorted.length]).toBe("abjang");
    expect(sorted.indexOf("abjang")).toBe(4); // a new word must not sort before "abjang"
  });
});

describe("seedHomeStats", () => {
  it("adds nothing on another run (seedE2e already ran it twice)", async () => {
    expect(await seedHomeStats(payload)).toEqual({ votes: 0, games: 0 });
  });

  it("throws when a fixed seed word is missing", async () => {
    const empty = { find: async () => ({ docs: [] }) } as never;
    await expect(seedHomeStats(empty)).rejects.toThrow(/seed words missing: bolle/);
  });
});

describe("seedE2e", () => {
  it("creates every word the specs navigate to, once", async () => {
    const found = await slugs("words");
    for (const slug of E2E_WORD_SLUGS) expect(found.filter((s) => s === slug)).toHaveLength(1);
    expect(new Set(found).size).toBe(found.length);
  });

  it("publishes the words and fills the derived fields through the save hook", async () => {
    const { docs } = await payload.find({
      collection: "words",
      where: { slug: { equals: "anmachen" } },
      depth: 0,
    });
    expect(docs[0]?._status).toBe("published");
    expect(docs[0]?.derived?.wordGroup).toBe("A");
    expect(docs[0]?.derived?.soundexCode).toBeTruthy();
  });

  it("gives the imprint a picture and the privacy page none", async () => {
    const { docs } = await payload.find({
      collection: "pages",
      depth: 0,
      draft: true,
      sort: "slug",
      where: { slug: { in: SEEDED.pages } },
    });
    expect(docs.map((d) => [d.slug, !!d.image])).toEqual([
      ["datenschutz", false],
      ["impressum", true],
    ]);
  });

  it("seeds votes for abjang so the word-page badge has a share", async () => {
    const { docs } = await payload.find({
      collection: "words",
      depth: 0,
      limit: 1,
      where: { slug: { equals: "abjang" } },
    });
    expect(docs[0]).toBeTruthy();
    const votes = await payload.count({
      collection: "word-feedback",
      where: { word: { equals: docs[0]!.id } },
    });
    expect(votes.totalDocs).toBeGreaterThan(0);
  });

  it("links related words and marks the berolinismus", async () => {
    const { docs } = await payload.find({
      collection: "words",
      where: { slug: { equals: "abjang" } },
      depth: 1,
    });
    const related = (docs[0]?.related ?? []).map((r) =>
      typeof r.word === "object" ? r.word?.slug : r.word,
    );
    expect(related).toEqual(expect.arrayContaining(["alex", "anmachen", "ab"]));
    const alex = await payload.find({
      collection: "words",
      where: { slug: { equals: "alex" } },
      depth: 0,
    });
    expect(alex.docs[0]?.berolinismus).toBe(true);
  });

  it("gives akademiebusen a gallery image", async () => {
    const { docs } = await payload.find({
      collection: "words",
      where: { slug: { equals: "akademiebusen" } },
      depth: 1,
    });
    expect(docs[0]?.images?.length).toBeGreaterThan(0);
  });

  it("has a similar-sounding neighbour for the phonology specs", async () => {
    const found = await slugs("words");
    expect(found).toEqual(expect.arrayContaining(["anmachen", "anmachn"]));
    const { docs } = await payload.find({
      collection: "words",
      where: { slug: { in: ["anmachen", "anmachn"] } },
      depth: 0,
    });
    expect(new Set(docs.map((d) => d.derived?.soundexCode)).size).toBe(1);
  });

  it("creates at least ten themen, a published post and the legal pages", async () => {
    expect((await slugs("themen")).length).toBeGreaterThanOrEqual(10);
    expect(
      (
        await payload.find({
          collection: "posts",
          where: { _status: { equals: "published" } },
          depth: 0,
        })
      ).totalDocs,
    ).toBeGreaterThanOrEqual(1);
    expect(await slugs("pages")).toEqual(expect.arrayContaining(["datenschutz", "impressum"]));
  });

  it("fills the site globals", async () => {
    expect((await payload.findGlobal({ slug: "navigation" })).main?.length).toBeGreaterThan(0);
    expect((await payload.findGlobal({ slug: "company" })).platforms?.length).toBeGreaterThan(0);
  });
});

describe("assertLocalDatabase", () => {
  it("accepts local hosts", () => {
    expect(() => assertLocalDatabase("postgres://u:p@localhost:5432/bs_e2e")).not.toThrow();
    expect(() => assertLocalDatabase("postgres://u:p@127.0.0.1/bs_e2e")).not.toThrow();
  });

  it.each([
    "postgres://u:p@postgres:5432/berliner",
    "postgres://u:p@127.0.0.1:5432/berliner",
    "postgres://u:p@localhost/berliner_schnauze",
  ])(
    "refuses a local host with a database not named for e2e: %j (the prod compose DB is local too)",
    (url) => {
      expect(() => assertLocalDatabase(url)).toThrow();
    },
  );

  it("accepts the smoke database", () => {
    expect(() => assertLocalDatabase("postgres://u:p@127.0.0.1/bs_smoke")).not.toThrow();
  });

  it.each(["postgres://u:p@db.prod.example/berliner_schnauze", "", "not a url"])(
    "refuses %j: the seed writes invented words",
    (url) => {
      expect(() => assertLocalDatabase(url)).toThrow();
    },
  );
});
