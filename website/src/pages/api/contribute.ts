import type { APIRoute } from "astro";

import { getPayloadClient } from "@services/payload.ts";
import { wordIdBySlug } from "@services/payload/wordId.ts";
import { parseSubmission, reply, submitFailure } from "@utils/apiReply.ts";
import { logRouteError } from "@utils/logError.ts";
import { exampleFields, factFields, relatedFields } from "bs-shared/contribute";
import { wordSlugField } from "bs-shared/submission";
import { FACT_KINDS, RELATIONS } from "payload-app/suggestion-enums";
import { z } from "zod";

// Values come from the shared tuples the suggestions collection builds its select options from.
const contributeSchema = z.discriminatedUnion(
  "type",
  [
    z.object({ ...exampleFields, type: z.literal("example"), word: wordSlugField }),
    z.object({
      ...factFields,
      kind: z.enum(FACT_KINDS, "Welche Art?"),
      type: z.literal("fact"),
      word: wordSlugField,
    }),
    z.object({
      ...relatedFields,
      relation: z.enum(RELATIONS, "Welche Beziehung?"),
      type: z.literal("related"),
      word: wordSlugField,
    }),
  ],
  "Ungültige Art",
);

/** Stores an example, a fact or a related word as a suggestion on a published word; the editors review it in the CMS. */
export const POST: APIRoute = async ({ clientAddress, request }) => {
  const parsed = await parseSubmission(request, clientAddress, contributeSchema);
  if ("response" in parsed) return parsed.response;

  const { name, word, ...fields } = parsed.data;
  try {
    const targetWord = await wordIdBySlug(word);
    if (targetWord === null) return reply({ error: "Wort nicht gefunden" }, 404);
    // `word` stays empty: it is the key that locks a suggestion once its word is live. Status defaults to "new".
    await (
      await getPayloadClient()
    ).create({
      collection: "suggestions",
      data: { ...fields, targetWord, ...(name ? { userName: name } : {}) },
      depth: 0,
    });
    return reply({ ok: true }, 201);
  } catch (error) {
    logRouteError("contribute", error);
    return submitFailure(error, "Dein Beitrag konnte leider nicht gesendet werden.");
  }
};
