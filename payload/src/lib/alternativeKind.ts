export type AlternativeKind = "family" | "short" | "spelling";

const fold = (s: string) => s.toLocaleLowerCase("de");

const distance = (a: string, b: string): number => {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        row[j]! + 1,
        next[j - 1]! + 1,
        row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length]!;
};

const commonPrefix = (a: string, b: string): number => {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n++;
  return n;
};

/**
 * Proposal for the kind of an alternative word (v23 SPEC G1), only used by the review list: a prefix of the lemma is a
 * short form, a small edit a spelling, the same stem (a common start of 4 letters or a longer word that begins with the
 * lemma) a family member; anything else counts as a spelling.
 */
export const suggestKind = (lemma: string, alt: string): AlternativeKind => {
  const l = fold(lemma);
  const a = fold(alt);
  if (a.length < l.length && l.startsWith(a)) return "short";
  if (distance(l, a) <= 2) return "spelling";
  if (commonPrefix(l, a) >= 4 || (a.length > l.length && a.startsWith(l))) return "family";
  return "spelling";
};

export type KindProposal = { alt: string; lemma: string; suggestion: AlternativeKind };

/** One proposal per alternative word that has no kind yet (rows with a kind and empty rows are skipped). */
export const proposeKinds = (
  words: readonly {
    alternativeWords?: readonly { alternativeWord?: string | null; kind?: string | null }[] | null;
    berlinerisch: string;
  }[],
): KindProposal[] =>
  words.flatMap(({ alternativeWords, berlinerisch }) =>
    (alternativeWords ?? []).flatMap((row) => {
      const alt = row.alternativeWord?.trim();
      return alt && !row.kind
        ? [{ alt, lemma: berlinerisch, suggestion: suggestKind(berlinerisch, alt) }]
        : [];
    }),
  );
