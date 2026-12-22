/**
 * Invented legal texts in the shape of the real ones (numbered h2, an h3 list, the Matomo section, a „Stand" line).
 * The e2e seed writes them and `legal-pages.spec.ts` compares the rendered pages against them.
 */
export type LegalBlock = ["h1" | "h2" | "h3" | "p", string] | ["ul", string[]];

const SECTIONS = [
  "Verantwortlicher",
  "Das Wichtigste in Kürze",
  "Cookies und lokaler Speicher",
  "Reichweitenmessung mit Matomo",
  "Deine Rechte",
  "Sicherheit und Änderungen",
];

const sectionBlocks = (title: string, i: number): LegalBlock[] => {
  const head: LegalBlock[] = [
    ["h2", `${i + 1}. ${title}`],
    ["p", `Erfundener Absatz ${i + 1} zu ${title}, mit Art. 21 und 30 Tagen.`],
  ];
  return head.concat(
    title.startsWith("Cookies")
      ? [
          ["h3", "Cookies"],
          ["ul", ["erfunden_cookie: erfundener Zweck"]],
        ]
      : [["ul", [`Erfundener Punkt A zu ${title}`, `Erfundener Punkt B zu ${title}`]]],
  );
};

export const LEGAL_BLOCKS: Record<"datenschutz" | "impressum", LegalBlock[]> = {
  datenschutz: [...SECTIONS.flatMap(sectionBlocks), ["p", "Stand: 1. Januar 2026"]],
  impressum: [
    ["h1", "Impressum"],
    ["p", "Erfundener Anbieter, Beispielweg 1, 00000 Beispielstadt"],
    ["p", "Kontakt: mail@example.org"],
  ],
};
