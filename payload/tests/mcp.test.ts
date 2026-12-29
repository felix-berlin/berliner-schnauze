import { VERSION_HINT } from "bs-shared/cmsFields";
import { rm, writeFile } from "node:fs/promises";
import { createLocalReq, FileUploadError } from "payload";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { Changelogs } from "../src/collections/Changelogs";
import { writeChangelogTool } from "../src/lib/mcpChangelog";
import { signTicket } from "../src/lib/mcpMedia";
import { MCP_GLOBALS } from "../src/lib/mcpPublish";
import { shortAnswer } from "../src/lib/mcpResult";
import { textToLexical } from "../src/lib/suggestionEntry";
import { PNG, WAV } from "../src/seed/fixtures";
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

const toolCall = (name: string, args: object, key = KEY) =>
  rpc("tools/call", `Bearer ${key}`, { name, arguments: args });

/** Runs `run` while a scheduled publish of this doc is queued (by default for tomorrow). */
const withScheduledPublish = async (
  relationTo: string,
  value: number | string,
  run: () => Promise<void>,
  waitUntil = tomorrow(),
) => {
  const payload = await getTestPayload();
  const job = await payload.jobs.queue({
    task: "schedulePublish",
    input: { type: "publish", doc: { relationTo, value } },
    waitUntil,
  } as never);
  try {
    await run();
  } finally {
    await payload.delete({ collection: "payload-jobs", id: job.id });
  }
};
const tomorrow = () => new Date(Date.now() + 86_400_000);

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
        addPostImages: true,
        replaceText: true,
        readGlobalDraft: true,
        writeChangelog: true,
        readChangelog: true,
        createRedirectsBulk: true,
        updateWordsBulk: true,
        mergeWords: true,
        createMediaUpload: true,
        updateMediaTexts: true,
      },
    },
  });
});

/** Globals Claude writes as drafts (Stage 2); key fields are the camel-cased slugs. */
const GLOBAL_WRITES = Object.fromEntries(
  ["home", "wordPage", "anki", "company", "navigation", "affiliate", "supportPage"].map((name) => [
    name,
    { find: true, update: true },
  ]),
);

/** Collections Claude writes as drafts (Stage 2); redirects have no drafts, so only create, and only internal targets. */
const DRAFT_WRITES = {
  redirects: { find: true, create: true },
  themen: { find: true, create: true, update: true },
  wordTypes: { find: true, update: true },
  pages: { find: true, update: true },
  posts: { find: true, create: true, update: true },
  changelogs: { find: true, update: true },
};

/** Collections and globals Claude may only read; key fields are the camel-cased slugs. */
const READ_ONLY = Object.fromEntries(
  [
    "posts",
    "changelogs",
    "themen",
    "wordTypes",
    "pages",
    "redirects",
    "comments",
    "bonGames",
    "media",
    "home",
    "wordPage",
    "anki",
    "company",
    "navigation",
    "affiliate",
    "supportPage",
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
const text = (body: { result: { content: { text: string }[] } }) => body.result.content[0]!.text;

describe("mcp endpoint", () => {
  it("rejects a request without an API key", async () => {
    await expect(post("tools/list")).rejects.toMatchObject({ status: 401 }); // the REST layer turns it into a 401
  });

  it("rejects an unknown API key", async () => {
    await expect(post("tools/list", "Bearer nope")).rejects.toMatchObject({ status: 401 });
  });

  it("does not accept the key on the REST API, which would bypass every MCP guard", async () => {
    const payload = await getTestPayload();
    const headers = new Headers({ Authorization: `payload-mcp-api-keys API-Key ${KEY}` });
    expect((await payload.auth({ headers })).user).toBeNull();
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
        "findChangelogs",
        "updateChangelogs",
        "findThemen",
        "findWordTypes",
        "findPages",
        "findRedirects",
        "findComments",
        "findReports",
        "updateReports",
        "findBonGames",
        "findMedia",
        "addPostImages",
        "replaceText",
        "readGlobalDraft",
        "writeChangelog",
        "readChangelog",
        "createRedirectsBulk",
        "updateWordsBulk",
        "mergeWords",
        "createMediaUpload",
        "updateMediaTexts",
        "findHome",
        "findWordPage",
        "findAnki",
        "findCompany",
        "findNavigation",
        "findAffiliate",
        "findSupportPage",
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
        "createRedirects",
        "updateHome",
        "updateWordPage",
        "updateAnki",
        "updateCompany",
        "updateNavigation",
        "updateAffiliate",
        "updateSupportPage",
      ].sort(),
    );
  });

  it("creates a word as a draft", async () => {
    const payload = await getTestPayload();
    try {
      const body = await toolCall("createWords", { berlinerisch: WORD });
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

  it("creates a redirect to an internal path, and refuses an external target", async () => {
    const payload = await getTestPayload();
    const make = (from: string, url: string) =>
      toolCall("createRedirects", { from, to: { type: "custom", url }, type: "301" });
    try {
      expect((await make("/mcp-test-alt", "/wort/neu")).result.isError).toBeFalsy();
      const { docs } = await payload.find({
        collection: "redirects",
        where: { from: { equals: "/mcp-test-alt" } },
      });
      expect(docs[0]?.to?.url).toBe("/wort/neu");
      for (const url of [
        "https://evil.example/x",
        "//evil.example/x",
        "/\\evil.example",
        "/\t/evil.example",
        "/\n/evil.example",
      ]) {
        const body = await make("/mcp-test-extern", url);
        expect(text(body)).toContain("interne Ziele");
      }
      const { totalDocs } = await payload.find({
        collection: "redirects",
        where: { from: { equals: "/mcp-test-extern" } },
      });
      expect(totalDocs).toBe(0);
    } finally {
      await payload.delete({
        collection: "redirects",
        where: { from: { in: ["/mcp-test-alt", "/mcp-test-extern"] } },
      });
    }
  });

  it("creates a redirect to a doc", async () => {
    const payload = await getTestPayload();
    const themaSlug = `${WORD}-redirect-ziel`;
    const thema = await payload.create({
      collection: "themen",
      data: { name: "Ziel", slug: themaSlug, _status: "draft" },
      draft: true,
    });
    try {
      const body = await toolCall("createRedirects", {
        from: "/mcp-test-doc",
        to: { type: "reference", reference: { relationTo: "themen", value: thema.id } },
        type: "301",
      });
      expect(body.result.isError).toBeFalsy();
      const { totalDocs } = await payload.find({
        collection: "redirects",
        where: { from: { equals: "/mcp-test-doc" } },
      });
      expect(totalDocs).toBe(1);
    } finally {
      await payload.delete({
        collection: "redirects",
        where: { from: { equals: "/mcp-test-doc" } },
      });
      await payload.delete({ collection: "themen", id: thema.id });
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
        const body = await toolCall("findSuggestions", {
          where: JSON.stringify({ berlinerWord: { equals: WORD } }),
          ...(select && { select }),
        });
        expect(text(body)).toContain(WORD);
        expect(text(body)).not.toMatch(/Erika|erika@/);
      }
      // update by id and in bulk (where): the bulk result is one JSON array, which line-based redaction missed
      for (const target of [
        { id: made.id },
        { where: JSON.stringify({ berlinerWord: { equals: WORD } }) },
      ]) {
        const body = await toolCall("updateSuggestions", {
          ...target,
          status: "rejected",
          userMail: "leak@example.test",
        });
        expect(text(body)).toContain(WORD);
        expect(text(body)).not.toMatch(/Erika|erika@/);
      }
      // the fields cannot be queried either (no guessing oracle) and stay intact in the database
      const probe = await toolCall("findSuggestions", {
        where: JSON.stringify({ userMail: { like: "erika" } }),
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
      const create = await toolCall("createWords", {
        berlinerisch: `${WORD}-neu`,
        _status: "published",
      });
      expect(text(create)).toContain("nur als Entwurf");

      const liveEdit = await toolCall("updateWords", { id: live.id, berlinerisch: `${WORD}-live` });
      expect(text(liveEdit)).toContain("nur als Entwurf");
      expect(await publishedText()).toBe(WORD);

      for (const target of [
        { id: live.id },
        { where: JSON.stringify({ id: { equals: live.id } }) },
      ]) {
        const unpublish = await toolCall("updateWords", {
          ...target,
          berlinerisch: `${WORD}-weg`,
          draft: false,
          _status: "draft",
        });
        expect(text(unpublish)).toContain("nur als Entwurf");
        expect(await publishedText()).toBe(WORD);
      }

      const draftEdit = await toolCall("updateWords", {
        id: live.id,
        berlinerisch: `${WORD}-entwurf`,
        draft: true,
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

  const madeWithCredits = async () =>
    (await getTestPayload()).create({
      collection: "words",
      draft: true,
      data: {
        berlinerisch: WORD,
        facts: [{ kind: "herkunft", text: textToLexical("alt"), contributorName: "Anna Geheim" }],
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
        const body = await toolCall("findWords", {
          where: JSON.stringify({ id: { equals: made.id } }),
          draft: true,
          ...(select && { select }),
        });
        expect(text(body)).toContain("alt");
        expect(text(body)).not.toMatch(/Geheim/);
      }
    } finally {
      await cleanWord();
    }
  });

  it.each([
    ["facts", { kind: "geschichte", text: textToLexical("neu") }, "neu", "Anna Geheim"],
    ["related", { label: "Schrippe", relation: "gleich" }, "Schrippe", "Bert Geheim"],
    ["examples", { example: "Neuer Satz." }, "Neuer Satz.", "Cora Geheim"],
  ] as const)(
    "keeps an existing contributorName of %s when an MCP update rewrites them",
    async (field, row, written, contributor) => {
      const made = await madeWithCredits();
      try {
        const body = await toolCall("updateWords", {
          id: made.id,
          draft: true,
          [field]: [{ ...row, contributorName: "Hacker" }],
        });
        expect(text(body)).toContain("updated successfully");
        const after = await credits(made.id);
        expect(JSON.stringify(after[field]?.[0])).toContain(written);
        expect(after[field]?.[0]?.contributorName).toBe(contributor);
      } finally {
        await cleanWord();
      }
    },
  );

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
      const body = await toolCall("updateSuggestions", { id: suggestion.id, status: "accepted" });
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
        await toolCall("updateWords", { id: live.id, deletedAt: new Date().toISOString(), draft });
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
          await toolCall(tool, {
            where: JSON.stringify({ id: { equals: id } }),
            ...(sel && { select: sel }),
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

  /** Creates the docs, runs the check with their ids and always deletes them again. */
  const withDocs = async (
    docs: [collection: "comments" | "reports" | "bon-games", data: object][],
    run: (ids: number[]) => Promise<void>,
  ) => {
    const payload = await getTestPayload();
    const made: { collection: "comments" | "reports" | "bon-games"; id: number }[] = [];
    try {
      for (const [collection, data] of docs)
        made.push({
          collection,
          id: (await payload.create({ collection, data: data as never })).id,
        });
      await run(made.map((m) => m.id));
    } finally {
      for (const { collection, id } of made) await payload.delete({ collection, id });
    }
  };

  it("cannot be searched by a hidden field (no yes/no oracle)", async () => {
    await withDocs(
      [
        ["comments", { word: wordId, text: "oracle-kommentar", authorName: "Orakel Geheim" }],
        [
          "reports",
          { word: wordId, kind: "meaning", text: "oracle-meldung", email: "orakel@example.test" },
        ],
        [
          "bon-games",
          {
            visitor: "orakel-visitor",
            token: "orakel-token",
            playerName: "Orakel Geheim",
            cards: [{ id: 1, word: "Orakelwort", isReal: true }],
            batches: [],
            status: "playing",
          },
        ],
      ],
      async () => {
        for (const [tool, where, marker] of [
          ["findComments", { authorName: { like: "Orakel" } }, "oracle-kommentar"],
          ["findReports", { email: { like: "orakel@" } }, "oracle-meldung"],
          ["findBonGames", { visitor: { equals: "orakel-visitor" } }, "Orakelwort"],
          ["findBonGames", { playerName: { like: "Orakel" } }, "Orakelwort"],
        ] as const) {
          const body = await toolCall(tool, { where: JSON.stringify(where), select: { id: true } });
          expect(JSON.stringify(body), `${tool} ${JSON.stringify(where)}`).not.toContain(marker);
          expect(JSON.stringify(body)).not.toMatch(/Orakel Geheim|orakel@|orakel-visitor/);
        }
      },
    );
  });

  it("still gives the site the fields it hides from MCP", async () => {
    await withDocs(
      [["comments", { word: wordId, text: "site-kommentar", authorName: "Erika Sichtbar" }]],
      async ([id]) => {
        const read = await (await getTestPayload()).findByID({ collection: "comments", id: id! });
        expect(read.authorName).toBe("Erika Sichtbar");
      },
    );
  });

  it("cannot change the mail of an open report", async () => {
    await withDocs(
      [
        [
          "reports",
          { word: wordId, kind: "meaning", text: "stimmt nich", email: "erika@example.test" },
        ],
      ],
      async ([id]) => {
        await toolCall("updateReports", { id, email: "andere@example.test" });
        const stored = await (await getTestPayload()).findByID({ collection: "reports", id: id! });
        expect([stored.status, stored.email]).toEqual(["open", "erika@example.test"]);
      },
    );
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
    await toolCall("updateReports", {
      id: made.id,
      status: "closed",
      text: "geändert",
      kind: "other",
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
        "addPostImages",
        "replaceText",
        "readGlobalDraft",
        "writeChangelog",
        "readChangelog",
        "createRedirectsBulk",
        "updateWordsBulk",
        "mergeWords",
        "createMediaUpload",
        "updateMediaTexts",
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
    const body = await toolCall(name, args);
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
    await toolCall("updateWords", { id: live.id, stress: "neu betont", draft: true });
    expect((await stored(live.id)).stress ?? null).not.toBe("neu betont");
    const [result] = await call("publishDocs", { collection: "words", ids: [live.id] });
    expect(result).toMatchObject({ id: live.id, ok: true });
    const after = await stored(live.id);
    expect(after.stress).toBe("neu betont");
    expect(after._status).toBe("published");
  });

  it("runs the bulk tools through the endpoint", async () => {
    const live = await word();
    const [updated] = await call("updateWordsBulk", {
      updates: [
        { id: live.id, set: { ipa: null, stress: "vorn" }, append: { translations: ["neu"] } },
      ],
    });
    expect(updated).toMatchObject({ id: live.id, ok: true });
    expect((await stored(live.id)).stress ?? null).toBeNull();
    const refused = await toolCall("mergeWords", {
      merges: [{ target: live.id, duplicates: [live.id] }],
    });
    expect(text(refused)).toContain("nur einmal");
  });

  it("keeps every credit when publishing", async () => {
    const live = await word({
      examples: [{ example: "Ein Satz.", contributorName: "Cora Geheim" }],
    });
    await toolCall("updateWords", { id: live.id, stress: "mit Credit", draft: true });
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
    await toolCall("updateWords", { id: live.id, stress: "entwurf", draft: true });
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
    try {
      await withScheduledPublish("posts", String(post.id), async () => {
        for (const tool of ["unpublishDocs", "publishDocs"]) {
          const [result] = await call(tool, { collection: "posts", ids: [post.id] });
          expect(result!.ok).toBe(false);
          expect(result!.error).toMatch(/geplant/);
        }
        expect((await payload.findByID({ collection: "posts", id: post.id }))._status).toBe(
          "published",
        );
      });
    } finally {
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

  it("rejects more than 100 ids", async () => {
    const body = await toolCall("publishDocs", {
      collection: "words",
      ids: Array.from({ length: 101 }, (_, i) => i + 1),
    });
    expect(JSON.stringify(body)).toMatch(/100|too_big|Too big/i);
    // The result text is a JSON string inside the body, so its quotes arrive escaped: match the bare word.
    expect(JSON.stringify(body)).not.toContain("results");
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

  const parsed = (body: Awaited<ReturnType<typeof toolCall>>) =>
    JSON.parse(text(body)) as { ok: number; failed: number; results: DocResult[] };

  it("reports the resulting status of each result (the url is empty without SITE_URL)", async () => {
    const live = await word();
    const draft = await word({}, "draft");
    const [published] = await call("publishDocs", { collection: "words", ids: [draft.id] });
    expect(published).toMatchObject({ ok: true, status: "published" });
    const [off] = await call("unpublishDocs", { collection: "words", ids: [live.id] });
    expect(off).toMatchObject({ ok: true, status: "draft", url: null });
    const [gone] = await call("trashDocs", { collection: "words", ids: [live.id] });
    expect(gone).toMatchObject({ ok: true, status: "trashed" });
    const [back] = await call("restoreDocs", { collection: "words", ids: [live.id] });
    expect(back).toMatchObject({ ok: true, status: "draft" });
  });

  it("handles a repeated id once", async () => {
    const draft = await word({}, "draft");
    const body = parsed(
      await toolCall("publishDocs", { collection: "words", ids: [draft.id, draft.id] }),
    );
    expect(body.results).toHaveLength(1);
    expect(body).toMatchObject({ ok: 1, failed: 0 });
  });

  it("flags a batch where every doc failed as an error, a mixed one not", async () => {
    const draft = await word({}, "draft");
    const none = await toolCall("publishDocs", {
      collection: "words",
      ids: [99_999_998, 99_999_999],
    });
    expect(none.result.isError).toBe(true);
    expect(parsed(none)).toMatchObject({ ok: 0, failed: 2 });
    const mixed = await toolCall("publishDocs", {
      collection: "words",
      ids: [draft.id, 99_999_999],
    });
    expect(mixed.result.isError).toBeFalsy();
    expect(parsed(mixed)).toMatchObject({ ok: 1, failed: 1 });
  });

  it("shows the validation message of a doc that cannot be published and goes on with the rest", async () => {
    const payload = await payloadP;
    // a draft without its required fields saves, but does not publish
    const broken = await payload.create({ collection: "words", data: {} as never, draft: true });
    const fine = await word({}, "draft");
    const results = await call("publishDocs", { collection: "words", ids: [broken.id, fine.id] });
    expect(results[0]!.ok).toBe(false);
    expect(results[0]!.error).toBeTruthy();
    expect(results[0]!.error).not.toMatch(/interner Fehler/);
    expect(results[1]!.ok).toBe(true);
    expect((await stored(broken.id))._status).toBe("draft");
    await payload.delete({ collection: "words", id: broken.id, trash: true });
  });

  it("accepts exactly 100 ids and rejects ids that are no positive integers", async () => {
    const hundred = await toolCall("publishDocs", {
      collection: "words",
      ids: Array.from({ length: 100 }, (_, i) => 99_000_000 + i),
    });
    expect(parsed(hundred)).toMatchObject({ ok: 0, failed: 100 });
    for (const ids of [[], [0], [-1], [1.5], ["1"]]) {
      const body = await toolCall("publishDocs", { collection: "words", ids });
      // The result text is a JSON string inside the body, so its quotes arrive escaped: match the bare word.
      expect(JSON.stringify(body)).not.toContain("results");
    }
  });

  it("works on the draft collections only", async () => {
    for (const collection of ["users", "comments", "payload-jobs"]) {
      for (const tool of ["publishDocs", "unpublishDocs", "trashDocs", "restoreDocs"]) {
        const body = await toolCall(tool, { collection, ids: [1] });
        // The result text is a JSON string inside the body, so its quotes arrive escaped: match the bare word.
        expect(JSON.stringify(body)).not.toContain("results");
      }
    }
  });

  it("keeps the credits of a word through trash and restore", async () => {
    const live = await word({
      examples: [{ example: "Ein Satz.", contributorName: "Cora Geheim" }],
    });
    await call("trashDocs", { collection: "words", ids: [live.id] });
    await call("restoreDocs", { collection: "words", ids: [live.id] });
    expect((await stored(live.id)).examples?.[0]?.contributorName).toBe("Cora Geheim");
  });

  it("unpublishing a word with a pending draft takes it off the site and keeps the draft content", async () => {
    const live = await word({ stress: "live" });
    await toolCall("updateWords", { id: live.id, stress: "entwurf", draft: true });
    await call("unpublishDocs", { collection: "words", ids: [live.id] });
    const after = await stored(live.id);
    expect([after._status, after.stress]).toEqual(["draft", "entwurf"]);
  });

  describe("schedule guard", () => {
    const withJob = async (
      value: (post: { id: number }) => number | string,
      relationTo: "posts" | "words",
      waitUntil: Date,
      run: (post: { id: number }) => Promise<void>,
    ) => {
      const payload = await payloadP;
      const post = await payload.create({
        collection: "posts",
        data: { title: `${WORD}-job`, _status: "published" } as never,
        draft: false,
      });
      try {
        await withScheduledPublish(relationTo, value(post), () => run(post), waitUntil);
      } finally {
        await payload.delete({ collection: "posts", id: post.id, trash: true } as never);
      }
    };

    it("also sees a job that stores the id as a number", async () => {
      await withJob(
        (post) => post.id,
        "posts",
        tomorrow(),
        async (post) => {
          const [result] = await call("unpublishDocs", { collection: "posts", ids: [post.id] });
          expect(result!.error).toMatch(/geplant/);
        },
      );
    });

    it("also sees a job that is due but has not run yet", async () => {
      await withJob(
        (post) => post.id,
        "posts",
        new Date(Date.now() - 60_000),
        async (post) => {
          const [result] = await call("publishDocs", { collection: "posts", ids: [post.id] });
          expect(result!.error).toMatch(/geplant/);
        },
      );
    });

    it("ignores a job for another doc or another collection", async () => {
      await withJob(
        () => 99_999_999,
        "posts",
        tomorrow(),
        async (post) => {
          const [result] = await call("unpublishDocs", { collection: "posts", ids: [post.id] });
          expect(result!.ok).toBe(true);
        },
      );
      await withJob(
        (post) => post.id,
        "words",
        tomorrow(),
        async (post) => {
          const [result] = await call("unpublishDocs", { collection: "posts", ids: [post.id] });
          expect(result!.ok).toBe(true);
        },
      );
    });
  });

  it("gates every tool by its own checkbox", async () => {
    const payload = await payloadP;
    const user = (await payload.find({ collection: "users", where: { email: { equals: EMAIL } } }))
      .docs[0]!;
    const onlyPublish = await payload.create({
      collection: "payload-mcp-api-keys",
      data: {
        user: user.id,
        label: "test-only-publish",
        enableAPIKey: true,
        apiKey: "mcp-only-publish-key",
        words: { find: true },
        "payload-mcp-tool": { publishDocs: true },
      },
    });
    try {
      const names = (await rpc("tools/list", "Bearer mcp-only-publish-key")).result.tools.map(
        (t: { name: string }) => t.name,
      );
      expect(names).toContain("publishDocs");
      for (const tool of ["unpublishDocs", "trashDocs", "restoreDocs", "getStats"])
        expect(names).not.toContain(tool);
      const live = await word();
      for (const tool of ["trashDocs", "unpublishDocs"])
        await toolCall(tool, { collection: "words", ids: [live.id] }, "mcp-only-publish-key");
      const after = await stored(live.id);
      expect([after._status, after.deletedAt ?? null]).toEqual(["published", null]);
    } finally {
      await payload.delete({ collection: "payload-mcp-api-keys", id: onlyPublish.id });
    }
  });
});

/** Arguments that must never let an MCP write change the live site. */
const NON_DRAFT_ARGS = [{ draft: false }, {}, { _status: "published", draft: true }] as const;

/** The plugin reports a refused write in the result text ; `shortAnswer` adds `isError`, the tests match the message. */
const refusal = async (name: string, args: object) => JSON.stringify(await toolCall(name, args));

const callTool = async (name: string, args: object) =>
  JSON.parse(text(await toolCall(name, args))) as {
    results?: { id: number; ok: boolean; error?: string }[];
    global?: string;
    ok?: boolean;
    note?: string;
    error?: string;
  };

/** Draft-enabled collections Claude writes to, with the field the tests change. */
const DRAFT_CASES = [
  ["themen", "updateThemen", "name", { name: "Alt", slug: `${WORD}-thema` }],
  ["word-types", "updateWordTypes", "name", { name: "Alt", slug: `${WORD}-typ` }],
  ["pages", "updatePages", "title", { title: "Alt", slug: `${WORD}-seite` }],
  ["posts", "updatePosts", "title", { title: "Alt", slug: `${WORD}-post` }],
] as const;

const createLive = async (collection: string, data: object) =>
  (await (
    await getTestPayload()
  ).create({
    collection,
    data: { ...data, _status: "published" },
    draft: false,
  } as never)) as unknown as { id: number };

describe("mcp stage 2", () => {
  const payloadP = getTestPayload();
  let homeIntro: string | null | undefined;
  beforeAll(async () => {
    homeIntro = (await (await payloadP).findGlobal({ slug: "home", depth: 0 })).intro;
  });
  afterAll(async () => {
    const payload = await payloadP;
    // Every doc of this block carries the WORD prefix in its slug.
    for (const [collection] of DRAFT_CASES)
      await payload.delete({ collection, trash: true, where: { slug: { like: WORD } } } as never);
    await payload.updateGlobal({
      slug: "home",
      data: { intro: homeIntro, _status: "published" } as never,
    });
  });

  describe("draft writes", () => {
    it.each(DRAFT_CASES)("writes %s only as drafts", async (collection, tool, field, data) => {
      const payload = await payloadP;
      const doc = await createLive(collection, data);
      const liveValue = async () =>
        (
          (await payload.findByID({
            collection,
            id: doc.id,
            draft: false,
          } as never)) as unknown as Record<string, unknown>
        )[field];
      for (const args of NON_DRAFT_ARGS) {
        await toolCall(tool, { id: doc.id, [field]: "Live geändert", ...args });
        expect({ args, value: await liveValue() }).toEqual({ args, value: "Alt" });
      }
      await toolCall(tool, { id: doc.id, [field]: "Entwurf", draft: true });
      expect(await liveValue()).toBe("Alt");
      const latest = (await payload.findByID({
        collection,
        id: doc.id,
        draft: true,
      } as never)) as unknown as Record<string, unknown>;
      expect(latest[field]).toBe("Entwurf");
    });

    it.each([
      ["createThemen", "themen", { name: "Neu", slug: `${WORD}-neu-thema` }],
      ["createPosts", "posts", { title: "Neu", slug: `${WORD}-neu-post` }],
    ] as const)("%s creates a draft", async (tool, collection, data) => {
      const payload = await payloadP;
      await toolCall(tool, { ...data, draft: true });
      const { docs } = await payload.find({
        collection,
        draft: true,
        where: { slug: { equals: data.slug } },
      } as never);
      expect((docs[0] as { _status?: string } | undefined)?._status).toBe("draft");
    });

    it.each([
      ["createThemen", "themen", { name: "Neu", slug: `${WORD}-g2-thema` }],
      ["createPosts", "posts", { title: "Neu", slug: `${WORD}-g2-post` }],
    ] as const)("%s never creates a live doc", async (tool, collection, data) => {
      const payload = await payloadP;
      for (const [n, args] of NON_DRAFT_ARGS.entries()) {
        const slug = `${data.slug}-${n}`;
        await toolCall(tool, { ...data, slug, ...args });
        const { docs } = await payload.find({
          collection,
          draft: true,
          where: { slug: { equals: slug } },
        } as never);
        const live = docs.some((d) => (d as { _status?: string })._status === "published");
        expect({ args, live }).toEqual({ args, live: false });
      }
    });

    it("refuses a draft save for a post with a pending scheduled publish", async () => {
      const payload = await payloadP;
      const post = await createLive("posts", { title: "Geplant", slug: `${WORD}-g2-geplant` });
      await withScheduledPublish("posts", String(post.id), async () => {
        const result = await refusal("updatePosts", { id: post.id, title: "Entwurf", draft: true });
        expect(result).toMatch(/Geplante Veröffentlichung/);
        expect(
          (await payload.findByID({ collection: "posts", id: post.id, draft: true })).title,
        ).toBe("Geplant");
      });
    });
  });

  describe("global drafts", () => {
    it("updates a global over MCP only as a draft", async () => {
      const payload = await payloadP;
      await payload.updateGlobal({
        slug: "home",
        data: { intro: "Live", _status: "published" } as never,
      });
      const siteIntro = async () => (await payload.findGlobal({ slug: "home", depth: 0 })).intro;
      for (const args of NON_DRAFT_ARGS) {
        await refusal("updateHome", { intro: "Live geändert", ...args });
        expect({ args, intro: await siteIntro() }).toEqual({ args, intro: "Live" });
      }
      await toolCall("updateHome", { intro: "Entwurf", draft: true });
      expect(await siteIntro()).toBe("Live");
      expect((await payload.findGlobal({ slug: "home", draft: true })).intro).toBe("Entwurf");
    });

    it("MCP_GLOBALS is exactly the set of globals with drafts", async () => {
      const payload = await payloadP;
      const withDrafts = payload.config.globals
        .filter((g) => g.versions && typeof g.versions === "object" && g.versions.drafts)
        .map((g) => g.slug);
      expect([...withDrafts].sort()).toEqual([...MCP_GLOBALS].sort());
    });

    it.each([
      ["updateHome"],
      ["updateWordPage"],
      ["updateAnki"],
      ["updateCompany"],
      ["updateNavigation"],
      ["updateAffiliate"],
    ])("%s refuses a non-draft write", async (tool) => {
      for (const args of NON_DRAFT_ARGS) {
        const result = await refusal(tool, args);
        expect({ args, refused: /Entwurf/.test(result) }).toEqual({
          args,
          refused: true,
        });
      }
    });
  });

  describe("publish tools", () => {
    const cases = DRAFT_CASES.filter(([collection]) => collection !== "posts");
    const publishCases = cases.map(([c, tool, field, data]) => [
      c,
      tool,
      field,
      { ...data, slug: `${data.slug}-pub` },
    ]) as unknown as typeof cases;

    it.each(publishCases)(
      "publishes the latest draft of a %s doc",
      async (collection, tool, field, data) => {
        const payload = await payloadP;
        const doc = await createLive(collection, data);
        await toolCall(tool, { id: doc.id, [field]: "Neu", draft: true });
        expect(
          (await callTool("publishDocs", { collection, ids: [doc.id] })).results?.[0]?.ok,
        ).toBe(true);
        const live = (await payload.findByID({
          collection,
          id: doc.id,
          draft: false,
        } as never)) as unknown as Record<string, unknown>;
        expect({ value: live[field], status: live._status }).toEqual({
          value: "Neu",
          status: "published",
        });
      },
    );

    it.each(publishCases)(
      "trashes and restores a %s doc",
      async (collection, _tool, field, data) => {
        const payload = await payloadP;
        const doc = await createLive(collection, {
          ...data,
          [field]: "Weg",
          slug: `${data.slug}-weg`,
        });
        expect((await callTool("trashDocs", { collection, ids: [doc.id] })).results?.[0]?.ok).toBe(
          true,
        );
        expect(
          (await payload.find({ collection, where: { id: { equals: doc.id } } } as never))
            .totalDocs,
        ).toBe(0);
        expect(
          (await callTool("restoreDocs", { collection, ids: [doc.id] })).results?.[0]?.ok,
        ).toBe(true);
        const back = (await payload.findByID({
          collection,
          id: doc.id,
          draft: false,
        } as never)) as { _status?: string };
        expect(back._status).toBe("published");
      },
    );

    it("publishes a never-published thema", async () => {
      const payload = await payloadP;
      await toolCall("createThemen", { name: "Neu", slug: `${WORD}-pub-neu`, draft: true });
      const { docs } = await payload.find({
        collection: "themen",
        draft: true,
        where: { slug: { equals: `${WORD}-pub-neu` } },
      });
      expect(docs[0]!._status).toBe("draft");
      expect(
        (await callTool("publishDocs", { collection: "themen", ids: [docs[0]!.id] })).results?.[0]
          ?.ok,
      ).toBe(true);
      expect(
        (await payload.findByID({ collection: "themen", id: docs[0]!.id, draft: false }))._status,
      ).toBe("published");
    });

    it("publishes the latest draft of a global", async () => {
      const payload = await payloadP;
      await payload.updateGlobal({
        slug: "home",
        data: { intro: "Live", _status: "published" } as never,
      });
      await toolCall("updateHome", { intro: "Freigegeben", draft: true });
      expect(await callTool("publishGlobal", { global: "home" })).toEqual({
        global: "home",
        ok: true,
      });
      const site = await payload.findGlobal({ slug: "home", depth: 0 });
      expect({ intro: site.intro, status: site._status }).toEqual({
        intro: "Freigegeben",
        status: "published",
      });
    });

    it("reads the pending draft of a global, which the plugin's find does not show", async () => {
      const payload = await payloadP;
      await payload.updateGlobal({
        slug: "home",
        data: { intro: "Live-Text", _status: "published" } as never,
      });
      await toolCall("updateHome", { intro: "Entwurfstext", draft: true });
      const draft = await callTool("readGlobalDraft", { global: "home" });
      expect(draft).toMatchObject({ intro: "Entwurfstext", _status: "draft" });
      expect(text(await toolCall("findHome", {}))).toContain("Live-Text");
      await callTool("publishGlobal", { global: "home" });
      expect(await callTool("readGlobalDraft", { global: "home" })).toMatchObject({
        intro: "Entwurfstext",
        _status: "published",
      });
    });

    it("answers a failing draft read with an error without internals", async () => {
      const payload = await payloadP;
      const find = vi.spyOn(payload, "findGlobal").mockRejectedValue(new Error("db kaputt"));
      try {
        const body = await toolCall("readGlobalDraft", { global: "home" });
        expect(body.result.isError).toBe(true);
        expect(text(body)).toContain("interner Fehler");
        expect(text(body)).not.toContain("db kaputt");
      } finally {
        find.mockRestore();
      }
    });

    it("publishing a global without a draft changes nothing", async () => {
      const payload = await payloadP;
      await payload.updateGlobal({
        slug: "home",
        data: { intro: "Stabil", _status: "published" } as never,
      });
      expect(await callTool("publishGlobal", { global: "home" })).toMatchObject({
        global: "home",
        ok: true,
        note: expect.stringMatching(/kein Entwurf/),
      });
      expect((await payload.findGlobal({ slug: "home", depth: 0 })).intro).toBe("Stabil");
    });

    it("refuses publishGlobal for a slug that is not an editable global", async () => {
      const body = await toolCall("publishGlobal", { global: "users" });
      expect(body.result?.isError ?? !!body.error).toBe(true);
    });
  });
});

describe("mcp addPostImages", () => {
  const payloadP = getTestPayload();
  const media: number[] = [];
  const posts: number[] = [];
  const read = async (id: number, draft: boolean) =>
    (await payloadP).findByID({ collection: "posts", id, draft, depth: 0 });
  const upload = async (name: string, mimetype = "image/png") => {
    const data = mimetype === "image/png" ? PNG : WAV;
    const doc = await (
      await payloadP
    ).create({
      collection: "media",
      data: {},
      file: { data, name, mimetype, size: data.length },
    });
    media.push(doc.id);
    return doc.id;
  };
  const livePost = async () => {
    const doc = await (
      await payloadP
    ).create({
      collection: "posts",
      data: {
        title: `${WORD}-bilder-${posts.length}`,
        _status: "published",
        content: textToLexical("Erster Absatz.\n\nZweiter Absatz mit Hecht.\n\nDritter."),
      } as never,
      draft: false,
    });
    posts.push(doc.id);
    return doc.id;
  };
  const call = async (args: object) =>
    JSON.parse(text(await toolCall("addPostImages", args))) as { ok: boolean; error?: string };
  const blocks = (doc: { content?: unknown }) =>
    (doc.content as { root: { children: { type: string; value?: number }[] } }).root.children.map(
      (n) => (n.type === "upload" ? `img:${n.value}` : n.type),
    );
  afterAll(async () => {
    const payload = await payloadP;
    for (const id of posts) await payload.delete({ collection: "posts", id, trash: true } as never);
    for (const id of media) await payload.delete({ collection: "media", id });
  });

  it("finds media", async () => {
    const id = await upload("mcp-find.png");
    const body = await toolCall("findMedia", { id, select: { filename: true } });
    expect(text(body)).toContain("mcp-find.png");
  });

  it("sets the featured image and inserts images into the draft, the live post stays", async () => {
    const [a, b, c] = [
      await upload("mcp-a.png"),
      await upload("mcp-b.png"),
      await upload("mcp-c.png"),
    ];
    const id = await livePost();
    const result = await call({
      id,
      featuredImage: a,
      images: [
        { mediaId: b, after: "mit Hecht" },
        { mediaId: c, after: "mit Hecht" },
      ],
    });
    expect(result.ok).toBe(true);
    const draft = await read(id, true);
    expect(draft.featuredImage).toBe(a);
    expect(blocks(draft)).toEqual(["paragraph", "paragraph", `img:${b}`, `img:${c}`, "paragraph"]);
    const live = await read(id, false);
    expect([live._status, live.featuredImage ?? null, blocks(live).length]).toEqual([
      "published",
      null,
      3,
    ]);
  });

  it("builds on a pending draft: anchors and content come from the draft, live stays", async () => {
    const payload = await payloadP;
    const [a, b] = [await upload("mcp-e.png"), await upload("mcp-f.png")];
    const id = await livePost();
    await payload.update({
      collection: "posts",
      id,
      data: {
        title: `${WORD}-entwurf`,
        content: textToLexical("Erster Absatz.\n\nNeuer Absatz mit Spree.\n\nDritter."),
      } as never,
      draft: true,
    });
    // Featured image alone: the draft content must survive the partial update.
    expect((await call({ id, featuredImage: a })).ok).toBe(true);
    // Text that exists only in the live version is no anchor.
    expect((await call({ id, images: [{ mediaId: b, after: "mit Hecht" }] })).error).toMatch(
      /genau einer/,
    );
    expect((await call({ id, images: [{ mediaId: b, after: "mit Spree" }] })).ok).toBe(true);
    const draft = await read(id, true);
    expect([draft.title, draft.featuredImage]).toEqual([`${WORD}-entwurf`, a]);
    expect(blocks(draft)).toEqual(["paragraph", "paragraph", `img:${b}`, "paragraph"]);
    const live = await read(id, false);
    expect([live.featuredImage ?? null, blocks(live).length]).toEqual([null, 3]);
  });

  it("names a missing medium or post", async () => {
    const id = await livePost();
    expect((await call({ id, featuredImage: 2_147_000_000 })).error).toMatch(
      /Medium 2147000000 nicht gefunden/,
    );
    const img = await upload("mcp-g.png");
    expect((await call({ id: 2_147_000_000, featuredImage: img })).error).toMatch(
      /Beitrag nicht gefunden/,
    );
  });

  it("refuses an ambiguous or missing anchor and writes nothing", async () => {
    const img = await upload("mcp-d.png");
    const id = await livePost();
    for (const after of ["Absatz", "gibt es nicht"]) {
      const result = await call({ id, images: [{ mediaId: img, after }] });
      expect(result.ok).toBe(false);
      expect(result.error).toMatch(/genau einer/);
    }
    const draft = await read(id, true);
    expect(blocks(draft)).toEqual(["paragraph", "paragraph", "paragraph"]);
  });

  it("refuses a post with a scheduled publish", async () => {
    const img = await upload("mcp-plan.png");
    const id = await livePost();
    await withScheduledPublish("posts", id, async () => {
      expect((await call({ id, featuredImage: img })).error).toMatch(/Geplante Veröffentlichung/);
    });
    expect((await read(id, true)).featuredImage ?? null).toBeNull();
  });

  it("refuses a medium that is not an image", async () => {
    const audio = await upload("mcp-ton.wav", "audio/wav");
    const id = await livePost();
    expect((await call({ id, featuredImage: audio })).error).toMatch(/kein Bild/);
  });
});

describe("mcp media tools", () => {
  const JPEG = Buffer.from(
    "/9j/2wBDACgcHiMeGSgjISMtKygwPGRBPDc3PHtYXUlkkYCZlo+AjIqgtObDoKrarYqMyP/L2u71////m8H////6/+b9//j/2wBDASstLTw1PHZBQXb4pYyl+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj4+Pj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAL/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAwT/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCQALH/2Q==",
    "base64",
  );
  const WEBP = Buffer.from(
    "UklGRjIAAABXRUJQVlA4ICYAAABwAQCdASoBAAEABUB8JaACdAFAAAD+lxeHbmyMNfkl6k/KwRAAAA==",
    "base64",
  );
  const payloadP = getTestPayload();
  const cleanup = async () => {
    const payload = await payloadP;
    await payload.delete({ collection: "media", where: { filename: { like: "mcp-up-" } } });
    await payload.delete({ collection: "words", where: { berlinerisch: { equals: WORD } } });
  };
  beforeAll(cleanup);
  afterAll(cleanup);

  const tickets = async (...files: object[]) =>
    JSON.parse(text(await toolCall("createMediaUpload", { files }))).results as {
      ok: boolean;
      ticket: string;
      error?: string;
    }[];
  /** PUTs the bytes to the endpoint, as `curl -T` would. */
  const put = async (ticket: string, body: Buffer) => {
    const payload = await payloadP;
    const endpoint = payload.config.endpoints.find(
      (e) => e.path === "/mcp-media" && e.method === "put",
    )!;
    const req = await createLocalReq({}, payload);
    Object.assign(req, {
      headers: new Headers({ "X-Upload-Ticket": ticket }),
      body: new Response(new Uint8Array(body)).body,
    });
    const response = (await endpoint.handler(req)) as Response;
    return { status: response.status, ...((await response.json()) as { id: number }) };
  };
  const upload = async (filename: string, extra: object = {}) =>
    put((await tickets({ filename, alt: "Ein Testbild", ...extra }))[0]!.ticket, PNG);
  const media = async (id: number) => (await payloadP).findByID({ collection: "media", id });
  const setTexts = async (update: object) =>
    JSON.parse(text(await toolCall("updateMediaTexts", { updates: [update] }))).results[0] as {
      ok: boolean;
      error?: string;
    };

  it("uploads a file with its texts with the signed ticket, once", async () => {
    const file = { filename: "mcp-up-a.png", alt: "Ein Hecht", caption: "Illustration: BS" };
    const { url, results } = JSON.parse(
      text(await toolCall("createMediaUpload", { files: [file] })),
    );
    expect(url).toMatch(/^http.*\/api\/mcp-media$/);
    const { id, status } = await put(results[0].ticket, PNG);
    expect(status).toBe(201);
    expect(await media(id)).toMatchObject({
      alt: "Ein Hecht",
      caption: "Illustration: BS",
      filename: "mcp-up-a.png",
      mimeType: "image/png",
    });
    expect((await put(results[0].ticket, PNG)).status).toBe(409);
    expect((await tickets({ filename: "mcp-up-a.png", alt: "Noch einer" }))[0]).toMatchObject({
      ok: false,
      error: expect.stringContaining("schon ein Medium"),
    });
  });

  it("refuses a forged, damaged or expired ticket", async () => {
    const payload = await payloadP;
    const { docs } = await payload.find({
      collection: "users",
      where: { email: { equals: EMAIL } },
    });
    const ticket = { alt: "x", exp: Date.now() + 60_000, filename: "mcp-up-b.png", user: 0 };
    const valid = { ...ticket, user: docs[0]!.id };
    const [body] = signTicket(payload.secret, valid).split(".");
    for (const bad of [
      "",
      "a.b",
      body!,
      signTicket("other-secret", valid),
      signTicket(payload.secret, { ...valid, exp: Date.now() - 1 }),
      signTicket(payload.secret, ticket), // a user that does not exist (any more)
    ])
      expect((await put(bad, PNG)).status).toBe(401);
  });

  it("refuses a wrong type, a wrong extension, an oversized file and a cut-off image", async () => {
    const [png, jpg] = await tickets(
      { filename: "mcp-up-c.png", alt: "Ein Bild" },
      { filename: "mcp-up-c.jpg", alt: "Ein Bild" },
    );
    expect((await put(png!.ticket, Buffer.from("<svg onload='x'/>"))).status).toBe(415);
    expect((await put(png!.ticket, Buffer.alloc(0))).status).toBe(415);
    expect((await put(png!.ticket, PNG.subarray(0, 40))).status).toBe(415);
    expect((await put(jpg!.ticket, JPEG.subarray(0, -2))).status).toBe(415);
    expect((await put(jpg!.ticket, PNG)).status).toBe(415);
    expect((await put(png!.ticket, Buffer.alloc(10 * 1024 * 1024 + 1))).status).toBe(413);
    const { totalDocs } = await (
      await payloadP
    ).count({ collection: "media", where: { filename: { like: "mcp-up-c" } } });
    expect(totalDocs).toBe(0);
  });

  it("takes JPEG and WebP", async () => {
    const [jpg, webp] = await tickets(
      { filename: "mcp-up-j.jpg", alt: "Ein Bild" },
      { filename: "mcp-up-j.webp", alt: "Ein Bild" },
    );
    expect(await media((await put(jpg!.ticket, JPEG)).id)).toMatchObject({
      mimeType: "image/jpeg",
    });
    expect(await media((await put(webp!.ticket, WEBP)).id)).toMatchObject({
      mimeType: "image/webp",
    });
  });

  it("stores only one of two parallel uploads with the same ticket", async () => {
    const [file] = await tickets({ filename: "mcp-up-k.png", alt: "Ein Bild" });
    const both = await Promise.all([put(file!.ticket, PNG), put(file!.ticket, PNG)]);
    expect(both.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it("refuses a name that is still on the disk instead of storing it as another one", async () => {
    const payload = await payloadP;
    const path = `${payload.collections.media.config.upload.staticDir}/mcp-up-l.png`;
    await writeFile(path, PNG);
    try {
      expect((await upload("mcp-up-l.png")).status).toBe(409);
      const where = { filename: { like: "mcp-up-l" } };
      expect((await payload.count({ collection: "media", where })).totalDocs).toBe(0);
    } finally {
      await rm(path);
    }
  });

  it("reports a disk failure as a server error, and the name stays free", async () => {
    const payload = await payloadP;
    vi.spyOn(payload, "create").mockRejectedValueOnce(new FileUploadError());
    expect((await upload("mcp-up-m.png")).status).toBe(500);
    expect((await upload("mcp-up-m.png")).status).toBe(201);
  });

  it("refuses names with a path, an unknown type or no alt text", async () => {
    for (const file of [
      { filename: "../mcp-up-d.png", alt: "Ein Bild" },
      { filename: "mcp-up-d.svg", alt: "Ein Bild" },
      { filename: "mcp-up-d.png" },
    ])
      expect(JSON.stringify(await toolCall("createMediaUpload", { files: [file] }))).toMatch(
        /error/i,
      );
  });

  it("is off with the kill switch", async () => {
    const [file] = await tickets({ filename: "mcp-up-e.png", alt: "Ein Bild" });
    vi.stubEnv("MCP_DISABLED", "true");
    try {
      expect((await put(file!.ticket, PNG)).status).toBe(404);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("changes only the named texts and reports a missing medium", async () => {
    const { id } = await upload("mcp-up-f.png", { caption: "Alt" });
    expect(await setTexts({ id, alt: "Neuer Text", description: "Von A" })).toMatchObject({
      ok: true,
    });
    const doc = await media(id);
    expect(doc).toMatchObject({ alt: "Neuer Text", caption: "Alt", filename: "mcp-up-f.png" });
    expect(JSON.stringify(doc.description)).toContain("Von A");
    await setTexts({ id, caption: null, description: null });
    expect(await media(id)).toMatchObject({ alt: "Neuer Text", caption: null, description: null });
    expect((await setTexts({ id })).ok).toBe(false);
    expect((await setTexts({ id: 2_000_000_000, alt: "Nichts da" })).ok).toBe(false);
  });

  it("hangs images on a word as a draft, without doubles, and refuses other media", async () => {
    const payload = await payloadP;
    const word = await payload.create({
      collection: "words",
      data: { berlinerisch: WORD, slug: WORD, _status: "published" } as never,
    });
    const { id: image } = await upload("mcp-up-g.png");
    const { id: second } = await upload("mcp-up-n.png");
    const update = async (change: object) =>
      JSON.parse(text(await toolCall("updateWordsBulk", { updates: [{ id: word.id, ...change }] })))
        .results[0];
    const append = (images: number[]) => update({ append: { images } });
    const imagesOf = async (draft: boolean) =>
      (await payload.findByID({ collection: "words", id: word.id, depth: 0, draft })).images ?? [];
    expect(await append([image])).toMatchObject({ ok: true, status: "draft" });
    expect(await imagesOf(true)).toEqual([image]);
    expect(await imagesOf(false)).toEqual([]);
    expect(await append([image])).toMatchObject({ ok: true, status: "unchanged", skipped: 1 });
    expect(await append([2_000_000_000])).toMatchObject({ ok: false });
    await update({ set: { images: [second, image] } });
    expect(await imagesOf(true)).toEqual([second, image]);
    await update({ set: { images: [] } });
    expect(await imagesOf(true)).toEqual([]);
    const audio = await payload.create({
      collection: "media",
      data: {},
      file: { data: WAV, name: "mcp-up-h.wav", mimetype: "audio/wav", size: WAV.length },
    });
    expect(await append([audio.id])).toMatchObject({
      ok: false,
      error: expect.stringContaining("kein Bild"),
    });
  });
});

describe("mcp replaceText", () => {
  const payloadP = getTestPayload();
  const posts: number[] = [];
  const node = (value: string, format = 0) => ({ type: "text", version: 1, text: value, format });
  const content = (...children: object[]) => ({
    root: {
      type: "root",
      version: 1,
      format: "",
      indent: 0,
      direction: null,
      children: [
        { type: "paragraph", version: 1, format: "", indent: 0, direction: null, children },
      ],
    },
  });
  const livePost = async (data: object) => {
    const doc = await (
      await payloadP
    ).create({
      collection: "posts",
      data: { title: `${WORD}-text-${posts.length}`, _status: "published", ...data } as never,
      draft: false,
    });
    posts.push(doc.id);
    return doc.id;
  };
  const standard = () =>
    content(node("Ick liebe "), node("Berlin", 1), node(" sehr. Der Hecht, der Hecht."));
  const parts = async (id: number, draft: boolean) => {
    const doc = await (await payloadP).findByID({ collection: "posts", id, draft, depth: 0 });
    const [block] = doc.content!.root.children as unknown as {
      children: { text: string; format: number }[];
    }[];
    return block!.children.map((n) => [n.text, n.format]);
  };
  const call = async (args: object) =>
    JSON.parse(text(await toolCall("replaceText", { collection: "posts", ...args }))) as {
      ok: boolean;
      error?: string;
    };
  afterAll(async () => {
    const payload = await payloadP;
    for (const id of posts) await payload.delete({ collection: "posts", id, trash: true } as never);
  });

  it("changes passages in the latest draft, keeps the formatting and the live post", async () => {
    const id = await livePost({ content: content(node("Alt.")) });
    const payload = await payloadP;
    await payload.update({
      collection: "posts",
      id,
      data: { content: standard() } as never,
      draft: true,
    });
    const replacements = [
      { find: "Berlin", replace: "Köpenick" },
      { find: " sehr.", replace: " für $& und $1." },
    ];
    expect(await call({ id, replacements })).toMatchObject({ ok: true, status: "draft" });
    expect(await parts(id, true)).toEqual([
      ["Ick liebe ", 0],
      ["Köpenick", 1],
      [" für $& und $1. Der Hecht, der Hecht.", 0],
    ]);
    expect(await parts(id, false)).toEqual([["Alt.", 0]]);
  });

  it("writes nothing when one snippet is missing, ambiguous or crosses a formatting", async () => {
    const id = await livePost({ content: standard() });
    for (const [find, error] of [
      ["gibt es nicht", /0-mal/],
      ["Hecht", /2-mal/],
      ["liebe Berlin", /Formatierung/],
    ] as const) {
      const replacements = [
        { find: "Ick", replace: "Icke" },
        { find, replace: "x" },
      ];
      const result = await call({ id, replacements });
      expect(result.ok).toBe(false);
      expect(result.error).toMatch(error);
    }
    expect((await parts(id, true))[0]).toEqual(["Ick liebe ", 0]);
  });

  it("names a missing document or content and refuses a scheduled publish", async () => {
    const replacements = [{ find: "Ick", replace: "Icke" }];
    expect((await call({ id: 2_147_000_000, replacements })).error).toMatch(/nicht gefunden/);
    expect((await call({ id: await livePost({}), replacements })).error).toMatch(/keinen Inhalt/);
    const id = await livePost({ content: standard() });
    await withScheduledPublish("posts", id, async () => {
      expect((await call({ id, replacements })).error).toMatch(/Geplante Veröffentlichung/);
    });
  });
});

describe("mcp changelog tools", () => {
  const payloadP = getTestPayload();
  const VERSION = "999.0.1";
  const call = async (name: string, args: object) =>
    JSON.parse(text(await toolCall(name, args))) as Record<string, unknown>;
  const entry = {
    version: VERSION,
    releaseDate: "2026-12-16",
    title: "Feinschliff überall (Version 999.0.1)",
    description: "Kleinkram.",
    markdown:
      "Ein Satz.\n\n---\n\n## Suche\n\n- **schneller**\n- [Link](https://berliner-schnauze.wtf)",
  };
  const docs = async () =>
    (
      await (
        await payloadP
      ).find({ collection: "changelogs", where: { version: { equals: VERSION } }, draft: true })
    ).docs;
  afterAll(async () => {
    const payload = await payloadP;
    await payload.delete({ collection: "changelogs", where: { version: { equals: VERSION } } });
  });

  it("creates a draft, replaces it on a second write and reads it back as markdown", async () => {
    expect(await call("writeChangelog", entry)).toMatchObject({ ok: true, created: true });
    const [first] = await docs();
    expect(first?._status).toBe("draft");
    expect(
      await call("writeChangelog", { ...entry, title: "Neu (Version 999.0.1)" }),
    ).toMatchObject({ ok: true, created: false });
    expect(await docs()).toHaveLength(1);
    const read = await call("readChangelog", { version: VERSION });
    expect(read).toMatchObject({
      title: "Neu (Version 999.0.1)",
      releaseDate: "2026-12-16",
      status: "draft",
    });
    expect(read.markdown).toBe(entry.markdown);
  });

  it("keeps the live version until it is published", async () => {
    const payload = await payloadP;
    const [doc] = await docs();
    await payload.update({ collection: "changelogs", id: doc!.id, data: { _status: "published" } });
    await call("writeChangelog", { ...entry, title: "Entwurf (Version 999.0.1)" });
    const live = await payload.findByID({ collection: "changelogs", id: doc!.id });
    expect(live.title).toBe("Neu (Version 999.0.1)");
    expect(await call("readChangelog", { version: VERSION })).toMatchObject({
      title: "Entwurf (Version 999.0.1)",
      status: "draft",
    });
  });

  it("refuses a version with v or two parts and writes nothing", async () => {
    for (const version of ["v999.0.2", "999.0"]) {
      // The plugin checks the zod parameters before the handler runs.
      const body = await toolCall("writeChangelog", { ...entry, version });
      expect(text(body)).toMatch(/x\.y\.z/);
    }
    const { totalDocs } = await (
      await payloadP
    ).count({ collection: "changelogs", where: { version: { in: ["v999.0.2", "999.0"] } } });
    expect(totalDocs).toBe(0);
  });

  it("keeps nested lists written with two-space indent", async () => {
    const markdown = "- Suche\n  - schneller\n  - genauer\n- Spiel";
    await call("writeChangelog", { ...entry, version: "999.0.3", markdown });
    const read = await call("readChangelog", { version: "999.0.3" });
    expect(read.markdown).toBe("- Suche\n    - schneller\n    - genauer\n- Spiel");
    await (
      await payloadP
    ).delete({
      collection: "changelogs",
      where: { version: { equals: "999.0.3" } },
    });
  });

  it("refuses to rewrite a changelog with a scheduled publish", async () => {
    const payload = await payloadP;
    const [doc] = await docs();
    await withScheduledPublish("changelogs", String(doc!.id), async () => {
      const result = await call("writeChangelog", {
        ...entry,
        title: "Ungeprüft (Version 999.0.1)",
      });
      expect(result).toMatchObject({ ok: false });
      expect(String(result.error)).toMatch(/geplant/);
      const latest = await payload.findByID({ collection: "changelogs", id: doc!.id, draft: true });
      expect(latest.title).not.toBe("Ungeprüft (Version 999.0.1)");
    });
  });

  it("points to restoreDocs for a trashed version instead of failing on the unique index", async () => {
    const payload = await payloadP;
    const trashed = await payload.create({
      collection: "changelogs",
      data: { ...entry, version: "999.0.4", markdown: undefined } as never,
      draft: true,
    });
    await payload.update({
      collection: "changelogs",
      id: trashed.id,
      data: { deletedAt: new Date().toISOString() },
    });
    try {
      const result = await call("writeChangelog", { ...entry, version: "999.0.4" });
      expect(result).toMatchObject({ ok: false });
      expect(String(result.error)).toMatch(/Papierkorb.*restoreDocs/);
    } finally {
      await payload.delete({ collection: "changelogs", id: trashed.id, trash: true } as never);
    }
  });

  it("shows the version hint in the admin form (field validate)", () => {
    const field = Changelogs.fields.find((f) => "name" in f && f.name === "version") as {
      validate: (value: unknown) => true | string;
    };
    expect(field.validate("6.10.0")).toBe(true);
    expect(field.validate("v6.10")).toBe(VERSION_HINT);
  });

  it("answers bad arguments that reach the handler directly with the zod messages", async () => {
    const logger = { error: vi.fn<() => void>(), info: vi.fn<() => void>() };
    const result = await writeChangelogTool.handler({ version: "v1" }, {
      payload: { logger },
      user: { id: 1 },
    } as never);
    expect(result.isError).toBe(true);
    expect(result.content[0]!.text).toMatch(/x\.y\.z/);
    expect(logger.error).not.toHaveBeenCalled();
  });

  it("refuses a request without a user before touching the database", async () => {
    const logger = { error: vi.fn<() => void>(), info: vi.fn<() => void>() };
    const result = await writeChangelogTool.handler({ ...entry, version: "999.0.6" }, {
      payload: { logger },
    } as never);
    expect(JSON.parse(result.content[0]!.text)).toEqual({ ok: false, error: "Nicht angemeldet." });
  });

  it("writes without description and reads an entry without text as empty fields", async () => {
    const payload = await payloadP;
    const { description: _, ...noDescription } = entry;
    expect(await call("writeChangelog", { ...noDescription, version: "999.0.7" })).toMatchObject({
      ok: true,
    });
    const bare = await payload.create({
      collection: "changelogs",
      data: { version: "999.0.8", releaseDate: "2026-12-16", title: "Leer" },
      draft: true,
    });
    try {
      expect(await call("readChangelog", { version: "999.0.7" })).toMatchObject({
        description: null,
      });
      expect(await call("readChangelog", { version: "999.0.8" })).toMatchObject({
        description: null,
        markdown: "",
      });
    } finally {
      await payload.delete({
        collection: "changelogs",
        where: { version: { in: ["999.0.7", bare.version] } },
      });
    }
  });

  it("refuses a malformed version in the collection itself (admin, plugin update)", async () => {
    const payload = await payloadP;
    for (const version of ["v999.0.5", "999.5"])
      await expect(
        payload.create({
          collection: "changelogs",
          data: { ...entry, version } as never,
          draft: true,
        }),
      ).rejects.toThrow(/x\.y\.z/);
    const [doc] = await docs();
    await expect(
      payload.update({
        collection: "changelogs",
        id: doc!.id,
        data: { version: "v1" },
        draft: true,
      }),
    ).rejects.toThrow(/x\.y\.z/);
  });

  it("answers a missing version with an error", async () => {
    expect(await call("readChangelog", { version: "999.9.9" })).toMatchObject({ ok: false });
  });
});

describe("answer size of the plugin writes", () => {
  const answerOf = async (name: string, args: object) =>
    (await toolCall(name, args)).result.content[0].text as string;
  const slug = `${WORD}-receipt`;
  const long = "Ick liebe dir. ".repeat(300);

  afterAll(async () => {
    const payload = await getTestPayload();
    await payload.delete({ collection: "posts", where: { slug: { equals: slug } } });
  });

  it("answers a large create and update with a receipt, a small or read one in full", async () => {
    const created = await answerOf("createPosts", {
      title: "Quittung",
      slug,
      content: textToLexical(long),
      draft: true,
    });
    const id = Number(/"id":(\d+)/.exec(created)?.[1]);
    expect(created).toMatch(/^Resource created successfully/);
    expect(created).not.toContain("Ick liebe dir");
    expect(created.length).toBeLessThan(300);

    const updated = await answerOf("updatePosts", { id, title: "Quittung zwei", draft: true });
    expect(updated).toMatch(/^Document updated successfully/);
    expect(updated).toContain(`"id":${id},"slug":"${slug}","_status":"draft"`);
    expect(updated.length).toBeLessThan(300);

    const small = await answerOf("updatePosts", {
      id,
      title: "Quittung drei",
      draft: true,
      select: { title: true },
    });
    expect(small).toContain('"title":"Quittung drei"');
    expect(await answerOf("findPosts", { id, draft: true })).toContain(long.trim());
  });

  it("drops the long fields of a list read without select, never with select or for one document", async () => {
    const payload = await getTestPayload();
    const slugs = [`${slug}-a`, `${slug}-b`];
    for (const s of slugs)
      await payload.create({
        collection: "posts",
        data: { title: `Liste ${s}`, slug: s, content: textToLexical(long.repeat(2)) as never },
        draft: true,
      });
    const list = { where: JSON.stringify({ slug: { in: slugs } }), draft: true };
    try {
      const short = await answerOf("findPosts", list);
      expect(short).toMatch(/^Collection: "posts"\nTotal: 2 documents\nPage: 1 of 1\n/);
      for (const s of slugs) expect(short).toContain(`"slug":"${s}"`);
      expect(short).toMatch(/"content":"\[gekürzt, \d+ Zeichen\]"/);
      expect(short).not.toContain("Ick liebe dir");
      expect(short.length).toBeLessThan(3000);

      const selected = await answerOf("findPosts", { ...list, select: { content: true } });
      expect(selected.split(long.trim()).length - 1).toBeGreaterThanOrEqual(2);
      // Both timestamps look like a read without select; one of them left out gives the full text.
      const dates = { content: true, createdAt: true, updatedAt: true };
      const dated = await answerOf("findPosts", { ...list, select: dates });
      expect(dated).toContain("ohne createdAt/updatedAt");
      expect(dated).not.toContain("Ick liebe dir");

      const bulk = await answerOf("updatePosts", { ...list, excerpt: "Sammeländerung" });
      expect(bulk).toMatch(
        /^Multiple documents updated.*\nUpdated: 2 documents\nErrors: 0\n\{"ids":\[/,
      );
      expect(bulk).not.toContain("Ick liebe dir");

      const single = { ...list, where: JSON.stringify({ slug: { equals: slugs[0] } }) };
      expect(await answerOf("findPosts", single)).toContain(long.trim());
    } finally {
      await payload.delete({ collection: "posts", where: { slug: { in: slugs } } });
    }
  });

  it("marks a failed read or write as an error, a normal answer not", async () => {
    for (const [name, args] of [
      ["findPosts", { id: 2_147_000_000 }],
      ["findComments", { where: "{kaputt" }],
      ["updateHome", { intro: "x", draft: false }],
    ] as const)
      expect({ name, isError: (await toolCall(name, args)).result.isError }).toEqual({
        name,
        isError: true,
      });
    expect((await toolCall("findMedia", { limit: 1 })).result.isError).toBeFalsy();
  });

  it("keeps every error of an update by where", () => {
    const docs = [1, 2].map((id) => ({ id, createdAt: "x", updatedAt: "x", content: long }));
    const errors = [{ id: 3, message: "Dieser Vorschlag ist gesperrt" }];
    const text = `Multiple documents updated in collection "suggestions"!\nUpdated: 2 documents\nErrors: 1\n---\n\n${JSON.stringify(docs)}`;
    const short = shortAnswer({ content: [{ type: "text", text }] }, { docs, errors });
    expect(short.content[0]!.text).toBe(
      `Multiple documents updated in collection "suggestions"!\nUpdated: 2 documents\nErrors: 1\n${JSON.stringify({ ids: [1, 2], errors })}`,
    );
    const small = { content: [{ type: "text", text: text.slice(0, 200) }] };
    expect(shortAnswer(small, { docs, errors })).toBe(small);
  });

  it("shortens a large global update too", async () => {
    const payload = await getTestPayload();
    const before = await payload.findGlobal({ slug: "home", draft: true, depth: 0 });
    const answer = await answerOf("updateHome", { intro: long, draft: true });
    await payload.updateGlobal({ slug: "home", draft: true, data: { intro: before.intro } });
    expect(answer).toMatch(/^Global "home" updated successfully/);
    expect(answer).not.toContain("Ick liebe dir");
  });
});
