import { MIN_GROUP, type AGES, type Usage } from "./wordFeedback";

/** Popular-word dots can show a cautious trend before the 10-vote threshold for percentages. */
export const MIN_TREND_VOTES = 3;
const TREND_PRIOR_VOTES = 3;

// Pure helpers for the start page (`payload-app/home-stats`): age groups and the word-vote threshold.

/** Votes (with an age) a word needs before it enters the age lists. TODO(startseite): interim value, to be decided. */
export const MIN_WORD_VOTES = 30;

/** Shared shape of a word reference without `id`; the site's own `WordRef` extends it. */
export type WordRef = { slug: string; berlinerisch: string };

export const AGE_GROUPS = ["u30", "30-49", "50-69", "70plus"] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

const AGE_TO_GROUP: Record<(typeof AGES)[number], AgeGroup> = {
  u20: "u30",
  "20-29": "u30",
  "30-39": "30-49",
  "40-49": "30-49",
  "50-59": "50-69",
  "60-69": "50-69",
  "70-79": "70plus",
  "80plus": "70plus",
};

export const ageGroup = (age: (typeof AGES)[number]): AgeGroup => AGE_TO_GROUP[age];

export type UsageCounts = Record<Usage, number>;

/** Share of "say" in percent, rounded; null below MIN_GROUP votes. */
export function districtValue(counts: UsageCounts): number | null {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return total < MIN_GROUP ? null : Math.round((counts.say / total) * 100);
}

/** A smoothed "say" share for early feedback, pulled toward 50% by three neutral prior votes. */
export function estimatedSayShare(counts: UsageCounts): number | null {
  const total = counts.say + counts.know + counts.never;
  if (total < MIN_TREND_VOTES) return null;
  return Math.round(((counts.say + TREND_PRIOR_VOTES / 2) / (total + TREND_PRIOR_VOTES)) * 100);
}

export const agePercents = (
  byGroup: Record<AgeGroup, UsageCounts>,
): Record<AgeGroup, number | null> =>
  Object.fromEntries(AGE_GROUPS.map((g) => [g, districtValue(byGroup[g])])) as Record<
    AgeGroup,
    number | null
  >;

/**
 * Word whose say share in the district is furthest above its own Berlin share (`citySay`, 0..1 across the 12
 * districts); only a gap above 0 counts, so null when no word beats its own share. Entries below MIN_GROUP votes are
 * ignored, ties go to the lower word id.
 */
export function typicalWord(
  perWord: { word: number; say: number; total: number; citySay: number }[],
): number | null {
  let best: number | null = null;
  let gap = 0;
  for (const { word, say, total, citySay } of perWord) {
    if (total < MIN_GROUP) continue;
    const g = say / total - citySay;
    if (g > gap || (g === gap && best !== null && word < best)) {
      gap = g;
      best = word;
    }
  }
  return best;
}
