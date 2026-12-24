// Pure comment rules, shared by Payload hooks and the site (`payload-app/comments`): no payload/next/config imports.
export { COMMENT_MIN } from "bs-shared/submissionLimits";
export const COMMENT_MAX = 1000;
export const NAME_MAX = 50;
export const EDIT_WINDOW_MS = 5 * 60_000;

/** Id of a relation value, populated (`{ id }`) or not; null for an empty one. */
export function idOf(rel: number | { id: number }): number;
export function idOf(rel: number | { id: number } | null | undefined): number | null;
export function idOf(rel: number | { id: number } | null | undefined): number | null {
  return rel == null ? null : typeof rel === "object" ? rel.id : rel;
}

/** What a self-delete and the retention job leave of a comment; the retention job also clears `removalReason`. */
export const SELF_DELETED = {
  authorName: null,
  authorTag: null,
  editKeyHash: null,
  pseudonym: null,
  status: "deleted",
  text: "[gelöscht]",
} as const;

export type CommentStatus = "published" | "pending" | "hidden" | "removed" | "deleted";

// scheme, `www.`, or `label.tld` (letters-only TLD of 2-24): not `z.B.` or `1.5`
// ponytail: `ende.Dann` (no space after the period) also matches; fine for a spam filter.
// The lookbehind starts a match only where a host name starts, so the scan stays linear (CodeQL js/polynomial-redos).
const LINK = /https?:\/\/|www\./i;
const DOMAIN = /(?<![a-z0-9.-])[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.[a-z]{2,24}(?![a-z0-9-])/i;

export const containsLink = (text: string): boolean => LINK.test(text) || DOMAIN.test(text);

// Never below 3, so two reports alone can not hide a comment. Capped at 5: votes are cheaper to stuff than reports (no captcha), so they must not shield a comment for good.
export const hideThreshold = (score: number): number =>
  Math.min(5, Math.max(3, 3 + Math.floor(score / 10)));

export const shouldAutoHide = (c: {
  status: CommentStatus;
  reviewed?: boolean | null;
  score: number;
  reportCount: number;
}): boolean => c.status === "published" && !c.reviewed && c.reportCount >= hideThreshold(c.score);

// Anonymous commenters get one of these per word (gender agrees with "Anonymer/Anonyme/Anonymes").
export const PSEUDONYMS = [
  "Anonymer Spätikiosk",
  "Anonyme Currywurst",
  "Anonymes Kindl",
  "Anonyme Spreewaldgurke",
  "Anonyme Schrippe",
  "Anonyme Molle",
  "Anonyme Bulette",
  "Anonymer Kiez-Kater",
  "Anonymer Fernsehturm",
  "Anonymes Ampelmännchen",
  "Anonyme Spree",
  "Anonyme BVG",
  "Anonyme Ringbahn",
  "Anonyme Kneipe",
  "Anonyme Eckkneipe",
  "Anonymer Hinterhof",
  "Anonymer Plattenbau",
  "Anonymer Döner",
  "Anonymer Pfannkuchen",
  "Anonyme Weiße mit Schuss",
  "Anonymer Späti",
  "Anonyme Berliner Luft",
  "Anonymer Brandenburger",
  "Anonymes Brandenburger Tor",
  "Anonymer Kudamm",
  "Anonyme Museumsinsel",
  "Anonymer Alexanderplatz",
  "Anonyme Weltzeituhr",
  "Anonymer Tempelhofer",
  "Anonymes Tempelhofer Feld",
  "Anonyme U-Bahn",
  "Anonyme S-Bahn",
  "Anonyme Straßenbahn",
  "Anonymer Schienenersatzverkehr",
  "Anonymer Fahrkartenkontrolleur",
  "Anonymer Flohmarkt",
  "Anonymer Mauerpark",
  "Anonymes Karaoke",
  "Anonyme Currywurst mit Pommes",
  "Anonyme Kartoffelsuppe",
  "Anonymes Eisbein",
  "Anonyme Buletten-Pfanne",
  "Anonymes Schultheiss",
  "Anonymes Berliner Pilsner",
  "Anonymer Kümmerling",
  "Anonymer Kiezspaziergang",
  "Anonymes Balkonien",
  "Anonymer Berliner Bär",
  "Anonymer Teddybär",
  "Anonyme Havel",
  "Anonymer Müggelsee",
  "Anonymer Wannsee",
  "Anonymer Grunewald",
  "Anonymes Kreuzberg",
  "Anonymer Prenzlauer Berg",
  "Anonymer Hauptbahnhof",
  "Anonymer Flughafen",
  "Anonymes Schlagloch",
  "Anonymer Baustellenkran",
  "Anonymer Kiezkönig",
] as const;

/** First unused pseudonym, starting at an index derived from the hex `tag`; when all are taken, the start name gets a number. */
export const pickPseudonym = (tag: string, taken: Set<string>): string => {
  const start = Math.max(0, parseInt(tag.slice(0, 8), 16) || 0) % PSEUDONYMS.length;
  for (let i = 0; i < PSEUDONYMS.length; i++) {
    const name = PSEUDONYMS[(start + i) % PSEUDONYMS.length];
    if (name && !taken.has(name)) return name;
  }
  const startName = PSEUDONYMS[start] ?? PSEUDONYMS[0];
  let n = 2;
  while (taken.has(`${startName} ${n}`)) n++;
  return `${startName} ${n}`;
};
