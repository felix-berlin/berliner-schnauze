/** Kinds of push messages (SPEC F). */
export type NotificationKind = "contributions" | "magazine" | "word";

export const NOTIFICATION_KINDS: Record<NotificationKind, { text: string; title: string }> = {
  contributions: {
    text: "Wenn dein Vorschlag im Wörterbuch steht oder jemand auf deine Jeschichte antwortet",
    title: "Deine Beiträge",
  },
  magazine: {
    text: "Wenn ein Beitrag erscheint, höchstens ein paar Mal im Monat",
    title: "Neues im Magazin",
  },
  word: { text: "Jeden Tag ein Berliner Wort mit Bedeutung", title: "Wort des Tages" },
};

/** Hours to choose from for the word of the day. */
export const NOTIFICATION_HOURS = [8, 12, 18] as const;

/**
 * The kinds the server really sends. Empty: /settings leaves the whole section out. Add a kind only together with
 * the job that sends it.
 */
export const ENABLED_KINDS: readonly NotificationKind[] = [];
