import { createLocalReq } from "payload";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { MCP_GLOBALS } from "../src/lib/mcpPublish";
import { getTestPayload } from "./helpers/payload";

const EMAIL = "mcp@test.local";
const KEY = "mcp-test-key";

/** POSTs a JSON-RPC call to the plugin's `/api/mcp` handler, as the REST layer would. */
async function post(method: string, authorization?: string, params: object = {}) {
  const payload = await getTestPayload();
  const endpoint = payload.config.endpoints.find((e) => e.path === "/mcp" && e.method === "post")!;
  const req = await createLocalReq({}, payload);
  Object.assign(req, { url: "http://localhost/api/mcp", method: "POST" });
  req.headers = new Headers({
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    ...(authorization ? { Authorization: authorization } : {}),
  });
  Object.assign(req, { body: JSON.stringify({ jsonrpc: "2.0", id: "1", method, params }) });
  return (await endpoint.handler(req)) as Response;
}

async function rpc(method: string, authorization?: string, params: object = {}) {
  const text = await (await post(method, authorization, params)).text();
  // The transport answers plain JSON or one SSE `data:` line.
  return JSON.parse(text.match(/^data: (.*)$/m)?.[1] ?? text);
}

beforeAll(async () => {
  const payload = await getTestPayload();
  const user = await payload.create({
    collection: "users",
    data: { email: EMAIL, password: "x".repeat(16) },
  });
  await payload.create({
    collection: "payload-mcp-api-keys",
    data: {
      user: user.id,
      label: "test",
      enableAPIKey: true,
      apiKey: KEY,
      words: { find: true, create: true, update: true },
      suggestions: { find: true, update: true },
      ...READ_ONLY,
      ...DRAFT_WRITES,
      ...GLOBAL_WRITES,
      reports: { find: true, update: true },
      "payload-mcp-tool": {
        publishDocs: true,
        unpublishDocs: true,
        trashDocs: true,
        restoreDocs: true,
        getStats: true,
        publishGlobal: true,
      },
    },
  });
});

/** Globals Claude writes as drafts (Stage 2); key fields are the camel-cased slugs. */
const GLOBAL_WRITES = Object.fromEntries(
  ["home", "wordPage", "anki", "company", "navigation", "affiliate"].map((name) => [
    name,
    { find: true, update: true },
  ]),
);

/** Collections Claude writes as drafts (Stage 2). */
const DRAFT_WRITES = {
  themen: { find: true, create: true, update: true },
  wordTypes: { find: true, update: true },
  pages: { find: true, update: true },
  posts: { find: true, create: true, update: true },
};

/** Collections and globals Claude may only read; key fields are the camel-cased slugs. */
const READ_ONLY = Object.fromEntries(
  [
    "posts",
    "themen",
    "wordTypes",
    "pages",
    "redirects",
    "comments",
    "bonGames",
    "home",
    "wordPage",
    "anki",
    "company",
    "navigation",
    "affiliate",
  ].map((name) => [name, { find: true }]),
);

afterAll(async () => {
  const payload = await getTestPayload();
  await payload.delete({
    collection: "payload-mcp-api-keys",
    where: { label: { equals: "test" } },
  });
  await payload.delete({ collection: "users", where: { email: { equals: EMAIL } } });
});

const WORD = "mcp-test-wort";
/** The plugin reports a failed tool call as plain text, without `isError`. */
const text = (body: { result: { content: { text: string }[] } }) => body.result.content[0]!.text;

describe("mcp endpoint", () => {
  it("rejects a request without an API key", async () => {
    await expect(post("tools/list")).rejects.toMatchObject({ status: 401 }); // the REST layer turns it into a 401
  });

  it("rejects an unknown API key", async () => {
    await expect(post("tools/list", "Bearer nope")).rejects.toMatchObject({ status: 401 });
  });

  it("offers the word, suggestion, report and read-only tools, and nothing else", async () => {
    const body = await rpc("tools/list", `Bearer ${KEY}`);
    const names: string[] = body.result.tools.map((t: { name: string }) => t.name).sort();
    expect(names).toEqual(
      [
        "createWords",
        "findSuggestions",
        "findWords",
        "updateSuggestions",
        "updateWords",
        "findPosts",
        "findThemen",
        "findWordTypes",
        "findPages",
        "findRedirects",
        "findComments",
        "findReports",
        "updateReports",
        "findBonGames",
        "findHome",
        "findWordPage",
        "findAnki",
        "findCompany",
        "findNavigation",
        "findAffiliate",
        "publishDocs",
        "unpublishDocs",
        "trashDocs",
        "restoreDocs",
        "getStats",
        "publishGlobal",
        "createThemen",
        "updateThemen",
        "updateWordTypes",
        "updatePages",
        "createPosts",
        "updatePosts",
        "updateHome",
        "updateWordPage",
        "updateAnki",
        "updateCompany",
        "updateNavigation",
        "updateAffiliate",
      ].sort(),
    );
  });

  it("creates a word as a draft", async () => {
    const payload = await getTestPayload();
    try {
      const body = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "createWords",
        arguments: { berlinerisch: WORD },
      });
      expect(body.result.isError).toBeFalsy();
      const { docs } = await payload.find({
        collection: "words",
        where: { berlinerisch: { equals: WORD } },
        draft: true,
        limit: 1,
      });
      expect(docs[0]?._status).toBe("draft");
    } finally {
      await payload.delete({ collection: "words", where: { berlinerisch: { equals: WORD } } });
    }
  });

  it("never shows the sender of a suggestion, with or without select", async () => {
    const payload = await getTestPayload();
    const made = await payload.create({
      collection: "suggestions",
      data: {
        berlinerWord: WORD,
        translation: "t",
        userName: "Erika Geheim",
        userMail: "erika@example.test",
      },
    });
    try {
      for (const select of [undefined, { userName: true, userMail: true, berlinerWord: true }]) {
        const body = await rpc("tools/call", `Bearer ${KEY}`, {
          name: "findSuggestions",
          arguments: {
            where: JSON.stringify({ berlinerWord: { equals: WORD } }),
            ...(select && { select }),
          },
        });
        expect(text(body)).toContain(WORD);
        expect(text(body)).not.toMatch(/Erika|erika@/);
      }
      // update by id and in bulk (where): the bulk result is one JSON array, which line-based redaction missed
      for (const target of [
        { id: made.id },
        { where: JSON.stringify({ berlinerWord: { equals: WORD } }) },
      ]) {
        const body = await rpc("tools/call", `Bearer ${KEY}`, {
          name: "updateSuggestions",
          arguments: { ...target, status: "rejected", userMail: "leak@example.test" },
        });
        expect(text(body)).toContain(WORD);
        expect(text(body)).not.toMatch(/Erika|erika@/);
      }
      // the fields cannot be queried either (no guessing oracle) and stay intact in the database
      const probe = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "findSuggestions",
        arguments: { where: JSON.stringify({ userMail: { like: "erika" } }) },
      });
      expect(text(probe)).not.toContain(WORD);
      const stored = await payload.findByID({ collection: "suggestions", id: made.id });
      expect(stored.userMail).toBe("erika@example.test"); // the MCP write to userMail was dropped
      expect(stored.status).toBe("rejected");
    } finally {
      await payload.delete({ collection: "suggestions", id: made.id });
    }
  });

  it("never publishes, and edits a published word only as a draft", async () => {
    const payload = await getTestPayload();
    const live = await payload.create({
      collection: "words",
      data: { berlinerisch: WORD, _status: "published" },
      draft: false,
    });
    const publishedText = async () =>
      (await payload.findByID({ collection: "words", id: live.id, draft: false })).berlinerisch;
    try {
      const create = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "createWords",
        arguments: { berlinerisch: `${WORD}-neu`, _status: "published" },
      });
      expect(text(create)).toContain("nur als Entwurf");

      const liveEdit = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "updateWords",
        arguments: { id: live.id, berlinerisch: `${WORD}-live` },
      });
      expect(text(liveEdit)).toContain("nur als Entwurf");
      expect(await publishedText()).toBe(WORD);

      for (const target of [
        { id: live.id },
        { where: JSON.stringify({ id: { equals: live.id } }) },
      ]) {
        const unpublish = await rpc("tools/call", `Bearer ${KEY}`, {
          name: "updateWords",
          arguments: { ...target, berlinerisch: `${WORD}-weg`, draft: false, _status: "draft" },
        });
        expect(text(unpublish)).toContain("nur als Entwurf");
        expect(await publishedText()).toBe(WORD);
      }

      const draftEdit = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "updateWords",
        arguments: { id: live.id, berlinerisch: `${WORD}-entwurf`, draft: true },
      });
      expect(text(draftEdit)).toContain("updated successfully");
      expect(await publishedText()).toBe(WORD);
      expect(
        (await payload.findByID({ collection: "words", id: live.id, draft: true })).berlinerisch,
      ).toBe(`${WORD}-entwurf`);
    } finally {
      await payload.delete({ collection: "words", where: { berlinerisch: { like: WORD } } });
    }
  });

  const rich = (t: string) => ({
    root: {
      type: "root",
      children: [
        { type: "paragraph", children: [{ type: "text", text: t, version: 1 }], version: 1 },
      ],
      direction: null,
      format: "",
      indent: 0,
      version: 1,
    },
  });
  const madeWithCredits = async () =>
    (await getTestPayload()).create({
      collection: "words",
      draft: true,
      data: {
        berlinerisch: WORD,
        facts: [{ kind: "herkunft", text: rich("alt"), contributorName: "Anna Geheim" }],
        related: [{ label: "Brot", relation: "gleich", contributorName: "Bert Geheim" }],
        examples: [{ example: "Ein Satz.", contributorName: "Cora Geheim" }],
      } as never,
    });
  const credits = async (id: number) =>
    (await (await getTestPayload()).findByID({ collection: "words", id, draft: true })) as {
      facts?: { text?: unknown; contributorName?: string | null }[];
      related?: { contributorName?: string | null }[];
      examples?: { contributorName?: string | null }[];
    };
  const cleanWord = async () =>
    (await getTestPayload()).delete({
      collection: "words",
      where: { berlinerisch: { like: WORD } },
    });

  it("never shows contributorName of facts and related rows, with or without select", async () => {
    const made = await madeWithCredits();
    try {
      for (const select of [undefined, { facts: true, related: true, examples: true }]) {
        const body = await rpc("tools/call", `Bearer ${KEY}`, {
          name: "findWords",
          arguments: {
            where: JSON.stringify({ id: { equals: made.id } }),
            draft: true,
            ...(select && { select }),
          },
        });
        expect(text(body)).toContain("alt");
        expect(text(body)).not.toMatch(/Geheim/);
      }
    } finally {
      await cleanWord();
    }
  });

  it("keeps an existing contributorName when an MCP update rewrites the facts", async () => {
    const made = await madeWithCredits();
    try {
      const body = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "updateWords",
        arguments: {
          id: made.id,
          draft: true,
          facts: [{ kind: "geschichte", text: rich("neu"), contributorName: "Hacker" }],
        },
      });
      expect(text(body)).toContain("updated successfully");
      const after = await credits(made.id);
      expect(JSON.stringify(after.facts?.[0]?.text)).toContain("neu");
      expect(after.facts?.[0]?.contributorName).toBe("Anna Geheim");
    } finally {
      await cleanWord();
    }
  });

  it("keeps an existing contributorName of related rows when an MCP update rewrites them", async () => {
    const made = await madeWithCredits();
    try {
      const body = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "updateWords",
        arguments: {
          id: made.id,
          draft: true,
          related: [{ label: "Schrippe", relation: "gleich", contributorName: "Hacker" }],
        },
      });
      expect(text(body)).toContain("updated successfully");
      const after = await credits(made.id);
      expect(after.related?.[0]?.contributorName).toBe("Bert Geheim");
    } finally {
      await cleanWord();
    }
  });

  it("keeps an existing contributorName of examples when an MCP update rewrites them", async () => {
    const made = await madeWithCredits();
    try {
      const body = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "updateWords",
        arguments: {
          id: made.id,
          draft: true,
          examples: [{ example: "Neuer Satz.", contributorName: "Hacker" }],
        },
      });
      expect(text(body)).toContain("updated successfully");
      const after = await credits(made.id);
      expect(after.examples?.[0]?.contributorName).toBe("Cora Geheim");
    } finally {
      await cleanWord();
    }
  });

  it("cannot accept an example suggestion: that would publish the word, and the save fails whole", async () => {
    const payload = await getTestPayload();
    const live = await payload.create({
      collection: "words",
      data: { berlinerisch: WORD, _status: "published" },
      draft: false,
    });
    const suggestion = await payload.create({
      collection: "suggestions",
      data: { type: "example", targetWord: live.id, text: "Ein Satz." } as never,
    });
    try {
      const body = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "updateSuggestions",
        arguments: { id: suggestion.id, status: "accepted" },
      });
      expect(text(body)).toMatch(/nicht über MCP/);
      expect(
        (await payload.findByID({ collection: "suggestions", id: suggestion.id })).status,
      ).toBe("new");
      const after = await payload.findByID({ collection: "words", id: live.id, draft: false });
      expect(after.examples ?? []).toHaveLength(0);
    } finally {
      await payload.delete({ collection: "suggestions", id: suggestion.id });
      await cleanWord();
    }
  });

  it("cannot move a published word to the trash", async () => {
    const payload = await getTestPayload();
    const live = await payload.create({
      collection: "words",
      data: { berlinerisch: WORD, _status: "published" },
      draft: false,
    });
    const stillLive = async () =>
      (await payload.find({ collection: "words", where: { id: { equals: live.id } } })).totalDocs;
    try {
      for (const draft of [false, true])
        await rpc("tools/call", `Bearer ${KEY}`, {
          name: "updateWords",
          arguments: { id: live.id, deletedAt: new Date().toISOString(), draft },
        });
      expect(await stillLive()).toBe(1);
    } finally {
      await payload.delete({
        collection: "words",
        trash: true,
        where: { berlinerisch: { like: WORD } },
      });
    }
  });
});

describe("mcp read access", () => {
  /** Calls a find tool by id, without and with a `select` that names the hidden fields, and returns both texts. */
  const findTwice = async (tool: string, id: number, select: Record<string, true>) =>
    Promise.all(
      [undefined, select].map(async (sel) =>
        text(
          await rpc("tools/call", `Bearer ${KEY}`, {
            name: tool,
            arguments: {
              where: JSON.stringify({ id: { equals: id } }),
              ...(sel && { select: sel }),
            },
          }),
        ),
      ),
    );

  let wordId: number;
  beforeAll(async () => {
    const payload = await getTestPayload();
    wordId = (
      await payload.create({
        collection: "words",
        data: { berlinerisch: `${WORD}-lesen`, _status: "published" },
        draft: false,
      })
    ).id;
  });
  afterAll(async () => {
    const payload = await getTestPayload();
    await payload.delete({ collection: "reports", where: { word: { equals: wordId } } });
    await payload.delete({ collection: "comments", where: { word: { equals: wordId } } });
    await payload.delete({ collection: "words", trash: true, where: { id: { equals: wordId } } });
  });

  it("never shows comment author data, with or without select", async () => {
    const payload = await getTestPayload();
    const made = await payload.create({
      collection: "comments",
      data: {
        word: wordId,
        text: "kiek ma",
        authorName: "Erika Geheim",
        authorTag: "tag0123456789abc",
        editKeyHash: "hash-geheim",
      } as never,
    });
    for (const result of await findTwice("findComments", made.id, {
      authorName: true,
      authorTag: true,
      editKeyHash: true,
      text: true,
    })) {
      expect(result).toContain("kiek ma");
      expect(result).not.toMatch(/Erika|tag0123456789abc|hash-geheim/);
    }
  });

  it("never shows the reporter mail", async () => {
    const payload = await getTestPayload();
    const made = await payload.create({
      collection: "reports",
      data: {
        word: wordId,
        kind: "meaning",
        text: "stimmt nich",
        email: "erika@example.test",
      } as never,
    });
    for (const result of await findTwice("findReports", made.id, { email: true, text: true })) {
      expect(result).toContain("stimmt nich");
      expect(result).not.toContain("erika@");
    }
  });

  it("never shows who played a BON game", async () => {
    const payload = await getTestPayload();
    const player = await payload.create({
      collection: "bon-players",
      data: { codeHash: "mcp-test-code-hash", name: "Spieler Geheim" } as never,
    });
    const made = await payload.create({
      collection: "bon-games",
      data: {
        visitor: "visitor-geheim",
        token: "token-geheim",
        player: player.id,
        playerName: "Erika Geheim",
        cards: [{ id: 1, word: "Schrippe", isReal: true, answer: true }],
        batches: [],
        status: "finished",
        score: 42,
      } as never,
    });
    try {
      for (const result of await findTwice("findBonGames", made.id, {
        visitor: true,
        token: true,
        player: true,
        playerName: true,
        cards: true,
        score: true,
      })) {
        expect(result).toContain("Schrippe");
        expect(result).toContain("42");
        expect(result).not.toMatch(/geheim|Geheim|mcp-test-code-hash/);
      }
    } finally {
      await payload.delete({ collection: "bon-games", id: made.id });
      await payload.delete({ collection: "bon-players", id: player.id });
    }
  });

  it("can only change the status of a report", async () => {
    const payload = await getTestPayload();
    const made = await payload.create({
      collection: "reports",
      data: {
        word: wordId,
        kind: "meaning",
        text: "stimmt nich",
        email: "erika@example.test",
      } as never,
    });
    await rpc("tools/call", `Bearer ${KEY}`, {
      name: "updateReports",
      arguments: { id: made.id, status: "closed", text: "geändert", kind: "other" },
    });
    const stored = await payload.findByID({ collection: "reports", id: made.id });
    expect(stored.status).toBe("closed");
    expect(stored.text).toBe("stimmt nich");
    expect(stored.kind).toBe("meaning");
    expect(stored.email ?? null).toBeNull(); // closing still drops the mail (dropEmailWhenClosed)
  });

  it("gives an existing key none of the new capabilities", async () => {
    const payload = await getTestPayload();
    const user = (await payload.find({ collection: "users", where: { email: { equals: EMAIL } } }))
      .docs[0]!;
    const old = await payload.create({
      collection: "payload-mcp-api-keys",
      data: {
        user: user.id,
        label: "test-old",
        enableAPIKey: true,
        apiKey: "mcp-old-key",
        words: { find: true },
      },
    });
    try {
      const flags = old as unknown as Record<string, Record<string, boolean | null | undefined>>;
      for (const name of Object.keys(READ_ONLY)) expect(flags[name]?.find ?? false).toBe(false);
      expect(flags.reports?.update ?? false).toBe(false);
      for (const [name, ops] of Object.entries({ ...DRAFT_WRITES, ...GLOBAL_WRITES }))
        for (const op of Object.keys(ops)) expect(flags[name]?.[op] ?? false).toBe(false);
      for (const tool of [
        "publishDocs",
        "unpublishDocs",
        "trashDocs",
        "restoreDocs",
        "getStats",
        "publishGlobal",
      ])
        expect(flags["payload-mcp-tool"]?.[tool] ?? null).toBe(false);
    } finally {
      await payload.delete({ collection: "payload-mcp-api-keys", id: old.id });
    }
  });
});

describe("mcp publish tools", () => {
  type DocResult = { id: number; ok: boolean; url?: string | null; error?: string };
  const call = async (name: string, args: object) => {
    const body = await rpc("tools/call", `Bearer ${KEY}`, { name, arguments: args });
    return JSON.parse(text(body)).results as DocResult[];
  };
  const payloadP = getTestPayload();
  const word = async (
    data: Record<string, unknown> = {},
    status: "draft" | "published" = "published",
  ) =>
    (await payloadP).create({
      collection: "words",
      data: { berlinerisch: `${WORD}-publish`, _status: status, ...data } as never,
      draft: status === "draft",
    });
  const stored = async (id: number) =>
    (await payloadP).findByID({ collection: "words", id, draft: false, trash: true });
  afterAll(async () => {
    await (
      await payloadP
    ).delete({
      collection: "words",
      trash: true,
      where: { berlinerisch: { like: `${WORD}-publish` } },
    });
  });

  it("publishes the latest draft of each word as is", async () => {
    const live = await word();
    await rpc("tools/call", `Bearer ${KEY}`, {
      name: "updateWords",
      arguments: { id: live.id, stress: "neu betont", draft: true },
    });
    expect((await stored(live.id)).stress ?? null).not.toBe("neu betont");
    const [result] = await call("publishDocs", { collection: "words", ids: [live.id] });
    expect(result).toMatchObject({ id: live.id, ok: true });
    const after = await stored(live.id);
    expect(after.stress).toBe("neu betont");
    expect(after._status).toBe("published");
  });

  it("keeps every credit when publishing", async () => {
    const live = await word({
      examples: [{ example: "Ein Satz.", contributorName: "Cora Geheim" }],
    });
    await rpc("tools/call", `Bearer ${KEY}`, {
      name: "updateWords",
      arguments: { id: live.id, stress: "mit Credit", draft: true },
    });
    await call("publishDocs", { collection: "words", ids: [live.id] });
    const after = await stored(live.id);
    expect(after.stress).toBe("mit Credit");
    expect(after.examples?.[0]?.contributorName).toBe("Cora Geheim");
  });

  it("publishes the valid docs of a mixed batch and reports the rest", async () => {
    const payload = await payloadP;
    const draft = await word({}, "draft");
    const trashed = await word({}, "draft");
    await payload.update({
      collection: "words",
      id: trashed.id,
      data: { deletedAt: new Date().toISOString() },
    });
    const results = await call("publishDocs", {
      collection: "words",
      ids: [draft.id, 99_999_999, trashed.id],
    });
    expect(results.map((r) => [r.id, r.ok])).toEqual([
      [draft.id, true],
      [99_999_999, false],
      [trashed.id, false],
    ]);
    expect(results[1]!.error).toBeTruthy();
    expect((await stored(draft.id))._status).toBe("published");
    expect((await stored(trashed.id))._status).toBe("draft");
  });

  it("publishing an already published word changes nothing", async () => {
    const live = await word({ stress: "bleibt" });
    const [result] = await call("publishDocs", { collection: "words", ids: [live.id] });
    expect(result!.ok).toBe(true);
    const after = await stored(live.id);
    expect([after._status, after.stress]).toEqual(["published", "bleibt"]);
  });

  it("unpublishes a word", async () => {
    const live = await word();
    const [result] = await call("unpublishDocs", { collection: "words", ids: [live.id] });
    expect(result).toMatchObject({ id: live.id, ok: true });
    expect((await stored(live.id))._status).toBe("draft");
  });

  it("unpublishing a draft-only word reports it", async () => {
    const draft = await word({}, "draft");
    const [result] = await call("unpublishDocs", { collection: "words", ids: [draft.id] });
    expect(result!.ok).toBe(false);
    expect(result!.error).toMatch(/nicht veröffentlicht/);
  });

  it("moves words to the trash and restores them", async () => {
    const payload = await payloadP;
    const live = await word();
    const visible = async () =>
      (await payload.find({ collection: "words", where: { id: { equals: live.id } } })).totalDocs;
    const [trashed] = await call("trashDocs", { collection: "words", ids: [live.id] });
    expect(trashed).toMatchObject({ id: live.id, ok: true, url: null });
    expect(await visible()).toBe(0);
    const [restored] = await call("restoreDocs", { collection: "words", ids: [live.id] });
    expect(restored).toMatchObject({ id: live.id, ok: true });
    expect(await visible()).toBe(1);
    expect((await stored(live.id))._status).toBe("published");
  });

  it("restores a published word with a pending draft as published, with its live content", async () => {
    const live = await word({ stress: "live" });
    await rpc("tools/call", `Bearer ${KEY}`, {
      name: "updateWords",
      arguments: { id: live.id, stress: "entwurf", draft: true },
    });
    await call("trashDocs", { collection: "words", ids: [live.id] });
    await call("restoreDocs", { collection: "words", ids: [live.id] });
    const after = await stored(live.id);
    expect([after._status, after.stress]).toEqual(["published", "live"]);
  });

  it("refuses to change a post with a scheduled publish", async () => {
    const payload = await payloadP;
    const post = await payload.create({
      collection: "posts",
      data: { title: `${WORD}-geplant`, _status: "published" } as never,
      draft: false,
    });
    const job = await payload.jobs.queue({
      task: "schedulePublish",
      input: { type: "publish", doc: { relationTo: "posts", value: String(post.id) } },
      waitUntil: new Date(Date.now() + 86_400_000),
    } as never);
    try {
      for (const tool of ["unpublishDocs", "publishDocs"]) {
        const [result] = await call(tool, { collection: "posts", ids: [post.id] });
        expect(result!.ok).toBe(false);
        expect(result!.error).toMatch(/geplant/);
      }
      expect((await payload.findByID({ collection: "posts", id: post.id }))._status).toBe(
        "published",
      );
    } finally {
      await payload.delete({ collection: "payload-jobs", id: job.id });
      await payload.delete({ collection: "posts", id: post.id, trash: true } as never);
    }
  });

  it("trashing an already trashed word reports it", async () => {
    const live = await word();
    await call("trashDocs", { collection: "words", ids: [live.id] });
    const [again] = await call("trashDocs", { collection: "words", ids: [live.id] });
    expect(again!.ok).toBe(false);
  });

  it("restoring a word that is not in the trash reports it", async () => {
    const live = await word();
    const [result] = await call("restoreDocs", { collection: "words", ids: [live.id] });
    expect(result!.ok).toBe(false);
  });

  it("offers no delete tool", async () => {
    const names: string[] = (await rpc("tools/list", `Bearer ${KEY}`)).result.tools.map(
      (t: { name: string }) => t.name,
    );
    expect(names.filter((n) => n.startsWith("delete"))).toEqual([]);
  });

  it("rejects more than 100 ids", async () => {
    const body = await rpc("tools/call", `Bearer ${KEY}`, {
      name: "publishDocs",
      arguments: { collection: "words", ids: Array.from({ length: 101 }, (_, i) => i + 1) },
    });
    expect(JSON.stringify(body)).toMatch(/100|too_big|Too big/i);
    expect(JSON.stringify(body)).not.toContain('"results"');
  });

  it("hides the publish tools from a key without the checkbox", async () => {
    const payload = await payloadP;
    const user = (await payload.find({ collection: "users", where: { email: { equals: EMAIL } } }))
      .docs[0]!;
    const plain = await payload.create({
      collection: "payload-mcp-api-keys",
      data: {
        user: user.id,
        label: "test-plain",
        enableAPIKey: true,
        apiKey: "mcp-plain-key",
        words: { find: true },
      },
    });
    try {
      const names = (await rpc("tools/list", "Bearer mcp-plain-key")).result.tools.map(
        (t: { name: string }) => t.name,
      );
      expect(names).not.toContain("publishDocs");
      const live = await word();
      const body = await rpc("tools/call", "Bearer mcp-plain-key", {
        name: "unpublishDocs",
        arguments: { collection: "words", ids: [live.id] },
      });
      expect(JSON.stringify(body)).toMatch(/not found/i);
      expect((await stored(live.id))._status).toBe("published");
    } finally {
      await payload.delete({ collection: "payload-mcp-api-keys", id: plain.id });
    }
  });
});

describe("mcp draft writes", () => {
  const payloadP = getTestPayload();
  const cases = [
    {
      collection: "themen",
      tool: "updateThemen",
      field: "name",
      data: { name: "Alt", slug: `${WORD}-thema` },
    },
    {
      collection: "word-types",
      tool: "updateWordTypes",
      field: "name",
      data: { name: "Alt", slug: `${WORD}-typ` },
    },
    {
      collection: "pages",
      tool: "updatePages",
      field: "title",
      data: { title: "Alt", slug: `${WORD}-seite` },
    },
    {
      collection: "posts",
      tool: "updatePosts",
      field: "title",
      data: { title: "Alt", slug: `${WORD}-post` },
    },
  ] as const;
  afterAll(async () => {
    const payload = await payloadP;
    for (const { collection } of cases)
      await payload.delete({ collection, trash: true, where: { slug: { like: WORD } } } as never);
  });

  it("writes themen, word types, pages and posts only as drafts", async () => {
    const payload = await payloadP;
    for (const { collection, tool, field, data } of cases) {
      const doc = (await payload.create({
        collection,
        data: { ...data, _status: "published" },
        draft: false,
      } as never)) as unknown as { id: number };
      const liveValue = async () =>
        (
          (await payload.findByID({
            collection,
            id: doc.id,
            draft: false,
          } as never)) as unknown as Record<string, unknown>
        )[field];
      for (const args of [{ draft: false }, { _status: "published", draft: true }, {}]) {
        await rpc("tools/call", `Bearer ${KEY}`, {
          name: tool,
          arguments: { id: doc.id, [field]: "Live geändert", ...args },
        });
        expect({ collection, args, value: await liveValue() }).toEqual({
          collection,
          args,
          value: "Alt",
        });
      }
      await rpc("tools/call", `Bearer ${KEY}`, {
        name: tool,
        arguments: { id: doc.id, [field]: "Entwurf", draft: true },
      });
      expect(await liveValue()).toBe("Alt");
      const latest = (await payload.findByID({
        collection,
        id: doc.id,
        draft: true,
      } as never)) as unknown as Record<string, unknown>;
      expect(latest[field]).toBe("Entwurf");
    }
  });

  it("creates themen and posts as drafts", async () => {
    const payload = await payloadP;
    for (const [tool, collection, data] of [
      ["createThemen", "themen", { name: "Neu", slug: `${WORD}-neu-thema` }],
      ["createPosts", "posts", { title: "Neu", slug: `${WORD}-neu-post` }],
    ] as const) {
      await rpc("tools/call", `Bearer ${KEY}`, { name: tool, arguments: { ...data, draft: true } });
      const { docs } = await payload.find({
        collection,
        draft: true,
        where: { slug: { equals: data.slug } },
      } as never);
      expect((docs[0] as { _status?: string } | undefined)?._status).toBe("draft");
    }
  });
});

describe("mcp global drafts", () => {
  it("updates globals over MCP only as drafts", async () => {
    const payload = await getTestPayload();
    await payload.updateGlobal({
      slug: "home",
      data: { intro: "Live", _status: "published" } as never,
    });
    const siteIntro = async () => (await payload.findGlobal({ slug: "home", depth: 0 })).intro;
    for (const args of [{ draft: false }, {}, { _status: "published", draft: true }]) {
      const body = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "updateHome",
        arguments: {
          intro: "Live geändert",
          ...("_status" in args ? { _status: args._status } : {}),
          ...("draft" in args ? { draft: args.draft } : {}),
        },
      });
      expect({ args, intro: await siteIntro() }).toEqual({ args, intro: "Live" });
      expect({ args, refused: /Entwurf/.test(JSON.stringify(body)) }).toEqual({
        args,
        refused: true,
      });
    }
    await rpc("tools/call", `Bearer ${KEY}`, {
      name: "updateHome",
      arguments: { intro: "Entwurf", draft: true },
    });
    expect(await siteIntro()).toBe("Live");
    expect((await payload.findGlobal({ slug: "home", draft: true })).intro).toBe("Entwurf");
  });
});

describe("mcp publish tools, stage 2", () => {
  const payloadP = getTestPayload();
  const call = async (name: string, args: object) =>
    JSON.parse(text(await rpc("tools/call", `Bearer ${KEY}`, { name, arguments: args }))) as {
      results?: { id: number; ok: boolean; error?: string }[];
      global?: string;
      ok?: boolean;
      error?: string;
    };
  const cases = [
    ["themen", "updateThemen", "name", { name: "Alt", slug: `${WORD}-pub-thema` }],
    ["word-types", "updateWordTypes", "name", { name: "Alt", slug: `${WORD}-pub-typ` }],
    ["pages", "updatePages", "title", { title: "Alt", slug: `${WORD}-pub-seite` }],
  ] as const;
  afterAll(async () => {
    const payload = await payloadP;
    for (const [collection] of cases)
      await payload.delete({
        collection,
        trash: true,
        where: { slug: { like: `${WORD}-pub` } },
      } as never);
  });
  const seed = async (collection: string, data: object) =>
    (await (
      await payloadP
    ).create({
      collection,
      data: { ...data, _status: "published" },
      draft: false,
    } as never)) as unknown as {
      id: number;
    };

  it("publishes the latest draft of a thema, a word type and a legal page", async () => {
    const payload = await payloadP;
    for (const [collection, tool, field, data] of cases) {
      const doc = await seed(collection, data);
      await rpc("tools/call", `Bearer ${KEY}`, {
        name: tool,
        arguments: { id: doc.id, [field]: "Neu", draft: true },
      });
      const { results } = await call("publishDocs", { collection, ids: [doc.id] });
      expect({ collection, ok: results?.[0]?.ok }).toEqual({ collection, ok: true });
      const live = (await payload.findByID({
        collection,
        id: doc.id,
        draft: false,
      } as never)) as unknown as Record<string, unknown>;
      expect({ collection, value: live[field], status: live._status }).toEqual({
        collection,
        value: "Neu",
        status: "published",
      });
    }
  });

  it.each(cases)("trashes and restores a %s doc", async (collection, _tool, field, data) => {
    const payload = await payloadP;
    const doc = await seed(collection, { ...data, [field]: "Weg", slug: `${data.slug}-weg` });
    expect((await call("trashDocs", { collection, ids: [doc.id] })).results?.[0]?.ok).toBe(true);
    expect(
      (await payload.find({ collection, where: { id: { equals: doc.id } } } as never)).totalDocs,
    ).toBe(0);
    expect((await call("restoreDocs", { collection, ids: [doc.id] })).results?.[0]?.ok).toBe(true);
    const back = (await payload.findByID({ collection, id: doc.id, draft: false } as never)) as {
      _status?: string;
    };
    expect(back._status).toBe("published");
  });

  it("publishes a never-published thema, which then shows on the site", async () => {
    const payload = await payloadP;
    await rpc("tools/call", `Bearer ${KEY}`, {
      name: "createThemen",
      arguments: { name: "Neu", slug: `${WORD}-pub-neu`, draft: true },
    });
    const { docs } = await payload.find({
      collection: "themen",
      draft: true,
      where: { slug: { equals: `${WORD}-pub-neu` } },
    });
    expect(docs[0]!._status).toBe("draft");
    expect(
      (await call("publishDocs", { collection: "themen", ids: [docs[0]!.id] })).results?.[0]?.ok,
    ).toBe(true);
    expect(
      (await payload.findByID({ collection: "themen", id: docs[0]!.id, draft: false }))._status,
    ).toBe("published");
  });

  it("reports a failing batch as isError", async () => {
    const body = await rpc("tools/call", `Bearer ${KEY}`, {
      name: "publishDocs",
      arguments: { collection: "themen", ids: [2_147_000_000] },
    });
    expect(body.result.isError).toBe(true);
  });

  it("refuses publishGlobal for a slug that is not an editable global", async () => {
    const body = await rpc("tools/call", `Bearer ${KEY}`, {
      name: "publishGlobal",
      arguments: { global: "users" },
    });
    expect(body.result?.isError ?? !!body.error).toBe(true);
  });

  it("publishes the latest draft of a global", async () => {
    const payload = await payloadP;
    await payload.updateGlobal({
      slug: "home",
      data: { intro: "Live", _status: "published" } as never,
    });
    await rpc("tools/call", `Bearer ${KEY}`, {
      name: "updateHome",
      arguments: { intro: "Freigegeben", draft: true },
    });
    expect(await call("publishGlobal", { global: "home" })).toEqual({ global: "home", ok: true });
    const site = await payload.findGlobal({ slug: "home", depth: 0 });
    expect({ intro: site.intro, status: site._status }).toEqual({
      intro: "Freigegeben",
      status: "published",
    });
  });

  it("publishing a global without a draft changes nothing", async () => {
    const payload = await payloadP;
    await payload.updateGlobal({
      slug: "home",
      data: { intro: "Stabil", _status: "published" } as never,
    });
    expect(await call("publishGlobal", { global: "home" })).toMatchObject({
      global: "home",
      ok: true,
      note: expect.stringMatching(/kein Entwurf/),
    });
    expect((await payload.findGlobal({ slug: "home", depth: 0 })).intro).toBe("Stabil");
  });
});

describe("mcp stage 2 guards", () => {
  const payloadP = getTestPayload();
  afterAll(async () => {
    const payload = await payloadP;
    for (const collection of ["themen", "posts"] as const)
      await payload.delete({
        collection,
        trash: true,
        where: { slug: { like: `${WORD}-g2` } },
      } as never);
  });

  it("MCP_GLOBALS is exactly the set of globals with drafts", async () => {
    const payload = await payloadP;
    const withDrafts = payload.config.globals
      .filter((g) => g.versions && typeof g.versions === "object" && g.versions.drafts)
      .map((g) => g.slug);
    expect([...withDrafts].sort()).toEqual([...MCP_GLOBALS].sort());
  });

  it.each([
    ["home", "updateHome"],
    ["word-page", "updateWordPage"],
    ["anki", "updateAnki"],
    ["company", "updateCompany"],
    ["navigation", "updateNavigation"],
    ["affiliate", "updateAffiliate"],
  ])("refuses a non-draft update of the %s global", async (_slug, tool) => {
    for (const args of [{ draft: false }, {}, { _status: "published", draft: true }]) {
      const body = await rpc("tools/call", `Bearer ${KEY}`, { name: tool, arguments: args });
      expect({ args, refused: /Entwurf/.test(JSON.stringify(body)) }).toEqual({
        args,
        refused: true,
      });
    }
  });

  it.each([
    ["createThemen", "themen", { name: "Neu", slug: `${WORD}-g2-thema` }],
    ["createPosts", "posts", { title: "Neu", slug: `${WORD}-g2-post` }],
  ] as const)("%s never creates a live doc", async (tool, collection, data) => {
    const payload = await payloadP;
    for (const [n, args] of [
      { draft: false },
      {},
      { _status: "published", draft: true },
    ].entries()) {
      const slug = `${data.slug}-${n}`;
      await rpc("tools/call", `Bearer ${KEY}`, {
        name: tool,
        arguments: { ...data, slug, ...args },
      });
      const { docs } = await payload.find({
        collection,
        draft: true,
        where: { slug: { equals: slug } },
      } as never);
      expect({
        args,
        live: docs.some((d) => (d as { _status?: string })._status === "published"),
      }).toEqual({ args, live: false });
    }
  });

  it("does not offer create tools for word types and pages", async () => {
    const names = (
      (await rpc("tools/list", `Bearer ${KEY}`)).result.tools as { name: string }[]
    ).map((t) => t.name);
    expect(names).not.toContain("createWordTypes");
    expect(names).not.toContain("createPages");
  });

  it("refuses a draft save for a post with a pending scheduled publish", async () => {
    const payload = await payloadP;
    const post = await payload.create({
      collection: "posts",
      data: { title: "Geplant", slug: `${WORD}-g2-geplant`, _status: "published" } as never,
      draft: false,
    });
    const job = await payload.jobs.queue({
      task: "schedulePublish",
      input: { type: "publish", doc: { relationTo: "posts", value: String(post.id) } },
      waitUntil: new Date(Date.now() + 86_400_000),
    } as never);
    try {
      const body = await rpc("tools/call", `Bearer ${KEY}`, {
        name: "updatePosts",
        arguments: { id: post.id, title: "Entwurf", draft: true },
      });
      expect(/Geplante Veröffentlichung/.test(JSON.stringify(body))).toBe(true);
      const latest = await payload.findByID({ collection: "posts", id: post.id, draft: true });
      expect(latest.title).toBe("Geplant");
    } finally {
      await payload.delete({ collection: "payload-jobs", id: job.id });
    }
  });
});
