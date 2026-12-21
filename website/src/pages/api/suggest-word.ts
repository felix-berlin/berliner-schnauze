import type { APIRoute } from "astro";

import { WORD_TYPES } from "@lib/vorschlag/form.ts";
import { getPayloadClient, siteRead } from "@services/payload.ts";
import { parseSubmission, reply, submitFailure } from "@utils/apiReply.ts";
import { logRouteError } from "@utils/logError.ts";
import { suggestWordSchema } from "@utils/suggestWordSchema.ts";

/**
 * Validates, then checks the Turnstile token server-side (the browser check alone protects nothing), then stores the
 * suggestion in Payload, whose hook mails the editors. The toggle's word type key and the topics' slugs become the
 * ids of their documents; one that no longer exists is dropped, not an error.
 */
// TODO(vorschlag): spam protection stays Turnstile only (SPEC L3, as before): no rate limit and no honeypot here. Decide whether the longer form needs either.
export const POST: APIRoute = async ({ clientAddress, request }) => {
  const parsed = await parseSubmission(request, clientAddress, suggestWordSchema, {
    plainInvalid: true,
  });
  if ("response" in parsed) return parsed.response;
  const {
    additionalExamples,
    additionalMeanings,
    alternativeSpellings,
    themen,
    wordType,
    ...rest
  } = parsed.data;
  const asRows = (list: string[]) => list.map((text) => ({ text }));

  try {
    const payload = await getPayloadClient();
    const typeLabel = WORD_TYPES.find((t) => t.key === wordType)?.label;
    const [type, topics] = await Promise.all([
      typeLabel
        ? payload.find({
            collection: "word-types",
            depth: 0,
            limit: 1,
            where: { name: { equals: typeLabel } },
          })
        : undefined,
      themen.length
        ? payload.find({
            collection: "themen",
            depth: 0,
            limit: themen.length,
            select: {},
            where: { slug: { in: themen } },
            ...siteRead(),
          })
        : undefined,
    ]);
    await payload.create({
      collection: "suggestions",
      data: {
        ...rest,
        additionalExamples: asRows(additionalExamples),
        additionalMeanings: asRows(additionalMeanings),
        alternativeSpellings: asRows(alternativeSpellings),
        article: rest.article || undefined,
        themen: topics?.docs.map((d) => d.id),
        wordType: type?.docs[0]?.id,
      },
    });
  } catch (error) {
    logRouteError("suggest-word", error);
    return submitFailure(error, "Dein Vorschlag konnte leider nicht gesendet werden.");
  }
  return reply({ sent: true }, 200);
};
