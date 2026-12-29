import type { PayloadRequest } from "payload";

import { APIError, createLocalReq, FileUploadError, NotFound } from "payload";
import { z } from "zod";

import { liveHref } from "./liveLink";
import { textResult } from "./mcpResult";
import { hasSchedule } from "./schedule";

/** Collections the publish tools work on: every one with drafts. */
export const MCP_DOC_COLLECTIONS = [
  "words",
  "posts",
  "changelogs",
  "themen",
  "word-types",
  "pages",
] as const;
/** Globals with drafts (`withDrafts` in `hooks/mcpDraftOnly.ts`) that `publishGlobal` may publish. */
export const MCP_GLOBALS = [
  "home",
  "word-page",
  "anki",
  "company",
  "navigation",
  "affiliate",
  "support-page",
] as const;
/** What each editable global holds, for the tool descriptions in `mcp.ts`; the type keeps it in step with `MCP_GLOBALS`. */
export const MCP_GLOBAL_LABELS: Record<(typeof MCP_GLOBALS)[number], string> = {
  home: "Startseite",
  "word-page": "Wortseite (Frage der Woche)",
  anki: "Anki-Seite",
  company: "Plattformen, Spenden, Social Links",
  navigation: "Navigation",
  affiliate: "Buchempfehlungen",
  "support-page": "Spendenseite (/unterstuetzen)",
};
type DocCollection = (typeof MCP_DOC_COLLECTIONS)[number];

/** `status` is the state the doc is in after the call, so a `null` url is never the only signal. */
export type DocResult =
  | { id: number; ok: true; status: string; url: string | null }
  | { id: number; ok: false; error: string };

/** Tool parameters shared by every batch tool. */
export const docTarget = {
  collection: z.enum(MCP_DOC_COLLECTIONS),
  ids: z.array(z.number().int().positive()).min(1).max(100),
};

/** `findByID` throws NotFound for a missing doc; any other failure (db down, forbidden, bug) must not read as "missing". */
export const orNull = (error: unknown) => {
  if (error instanceof NotFound) return null;
  throw error;
};

/** After this many system failures in a row (not a refusal about one doc) the rest of the batch is not attempted. */
const MAX_SYSTEM_FAILURES = 3;

/**
 * Runs `run` for each item with its own local request, not marked as MCP: a publish must skip the MCP-only guards
 * (`mcpDraftOnly`, `mcpUpdateDraftOnly`, `notOverMcp`, `mcpKeepCredits`), or it would save the credit-stripped MCP view
 * of the draft. A `run` that should stay guarded sets `local.payloadAPI = "MCP"` itself.
 * Each item commits on its own, so one failing item leaves the others done; `fail` builds its result.
 */
export const forEachItem = async <Item, Result>(
  req: PayloadRequest,
  op: string,
  items: Iterable<Item>,
  label: (item: Item) => string,
  run: (local: PayloadRequest, item: Item) => Promise<Result>,
  fail: (item: Item, error: string) => Result,
): Promise<Result[]> => {
  if (!req.user) throw new APIError("Nicht angemeldet.", 401);
  const results: Result[] = [];
  let systemFailures = 0;
  // One item after another: publishes run slug, redirect and IndexNow hooks that must not race each other.
  for (const item of items) {
    if (systemFailures >= MAX_SYSTEM_FAILURES) {
      results.push(fail(item, "abgebrochen nach wiederholten Systemfehlern"));
      continue;
    }
    // oxlint-disable-next-line no-await-in-loop -- sequential on purpose, see above
    const local = await createLocalReq({ user: req.user }, req.payload);
    try {
      // oxlint-disable-next-line no-await-in-loop -- sequential on purpose, see above
      results.push(await run(local, item));
      systemFailures = 0;
    } catch (error) {
      const { message, system } = describeError(req, `${op} ${label(item)}`, error);
      if (system) systemFailures += 1;
      results.push(fail(item, message));
    }
  }
  return results;
};

/** Logs who did what to which docs and answers with one entry per item; an error only when every item failed. */
export const batchResult = <Result extends { ok: boolean }>(
  req: PayloadRequest,
  what: string,
  results: Result[],
  idOf: (result: Result) => number,
) => {
  const ids = (ok: boolean) => results.filter((r) => r.ok === ok).map(idOf);
  const [ok, failed] = [ids(true), ids(false)];
  req.payload.logger.info(
    `[mcp] ${what} user=${String(req.user?.id)} ok=[${ok.join(",")}] failed=[${failed.join(",")}]`,
  );
  return textResult(
    { ok: ok.length, failed: failed.length, results },
    failed.length === results.length,
  );
};

/** `forEachItem` over document ids; ids are de-duplicated. */
export const forEachDoc = (
  req: PayloadRequest,
  op: string,
  ids: number[],
  fn: (local: PayloadRequest, id: number) => Promise<DocResult>,
): Promise<DocResult[]> =>
  forEachItem<number, DocResult>(
    req,
    op,
    new Set(ids),
    (id) => `id=${id}`,
    fn,
    (id, error) => ({ id, ok: false, error }),
  );

/**
 * Validation and access errors are about the doc and safe to show; anything else stays in the cms log and reaches the
 * client only as a generic message (no DB or driver text).
 */
export const describeError = (req: PayloadRequest, what: string, error: unknown) => {
  // Payload throws FileUploadError (400) for a full disk or failed image processing: not the caller's fault.
  if (error instanceof APIError && error.status < 500 && !(error instanceof FileUploadError))
    return { message: error.message, system: false };
  // Draft saves skip validation, so a wrong id in a relation only fails at the foreign key.
  const { cause, code } = error as { cause?: { code?: string }; code?: string };
  if ((cause?.code ?? code) === "23503")
    return { message: "eine verknüpfte id existiert nicht", system: false };
  req.payload.logger.error({ err: error, msg: `[mcp] ${what} failed` });
  return { message: "interner Fehler (siehe CMS-Log)", system: true };
};

export const NOT_FOUND = "nicht gefunden oder im Papierkorb";
const SCHEDULED = "geplante (Un-)Veröffentlichung vorhanden: erst im Admin entfernen";

/** One doc as the MCP user may see it, or null when it is missing (or in the trash, unless `trash`). */
const readDoc = (
  local: PayloadRequest,
  collection: DocCollection,
  id: number,
  { draft = false, trash = false } = {},
) =>
  local.payload
    .findByID({ collection, id, depth: 0, draft, overrideAccess: false, req: local, trash })
    .catch(orNull);

/** Publishes the stored latest draft of one doc as is (no data from the model). */
export const publishOne = async (
  local: PayloadRequest,
  collection: DocCollection,
  id: number,
): Promise<DocResult> => {
  const latest = await readDoc(local, collection, id, { draft: true });
  if (!latest) return { id, ok: false, error: NOT_FOUND };
  if (await hasSchedule(local, collection, id)) return { id, ok: false, error: SCHEDULED };
  const doc = await local.payload.update({
    collection,
    id,
    data: { ...latest, _status: "published" } as never,
    depth: 0,
    draft: false,
    overrideAccess: false,
    req: local,
  });
  return { id, ok: true, status: "published", url: liveHref(collection, doc) };
};

export const publishDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, "publishDocs", ids, (local, id) => publishOne(local, collection, id));

/** Takes each published doc off the site (back to draft); a doc that is not live is reported, not touched. */
export const unpublishDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, "unpublishDocs", ids, async (local, id) => {
    const live = await readDoc(local, collection, id);
    if (!live) return { id, ok: false, error: NOT_FOUND };
    if (live._status !== "published") return { id, ok: false, error: "nicht veröffentlicht" };
    if (await hasSchedule(local, collection, id)) return { id, ok: false, error: SCHEDULED };
    await local.payload.update({
      collection,
      id,
      // Only the status: Payload builds the doc from the latest version, so a pending draft's content stays (nothing is lost).
      data: { _status: "draft" } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { id, ok: true, status: "draft", url: null };
  });

/** Soft delete: the doc leaves the site and the admin lists but stays restorable (no permanent delete over MCP). */
export const trashOne = async (
  local: PayloadRequest,
  collection: DocCollection,
  id: number,
): Promise<DocResult> => {
  const doc = await readDoc(local, collection, id);
  if (!doc) return { id, ok: false, error: NOT_FOUND };
  // Without the stored doc as data, Payload merges onto the newest draft and a live doc would come back as that draft.
  await local.payload.update({
    collection,
    id,
    data: { ...doc, deletedAt: new Date().toISOString() } as never,
    depth: 0,
    draft: false,
    overrideAccess: false,
    req: local,
  });
  return { id, ok: true, status: "trashed", url: null };
};

export const trashDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, "trashDocs", ids, (local, id) => trashOne(local, collection, id));

/** Brings trashed docs back with the status they had. */
export const restoreDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, "restoreDocs", ids, async (local, id) => {
    const doc = await readDoc(local, collection, id, { trash: true });
    if (!doc) return { id, ok: false, error: "nicht gefunden" };
    if (!doc.deletedAt) return { id, ok: false, error: "nicht im Papierkorb" };
    const restored = await local.payload.update({
      collection,
      id,
      data: { deletedAt: null } as never,
      overrideAccess: false,
      req: local,
      trash: true,
    });
    if (restored.deletedAt) return { id, ok: false, error: "Wiederherstellen hat nicht gegriffen" };
    return {
      id,
      ok: true,
      status: String(restored._status ?? "restored"),
      url: liveHref(collection, restored),
    };
  });

type Batch = (
  req: PayloadRequest,
  collection: DocCollection,
  ids: number[],
) => Promise<DocResult[]>;

const tool = (name: string, description: string, run: Batch) => ({
  name,
  description,
  parameters: docTarget,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { collection, ids } = z.object(docTarget).parse(args);
    // The audit line (mcpGuards) only knows the request; who did what to which docs is logged here.
    return batchResult(req, `${name} ${collection}`, await run(req, collection, ids), (r) => r.id);
  },
});

/** Publishes the stored latest draft of a global as is; without a pending draft nothing is written and `note` says so. */
export const publishGlobal = async (
  req: PayloadRequest,
  slug: (typeof MCP_GLOBALS)[number],
): Promise<
  { global: string; ok: true; note?: string } | { global: string; ok: false; error: string }
> => {
  // Own local request for the same reason as in `forEachDoc`: the MCP-only guards refuse any publish.
  const local = await createLocalReq({ user: req.user ?? undefined }, req.payload);
  try {
    const latest = await local.payload.findGlobal({
      slug,
      draft: true,
      overrideAccess: false,
      req: local,
    });
    if (latest._status === "published")
      return { global: slug, ok: true, note: "kein Entwurf ausstehend, nichts veröffentlicht" };
    await local.payload.updateGlobal({
      slug,
      data: { ...latest, _status: "published" } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { global: slug, ok: true };
  } catch (error) {
    return {
      global: slug,
      ok: false,
      error: describeError(req, `publishGlobal ${slug}`, error).message,
    };
  }
};

/** The latest draft of a global: the plugin's find tools for globals know no `draft` and always answer with the live one. */
const readGlobalDraft = async (req: PayloadRequest, slug: (typeof MCP_GLOBALS)[number]) => {
  try {
    // The MCP request itself, not a local one: fields hidden from MCP stay hidden.
    return textResult(
      await req.payload.findGlobal({ slug, draft: true, depth: 0, overrideAccess: false, req }),
    );
  } catch (error) {
    const { message } = describeError(req, `readGlobalDraft ${slug}`, error);
    return textResult({ global: slug, ok: false, error: message }, true);
  }
};

/** For the tool descriptions: the same list the `collection` parameter accepts. */
const COLLECTIONS = MCP_DOC_COLLECTIONS.join(", ");

const globalTarget = { global: z.enum(MCP_GLOBALS) };

/** Custom MCP tools for `mcp.tools`; each one is a checkbox per key (default off, see `mcp.ts`). */
export const mcpDocTools = [
  tool(
    "publishDocs",
    `Veröffentlicht den gespeicherten neuesten Entwurf jedes Dokuments unverändert (${COLLECTIONS}; bis 100 ids). Nur nach ausdrücklicher Freigabe genau dieser Dokumente durch den Owner.`,
    publishDocs,
  ),
  tool(
    "unpublishDocs",
    `Nimmt veröffentlichte Dokumente von der Seite (zurück in den Entwurf; ${COLLECTIONS}; bis 100 ids). Nur nach ausdrücklicher Freigabe durch den Owner.`,
    unpublishDocs,
  ),
  tool(
    "trashDocs",
    `Verschiebt Dokumente in den Papierkorb (${COLLECTIONS}; bis 100 ids; wiederherstellbar mit restoreDocs, kein endgültiges Löschen). Nur nach ausdrücklicher Freigabe durch den Owner.`,
    trashDocs,
  ),
  tool(
    "restoreDocs",
    `Holt Dokumente aus dem Papierkorb zurück, mit ihrem alten Status (${COLLECTIONS}; bis 100 ids). Nur nach ausdrücklicher Freigabe durch den Owner.`,
    restoreDocs,
  ),
  {
    name: "publishGlobal",
    description:
      "Veröffentlicht den gespeicherten neuesten Entwurf eines Globals unverändert (Startseite, Wortseite, Anki, Plattformen, Navigation, Buchempfehlungen, Spendenseite). Nur nach ausdrücklicher Freigabe durch den Owner.",
    parameters: globalTarget,
    handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
      const { global } = z.object(globalTarget).parse(args);
      const result = await publishGlobal(req, global);
      return textResult(result, !result.ok);
    },
  },
  {
    name: "readGlobalDraft",
    description:
      'Liest den neuesten Stand eines Globals mit offenem Entwurf (nur lesen): genau das, was publishGlobal veröffentlichen würde. _status "draft" = Entwurf ausstehend, "published" = keiner. Die find-Tools der Globals zeigen immer die Live-Version; deshalb vor dem Ändern einer Liste und vor publishGlobal hiermit lesen.',
    parameters: globalTarget,
    handler: (args: Record<string, unknown>, req: PayloadRequest) =>
      readGlobalDraft(req, z.object(globalTarget).parse(args).global),
  },
];
