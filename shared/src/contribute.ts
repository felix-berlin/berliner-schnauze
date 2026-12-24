// The word page's contribute and report forms, POST /api/contribute and /api/reports. Each entry is the set of
// free-text fields of one form; the routes add what a visitor cannot type (type, kind, word).
import * as z from "zod/mini";

import { sourcesField } from "./sources";
import { trimmedText } from "./submission";
import * as limits from "./submissionLimits";
import { visibleLine } from "./visibleText";
import "./zodSetup";

const name = z.optional(
  z.pipe(visibleLine, z.string().check(z.maxLength(limits.SUBMISSION_NAME_MAX, limits.TOO_LONG))),
);

export const exampleFields = {
  highdeutsch: z.optional(
    z.string().check(z.trim(), z.maxLength(limits.HIGHDEUTSCH_MAX, limits.TOO_LONG)),
  ),
  name,
  text: trimmedText(limits.EXAMPLE_MAX),
};

export const factFields = { name, sources: sourcesField, text: trimmedText(limits.FACT_MAX) };

export const relatedFields = { name, relatedText: trimmedText(limits.RELATED_MAX) };

const REPORT_EMAIL_REFUSED = "Irgendwas läuft hier nicht";

export const reportFields = {
  // z.email rejects whitespace, so a CR/LF can never reach a mail header.
  email: z.optional(
    z.union(
      [z.literal(""), z.email(REPORT_EMAIL_REFUSED).check(z.maxLength(limits.REPORT_EMAIL_MAX))],
      REPORT_EMAIL_REFUSED,
    ),
  ),
  text: trimmedText(limits.REPORT_TEXT_MAX),
};
