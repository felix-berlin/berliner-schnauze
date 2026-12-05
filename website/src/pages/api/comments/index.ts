import type { APIRoute } from "astro";

import { getPayloadClient } from "@services/payload.ts";
import { authorTagOf, hashEditKey, visitorId } from "@services/payload/comments.ts";
import { orNull, parseSubmission, reply, submitFailure } from "@utils/apiReply.ts";
import { replyCreateSchema } from "@utils/commentSchema.ts";
import { logRouteError } from "@utils/logError.ts";
import { randomBytes } from "node:crypto";
import { idOf } from "payload-app/comments";

/**
 * Stores a reply to a Jeschichte, held for review (`context.review`). The word comes from the parent, which must be
 * published; a reply to a reply is attached to the top-level story by the Payload hook (`flattenParent`).
 */
export const POST: APIRoute = async ({ clientAddress, cookies, request }) => {
  const parsed = await parseSubmission(request, clientAddress, replyCreateSchema);
  if ("response" in parsed) return parsed.response;

  const { name, parentId, text } = parsed.data;
  try {
    const payload = await getPayloadClient();
    const parent = await orNull(
      payload.findByID({ collection: "comments", depth: 0, id: parentId }),
    );
    if (!parent || parent.status !== "published")
      return reply({ error: "Jeschichte nicht gefunden" }, 404);

    const wordId = idOf(parent.word);
    const editKey = randomBytes(32).toString("base64url");
    const created = await payload.create({
      collection: "comments",
      context: { review: true },
      data: {
        authorName: name,
        authorTag: authorTagOf(visitorId(cookies, true)!, wordId),
        editKeyHash: hashEditKey(editKey),
        parent: parentId,
        text,
        word: wordId,
      },
      depth: 0,
    });
    return reply({ editKey, id: created.id, ok: true }, 201);
  } catch (error) {
    logRouteError("comments", error);
    return submitFailure(error, "Deine Antwort konnte leider nicht gesendet werden.");
  }
};
