/** Up to this many meanings show completely (v23 SPEC B); one more and the page folds the rest. */
const ALL_UP_TO = 6;
/** How many meanings stay visible before "Alle n Übersetzungen" when there are more than `ALL_UP_TO`. */
const FOLDED_VISIBLE = 5;

/** The meanings shown at first and the ones behind "Alle {n} Übersetzungen". */
export const splitMeanings = (meanings: string[]): { hidden: string[]; visible: string[] } =>
  meanings.length <= ALL_UP_TO
    ? { hidden: [], visible: meanings }
    : { hidden: meanings.slice(FOLDED_VISIBLE), visible: meanings.slice(0, FOLDED_VISIBLE) };

/** The line on a card that shows only the first meaning (v23 SPEC B). */
export const moreMeaningsLabel = (n: number) =>
  n === 1 ? "und 1 weitere Bedeutung" : `und ${n} weitere Bedeutungen`;
