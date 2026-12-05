import type { APIRoute } from "astro";

import { getPayloadClient } from "@services/payload.ts";
import { hashEditKey } from "@services/payload/comments.ts";
import { orNull, positiveInt, reply, submitFailure } from "@utils/apiReply.ts";
import { commentEditSchema } from "@utils/commentSchema.ts";
import { logRouteError } from "@utils/logError.ts";
import { timingSafeEqual } from "node:crypto";
import { EDIT_WINDOW_MS, SELF_DELETED } from "payload-app/comments";
import { z } from "zod";

/** One body for every refusal, so a probe can't tell unknown id from wrong key or expired window. */
const forbidden = () => reply({ error: "Dit jeht nich mehr." }, 403);

const deleteSchema = commentEditSchema.pick({ editKey: true });

/** The stored comment if `editKey` matches, its status is one of `statuses` and it is inside the edit window. */
const ownComment = async (id: number, editKey: string, statuses: readonly string[]) => {
  const payload = await getPayloadClient();
  const c = await orNull(payload.findByID({ collection: "comments", depth: 0, id }));
  if (!c || !statuses.includes(c.status ?? "")) return null;
  if (Date.now() - new Date(c.createdAt).getTime() > EDIT_WINDOW_MS) return null;
  const given = Buffer.from(hashEditKey(editKey));
  const stored = Buffer.from(c.editKeyHash ?? "");
  return given.length === stored.length && timingSafeEqual(given, stored) ? { c, payload } : null;
};

/** Shared by PATCH and DELETE: parses the body, checks the edit key, applies `change(input)` and answers. */
const own =
  <T extends { editKey: string }>(
    statuses: readonly string[],
    schema: z.ZodType<T>,
    change: (input: T) => Record<string, unknown>,
    answer: (updated: Awaited<ReturnType<typeof applyChange>>) => Response,
  ): APIRoute =>
  async ({ params, request }) => {
    const id = positiveInt(params.id);
    const input = schema.safeParse(await request.json().catch(() => undefined));
    if (!id || !input.success) return reply({ error: "Ungültige Eingabe" }, 400);
    try {
      const found = await ownComment(id, input.data.editKey, statuses);
      if (!found) return forbidden();
      return answer(await applyChange(found.payload, id, change(input.data)));
    } catch (error) {
      logRouteError("comments own update", error);
      return submitFailure(error, "Das hat leider nicht geklappt.");
    }
  };

const applyChange = (
  payload: Awaited<ReturnType<typeof getPayloadClient>>,
  id: number,
  data: Record<string, unknown>,
) => payload.update({ collection: "comments", data, depth: 0, id });

// Only a comment still waiting for review can be edited: after approval a new text would go live unreviewed.
// A link in the new text still sends it back to review (the hook decides). Deleting stays possible once published.
export const PATCH = own(
  ["pending"],
  commentEditSchema,
  ({ text }) => ({ text }),
  (updated) => reply({ pending: updated.status === "pending", text: updated.text }, 200),
);
export const DELETE = own(
  ["pending", "published"],
  deleteSchema,
  () => ({ ...SELF_DELETED }),
  () => reply({ deleted: true }, 200),
);
