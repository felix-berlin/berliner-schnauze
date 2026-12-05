/** Relation keys in the order of their importance (SPEC §10); also the order of the groups. */
export const RELATION_ORDER = ["gleich", "gegenteil", "verwandt", "redewendung"] as const;

export const RELATION_LABEL: Record<(typeof RELATION_ORDER)[number], string> = {
  gegenteil: "Gegenteil",
  gleich: "Gleiche Bedeutung",
  redewendung: "In Redewendung",
  verwandt: "Verwandt",
};

/** An entry without a known relation counts as "verwandt". */
export const relationKey = (relation?: string): (typeof RELATION_ORDER)[number] =>
  RELATION_ORDER.find((r) => r === relation) ?? "verwandt";
