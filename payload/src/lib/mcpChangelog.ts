import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import type { PayloadRequest, SanitizedConfig } from "payload";

import {
  convertLexicalToMarkdown,
  convertMarkdownToLexical,
  editorConfigFactory,
} from "@payloadcms/richtext-lexical";
import { APIError, createLocalReq } from "payload";
import { z } from "zod";

import type { Changelog } from "../payload-types";

import { CHANGELOG_VERSION } from "../collections/Changelogs";
import { textResult } from "./mcpResult";
import { hasSchedule } from "./schedule";

/** The site's editor (config-level lexicalEditor), so Markdown maps to the same nodes the admin makes. */
const editorConfig = (config: SanitizedConfig) => editorConfigFactory.default({ config });

const LIST_ITEM = /^( +)([-*+]|\d+\.) /;

/**
 * Lexical nests a list item per 4 spaces of indent; Markdown written with 2 (or 3) per level would come out flat.
 * Scales the indent of list items so the smallest one counts as one level.
 */
export const normalizeListIndent = (markdown: string): string => {
  const lines = markdown.split("\n");
  const step = Math.min(...lines.map((l) => LIST_ITEM.exec(l)?.[1]!.length ?? Infinity));
  if (!Number.isFinite(step) || step >= 4) return markdown;
  return lines
    .map((l) =>
      l.replace(
        LIST_ITEM,
        (_, indent: string, marker: string) =>
          `${" ".repeat(4 * Math.round(indent.length / step))}${marker} `,
      ),
    )
    .join("\n");
};

export const markdownToLexical = async (
  config: SanitizedConfig,
  markdown: string,
): Promise<SerializedEditorState> =>
  convertMarkdownToLexical({
    editorConfig: await editorConfig(config),
    markdown: normalizeListIndent(markdown),
  });

export const lexicalToMarkdown = async (
  config: SanitizedConfig,
  data: SerializedEditorState | null | undefined,
): Promise<string> =>
  data ? convertLexicalToMarkdown({ data, editorConfig: await editorConfig(config) }) : "";

const version = z.string().regex(CHANGELOG_VERSION, "version im Format x.y.z ohne v, z. B. 6.10.0");

const writeParams = {
  version,
  releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "releaseDate im Format JJJJ-MM-TT"),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(300).optional(),
  markdown: z.string().trim().min(1),
};
const readParams = { version };

/** A request without the MCP-only guards; every write below passes `draft: true` itself. */
const localReq = async (req: PayloadRequest) => {
  if (!req.user) throw new APIError("Nicht angemeldet.", 401);
  return createLocalReq({ user: req.user }, req.payload);
};

/** The doc of `version`, draft included; a trashed one is refused (restore it first, admin or restoreDocs). */
const findByVersion = async (local: PayloadRequest, v: string) => {
  const { docs } = await local.payload.find({
    collection: "changelogs",
    where: { version: { equals: v } },
    draft: true,
    trash: true,
    depth: 0,
    limit: 1,
    overrideAccess: false,
    req: local,
  });
  if (docs[0]?.deletedAt)
    throw new APIError(
      `Changelog ${v} liegt im Papierkorb: erst mit restoreDocs wiederherstellen`,
      400,
    );
  return docs[0];
};

/** Creates the changelog of `version` as a draft, or replaces the latest draft of an existing one; the live version stays. */
export const writeChangelog = async (
  req: PayloadRequest,
  args: z.infer<z.ZodObject<typeof writeParams>>,
) => {
  const local = await localReq(req);
  const data = {
    version: args.version,
    releaseDate: args.releaseDate,
    title: args.title,
    description: args.description ?? null,
    content: (await markdownToLexical(
      req.payload.config,
      args.markdown,
    )) as unknown as Changelog["content"],
  };
  const existing = await findByVersion(local, args.version);
  // A scheduled publish would put this unreviewed draft live (the MCP guard does not see this local request).
  if (existing && (await hasSchedule(local, "changelogs", existing.id)))
    throw new APIError(
      `Changelog ${args.version} hat eine geplante Veröffentlichung: erst im Admin entfernen`,
      400,
    );
  const doc = existing
    ? await local.payload.update({
        collection: "changelogs",
        id: existing.id,
        data,
        draft: true,
        overrideAccess: false,
        req: local,
      })
    : await local.payload.create({
        collection: "changelogs",
        data,
        draft: true,
        overrideAccess: false,
        req: local,
      });
  return { id: doc.id, version: doc.version, ok: true, status: "draft", created: !existing };
};

/** The latest version (draft if there is one) of `version` with its text as Markdown. */
export const readChangelog = async (req: PayloadRequest, v: string) => {
  const local = await localReq(req);
  const doc = await findByVersion(local, v);
  if (!doc) throw new APIError(`Changelog ${v} nicht gefunden`, 404);
  return {
    id: doc.id,
    version: doc.version,
    releaseDate: doc.releaseDate?.slice(0, 10) ?? null,
    title: doc.title,
    description: doc.description ?? null,
    status: doc._status ?? null,
    markdown: await lexicalToMarkdown(
      req.payload.config,
      doc.content as SerializedEditorState | null,
    ),
  };
};

/** Errors about the input or the doc go back to the model; anything else stays in the cms log. */
const run = async (
  req: PayloadRequest,
  tool: string,
  v: unknown,
  fn: () => Promise<Record<string, unknown>>,
) => {
  try {
    const result = await fn();
    req.payload.logger.info(
      `[mcp] ${tool} changelogs user=${String(req.user?.id)} version=${JSON.stringify(String(v).slice(0, 20))} id=${String(result.id)} ok=true`,
    );
    return textResult(result);
  } catch (error) {
    const message =
      error instanceof z.ZodError
        ? error.issues.map((i) => i.message).join("; ")
        : error instanceof APIError && error.status < 500
          ? error.message
          : null;
    if (message === null) req.payload.logger.error({ err: error, msg: `[mcp] ${tool} failed` });
    req.payload.logger.info(
      `[mcp] ${tool} changelogs user=${String(req.user?.id)} version=${JSON.stringify(String(v).slice(0, 20))} ok=false`,
    );
    return textResult({ ok: false, error: message ?? "interner Fehler (siehe CMS-Log)" }, true);
  }
};

export const writeChangelogTool = {
  name: "writeChangelog",
  description:
    "Nutzer-Changelog („Was ist neu?“) als Entwurf anlegen oder überarbeiten, Text als Markdown (Überschriften ##, Absätze, Listen, **fett**, Links, Trennlinien ---). Gibt es die version schon, wird ihr neuester Entwurf komplett ersetzt (alle Felder mitschicken); die Live-Fassung bleibt, bis publishDocs (collection changelogs) nach Freigabe läuft. releaseDate als JJJJ-MM-TT. Liegt die version im Papierkorb, erst restoreDocs.",
  parameters: writeParams,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) =>
    run(req, "writeChangelog", args.version, () =>
      writeChangelog(req, z.object(writeParams).parse(args)),
    ),
};

export const readChangelogTool = {
  name: "readChangelog",
  description:
    "Nutzer-Changelog einer version lesen (neuester Entwurf, sonst Live-Fassung) mit dem Text als Markdown, z. B. um ihn zu überarbeiten und mit writeChangelog zurückzuschreiben. status: draft | published.",
  parameters: readParams,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) =>
    run(req, "readChangelog", args.version, () =>
      readChangelog(req, z.object(readParams).parse(args).version),
    ),
};
