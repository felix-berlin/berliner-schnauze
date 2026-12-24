import { ttlBy } from "@services/cache.ts";
import { getPayloadClient } from "@services/payload.ts";
import { feedbackRows } from "payload-app/word-feedback";

/**
 * `feedbackRows` memoized per word for 60 s: the shared, non-personal part of the word page and of
 * `GET /api/word-feedback`. The rows hold no visitor hash and are only ever reduced to counts (the own vote is
 * never part of them), so one visitor's answers cannot reach another except as a count. Counts may lag up to 60 s
 * (per process); `PATCH` and `DELETE` call `.forget(word)` so the voter's own next read is current.
 */
export const sharedPollRows = ttlBy(60_000, 500, async (wordId: number) =>
  feedbackRows(await getPayloadClient(), wordId),
);
