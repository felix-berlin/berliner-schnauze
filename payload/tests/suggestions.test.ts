import {
  ADDITIONAL_EXAMPLE_MAX,
  ADDITIONAL_MEANING_MAX,
  ALTERNATIVE_SPELLING_MAX,
  ORIGIN_MAX,
} from "bs-shared/submissionLimits";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getTestPayload } from "./helpers/payload";

const WORD = "suggestions-test-wort";

afterEach(async () => {
  vi.restoreAllMocks();
  delete process.env.SUGGEST_MAIL_TO;
  const payload = await getTestPayload();
  await payload.delete({ collection: "suggestions", where: { berlinerWord: { equals: WORD } } });
});

const data = { berlinerWord: WORD, translation: "Testwort", userMail: "fan@example.com" };

describe("suggestions", () => {
  it("mails the editors with the suggester as reply target", async () => {
    process.env.SUGGEST_MAIL_TO = "redaktion@example.com";
    const payload = await getTestPayload();
    const send = vi.spyOn(payload, "sendEmail").mockResolvedValue(undefined);

    const doc = await payload.create({ collection: "suggestions", data });

    expect(doc.status).toBe("new");
    expect(send).toHaveBeenCalledOnce();
    const mail = send.mock.calls[0]![0] as { replyTo: string; text: string; to: string };
    expect(mail.to).toBe("redaktion@example.com");
    expect(mail.replyTo).toBe("fan@example.com");
    expect(mail.text).toContain(`Berliner Wort: ${WORD}`);
  });

  it("keeps the suggestion when the mail fails", async () => {
    process.env.SUGGEST_MAIL_TO = "redaktion@example.com";
    const payload = await getTestPayload();
    vi.spyOn(payload, "sendEmail").mockRejectedValue(new Error("smtp down"));

    await payload.create({ collection: "suggestions", data });

    const { totalDocs } = await payload.count({
      collection: "suggestions",
      where: { berlinerWord: { equals: WORD } },
    });
    expect(totalDocs).toBe(1);
  });

  it("accepts the form's empty optional fields and mails without a reply target", async () => {
    process.env.SUGGEST_MAIL_TO = "redaktion@example.com";
    const payload = await getTestPayload();
    const send = vi.spyOn(payload, "sendEmail").mockResolvedValue(undefined);

    await payload.create({
      collection: "suggestions",
      data: { ...data, example: "", userMail: "", userName: "" },
    });

    expect(send.mock.calls[0]![0]).not.toHaveProperty("replyTo");
  });

  it("sends no mail on update", async () => {
    process.env.SUGGEST_MAIL_TO = "redaktion@example.com";
    const payload = await getTestPayload();
    const send = vi.spyOn(payload, "sendEmail").mockResolvedValue(undefined);
    const doc = await payload.create({ collection: "suggestions", data });
    send.mockClear();

    await payload.update({ collection: "suggestions", id: doc.id, data: { status: "rejected" } });

    expect(send).not.toHaveBeenCalled();
  });
});

describe("suggestions: adopt and lock", () => {
  const SLUG = "suggestions-test-wort";
  const SIMILAR_SLUG = "suggestions-test-woert";
  const SPELLINGS = [WORD, "Suggestions Test Wort", "Suggestions Test Wort 2", "..."];
  const user = async () => {
    const payload = await getTestPayload();
    const found = await payload.find({
      collection: "users",
      where: { email: { equals: "suggest-lock@test.local" } },
      limit: 1,
    });
    return { ...found.docs[0]!, collection: "users" as const };
  };
  const wordCount = async (slug = SLUG) => {
    const payload = await getTestPayload();
    return (await payload.count({ collection: "words", where: { slug: { equals: slug } } }))
      .totalDocs;
  };
  const accepted = async (extra: Record<string, unknown> = {}) => {
    const payload = await getTestPayload();
    const doc = await payload.create({ collection: "suggestions", data });
    return payload.update({
      collection: "suggestions",
      id: doc.id,
      data: { status: "accepted", ...extra },
      depth: 0,
    });
  };

  beforeAll(async () => {
    const payload = await getTestPayload();
    await payload.delete({
      collection: "users",
      where: { email: { equals: "suggest-lock@test.local" } },
    });
    await payload.create({
      collection: "users",
      data: { email: "suggest-lock@test.local", password: "x".repeat(16) },
    });
  });
  afterAll(async () => {
    const payload = await getTestPayload();
    await payload.delete({
      collection: "users",
      where: { email: { equals: "suggest-lock@test.local" } },
    });
  });
  const clean = async () => {
    const payload = await getTestPayload();
    await payload.delete({ collection: "suggestions", where: { berlinerWord: { in: SPELLINGS } } });
    await payload.delete({
      collection: "words",
      trash: true,
      where: { slug: { in: [SLUG, SIMILAR_SLUG] } },
    });
  };
  beforeEach(clean);
  afterEach(clean);

  describe("similar words", () => {
    it("lists a word with the same spelling, and only on create or a spelling change", async () => {
      const payload = await getTestPayload();
      const word = await payload.create({
        collection: "words",
        data: { berlinerisch: "Suggestions-Test-Wort", slug: SIMILAR_SLUG },
      });
      const doc = await payload.create({
        collection: "suggestions",
        data: { ...data, berlinerWord: "Suggestions Test Wort" },
        depth: 0,
      });
      expect(doc.similarWords).toEqual([word.id]);

      await payload.update({
        collection: "words",
        id: word.id,
        data: { berlinerisch: "Ganz anders" },
      });
      const sameSpelling = await payload.update({
        collection: "suggestions",
        id: doc.id,
        data: { berlinerWord: "Suggestions Test Wort", status: "rejected" },
        depth: 0,
      });
      expect(sameSpelling.similarWords).toEqual([word.id]); // spelling unchanged: no new search
      const changed = await payload.update({
        collection: "suggestions",
        id: doc.id,
        data: { berlinerWord: "Suggestions Test Wort 2" },
        depth: 0,
      });
      expect(changed.similarWords).toEqual([]);
    });

    it("does not list the suggestion's own word", async () => {
      const payload = await getTestPayload();
      const own = await payload.create({
        collection: "words",
        data: { berlinerisch: WORD, slug: SLUG },
      });
      // A different spelling first, so the change to the word's own spelling really runs the search.
      const doc = await accepted({ word: own.id, berlinerWord: "Ganz Anders" }); // a hand-chosen draft word stays unlocked
      const again = await payload.update({
        collection: "suggestions",
        id: doc.id,
        data: { berlinerWord: WORD },
        depth: 0,
      });
      expect(again.similarWords).toEqual([]);
    });

    it("names the similar words in the editors' mail, and adds no line without any", async () => {
      process.env.SUGGEST_MAIL_TO = "redaktion@example.com";
      const payload = await getTestPayload();
      const send = vi.spyOn(payload, "sendEmail").mockResolvedValue(undefined);
      await payload.create({
        collection: "words",
        data: { berlinerisch: "Suggestions-Test-Wort", slug: SIMILAR_SLUG },
      });

      await payload.create({
        collection: "suggestions",
        data: { ...data, berlinerWord: "Suggestions Test Wort" },
      });
      expect((send.mock.calls[0]![0] as { text: string }).text).toContain(
        `Ähnliche Wörter: Suggestions-Test-Wort (${SIMILAR_SLUG})`,
      );

      send.mockClear();
      await payload.create({
        collection: "suggestions",
        data: { ...data, berlinerWord: "Suggestions Test Wort 2" },
      });
      expect((send.mock.calls[0]![0] as { text: string }).text).not.toContain("Ähnliche Wörter");
    });

    it("keeps the suggestion when the search fails", async () => {
      const payload = await getTestPayload();
      vi.spyOn(payload, "find").mockRejectedValueOnce(new Error("db down"));
      const doc = await payload.create({ collection: "suggestions", data });
      expect(doc.id).toBeDefined();
    });
  });

  describe("accepting", () => {
    it("creates one published word with the suggestion's content", async () => {
      const payload = await getTestPayload();
      const doc = await payload.create({
        collection: "suggestions",
        data: { ...data, example: "Ein Satz." },
      });
      const done = await payload.update({
        collection: "suggestions",
        id: doc.id,
        data: { status: "accepted" },
        depth: 1,
      });
      const word = done.word as {
        _status: string;
        slug: string;
        berlinerisch: string;
        translations: { translation: string }[];
        examples: { example: string }[];
        publishedAt?: string;
      };
      expect(word).toMatchObject({ slug: SLUG, _status: "published", berlinerisch: WORD });
      expect(word.publishedAt).toBeTruthy();
      expect(word.translations[0]!.translation).toBe("Testwort");
      expect(word.examples[0]!.example).toBe("Ein Satz.");

      // The live word locks the suggestion, so no second word can follow from saving it again.
      await expect(
        payload.update({ collection: "suggestions", id: doc.id, data: { status: "new" } }),
      ).rejects.toThrow(/gesperrt/);
      expect(await wordCount()).toBe(1);
    });

    it("creates the word when the suggestion is accepted on create, with no example", async () => {
      const payload = await getTestPayload();
      const doc = await payload.create({
        collection: "suggestions",
        data: { ...data, status: "accepted" },
        depth: 1,
      });
      expect((doc.word as { examples: unknown[] }).examples).toEqual([]);
      expect(await wordCount()).toBe(1);
    });

    it("links a word chosen by hand instead of creating one", async () => {
      const payload = await getTestPayload();
      const word = await payload.create({
        collection: "words",
        data: { berlinerisch: "Vorhanden", slug: SLUG },
      });
      expect((await accepted({ word: word.id })).word).toBe(word.id);
      expect(await wordCount()).toBe(1);
    });

    it("refuses a taken slug and an empty one, and leaves everything as it was", async () => {
      const payload = await getTestPayload();
      await payload.create({ collection: "words", data: { berlinerisch: "Anders", slug: SLUG } });
      const doc = await payload.create({ collection: "suggestions", data });
      await expect(
        payload.update({ collection: "suggestions", id: doc.id, data: { status: "accepted" } }),
      ).rejects.toMatchObject({ status: 400, message: expect.stringMatching(/schon ein Wort/) });
      expect((await payload.findByID({ collection: "suggestions", id: doc.id })).status).toBe(
        "new",
      );
      expect(await wordCount()).toBe(1);

      const empty = await payload.create({
        collection: "suggestions",
        data: { ...data, berlinerWord: "..." },
      });
      await expect(
        payload.update({ collection: "suggestions", id: empty.id, data: { status: "accepted" } }),
      ).rejects.toMatchObject({ status: 400, message: expect.stringMatching(/Slug/) });
    });
  });

  it("names the trash when a trashed word holds the slug", async () => {
    const payload = await getTestPayload();
    const word = await payload.create({
      collection: "words",
      data: { berlinerisch: "Anders", slug: SLUG },
    });
    await payload.update({
      collection: "words",
      id: word.id,
      data: { deletedAt: new Date().toISOString() },
    });
    const doc = await payload.create({ collection: "suggestions", data });
    await expect(
      payload.update({ collection: "suggestions", id: doc.id, data: { status: "accepted" } }),
    ).rejects.toMatchObject({ status: 400, message: expect.stringMatching(/Papierkorb/) });
  });

  describe("lock", () => {
    const edit = async (id: number, overrides: Record<string, unknown> = {}) => {
      const payload = await getTestPayload();
      return payload.update({
        collection: "suggestions",
        id,
        data: { translation: "geändert" },
        user: await user(),
        overrideAccess: false,
        ...overrides,
      });
    };
    const publish = async (id: number, status: "published" | "draft" = "published") => {
      const payload = await getTestPayload();
      await payload.update({ collection: "words", id, data: { _status: status } });
    };

    it("is derived from the word: locked while live, open again when withdrawn, locked on republish", async () => {
      const payload = await getTestPayload();
      const doc = await accepted(); // accepting publishes the new word
      const wordId = doc.word as number;
      const lockedByWord = async () =>
        (await payload.findByID({ collection: "suggestions", id: doc.id })).lockedByWord;

      expect(await lockedByWord()).toBe(true);
      await expect(edit(doc.id)).rejects.toThrow(/not allowed|Forbidden/i);

      await publish(wordId, "draft");
      expect(await lockedByWord()).toBe(false);
      expect((await edit(doc.id, { data: { translation: "wieder offen" } })).translation).toBe(
        "wieder offen",
      ); // positive control: a real user may edit

      await publish(wordId);
      expect(await lockedByWord()).toBe(true);
      await expect(edit(doc.id, { data: { translation: "gesperrt?" } })).rejects.toThrow(
        /not allowed|Forbidden/i,
      );
      expect((await payload.findByID({ collection: "suggestions", id: doc.id })).translation).toBe(
        "wieder offen",
      );
    });

    it("also refuses Local API and bulk updates, with a readable message", async () => {
      const payload = await getTestPayload();
      const doc = await accepted();
      await publish(doc.word as number);

      await expect(
        payload.update({ collection: "suggestions", id: doc.id, data: { translation: "x" } }),
      ).rejects.toMatchObject({ status: 403, message: expect.stringMatching(/gesperrt/) });
      const bulk = await payload.update({
        collection: "suggestions",
        where: { id: { equals: doc.id } },
        data: { translation: "x" },
      });
      expect(bulk.errors).toHaveLength(1);
      expect((await payload.findByID({ collection: "suggestions", id: doc.id })).translation).toBe(
        "Testwort",
      );
    });

    it("locks every suggestion of the word, and one linked to an already live word at once", async () => {
      const payload = await getTestPayload();
      const word = await payload.create({
        collection: "words",
        data: { berlinerisch: "Live", slug: SLUG, _status: "published" },
      });
      const a = await accepted({ word: word.id });
      const b = await accepted({ word: word.id });
      for (const id of [a.id, b.id])
        expect((await payload.findByID({ collection: "suggestions", id })).lockedByWord).toBe(true);
    });

    it("unlocks when the word is deleted, and lets the suggestion be deleted while locked", async () => {
      const payload = await getTestPayload();
      const doc = await accepted();
      await publish(doc.word as number);
      await payload.delete({ collection: "words", id: doc.word as number });
      expect((await edit(doc.id)).translation).toBe("geändert");
      await publish((await accepted()).word as number);
    });
  });

  it("keeps up to three sources, each with a text and/or an http(s) link", async () => {
    const payload = await getTestPayload();
    const doc = await payload.create({
      collection: "suggestions",
      data: {
        ...data,
        sources: [
          { text: "Wahrig" },
          { url: "https://example.test/e" },
          { text: "B", url: "http://example.test/b" },
        ],
      },
    });
    expect(doc.sources).toHaveLength(3);
  });

  it.each([
    ["an entry with neither text nor link", [{ text: " ", url: "" }]],
    ["a javascript: link", [{ text: "Book", url: "javascript:alert(1)" }]],
    ["a text over 200", [{ text: "a".repeat(201) }]],
    ["a link over 500", [{ url: `https://example.test/${"a".repeat(500)}` }]],
    ["four entries", Array.from({ length: 4 }, () => ({ text: "Book" }))],
  ])("refuses %s", async (_, sources) => {
    const payload = await getTestPayload();
    await expect(
      payload.create({ collection: "suggestions", data: { ...data, sources } as never }),
    ).rejects.toThrow();
  });

  it("lists the sources in the editor mail", async () => {
    process.env.SUGGEST_MAIL_TO = "redaktion@example.com";
    const payload = await getTestPayload();
    const send = vi.spyOn(payload, "sendEmail").mockResolvedValue(undefined);
    await payload.create({
      collection: "suggestions",
      data: { ...data, sources: [{ text: "Wahrig", url: "https://example.test/e" }] },
    });
    const mail = send.mock.calls[0]![0] as { text: string };
    expect(mail.text).toContain("Quelle 1: Wahrig – https://example.test/e");
  });
});

describe("suggestions: more word fields", () => {
  const SLUG = "suggestions-test-wort";
  const P = "sugg-more-";
  const rows = (n: number, text = "x") =>
    Array.from({ length: n }, (_, i) => ({ text: `${text}${i}` }));
  const make = async (extra: Record<string, unknown> = {}) =>
    (await getTestPayload()).create({
      collection: "suggestions",
      data: { ...data, ...extra } as never,
    });
  const clean = async () => {
    const payload = await getTestPayload();
    await payload.delete({ collection: "suggestions", where: { berlinerWord: { equals: WORD } } });
    for (const collection of ["words", "themen", "word-types"] as const)
      await payload.delete({
        collection,
        trash: true,
        where: { slug: { in: [SLUG, `${P}thema`, `${P}art`] } },
      } as never);
  };
  beforeEach(clean);
  afterEach(clean);

  it("stores the fields", async () => {
    const payload = await getTestPayload();
    const thema = await payload.create({
      collection: "themen",
      data: { name: "Platzhalter", slug: `${P}thema` } as never,
    });
    const type = await payload.create({
      collection: "word-types",
      data: { name: "Platzhalterart", slug: `${P}art` } as never,
    });
    const doc = await make({
      alternativeSpellings: rows(2, "a"),
      origin: "Herkunft",
      additionalMeanings: rows(5, "m"),
      additionalExamples: rows(5, "e"),
      wordType: type.id,
      article: "die",
      plural: "Testwörter",
      themen: [thema.id],
    });
    const read = await payload.findByID({ collection: "suggestions", id: doc.id, depth: 0 });
    expect(read.alternativeSpellings).toHaveLength(2);
    expect(read.origin).toBe("Herkunft");
    expect(read.additionalMeanings).toHaveLength(5);
    expect(read.additionalExamples).toHaveLength(5);
    expect(read).toMatchObject({ wordType: type.id, article: "die", plural: "Testwörter" });
    expect(read.themen).toEqual([thema.id]);
  });

  it("is optional: a suggestion without the fields is unchanged", async () => {
    const doc = await make();
    expect(doc.origin ?? null).toBeNull();
    expect(doc.additionalMeanings ?? []).toEqual([]);
  });

  it.each([
    ["six more meanings", { additionalMeanings: rows(6) }],
    ["six more examples", { additionalExamples: rows(6) }],
    ["eleven spellings", { alternativeSpellings: rows(11) }],
    [
      "a long spelling",
      { alternativeSpellings: [{ text: "a".repeat(ALTERNATIVE_SPELLING_MAX + 1) }] },
    ],
    ["a long meaning", { additionalMeanings: [{ text: "a".repeat(ADDITIONAL_MEANING_MAX + 1) }] }],
    ["a long example", { additionalExamples: [{ text: "a".repeat(ADDITIONAL_EXAMPLE_MAX + 1) }] }],
    ["a long origin", { origin: "a".repeat(ORIGIN_MAX + 1) }],
    ["an unknown article", { article: "den" }],
  ])("refuses %s", async (_, extra) => {
    await expect(make(extra)).rejects.toThrow();
  });

  it("carries the fields into the new word on accept", async () => {
    const payload = await getTestPayload();
    const thema = await payload.create({
      collection: "themen",
      data: { name: "Platzhalter", slug: `${P}thema` } as never,
    });
    const type = await payload.create({
      collection: "word-types",
      data: { name: "Platzhalterart", slug: `${P}art` } as never,
    });
    const doc = await make({
      example: "Erster Satz.",
      alternativeSpellings: [{ text: "Testwordt" }, { text: " " }],
      origin: "Erste Zeile\n\nZweiter Absatz",
      additionalMeanings: [{ text: "zweite Bedeutung" }],
      additionalExamples: [{ text: "Zweiter Satz." }],
      wordType: type.id,
      article: "das",
      plural: "Testwörter",
      themen: [thema.id],
    });
    const done = await payload.update({
      collection: "suggestions",
      id: doc.id,
      data: { status: "accepted" },
      depth: 0,
    });
    const word = await payload.findByID({
      collection: "words",
      id: done.word as number,
      depth: 0,
      draft: false,
    });
    expect(word.translations?.map((t) => t.translation)).toEqual(["Testwort", "zweite Bedeutung"]);
    expect(word.examples?.map((e) => e.example)).toEqual(["Erster Satz.", "Zweiter Satz."]);
    expect(word.alternativeWords).toMatchObject([
      { alternativeWord: "Testwordt", kind: "spelling" },
    ]);
    expect(word.alternativeWords).toHaveLength(1);
    expect(word.facts).toHaveLength(1);
    expect(word.facts![0]).toMatchObject({ kind: "herkunft" });
    expect(JSON.stringify(word.facts![0]!.text)).toContain("Zweiter Absatz");
    expect(word.facts![0]!.contributorName ?? null).toBeNull();
    expect(word).toMatchObject({ article: "das", grammar: { plural: "Testwörter" } });
    expect(word.wordTypes).toEqual([type.id]);
    expect(word.themen).toEqual([thema.id]);
  });
});
