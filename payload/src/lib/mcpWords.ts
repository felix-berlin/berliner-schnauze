import type { PayloadRequest } from "payload";

import { APIError } from "payload";
import { z } from "zod";

import { nodeText } from "./lexicalHtml";
import { forEachItem, NOT_FOUND, orNull, type DocResult } from "./mcpPublish";
import { textResult } from "./mcpResult";
import { textToLexical } from "./suggestionEntry";
import { FACT_KINDS, RELATIONS } from "./suggestionEnums";

const id = z.number().int().positive();
const text = z.string().trim().min(1);

/** List fields: `set` replaces the whole list, `append` adds the rows the word does not have yet. */
const lists = {
  translations: z.array(text),
  alternativeWords: z.array(
    z.strictObject({ alternativeWord: text, kind: z.enum(["spelling", "short", "family"]) }),
  ),
  examples: z.array(z.strictObject({ example: text, exampleExplanation: text.optional() })),
  facts: z.array(
    z.strictObject({
      kind: z.enum(FACT_KINDS),
      text,
      sources: z
        .array(z.strictObject({ text: text.optional(), url: text.optional() }))
        .max(3)
        .optional(),
    }),
  ),
  related: z.array(
    z.strictObject({
      word: id.optional(),
      label: text.max(60).optional(),
      relation: z.enum(RELATIONS).optional(),
      note: text.max(60).optional(),
    }),
  ),
  themen: z.array(id),
  wordTypes: z.array(id),
};
const append = z.strictObject(lists).partial();
const set = z
  .strictObject({
    ...lists,
    berlinerisch: text,
    ipa: z.string().nullable(),
    stress: z.string().nullable(),
    article: z.string().nullable(),
    learnMore: z.string().nullable(),
    berolinismus: z.boolean(),
    grammar: z.strictObject({ plural: z.string().nullable(), diminutive: id.nullable() }).partial(),
  })
  .partial();
const params = {
  updates: z
    .array(z.strictObject({ id, set: set.optional(), append: append.optional() }))
    .min(1)
    .max(50),
};
type Update = z.infer<(typeof params)["updates"]>[number];
type Lists = z.infer<typeof append>;
type Row = Record<string, unknown>;

/** The model sends plain strings for translations and facts; the word stores rows and rich text. */
const toRows = (field: keyof Lists, values: unknown[]): unknown[] => {
  if (field === "translations") return values.map((translation) => ({ translation }));
  if (field === "facts")
    return (values as NonNullable<Lists["facts"]>).map(({ kind, sources, text: factText }) => ({
      kind,
      sources,
      text: textToLexical(factText),
    }));
  return values;
};

const plain = (value: unknown) =>
  (typeof value === "string" ? value : nodeText(value ?? {})).replace(/\s+/g, " ").trim();
/** What makes a row "already there": its main text or its linked word. */
const rowKey = (field: keyof Lists, row: unknown): string => {
  if (typeof row !== "object" || row === null) return String(row);
  const r = row as Row;
  switch (field) {
    case "translations":
      return plain(r.translation);
    case "alternativeWords":
      return plain(r.alternativeWord);
    case "examples":
      return plain(r.example);
    case "facts":
      return plain((r.text as { root?: unknown } | null)?.root);
    default:
      return typeof r.word === "number" ? `#${r.word}` : plain(r.label);
  }
};

const appendRows = (field: keyof Lists, stored: unknown[], added: unknown[]): unknown[] => {
  const seen = new Set(stored.map((row) => rowKey(field, row)));
  return [
    ...stored,
    ...added.filter((row) => {
      const key = rowKey(field, row);
      return !seen.has(key) && seen.add(key);
    }),
  ];
};

/** Saves changes to up to 50 words as drafts; what is live stays as it is. */
export const updateWordsBulk = (req: PayloadRequest, updates: Update[]) =>
  forEachItem<Update, DocResult>(
    req,
    "updateWordsBulk",
    updates,
    (u) => `id=${u.id}`,
    async (local, update) => {
      // An MCP write like updateWords: `mcpDraftOnly` refuses a publish, `mcpKeepCredits` keeps the credits by row.
      local.payloadAPI = "MCP";
      const latest = await local.payload
        .findByID({
          collection: "words",
          id: update.id,
          depth: 0,
          draft: true,
          overrideAccess: false,
          req: local,
        })
        .catch(orNull);
      if (!latest) throw new APIError(NOT_FOUND, 400);
      const data: Row = { ...update.set };
      if (update.set?.grammar) data.grammar = { ...latest.grammar, ...update.set.grammar };
      for (const field of Object.keys(lists) as (keyof Lists)[]) {
        const replaced = update.set?.[field];
        const added = update.append?.[field];
        if (replaced) data[field] = toRows(field, replaced);
        if (added)
          data[field] = appendRows(
            field,
            (data[field] ?? latest[field] ?? []) as unknown[],
            toRows(field, added),
          );
      }
      if (Object.keys(data).length === 0) throw new APIError("set oder append angeben", 400);
      await local.payload.update({
        collection: "words",
        id: update.id,
        data,
        draft: true,
        overrideAccess: false,
        req: local,
      });
      return { id: update.id, ok: true, status: "draft", url: null };
    },
    (u, error) => ({ id: u.id, ok: false, error }),
  );

export const updateWordsBulkTool = {
  name: "updateWordsBulk",
  description:
    "Ändert bis zu 50 Wörter auf einmal, nur als Entwurf (live erst mit publishDocs oder mergeWords nach Freigabe). updates = [{ id, set?, append? }]. set ersetzt Felder (Listen komplett), append hängt Zeilen an die Liste des neuesten Entwurfs an und überspringt vorhandene: zum Ergänzen immer append nehmen. translations sind einfache Texte, facts[].text ist Klartext (Leerzeile = neuer Absatz), themen und wordTypes sind ids. Ein Ergebnis pro Wort.",
  parameters: params,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { updates } = z.object(params).parse(args);
    const results = await updateWordsBulk(req, updates);
    const failed = results.filter((r) => !r.ok);
    req.payload.logger.info(
      `[mcp] updateWordsBulk words user=${String(req.user?.id)} ok=${results.length - failed.length} failed=[${failed.map((r) => r.id).join(",")}]`,
    );
    return textResult(
      { ok: results.length - failed.length, failed: failed.length, results },
      failed.length === results.length,
    );
  },
};
