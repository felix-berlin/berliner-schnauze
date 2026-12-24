import type { PayloadRequest, Validate } from "payload";

import { select } from "payload/shared";

import { hasLexicalText } from "./routes";

/** Payload's `Validate` generics differ per field type; the wrappers below only forward to the stock validator. */
// oxlint-disable-next-line typescript/no-explicit-any
export type AnyValidate = Validate<any, any, any, any>;

/**
 * The stock validator with `required` switched on, without the NOT NULL column that `required: true` would add:
 * the tables of v18 are nullable for the rolling release, so the rule lives in the validator only.
 */
export const requiredSelect: AnyValidate = (value, options) =>
  (select as AnyValidate)(value, { ...options, required: true });

/** Rich text with at least one character (an empty editor still holds one empty paragraph); no NOT NULL column. */
export const requiredRichText: AnyValidate = (value) =>
  hasLexicalText(value) || "Dieses Feld ist erforderlich.";

/** True when the array row being validated already exists in the stored word (its latest draft). */
export const isStoredRow = async (
  field: "alternativeWords" | "related",
  options: unknown,
): Promise<boolean> => {
  const { siblingData, operation, id, req } = options as {
    siblingData?: { id?: string };
    operation?: string;
    id?: number | string;
    req: PayloadRequest;
  };
  if (operation !== "update" || id == null || !siblingData?.id) return false;
  const original = await req.payload
    .findByID({ collection: "words", id, depth: 0, draft: true, req })
    // Only "not found" means the row is new; a database fault must not pass as that.
    .catch((error: { status?: number }) => {
      if (error?.status === 404) return null;
      throw error;
    });
  return Boolean(original?.[field]?.some((row) => row.id === siblingData.id));
};

/**
 * The kind of an alternative word, required for a new row only (v23 SPEC G1): a row that already exists in the stored
 * word may stay empty, so words from before the field can be saved again.
 */
export const alternativeKind: AnyValidate = async (value, options) =>
  Boolean(value) ||
  (await isStoredRow("alternativeWords", options)) ||
  "Art des Alternativworts wählen.";
