// Rules of a source entry (`{ text?, url? }`) shared by the collections and the site's forms (`bs-shared/sources`):
// no payload/next/config imports.

// Named import: the linter takes `z.catch` for `Promise.catch`.
import { catch as fallback } from "zod/mini";
import * as z from "zod/mini";

import { SOURCE_TEXT_MAX, SOURCE_URL_MAX, SOURCES_MAX, TOO_LONG } from "./submissionLimits";
import "./zodSetup";

export const SOURCE_NEEDS_ONE = "Quelle: Text oder Link angeben.";
export const SOURCE_URL_INVALID = "Der Link muss mit http:// oder https:// beginnen.";

/** True for an absolute http(s) URL with a host (the same rule the word page applies before it makes an href); `javascript:`, `data:` and relative links are refused. */
export const isHttpUrl = (value: string): boolean => {
  try {
    const { hostname, protocol } = new URL(value);
    return (protocol === "http:" || protocol === "https:") && hostname !== "";
  } catch {
    return false;
  }
};

/** At least one of text and url, and a url that is http(s). */
const oneOfBoth = z.superRefine<{ text?: string; url?: string }>(({ text, url }, ctx) => {
  if (!text && !url) ctx.addIssue({ code: "custom", message: SOURCE_NEEDS_ONE });
  else if (url && !isHttpUrl(url)) ctx.addIssue({ code: "custom", message: SOURCE_URL_INVALID });
});

/** Anything that is not a string counts as blank. */
const half = fallback(z.string().check(z.trim()), "");
const entrySchema = z.object({ text: half, url: half }).check(oneOfBoth);

/** The refusal for one entry, or null when it is fine. */
export const sourceError = (
  entry: { text?: unknown; url?: unknown } | null | undefined,
): string | null => entrySchema.safeParse(entry ?? {}).error?.issues[0]?.message ?? null;

const optionalText = (max: number) =>
  z.optional(
    z.pipe(
      z.string().check(z.trim(), z.maxLength(max, TOO_LONG)),
      z.transform((value) => value || undefined),
    ),
  );

/** Optional sources of a submission: up to `SOURCES_MAX` entries, blank halves dropped. */
export const sourcesField = z.optional(
  z
    .array(
      z
        .object({ text: optionalText(SOURCE_TEXT_MAX), url: optionalText(SOURCE_URL_MAX) })
        .check(oneOfBoth),
    )
    .check(z.maxLength(SOURCES_MAX, TOO_LONG)),
);

/**
 * The entries as plain `{ text?, url? }` rows: trimmed, blank halves omitted, rows with neither dropped. With
 * `onlyLinks` a link that is not http(s) is dropped too (display); without it every link is kept, so the validators
 * still see it (forms, adoption).
 */
export const compactSources = (
  entries: readonly { text?: string | null; url?: string | null }[] | null | undefined,
  onlyLinks = false,
): { text?: string; url?: string }[] =>
  (entries ?? []).flatMap((entry) => {
    const text = entry.text?.trim();
    const link = entry.url?.trim();
    const url = link && (!onlyLinks || isHttpUrl(link)) ? link : undefined;
    return text || url ? [{ ...(text && { text }), ...(url && { url }) }] : [];
  });
