import type { PayloadRequest } from "payload";

import { createLocalReq } from "payload";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { Word } from "../src/payload-types";

import { mergeWordsTool } from "../src/lib/mcpMergeWords";
import { createRedirectsBulkTool } from "../src/lib/mcpRedirects";
import { updateWordsBulkTool } from "../src/lib/mcpWords";
import { textToLexical } from "../src/lib/suggestionEntry";
import { getTestPayload } from "./helpers/payload";

const EMAIL = "mcp-bulk@test.local";
const PREFIX = "mcp-bulk-wort";
const payloadP = getTestPayload();
let req: PayloadRequest;
let n = 0;

type Tool = {
  handler: (
    args: Record<string, unknown>,
    req: PayloadRequest,
  ) => Promise<{ content: { text: string }[]; isError?: boolean }>;
};
type Row = { ok: boolean; error?: string; status?: string; moved?: Record<string, number> };
/** Calls the tool the way the plugin does: with a request marked as MCP. */
const call = async (tool: Tool, args: Record<string, unknown>) => {
  const result = await tool.handler(args, req);
  return JSON.parse(result.content[0]!.text) as { ok: number; failed: number; results: Row[] };
};
const merge = async (target: number, ...duplicates: number[]) =>
  (await call(mergeWordsTool, { merges: [{ target, duplicates }] })).results[0]!;

const word = async (data: Record<string, unknown> = {}, draft = false) => {
  const name = `${PREFIX}-${++n}`;
  return (await (
    await payloadP
  ).create({
    collection: "words",
    data: { berlinerisch: name, slug: name, _status: draft ? "draft" : "published", ...data },
    draft,
  } as never)) as Word;
};
const saveDraft = async (id: number, data: Partial<Word>) =>
  (await payloadP).update({ collection: "words", id, data, draft: true });
const get = async (id: number, draft = false) =>
  (await payloadP).findByID({ collection: "words", id, depth: 0, draft, trash: true });
const comment = async (wordId: number, data: Record<string, unknown> = {}) =>
  (await payloadP).create({
    collection: "comments",
    data: { word: wordId, text: "Jeschichte", status: "published", ...data } as never,
    context: { skipCommentHooks: true },
    req: { user: req.user } as never,
  });
const redirectFrom = async (from: string) =>
  (
    await (
      await payloadP
    ).find({ collection: "redirects", where: { from: { equals: from } }, depth: 0 })
  ).docs;
const stats = async (wordId: number) =>
  (
    await (
      await payloadP
    ).find({
      collection: "word-stats",
      where: { word: { equals: wordId } },
      depth: 0,
      sort: "day",
    })
  ).docs.map((s) => [s.day, s.views, s.audio, s.shares, s.clicks]);
const stat = async (wordId: number, day: string, views: number, audio = 0) =>
  (await payloadP).create({
    collection: "word-stats",
    data: { word: wordId, day, views, audio, shares: 0, clicks: 0 },
  });

beforeAll(async () => {
  const payload = await payloadP;
  const user = await payload.create({
    collection: "users",
    data: { email: EMAIL, password: "x".repeat(16) },
  });
  req = await createLocalReq({ user: { ...user, collection: "users" } as never }, payload);
  req.payloadAPI = "MCP";
});

afterAll(async () => {
  const payload = await payloadP;
  await payload.updateGlobal({
    slug: "home",
    data: { tryWords: [], _status: "published" } as never,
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

  it("takes neither a status nor a slug", async () => {
    const w = await word();
    for (const set of [{ _status: "published" }, { slug: "x" }, { deletedAt: "2026-01-01" }])
      await expect(call(updateWordsBulkTool, { updates: [{ id: w.id, set }] })).rejects.toThrow();
  });
});

describe("mergeWords", () => {
  beforeEach(async () => {
    await (
      await payloadP
    ).updateGlobal({ slug: "home", data: { tryWords: [], _status: "published" } as never });
  });

  it("publishes the draft and moves everything that hangs on the duplicates", async () => {
    const payload = await payloadP;
    const [target, dup, dup2, third] = [await word(), await word(), await word(), await word()];
    await saveDraft(target.id, { stress: "neu", related: [{ word: dup.id }] });
    const ref = await word({
      related: [
        { word: dup.id, note: "bleibt", contributorName: "Cora Geheim" },
        { word: target.id },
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
    await stat(target.id, "2026-01-01", 5, 1);
    await stat(dup.id, "2026-01-01", 3, 2);
    await stat(dup2.id, "2026-01-01", 4);
    await stat(dup.id, "2026-01-02", 7);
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
    const linked = await get(ref.id);
    expect(linked._status).toBe("published");
    expect(linked.related?.map((r) => r.word)).toEqual([target.id, third.id]);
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
      ["2026-01-01", 12, 3, 0, 0],
      ["2026-01-02", 7, 0, 0, 0],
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

  it("fetches the data of a duplicate that is already in the trash", async () => {
    const payload = await payloadP;
    const [target, dup] = [await word(), await word()];
    await stat(dup.id, "2026-02-01", 9);
    await payload.update({
      collection: "words",
      id: dup.id,
      data: { deletedAt: new Date().toISOString() },
    });
    await call(createRedirectsBulkTool, {
      redirects: [{ from: `/wort/${dup.slug}`, to: { collection: "words", id: target.id } }],
    });
    const before = (await get(target.id)).contentModifiedAt;
    expect(await merge(target.id, dup.id)).toMatchObject({
      ok: true,
      moved: { statDays: 1, redirects: 0, trashed: 0 },
    });
    expect(await stats(target.id)).toEqual([["2026-02-01", 9, 0, 0, 0]]);
    expect((await get(target.id)).contentModifiedAt).toBe(before);
  });

  it("keeps one featured Jeschichte: the target's, else the oldest of the duplicates", async () => {
    const payload = await payloadP;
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
    const payload = await payloadP;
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
    // The target was published before the start page refused: rolled back with the rest.
    expect((await get(target.id)).stress ?? null).toBeNull();
    expect(await stats(dup.id)).toHaveLength(1);
    expect((await get(dup.id)).deletedAt ?? null).toBeNull();
  });

  it("rolls everything back when the last step fails", async () => {
    const payload = await payloadP;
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
    await (
      await payloadP
    ).update({
      collection: "words",
      id: trashed.id,
      data: { deletedAt: new Date().toISOString() },
    });
    expect((await merge(99_999_999, dup.id)).ok).toBe(false);
    expect((await merge(trashed.id, dup.id)).ok).toBe(false);
    expect((await merge(target.id, 99_999_999)).error).toContain("99999999");
    await expect(merge(target.id, target.id)).rejects.toThrow("nur einmal");
  });
});
