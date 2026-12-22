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
export type Row = Record<string, unknown>;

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
export const rowKey = (field: keyof Lists, row: unknown): string => {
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

/**
 * `set` rows with what the schema cannot carry (row id, audio, link to the suggestion) from the stored row they stand
 * for: the one with the same main text, else the one at the same place when no other row claims it (a corrected typo).
 */
const replaceRows = (field: keyof Lists, stored: unknown[], rows: unknown[]): unknown[] => {
  if (field !== "examples" && field !== "facts" && field !== "related") return rows;
  const free = [...(stored as Row[])] as (Row | undefined)[];
  const take = (index: number) => {
    const row = free[index];
    free[index] = undefined;
    return row;
  };
  const same = rows.map((row) =>
    take(free.findIndex((old) => old && rowKey(field, old) === rowKey(field, row))),
  );
  return (rows as Row[]).map((row, index) => {
    const old = same[index] ?? take(index);
    if (!old) return row;
    const { contributorSuggestion, exampleAudio, id: rowId } = old;
    return Object.assign(
      {},
      row,
      { id: rowId, contributorSuggestion },
      field === "examples" && { exampleAudio },
      // unchanged text keeps its formatting
      field === "facts" && same[index] && { text: old.text },
    );
  });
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

/** `skipped`: rows of `append` the word already has. */
type UpdateResult = DocResult & { skipped?: number };

/** Saves changes to up to 50 words as drafts; what is live stays as it is. */
export const updateWordsBulk = (req: PayloadRequest, updates: Update[]) =>
  forEachItem<Update, UpdateResult>(
    req,
    "updateWordsBulk",
    updates,
    (u) => `id=${u.id}`,
    async (local, update) => {
      // An MCP write like updateWords: `mcpDraftOnly` refuses a publish, `mcpKeepCredits` restores the credits.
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
      let skipped = 0;
      for (const field of Object.keys(lists) as (keyof Lists)[]) {
        const replaced = update.set?.[field];
        const added = update.append?.[field];
        const stored = (latest[field] ?? []) as unknown[];
        if (replaced) data[field] = replaceRows(field, stored, toRows(field, replaced));
        if (added) {
          const before = (data[field] ?? stored) as unknown[];
          const after = appendRows(field, before, toRows(field, added));
          skipped += before.length + added.length - after.length;
          if (after.length > before.length) data[field] = after;
        }
      }
      if (Object.keys(data).length === 0) {
        if (!skipped) throw new APIError("set oder append angeben", 400);
        // No draft without a change: it would block a later mergeWords.
        return { id: update.id, ok: true, status: "unchanged", url: null, skipped };
      }
      await local.payload.update({
        collection: "words",
        id: update.id,
        data,
        draft: true,
        overrideAccess: false,
        req: local,
      });
      return { id: update.id, ok: true, status: "draft", url: null, skipped };
    },
    (u, error) => ({ id: u.id, ok: false, error }),
  );

export const updateWordsBulkTool = {
  name: "updateWordsBulk",
  description:
    "Ändert bis zu 50 Wörter auf einmal, nur als Entwurf (live erst mit publishDocs oder mergeWords nach Freigabe). updates = [{ id, set?, append? }]. set ersetzt Felder (Listen komplett, geänderte Fakten verlieren ihre Formatierung). append hängt Zeilen an die Liste des neuesten Entwurfs an: zum Ergänzen immer append nehmen. Verglichen wird nur der Haupttext bzw. das verknüpfte Wort: eine vorhandene Zeile wird übersprungen (skipped im Ergebnis), auch wenn Quellen, Erklärung oder Beziehung abweichen; solche Zeilen ändert nur set. translations sind einfache Texte, facts[].text ist Klartext (Leerzeile = neuer Absatz), themen und wordTypes sind ids. Ein Ergebnis pro Wort.",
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
