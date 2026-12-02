import type { ContributeType } from "@lib/contribute.ts";
import type { WordPageModel } from "@services/payload/wordPage.ts";

import { formKlangRows } from "@lib/wordAnalysis.ts";

/** `missing`: the section is there but empty (sidebar marker "fehlt", wortseite-v22 SPEC §9.2). */
export type TocItem = { id: string; label: string; count?: number; missing?: true };

/** An entry of "Hier fehlt noch wat" (SPEC §9.3): jumps to `id` and opens the form of `contribute`. */
export type GapItem = { id: string; title: string; text: string; contribute?: ContributeType };

type TocModel = Pick<
  WordPageModel,
  "facts" | "grammar" | "related" | "rhymes" | "stories" | "stress"
> & {
  word: { examples: { example?: string | null }[] };
};

const exampleCount = ({ word }: Pick<TocModel, "word">): number =>
  word.examples.filter((e) => e.example).length;

/**
 * The entries of "Auf dieser Seite" (SPEC §2, §9.2) in page order; a count only when greater than 0. "Analyse" is
 * left out when "Form und Klang" has no rows (the section is not rendered, §7).
 */
export const tocItems = (model: TocModel, draft = false): TocItem[] => {
  const entry = (id: string, label: string, count = 0, missing = false): TocItem => ({
    id,
    label,
    ...(count > 0 && { count }),
    ...(missing && { missing: true as const }),
  });
  const examples = exampleCount(model);
  const items = [
    entry("bedeutung", "Bedeutung"),
    entry("beispiele", "Beispiele", examples, examples === 0),
    entry("sagste", "Sagste det noch?"),
    entry("jeschichten", "Jeschichten", model.stories.total, model.stories.total === 0),
    entry("wissenswertes", "Wissenswertes", 0, model.facts.length === 0),
    entry("verwandt", "Verwandte Wörter", model.related.length, model.related.length === 0),
    ...(formKlangRows(model).length > 0 ? [entry("analyse", "Analyse")] : []),
  ];
  // A draft has no poll and no Jeschichten (they would write against the live word).
  return draft ? items.filter((i) => i.id !== "sagste" && i.id !== "jeschichten") : items;
};

/**
 * "Hier fehlt noch wat" (SPEC §9.3, mock state "luecken"): one entry per empty section that takes contributions,
 * plus "Bild hinzufügen" for a word without an image (owner decision §19.1).
 */
export const gapItems = (
  model: TocModel & { images: number; word: { berlinerisch: string } },
): GapItem[] => [
  ...(exampleCount(model) === 0
    ? [
        {
          contribute: "example" as const,
          id: "beispiele",
          text: `Noch keen Satz, in dem „${model.word.berlinerisch}“ vorkommt`,
          title: "Beispiel ergänzen",
        },
      ]
    : []),
  ...(model.facts.length === 0
    ? [
        {
          contribute: "fact" as const,
          id: "wissenswertes",
          text: "Herkunft, Geschichte oder ’ne Anekdote",
          title: "Wissenswertes ergänzen",
        },
      ]
    : []),
  ...(model.related.length === 0
    ? [
        {
          contribute: "related" as const,
          id: "verwandt",
          text: "Gleiche Bedeutung, Gegenteil, Redewendung",
          title: "Wort verknüpfen",
        },
      ]
    : []),
  // TODO(wortseite): there is no image form yet (v18 non-goal), so the entry has no form and stays aria-disabled; its
  // note is not in the SPEC and follows the "Einsprechen" button.
  ...(model.images === 0
    ? [{ id: "bedeutung", text: "Kommt bald! Det is noch in Arbeit.", title: "Bild hinzufügen" }]
    : []),
];
