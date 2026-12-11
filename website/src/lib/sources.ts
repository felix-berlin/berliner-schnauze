import { compactSources, sourceError } from "payload-app/sources";

/** One row of the sources field while it is being edited: both inputs hold strings, blank means unset. `id` keys the row. */
export type SourceDraft = { id: number; text: string; url: string };

let nextId = 0;
export const newSourceRow = (): SourceDraft => ({ id: nextId++, text: "", url: "" });

/** The refusal for one filled row, null for a blank row or a fine one. */
export const rowError = ({ text, url }: SourceDraft): string | null =>
  text.trim() || url.trim() ? sourceError({ text, url }) : null;

/** The rows as the API takes them: trimmed, blank rows dropped, blank halves omitted (links are checked separately). */
export const sourcesPayload = (rows: SourceDraft[]): { text?: string; url?: string }[] =>
  compactSources(rows);

/** The first refusal among the filled rows (a half-empty row is fine, a link that is not http(s) is not). */
export const sourcesError = (rows: SourceDraft[]): string | null => {
  for (const row of rows) {
    const message = rowError(row);
    if (message) return message;
  }
  return null;
};
