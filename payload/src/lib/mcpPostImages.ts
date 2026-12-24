import type { PayloadRequest } from "payload";

import { APIError } from "payload";
import { z } from "zod";

import { nodeText } from "./lexicalHtml";
import { forEachDoc, NOT_FOUND, orNull } from "./mcpPublish";
import { textResult } from "./mcpResult";

type Image = { mediaId: number; after: string };

const id = z.number().int().positive();
const params = {
  id,
  featuredImage: id.optional(),
  images: z
    .array(z.object({ mediaId: id, after: z.string().trim().min(3).max(200) }))
    .max(10)
    .default([]),
};
const schema = z
  .object(params)
  .refine((a) => a.featuredImage !== undefined || a.images.length > 0, {
    message: "featuredImage oder images angeben",
  });

const mediaIdsOf = (a: { featuredImage?: number; images: Image[] }) =>
  [a.featuredImage, ...a.images.map((i) => i.mediaId)].filter((x) => x !== undefined);

/** The admin's upload node minus its `id` (Lexical adds one when the editor loads it); `toPostBlocks` renders it as an inline figure. */
const uploadNode = (mediaId: number) => ({
  type: "upload",
  version: 3,
  format: "",
  fields: null,
  relationTo: "media",
  value: mediaId,
});

/**
 * Inserts each image right after the one top-level block whose text contains `after`; several images after the same
 * block keep their order. A snippet matching no block or more than one is refused before anything is written.
 */
export const insertImages = (children: unknown[], images: Image[]): unknown[] => {
  const at = images.map((image) => {
    const hits = children.flatMap((node, i) => (nodeText(node).includes(image.after) ? [i] : []));
    if (hits.length !== 1)
      throw new APIError(
        `"${image.after}" passt auf ${hits.length} Blöcke, es muss genau einer sein`,
        400,
      );
    return { index: hits[0]!, mediaId: image.mediaId };
  });
  return children.flatMap((node, i) => [
    node,
    ...at.filter((a) => a.index === i).map((a) => uploadNode(a.mediaId)),
  ]);
};

/** Sets the featured image and/or adds image blocks to the latest draft of a post; the live version stays as is. */
export const addPostImages = (req: PayloadRequest, args: z.infer<typeof schema>) =>
  forEachDoc(req, "addPostImages", [args.id], async (local, postId) => {
    // Stays under the MCP guards: no draft on top of a scheduled publish, which would go live unreviewed.
    local.payloadAPI = "MCP";
    const mediaIds = [...new Set(mediaIdsOf(args))];
    const { docs } = await local.payload.find({
      collection: "media",
      where: { id: { in: mediaIds } },
      select: { mimeType: true },
      depth: 0,
      pagination: false,
      overrideAccess: false,
      req: local,
    });
    const mimeTypes = new Map(docs.map((m) => [m.id, m.mimeType]));
    for (const mediaId of mediaIds) {
      if (!mimeTypes.has(mediaId)) throw new APIError(`Medium ${mediaId} nicht gefunden`, 400);
      if (!mimeTypes.get(mediaId)?.startsWith("image/"))
        throw new APIError(`Medium ${mediaId} ist kein Bild`, 400);
    }
    const post = await local.payload
      .findByID({
        collection: "posts",
        id: postId,
        draft: true,
        depth: 0,
        overrideAccess: false,
        req: local,
      })
      .catch(orNull);
    if (!post) throw new APIError(`Beitrag ${NOT_FOUND}`, 400);
    // Only the changed fields (content is rebuilt from the draft read above); Payload fills the rest from the newest draft.
    const data: Record<string, unknown> = {};
    if (args.featuredImage !== undefined) data.featuredImage = args.featuredImage;
    if (args.images.length > 0) {
      if (!post.content) throw new APIError("Beitrag hat keinen Inhalt", 400);
      const { root } = post.content;
      data.content = {
        ...post.content,
        root: { ...root, children: insertImages(root.children, args.images) },
      };
    }
    await local.payload.update({
      collection: "posts",
      id: postId,
      data,
      draft: true,
      overrideAccess: false,
      req: local,
    });
    return { id: postId, ok: true, status: "draft", url: null };
  });

export const addPostImagesTool = {
  name: "addPostImages",
  description:
    "Bilder in einen Magazin-Artikel setzen, nur als Entwurf (live erst mit publishDocs nach Freigabe). featuredImage = Medien-id des Titelbilds; images = [{ mediaId, after }]: das Bild kommt als eigener Block direkt nach dem einen Block (Absatz, Liste, Überschrift, Zitat), dessen Text `after` wörtlich enthält (Groß-/Kleinschreibung zählt; genau ein Treffer, sonst Fehler, und es wird nichts geschrieben). Medien-ids mit findMedia. Der übrige Inhalt bleibt unverändert, nichts muss neu geschickt werden.",
  parameters: params,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const parsed = schema.parse(args);
    // One id in, so forEachDoc returns exactly one result.
    const result = (await addPostImages(req, parsed))[0]!;
    // The error can quote the model's `after` snippet: JSON-escape it (no forged log lines) and cap its length.
    const outcome = result.ok
      ? "ok=true"
      : `ok=false error=${JSON.stringify(result.error.slice(0, 200))}`;
    req.payload.logger.info(
      `[mcp] addPostImages posts user=${String(req.user?.id)} id=${parsed.id} media=[${mediaIdsOf(parsed).join(",")}] ${outcome}`,
    );
    return textResult(result, !result.ok);
  },
};
