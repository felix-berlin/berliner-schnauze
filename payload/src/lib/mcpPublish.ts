import type { PayloadRequest } from "payload";

import { createLocalReq } from "payload";
import { z } from "zod";

import { liveHref } from "./liveLink";

/** Collections the publish tools work on: every one with drafts. */
export const MCP_DOC_COLLECTIONS = ["words", "posts", "themen", "word-types", "pages"] as const;
/** Globals with drafts (`withDrafts` in `hooks/mcpDraftOnly.ts`) that `publishGlobal` may publish. */
export const MCP_GLOBALS = [
  "home",
  "word-page",
  "anki",
  "company",
  "navigation",
  "affiliate",
] as const;
type DocCollection = (typeof MCP_DOC_COLLECTIONS)[number];

export type DocResult =
  | { id: number; ok: true; url: string | null }
  | { id: number; ok: false; error: string };

/** Tool parameters shared by every batch tool. */
export const docTarget = {
  collection: z.enum(MCP_DOC_COLLECTIONS),
  ids: z.array(z.number().int().positive()).min(1).max(100),
};

/**
 * Runs `fn` for each id with its own local request: the MCP-only guards (`mcpDraftOnly`, `notOverMcp`,
 * `mcpKeepCredits`) must not apply, or a publish would save the credit-stripped MCP view of the draft. Each doc commits
 * on its own, so one failing id leaves the others done.
 */
export const forEachDoc = async (
  req: PayloadRequest,
  ids: number[],
  fn: (local: PayloadRequest, id: number) => Promise<DocResult>,
): Promise<DocResult[]> => {
  const results: DocResult[] = [];
  // One doc after another: publishes run slug, redirect and IndexNow hooks that must not race each other.
  for (const id of ids) {
    // oxlint-disable-next-line no-await-in-loop -- sequential on purpose, see above
    const local = await createLocalReq({ user: req.user ?? undefined }, req.payload);
    try {
      // oxlint-disable-next-line no-await-in-loop -- sequential on purpose, see above
      results.push(await fn(local, id));
    } catch (error) {
      results.push({
        id,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return results;
};

const NOT_FOUND = "nicht gefunden oder im Papierkorb";
const SCHEDULED = "geplante (Un-)Veröffentlichung vorhanden: erst im Admin entfernen";

/** A queued schedulePublish job would undo the change later (same query as the admin's schedule drawer). */
const hasSchedule = async (local: PayloadRequest, collection: DocCollection, id: number) =>
  (
    await local.payload.count({
      collection: "payload-jobs",
      where: {
        and: [
          { taskSlug: { equals: "schedulePublish" } },
          { waitUntil: { greater_than: new Date() } },
          { "input.doc.value": { equals: String(id) } },
          { "input.doc.relationTo": { equals: collection } },
        ],
      },
      req: local,
    })
  ).totalDocs > 0;

/** Publishes the stored latest draft of each doc as is (no data from the model). */
export const publishDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, ids, async (local, id) => {
    const { payload } = local;
    const latest = await payload
      .findByID({ collection, id, draft: true, overrideAccess: false, req: local })
      .catch(() => null);
    if (!latest) return { id, ok: false, error: NOT_FOUND };
    if (await hasSchedule(local, collection, id)) return { id, ok: false, error: SCHEDULED };
    const doc = await payload.update({
      collection,
      id,
      data: { ...latest, _status: "published" } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { id, ok: true, url: liveHref(collection, doc) };
  });

/** Takes each published doc off the site (back to draft); a doc that is not live is reported, not touched. */
export const unpublishDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, ids, async (local, id) => {
    const { payload } = local;
    const live = await payload
      .findByID({ collection, id, draft: false, overrideAccess: false, req: local })
      .catch(() => null);
    if (!live) return { id, ok: false, error: NOT_FOUND };
    if (live._status !== "published") return { id, ok: false, error: "nicht veröffentlicht" };
    if (await hasSchedule(local, collection, id)) return { id, ok: false, error: SCHEDULED };
    await payload.update({
      collection,
      id,
      data: { _status: "draft" } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { id, ok: true, url: null };
  });

/** Soft delete: the doc leaves the site and the admin lists but stays restorable (no permanent delete over MCP). */
export const trashDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, ids, async (local, id) => {
    const { payload } = local;
    const doc = await payload
      .findByID({ collection, id, draft: false, overrideAccess: false, req: local })
      .catch(() => null);
    if (!doc) return { id, ok: false, error: NOT_FOUND };
    // Without the stored doc as data, Payload merges onto the newest draft and a live doc would come back as that draft.
    await payload.update({
      collection,
      id,
      data: { ...doc, deletedAt: new Date().toISOString() } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { id, ok: true, url: null };
  });

/** Brings trashed docs back with the status they had. */
export const restoreDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, ids, async (local, id) => {
    const { payload } = local;
    const doc = await payload
      .findByID({ collection, id, draft: false, overrideAccess: false, req: local, trash: true })
      .catch(() => null);
    if (!doc) return { id, ok: false, error: "nicht gefunden" };
    if (!doc.deletedAt) return { id, ok: false, error: "nicht im Papierkorb" };
    const restored = await payload.update({
      collection,
      id,
      data: { deletedAt: null } as never,
      overrideAccess: false,
      req: local,
      trash: true,
    });
    return { id, ok: true, url: liveHref(collection, restored) };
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
    const results = await run(req, collection, ids);
    return { content: [{ type: "text" as const, text: JSON.stringify({ results }) }] };
  },
});

/** Publishes the stored latest draft of a global as is; without a pending draft it saves the live state unchanged. */
export const publishGlobal = async (
  req: PayloadRequest,
  slug: (typeof MCP_GLOBALS)[number],
): Promise<{ global: string; ok: true } | { global: string; ok: false; error: string }> => {
  // Own local request for the same reason as in `forEachDoc`: the MCP-only guards refuse any publish.
  const local = await createLocalReq({ user: req.user ?? undefined }, req.payload);
  try {
    const latest = await local.payload.findGlobal({
      slug,
      draft: true,
      overrideAccess: false,
      req: local,
    });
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
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

const globalTarget = { global: z.enum(MCP_GLOBALS) };

/** Custom MCP tools for `mcp.tools`; each one is a checkbox per key (default off, see `mcp.ts`). */
export const mcpDocTools = [
  tool(
    "publishDocs",
    "Veröffentlicht den gespeicherten neuesten Entwurf jedes Dokuments unverändert (words, posts, themen, word-types, pages; bis 100 ids). Nur nach ausdrücklicher Freigabe genau dieser Dokumente durch den Owner.",
    publishDocs,
  ),
  tool(
    "unpublishDocs",
    "Nimmt veröffentlichte Dokumente von der Seite (zurück in den Entwurf; words, posts; bis 100 ids). Nur nach ausdrücklicher Freigabe durch den Owner.",
    unpublishDocs,
  ),
  tool(
    "trashDocs",
    "Verschiebt Dokumente in den Papierkorb (words, posts, themen, word-types, pages; bis 100 ids; wiederherstellbar mit restoreDocs, kein endgültiges Löschen). Nur nach ausdrücklicher Freigabe durch den Owner.",
    trashDocs,
  ),
  tool(
    "restoreDocs",
    "Holt Dokumente aus dem Papierkorb zurück, mit ihrem alten Status (words, posts, themen, word-types, pages; bis 100 ids). Nur nach ausdrücklicher Freigabe durch den Owner.",
    restoreDocs,
  ),
  {
    name: "publishGlobal",
    description:
      "Veröffentlicht den gespeicherten neuesten Entwurf eines Globals unverändert (Startseite, Wortseite, Anki, Plattformen, Navigation, Buchempfehlungen). Nur nach ausdrücklicher Freigabe durch den Owner.",
    parameters: globalTarget,
    handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
      const { global } = z.object(globalTarget).parse(args);
      return {
        content: [
          { type: "text" as const, text: JSON.stringify(await publishGlobal(req, global)) },
        ],
      };
    },
  },
];
