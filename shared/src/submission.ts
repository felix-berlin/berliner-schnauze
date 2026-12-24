// Fields every submission route and its form share.
import * as z from "zod/mini";

import { MISSING, TOO_LONG, WORD_SLUG_MAX } from "./submissionLimits";
import "./zodSetup";

/** Required text of a submission: trimmed, empty and too long get their own message. */
export const trimmedText = (max: number) =>
  z.string().check(z.trim(), z.minLength(1, MISSING), z.maxLength(max, TOO_LONG));

/** The slug of the word a submission is about. */
export const wordSlugField = z.string().check(z.minLength(1), z.maxLength(WORD_SLUG_MAX));
