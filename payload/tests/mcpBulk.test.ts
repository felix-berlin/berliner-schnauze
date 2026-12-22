import type { Payload, PayloadRequest } from "payload";

import { sql } from "@payloadcms/db-postgres/drizzle";
import { createLocalReq } from "payload";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { Word } from "../src/payload-types";

import { mergeWordsTool } from "../src/lib/mcpMergeWords";
import { createRedirectsBulkTool } from "../src/lib/mcpRedirects";
import { updateWordsBulkTool } from "../src/lib/mcpWords";
import { transactionDb } from "../src/lib/requestDb";
import { textToLexical } from "../src/lib/suggestionEntry";
import { getTestPayload } from "./helpers/payload";

const EMAIL = "mcp-bulk@test.local";
const PREFIX = "mcp-bulk-wort";
let payload: Payload;
let req: PayloadRequest;
let n = 0;
let intro: string | null | undefined;

type Tool = {
  handler: (
    args: Record<string, unknown>,
    req: PayloadRequest,
  ) => Promise<{ content: { text: string }[]; isError?: boolean }>;
};
type Row = {
  ok: boolean;
  error?: string;
  status?: string;
  skipped?: number;
  moved?: Record<string, number>;
  lostCredits?: unknown[];
};
/** Calls the tool the way the plugin does: with a request marked as MCP. */
const call = async (tool: Tool, args: Record<string, unknown>) => {
  const result = await tool.handler(args, req);
  return JSON.parse(result.content[0]!.text) as { ok: number; failed: number; results: Row[] };
};
const merge = async (target: number, ...duplicates: number[]) =>
  (await call(mergeWordsTool, { merges: [{ target, duplicates }] })).results[0]!;

const word = async (data: Record<string, unknown> = {}, draft = false) => {
  const name = `${PREFIX}-${++n}`;
  return (await payload.create({
    collection: "words",
    data: { berlinerisch: name, slug: name, _status: draft ? "draft" : "published", ...data },
    draft,
  } as never)) as Word;
};
const saveDraft = async (id: number, data: Partial<Word>) =>
  payload.update({ collection: "words", id, data, draft: true });
const get = async (id: number, draft = false) =>
  payload.findByID({ collection: "words", id, depth: 0, draft, trash: true });
const trash = (id: number) =>
  payload.update({ collection: "words", id, data: { deletedAt: new Date().toISOString() } });
const comment = async (wordId: number, data: Record<string, unknown> = {}) =>
  payload.create({
    collection: "comments",
    data: { word: wordId, text: "Jeschichte", status: "published", ...data } as never,
    context: { skipCommentHooks: true },
    req: { user: req.user } as never,
  });
const redirectFrom = async (from: string) =>
  (await payload.find({ collection: "redirects", where: { from: { equals: from } }, depth: 0 }))
    .docs;
const stats = async (wordId: number) =>
  (
    await payload.find({
      collection: "word-stats",
      where: { word: { equals: wordId } },
      depth: 0,
      sort: "day",
    })
  ).docs.map((s) => [s.day, s.views, s.audio, s.shares, s.clicks]);
const stat = async (
  wordId: number,
  day: string,
  views: number,
  audio = 0,
  shares = 0,
  clicks = 0,
) =>
  payload.create({
    collection: "word-stats",
    data: { word: wordId, day, views, audio, shares, clicks },
  });

beforeAll(async () => {
  payload = await getTestPayload();
  const user = await payload.create({
    collection: "users",
    data: { email: EMAIL, password: "x".repeat(16) },
  });
  req = await createLocalReq({ user: { ...user, collection: "users" } as never }, payload);
  req.payloadAPI = "MCP";
  ({ intro } = await payload.findGlobal({ slug: "home", depth: 0 }));
});

afterAll(async () => {
  await payload.updateGlobal({
    slug: "home",
    data: { tryWords: [], intro, _status: "published" } as never,
  });
  await payload.delete({ collection: "redirects", where: { from: { like: PREFIX } } });
  await payload.delete({ collection: "suggestions", where: { text: { equals: PREFIX } } });
  await payload.delete({
    collection: "words",
    where: { berlinerisch: { like: PREFIX } },
    trash: true,
  });
  await payload.delete({ collection: "users", where: { email: { equals: EMAIL } } });
});

describe("createRedirectsBulk", () => {
  it("creates the valid ones and reports the rest", async () => {
    const [live, draft] = [await word(), await word({}, true)];
    const p = `/wort/${PREFIX}-r`;
    const to = { collection: "words", id: live.id };
    const { ok, failed, results } = await call(createRedirectsBulkTool, {
      redirects: [
        { from: `${p}1/`, to },
        { from: `${p}2`, to: { url: "/wort/neu" } },
        { from: `${p}1`, to },
        { from: `${p}1`, to: { url: "/wort/anders" } },
        { from: `${p}3`, to: { url: "https://evil.example/x" } },
        { from: `${p}4`, to: { collection: "words", id: draft.id } },
        { from: "https://evil.example/x", to },
        { from: `${p}5?a=1`, to },
      ],
    });
    expect(results.map((r) => r.status ?? "refused")).toEqual([
      "created",
      "created",
      "exists",
      ...Array.from({ length: 5 }, () => "refused"),
    ]);
    expect([ok, failed]).toEqual([3, 5]);
    expect(results.map((r) => r.error ?? "").join()).not.toMatch(/interner Fehler|abgebrochen/);
    expect(results[3]!.error).toContain("gibt es schon");
    expect(results[5]!.error).toContain("nicht veröffentlicht");
    expect(results[4]!.error).toContain("interne Ziele");
    expect((await redirectFrom(`${p}1`))[0]).toMatchObject({
      type: "301",
      to: { reference: { relationTo: "words", value: live.id } },
    });
    for (const i of [3, 4, 5]) expect(await redirectFrom(`${p}${i}`)).toEqual([]);
  });

  it("marks a batch in which everything failed as an error", async () => {
    const result = await createRedirectsBulkTool.handler(
      { redirects: [{ from: "kein-pfad", to: { url: "/x" } }] },
      req,
    );
    expect(result.isError).toBe(true);
  });
});

describe("updateWordsBulk", () => {
  it("appends only new rows to the latest draft, keeps the live page and the credits", async () => {
    const other = await word();
    const live = await word({
      translations: [{ translation: "eins" }],
      examples: [{ example: "Ein Satz.", contributorName: "Cora Geheim" }],
      facts: [{ kind: "herkunft", text: textToLexical("Alter Text.") }],
      grammar: { plural: "Mehrzahl" },
    });
    await saveDraft(live.id, { translations: [{ translation: "eins" }, { translation: "zwei" }] });
    const { results } = await call(updateWordsBulkTool, {
      updates: [
        {
          id: live.id,
          set: { stress: "vorn", grammar: { diminutive: other.id } },
          append: {
            translations: ["zwei", "drei", "drei"],
            alternativeWords: [{ alternativeWord: "Variante", kind: "spelling" }],
            examples: [{ example: "Ein Satz." }, { example: "Noch einer." }],
            facts: [
              { kind: "herkunft", text: "Alter  Text." },
              { kind: "gebrauch", text: "Neuer Text.", sources: [{ text: "Meyer" }] },
            ],
            related: [{ word: other.id, relation: "verwandt" }, { word: other.id }],
          },
        },
        { id: 99_999_999, set: { stress: "x" } },
        { id: other.id },
      ],
    });
    expect(results.map((r) => r.ok)).toEqual([true, false, false]);
    expect(results[0]!.skipped).toBe(5);
    const draft = await get(live.id, true);
    expect(draft.translations?.map((t) => t.translation)).toEqual(["eins", "zwei", "drei"]);
    expect(draft.examples?.map((e) => [e.example, e.contributorName ?? null])).toEqual([
      ["Ein Satz.", "Cora Geheim"],
      ["Noch einer.", null],
    ]);
    expect(draft.facts?.map((f) => f.kind)).toEqual(["herkunft", "gebrauch"]);
    expect(draft.facts?.[1]?.sources?.[0]?.text).toBe("Meyer");
    expect(draft.related).toHaveLength(1);
    expect(draft.grammar).toMatchObject({ plural: "Mehrzahl", diminutive: other.id });
    expect(draft).toMatchObject({ _status: "draft", stress: "vorn" });
    const page = await get(live.id);
    expect(page).toMatchObject({ _status: "published" });
    expect(page.stress ?? null).toBeNull();
    expect(page.translations).toHaveLength(1);
  });

  it("set replaces a list", async () => {
    const w = await word({ translations: [{ translation: "alt" }], themen: [] });
    await call(updateWordsBulkTool, { updates: [{ id: w.id, set: { translations: ["neu"] } }] });
    expect((await get(w.id, true)).translations?.map((t) => t.translation)).toEqual(["neu"]);
  });

  it("set keeps credit, audio link and formatting with the row, wherever it moves", async () => {
    const suggestion = await payload.create({
      collection: "suggestions",
      data: { type: "example", targetWord: (await word()).id, text: PREFIX } as never,
    });
    const credit = { contributorName: "Cora Geheim", contributorSuggestion: suggestion.id };
    const bold = textToLexical("Fetter Text.");
    (bold.root.children[0] as unknown as { children: { format: number }[] }).children[0]!.format =
      1;
    const w = await word({
      examples: [{ example: "Mit Namen.", ...credit }, { example: "Ohne." }],
      facts: [
        { kind: "herkunft", text: bold },
        { kind: "gebrauch", text: textToLexical("Tipfehler."), ...credit },
      ],
    });
    await call(updateWordsBulkTool, {
      updates: [
        {
          id: w.id,
          set: {
            examples: [{ example: "Neu." }, { example: "Ohne." }, { example: "Mit Namen." }],
            facts: [
              { kind: "geschichte", text: "Fetter Text." },
              { kind: "gebrauch", text: "Tippfehler." },
            ],
          },
        },
      ],
    });
    const draft = await get(w.id, true);
    expect(
      draft.examples?.map((e) => [e.contributorName ?? null, e.contributorSuggestion ?? null]),
    ).toEqual([
      [null, null],
      [null, null],
      ["Cora Geheim", suggestion.id],
    ]);
    expect(draft.facts?.[0]).toMatchObject({ kind: "geschichte", text: bold });
    expect(draft.facts?.[1]).toMatchObject(credit);
  });

  it("saves no draft when every row is there already", async () => {
    const w = await word({ translations: [{ translation: "eins" }] });
    const { results } = await call(updateWordsBulkTool, {
      updates: [{ id: w.id, append: { translations: ["eins"] } }],
    });
    expect(results[0]).toMatchObject({ ok: true, status: "unchanged", skipped: 1 });
    expect((await get(w.id, true))._status).toBe("published");
  });

  it("names a wrong linked id and goes on after several of them", async () => {
    const w = await word();
    const bad = { id: w.id, append: { themen: [99_999_999] } };
    const { results } = await call(updateWordsBulkTool, {
      updates: [bad, bad, bad, { id: w.id, set: { stress: "vorn" } }],
    });
    expect(results.map((r) => r.ok)).toEqual([false, false, false, true]);
    expect(results[0]!.error).toContain("verknüpfte id");
  });

  it("saves a new slug as a draft and redirects the old one once it is published", async () => {
    const w = await word();
    const slug = `${PREFIX}-kurz`;
    const { results } = await call(updateWordsBulkTool, { updates: [{ id: w.id, set: { slug } }] });
    expect(results[0]).toMatchObject({ ok: true, status: "draft" });
    expect((await get(w.id, true)).slug).toBe(slug);
    expect((await get(w.id)).slug).toBe(w.slug);
    expect(await redirectFrom(`/wort/${w.slug}`)).toEqual([]);
    await payload.update({ collection: "words", id: w.id, data: { _status: "published" } });
    expect((await redirectFrom(`/wort/${w.slug}`))[0]).toMatchObject({
      to: { reference: { relationTo: "words", value: w.id } },
    });
  });

  it("refuses a slug another word has: live, in the trash or in a draft", async () => {
    const [w, live, trashed, renamed, second] = [
      await word(),
      await word(),
      await word(),
      await word(),
      await word(),
    ];
    await trash(trashed.id);
    const wanted = `${PREFIX}-belegt`;
    const { results } = await call(updateWordsBulkTool, {
      updates: [
        { id: w.id, set: { slug: live.slug } },
        { id: w.id, set: { slug: trashed.slug } },
        { id: renamed.id, set: { slug: wanted } },
        { id: second.id, set: { slug: wanted } },
        { id: renamed.id, set: { slug: wanted, stress: "vorn" } },
        // `renamed` still has this one on its public page
        { id: second.id, set: { slug: renamed.slug } },
      ],
    });
    expect(results.map((r) => r.ok)).toEqual([false, false, true, false, true, false]);
    expect(results[0]!.error).toContain(`#${live.id}`);
    expect(results[1]!.error).toContain("Papierkorb");
    expect(results[3]!.error).toContain(`#${renamed.id}`);
    expect((await get(w.id, true))._status).toBe("published");
  });

  it("takes neither a status nor a malformed slug", async () => {
    const w = await word();
    for (const set of [
      { _status: "published" },
      { deletedAt: "2026-01-01" },
      ...["", "Groß", "zwei wörter", "a/b", "-a", "a--b"].map((slug) => ({ slug })),
    ])
      await expect(call(updateWordsBulkTool, { updates: [{ id: w.id, set }] })).rejects.toThrow();
  });
});

describe("mergeWords", () => {
  beforeEach(async () => {
    await payload.updateGlobal({
      slug: "home",
      data: { tryWords: [], intro, _status: "published" } as never,
    });
  });

  it("publishes the draft and moves everything that hangs on the duplicates", async () => {
    const [target, dup, dup2, third] = [await word(), await word(), await word(), await word()];
    await saveDraft(target.id, {
      stress: "neu",
      related: [{ word: dup.id }],
      grammar: { diminutive: dup.id },
    });
    // Its live address counts, not the one of a pending draft.
    await saveDraft(dup.id, { slug: `${dup.slug}-entwurf` });
    const ref = await word({
      related: [
        { word: target.id },
        { word: dup.id, note: "bleibt", contributorName: "Cora Geheim" },
        { label: "ohne Link" },
        { label: "noch eins" },
        { word: third.id },
      ],
      grammar: { diminutive: dup2.id, plural: "Mehrzahl" },
    });
    await payload.updateGlobal({
      slug: "home",
      data: { tryWords: [dup.id, third.id, target.id], _status: "published" } as never,
    });
    const story = await comment(dup.id);
    const reply = await comment(dup.id, { parent: story.id, text: "Antwort" });
    await payload.create({
      collection: "word-feedback",
      data: { word: dup.id, visitor: "hash", reaction: null },
    });
    await payload.create({
      collection: "reports",
      data: { word: dup.id, kind: "other", text: "Meldung" },
    });
    const suggestion = await payload.create({
      collection: "suggestions",
      data: { type: "example", targetWord: dup.id, text: PREFIX } as never,
    });
    await stat(target.id, "2026-01-01", 5, 1, 10, 100);
    await stat(dup.id, "2026-01-01", 3, 2, 20, 300);
    await stat(dup2.id, "2026-01-01", 4);
    await stat(dup.id, "2026-01-02", 7, 0, 1, 2);
    // An older redirect to the duplicate must not end at a trashed word.
    const chain = `/wort/${PREFIX}-kette`;
    await payload.create({
      collection: "redirects",
      data: {
        from: chain,
        type: "301",
        to: { type: "reference", reference: { relationTo: "words", value: dup.id } },
      },
    });

    expect(await merge(target.id, dup.id, dup2.id)).toMatchObject({
      ok: true,
      moved: {
        comments: 2,
        feedback: 1,
        reports: 1,
        statDays: 2,
        references: 4,
        redirects: 3,
        trashed: 2,
      },
    });

    const after = await get(target.id);
    expect(after).toMatchObject({ _status: "published", stress: "neu", related: [] });
    expect(after.grammar?.diminutive ?? null).toBeNull();
    const linked = await get(ref.id);
    expect(linked._status).toBe("published");
    expect(linked.related?.map((r) => r.word)).toEqual([target.id, null, null, third.id]);
    expect(linked.related?.[0]).toMatchObject({ note: "bleibt", contributorName: "Cora Geheim" });
    expect(linked.grammar).toMatchObject({ diminutive: target.id, plural: "Mehrzahl" });
    const home = await payload.findGlobal({ slug: "home", depth: 0 });
    expect([home._status, home.tryWords]).toEqual(["published", [target.id, third.id]]);
    for (const id of [story.id, reply.id])
      expect((await payload.findByID({ collection: "comments", id, depth: 0 })).word).toBe(
        target.id,
      );
    const { docs: feedback } = await payload.find({
      collection: "word-feedback",
      where: { word: { equals: target.id } },
    });
    expect(feedback.map((f) => f.visitor ?? null)).toEqual([null]);
    expect(
      (await payload.findByID({ collection: "suggestions", id: suggestion.id, depth: 0 }))
        .targetWord,
    ).toBe(target.id);
    expect(await stats(target.id)).toEqual([
      ["2026-01-01", 12, 3, 30, 400],
      ["2026-01-02", 7, 0, 1, 2],
    ]);
    expect(await stats(dup.id)).toEqual([]);
    for (const from of [chain, `/wort/${dup.slug}`, `/wort/${dup2.slug}`])
      expect((await redirectFrom(from)).map((r) => r.to?.reference?.value)).toEqual([target.id]);
    expect((await get(dup.id)).deletedAt).toBeTruthy();
    expect((await get(dup2.id)).deletedAt).toBeTruthy();

    // A second run finds nothing left to do.
    const again = await merge(target.id, dup.id, dup2.id);
    expect(again.ok).toBe(true);
    expect(Object.values(again.moved!).every((count) => count === 0)).toBe(true);
    expect(await stats(target.id)).toHaveLength(2);
  });

  it("moves credits to the same text, also from the trash, and lists the others", async () => {
    const [target, dup] = [
      await word({ examples: [{ example: "Gleicher Satz." }] }),
      await word({
        examples: [
          { example: "Gleicher  Satz.", contributorName: "Cora Geheim" },
          { example: "Fehlt drüben.", contributorName: "Cora Geheim" },
          { example: "Ohne Namen." },
        ],
      }),
    ];
    await trash(dup.id);
    const result = await merge(target.id, dup.id);
    expect(result.lostCredits).toEqual([
      { word: dup.id, field: "examples", text: "Fehlt drüben." },
    ]);
    expect(JSON.stringify(result)).not.toContain("Cora");
    const after = await get(target.id);
    expect(after._status).toBe("published");
    expect(after.examples).toMatchObject([
      { example: "Gleicher Satz.", contributorName: "Cora Geheim" },
    ]);
  });

  it("keeps a linking word that is only a draft a draft", async () => {
    const [target, dup] = [await word(), await word()];
    const ref = await word({ related: [{ word: dup.id }] }, true);
    expect((await merge(target.id, dup.id)).ok).toBe(true);
    expect((await get(ref.id))._status).toBe("draft");
    expect((await get(ref.id, true)).related?.map((r) => r.word)).toEqual([target.id]);
  });

  it("goes on with the next group after a refused one", async () => {
    const [a, b, c] = [await word(), await word(), await word()];
    const { results } = await call(mergeWordsTool, {
      merges: [
        { target: 99_999_999, duplicates: [a.id] },
        { target: b.id, duplicates: [c.id] },
      ],
    });
    expect(results.map((r) => r.ok)).toEqual([false, true]);
    expect((await get(a.id)).deletedAt ?? null).toBeNull();
    expect((await get(c.id)).deletedAt).toBeTruthy();
  });

  it("reports a failure when an SQL error was swallowed on the way", async () => {
    const [target, dup] = [await word(), await word()];
    const update = payload.update.bind(payload);
    // Like Payload's own cleanup of old versions: the error is caught, the transaction stays aborted.
    const spy = vi.spyOn(payload, "update").mockImplementation((async (args: never) => {
      const result = await update(args);
      const { data, req: local } = args as { data: { deletedAt?: string }; req: PayloadRequest };
      if (data.deletedAt)
        await (await transactionDb(local)).execute(sql`select 1 / 0`).catch(() => null);
      return result;
    }) as never);
    try {
      expect((await merge(target.id, dup.id)).ok).toBe(false);
    } finally {
      spy.mockRestore();
    }
    expect((await get(dup.id)).deletedAt ?? null).toBeNull();
  });

  it("fetches the data of a duplicate that is already in the trash", async () => {
    const [target, dup] = [await word(), await word()];
    await stat(dup.id, "2026-02-01", 9);
    await trash(dup.id);
    await call(createRedirectsBulkTool, {
      redirects: [{ from: `/wort/${dup.slug}`, to: { collection: "words", id: target.id } }],
    });
    await comment(dup.id);
    const before = (await get(target.id)).contentModifiedAt;
    const old = "2020-01-01T00:00:00.000Z";
    await payload.updateGlobal({ slug: "cache-stamp", data: { changedAt: old } });
    expect(await merge(target.id, dup.id)).toMatchObject({
      ok: true,
      moved: { statDays: 1, redirects: 0, trashed: 0 },
    });
    expect(await stats(target.id)).toEqual([["2026-02-01", 9, 0, 0, 0]]);
    expect((await get(target.id)).contentModifiedAt).toBe(before);
    expect((await payload.findGlobal({ slug: "cache-stamp" })).changedAt).not.toBe(old);
  });

  it("keeps one featured Jeschichte: the target's, else the oldest of the duplicates", async () => {
    const featured = async (wordId: number) =>
      (
        await payload.find({
          collection: "comments",
          where: { word: { equals: wordId }, featured: { equals: true } },
        })
      ).docs.map((c) => c.id);
    const [a, b, c] = [await word(), await word(), await word()];
    const own = await comment(a.id, { featured: true });
    await comment(b.id, { featured: true });
    expect((await merge(a.id, b.id)).ok).toBe(true);
    expect(await featured(a.id)).toEqual([own.id]);
    const [d, e] = [await word(), await word()];
    const first = await comment(d.id, { featured: true });
    await comment(e.id, { featured: true });
    expect((await merge(c.id, d.id, e.id)).ok).toBe(true);
    expect(await featured(c.id)).toEqual([first.id]);
  });

  it("refuses when unreviewed changes would go live, and changes nothing", async () => {
    const [target, dup] = [await word(), await word()];
    await saveDraft(target.id, { stress: "neu" });
    const ref = await word({ related: [{ word: dup.id }] });
    await saveDraft(ref.id, { stress: "ungeprüft" });
    await stat(dup.id, "2026-03-01", 2);
    const refused = await merge(target.id, dup.id);
    expect(refused.ok).toBe(false);
    expect(refused.error).toContain(String(ref.id));
    // Same when the draft has already dropped the link the live page still shows.
    await saveDraft(ref.id, { related: [] });
    expect((await merge(target.id, dup.id)).error).toContain(String(ref.id));

    await payload.update({ collection: "words", id: ref.id, data: { _status: "published" } });
    await payload.updateGlobal({
      slug: "home",
      data: { tryWords: [dup.id], _status: "published" } as never,
    });
    await payload.updateGlobal({ slug: "home", data: { intro: "ungeprüft" }, draft: true });
    expect((await merge(target.id, dup.id)).error).toContain("Startseite");
    // Same when its draft no longer shows the duplicate but the live page does.
    await payload.updateGlobal({ slug: "home", data: { tryWords: [] }, draft: true });
    expect((await merge(target.id, dup.id)).error).toContain("Startseite");
    // The target was published before the start page refused: rolled back with the rest.
    expect((await get(target.id)).stress ?? null).toBeNull();
    expect(await stats(dup.id)).toHaveLength(1);
    expect((await get(dup.id)).deletedAt ?? null).toBeNull();
  });

  it("rolls everything back when the last step fails", async () => {
    const [target, dup] = [await word(), await word()];
    await saveDraft(target.id, { stress: "neu" });
    const story = await comment(dup.id);
    await stat(dup.id, "2026-04-01", 2);
    const update = payload.update.bind(payload);
    const spy = vi
      .spyOn(payload, "update")
      .mockImplementation(((args: never) =>
        (args as { data: { deletedAt?: string } }).data.deletedAt
          ? Promise.reject(new Error("kaputt"))
          : update(args)) as never);
    try {
      const failed = await merge(target.id, dup.id);
      expect(failed).toMatchObject({ ok: false, error: "interner Fehler (siehe CMS-Log)" });
    } finally {
      spy.mockRestore();
    }
    expect((await get(target.id)).stress ?? null).toBeNull();
    expect((await payload.findByID({ collection: "comments", id: story.id, depth: 0 })).word).toBe(
      dup.id,
    );
    expect(await stats(dup.id)).toHaveLength(1);
    expect(await redirectFrom(`/wort/${dup.slug}`)).toEqual([]);
  });

  it("refuses a missing or trashed target, a missing duplicate and an id used twice", async () => {
    const [target, dup, trashed] = [await word(), await word(), await word()];
    await trash(trashed.id);
    expect((await merge(99_999_999, dup.id)).ok).toBe(false);
    expect((await merge(trashed.id, dup.id)).ok).toBe(false);
    expect((await merge(target.id, 99_999_999)).error).toContain("99999999");
    await expect(merge(target.id, target.id)).rejects.toThrow("nur einmal");
  });
});
