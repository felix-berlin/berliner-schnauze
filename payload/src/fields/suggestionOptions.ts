import { type FACT_KINDS, type RELATIONS } from "../lib/suggestionEnums";

// Admin labels only: the site words these for its readers and keeps its own.
export const RELATION_LABEL: Record<(typeof RELATIONS)[number], string> = {
  gegenteil: "Gegenteil",
  gleich: "Gleich",
  redewendung: "Redewendung",
  verwandt: "Verwandt",
};
export const FACT_KIND_LABEL: Record<(typeof FACT_KINDS)[number], string> = {
  anekdote: "Anekdote",
  gebrauch: "Gebrauch",
  geschichte: "Geschichte",
  herkunft: "Herkunft",
  sonstiges: "Sonstiges",
};

/** Select options in the order of the keys. */
export const labelled = <K extends string>(keys: readonly K[], labels: Record<K, string>) =>
  keys.map((value) => ({ value, label: labels[value] }));
