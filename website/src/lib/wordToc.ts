import type { ContributeType } from "@lib/contribute.ts";
import type { WordPageModel } from "@services/payload/wordPage.ts";

import { hasFormKlang } from "@lib/wordAnalysis.ts";

/** The anchors of the word page, in page order (the ids of the wrappers in WordPage.astro). */
export type SectionId =
  | "analyse"
  | "bedeutung"
  | "beispiele"
  | "jeschichten"
  | "sagste"
  | "verwandt"
  | "wissenswertes";

/** Name, article and recording of a word: what the head and the sidebar badge show. */
export type WordIdentity = { word: string; article?: string; audioUrl?: string };

/** Event WordActions dispatches on `document` once it is mounted: the sidebar buttons work only after that. */
export const WORD_ACTIONS_READY = "word-actions:ready";

/** `missing`: the section is there but empty (sidebar marker "fehlt", wortseite-v22 SPEC §9.2). */
export type TocItem = { id: SectionId; label: string; count?: number; missing?: true };

/** An entry of "Hier fehlt noch wat" (SPEC §9.3): jumps to `id` and opens the form of `contribute`. */
export type GapItem = {
  contribute: ContributeType;
  id: SectionId;
  title: string;
  text?: string;
};

type TocModel = Pick<
  WordPageModel,
  "facts" | "grammar" | "related" | "rhymes" | "stories" | "stress"
> & {
  word: Pick<WordPageModel["word"], "examples">;
};

const exampleCount = ({ word }: Pick<TocModel, "word">): number =>
  word.examples.filter((e) => e.example).length;

/**
 * The entries of "Auf dieser Seite" (SPEC §2, §9.2) in page order; a count only when greater than 0. "Analyse" is
 * left out when "Form und Klang" has no rows (the section is not rendered, §7).
 */
export const tocItems = (model: TocModel, draft = false): TocItem[] => {
  const entry = (id: SectionId, label: string, count = 0, missing = false): TocItem => ({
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
    ...(hasFormKlang(model) ? [entry("analyse", "Analyse")] : []),
  ];
  // A draft has no poll and no Jeschichten (they would write against the live word).
  return draft ? items.filter((i) => i.id !== "sagste" && i.id !== "jeschichten") : items;
};

/**
 * "Hier fehlt noch wat" (SPEC §9.3, mock state "luecken"): one entry per empty section that takes contributions. A
 * draft gets none: a contribution would be written against the live word (as with the poll in `tocItems`).
 * TODO(wortseite): "Bild hinzufügen" (SPEC §9.3, owner decision §19.1) joins once there is an image form (v18
 * non-goal); until then the entry would be a button that does nothing, so it is left out.
 */
export const gapItems = (
  model: TocModel & { word: Pick<WordPageModel["word"], "berlinerisch"> },
  draft = false,
): GapItem[] =>
  draft
    ? []
    : [
        ...(exampleCount(model) === 0
          ? [
              {
                contribute: "example" as const,
                id: "beispiele" as const,
                text: `Noch keen Satz, in dem „${model.word.berlinerisch}“ vorkommt`,
                title: "Beispiel ergänzen",
              },
            ]
          : []),
        ...(model.facts.length === 0
          ? [
              {
                contribute: "fact" as const,
                id: "wissenswertes" as const,
                text: "Herkunft, Geschichte oder ’ne Anekdote",
                title: "Wissenswertes ergänzen",
              },
            ]
          : []),
        ...(model.related.length === 0
          ? [
              {
                contribute: "related" as const,
                id: "verwandt" as const,
                text: "Gleiche Bedeutung, Gegenteil, Redewendung",
                title: "Wort verknüpfen",
              },
            ]
          : []),
      ];
