import type { PayloadRequest } from "payload";

import { APIError } from "payload";
import { z } from "zod";

import { nodeText } from "./lexicalHtml";
import { forEachDoc, NOT_FOUND, orNull } from "./mcpPublish";
import { textResult } from "./mcpResult";

type Replacement = { find: string; replace: string };
type Node = { text?: unknown; children?: Node[] };

const params = {
  collection: z.enum(["posts", "pages"]),
  id: z.number().int().positive(),
  replacements: z
    .array(z.object({ find: z.string().min(3).max(1000), replace: z.string().max(2000) }))
    .min(1)
    .max(20),
};
const schema = z.object(params);

const countIn = (node: Node, find: string): number =>
  typeof node.text === "string"
    ? node.text.split(find).length - 1
    : (node.children ?? []).reduce((sum, child) => sum + countIn(child, find), 0);

const replaceIn = (node: Node, { find, replace }: Replacement): Node => {
  // A function as replacement: `$&` and the like stay plain text.
  if (typeof node.text === "string")
    return { ...node, text: node.text.replace(find, () => replace) };
  return node.children
    ? { ...node, children: node.children.map((child) => replaceIn(child, { find, replace })) }
    : node;
};

/** Applies the replacements in order; a snippet that is not in exactly one place refuses the whole call. */
export const replaceTexts = (root: Node, replacements: Replacement[]): Node =>
  replacements.reduce((tree, replacement) => {
    const hits = countIn(tree, replacement.find);
    if (hits === 1) return replaceIn(tree, replacement);
    const split =
      hits === 0 && (tree.children ?? []).some((b) => nodeText(b).includes(replacement.find));
    throw new APIError(
      split
        ? `"${replacement.find}" geht über eine Formatierung oder einen Link hinweg: kürzere Stelle innerhalb eines Stücks angeben`
        : `"${replacement.find}" kommt ${hits}-mal vor, es muss genau einmal sein`,
      400,
    );
  }, root);

/** Changes passages in the content of the latest draft of a post or page; the live version stays as is. */
export const replaceText = (
  req: PayloadRequest,
  { collection, id, replacements }: z.infer<typeof schema>,
) =>
  forEachDoc(req, "replaceText", [id], async (local, docId) => {
    // Stays under the MCP guards: drafts only, and no draft on top of a scheduled publish.
    local.payloadAPI = "MCP";
    const doc = await local.payload
      .findByID({
        collection,
        id: docId,
        draft: true,
        depth: 0,
        select: { content: true },
        overrideAccess: false,
        req: local,
      })
      .catch(orNull);
    if (!doc) throw new APIError(`Dokument ${NOT_FOUND}`, 400);
    if (!doc.content) throw new APIError("Dokument hat keinen Inhalt", 400);
    const root = replaceTexts(doc.content.root as Node, replacements);
    await local.payload.update({
      collection,
      id: docId,
      data: { content: { ...doc.content, root } } as never,
      draft: true,
      overrideAccess: false,
      req: local,
    });
    return { id: docId, ok: true, status: "draft", url: null };
  });

export const replaceTextTool = {
  name: "replaceText",
  description:
    "Einzelne Textstellen im Inhalt (content) eines Magazin-Artikels (posts) oder einer Seite (pages) ändern, nur als Entwurf (live erst mit publishDocs nach Freigabe). replacements = [{ find, replace }], höchstens 20, der Reihe nach: find ist der wörtliche Text (Groß-/Kleinschreibung zählt), der im neuesten Entwurf genau einmal vorkommen muss, sonst Fehler, und es wird nichts geschrieben. find darf nicht über eine Formatierung (fett, kursiv) oder einen Link hinweggehen. Formatierung und übriger Inhalt bleiben, nichts muss neu geschickt werden. Für neue Absätze ungeeignet.",
  parameters: params,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const parsed = schema.parse(args);
    // One id in, so forEachDoc returns exactly one result.
    const result = (await replaceText(req, parsed))[0]!;
    // Ids and count only: the snippets are content.
    req.payload.logger.info(
      `[mcp] replaceText ${parsed.collection} user=${String(req.user?.id)} id=${parsed.id} replacements=${parsed.replacements.length} ok=${result.ok}`,
    );
    return textResult(result, !result.ok);
  },
};
