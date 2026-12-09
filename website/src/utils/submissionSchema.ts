import { sourceError } from "payload-app/sources";
import {
  MISSING,
  SOURCE_TEXT_MAX,
  SOURCE_URL_MAX,
  SOURCES_MAX,
  TOO_LONG,
  WORD_SLUG_MAX,
} from "payload-app/submission-limits";
import { z } from "zod";

/** Required text of a submission: trimmed, empty and too long get their own message. */
export const trimmedText = (max: number) => z.string().trim().min(1, MISSING).max(max, TOO_LONG);

/** The slug of the word a submission is about. */
export const wordSlugField = z.string().min(1).max(WORD_SLUG_MAX);

const blankToUndefined = (value: string): string | undefined => value || undefined;

/** Optional sources of a suggestion: up to `SOURCES_MAX` entries of text and/or an http(s) link, blanks dropped. */
export const sourcesField = z
  .array(
    z
      .object({
        text: z
          .string()
          .trim()
          .max(SOURCE_TEXT_MAX, TOO_LONG)
          .transform(blankToUndefined)
          .optional(),
        url: z.string().trim().max(SOURCE_URL_MAX, TOO_LONG).transform(blankToUndefined).optional(),
      })
      .superRefine((entry, ctx) => {
        const message = sourceError(entry);
        if (message) ctx.addIssue({ code: "custom", message });
      }),
  )
  .max(SOURCES_MAX, TOO_LONG)
  .optional();
