import { ttl } from "@services/cache.ts";
import { getPayloadClient } from "@services/payload.ts";
import { reportError } from "@utils/reportError.ts";
import { trending } from "payload-app/word-stats";

// The word page shows the trend badge for the ten most viewed words of the last 7 days (Spec §16.1).
const getRanks = ttl(60_000, async () => {
  const ranked = await trending(await getPayloadClient(), { days: 7, limit: 10, type: "viewed" });
  return new Map(ranked.map(({ word }, i) => [word, i + 1]));
});

/** Rank of a word in the top 10 of the week; `undefined` outside it (or on a stats error). */
export const getWordTrend = async (wordId: number): Promise<{ rank: number } | undefined> => {
  try {
    const rank = (await getRanks()).get(wordId);
    return rank === undefined ? undefined : { rank };
  } catch (error) {
    reportError(error);
    return undefined;
  }
};
