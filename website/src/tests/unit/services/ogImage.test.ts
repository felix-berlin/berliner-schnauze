import { layoutTitle, layoutWord, renderWordCard, type WordCard } from "@services/ogImage.ts";
import { describe, expect, it } from "vitest";

const sizes = async (card: WordCard) => (await layoutWord(card)).blocks.map((b) => b.size);
const PHRASE = "Verplempern, mit det Bezahlen verplempert man det meiste Jeld";

// Font sizes per block (word, meaning, example 44) with the real fonts: SPEC 8.
describe("layoutWord", () => {
  it.each<[WordCard, number[]]>([
    [
      {
        example: "Zuerst komm’ ick, denn kommt lange jarnüscht.",
        meanings: ["ich"],
        word: "ick",
      },
      [220, 76, 44],
    ],
    [
      { example: "Ditt is knorke!", meanings: ["großartig", "toll", "Klasse"], word: "Knorke" },
      [220, 62, 44],
    ],
    [
      {
        article: "der",
        example: "meene Atze",
        meanings: ["Bruder", "Schwester", "Freunde", "Kosename für Arthur"],
        word: "Atze",
      },
      [220, 48, 44],
    ],
    [{ meanings: ["dicker Bierbauch"], word: "Mollenfriedhof" }, [118, 76]],
    [
      {
        meanings: [
          "das Brötchen, wenn zwei Brötchen aneinander gebacken werden ist es eine Doppelte",
        ],
        word: "Schrippe",
      },
      [188, 52],
    ],
    [{ meanings: ["verschwenden"], word: PHRASE }, [70, 62]],
  ])("sizes $word as in the spec", async (card, expected) => {
    expect(await sizes(card)).toEqual(expected);
  });

  it("drops an example of more than two lines instead of cutting it", async () => {
    const example =
      "Ein Satz, der auf gar keinen Fall in zwei kurze Zeilen passt, so lang ist der.";
    expect(await sizes({ example, meanings: ["ich"], word: "ick" })).toEqual([220, 76]);
    expect(await sizes({ example, meanings: [], word: "ick" })).toEqual([220]);
  });

  it("shows the word alone, or with its example, when there is no meaning", async () => {
    expect(await sizes({ meanings: [], word: "ick" })).toEqual([220]);
    expect(await sizes({ example: "Icke!", meanings: [], word: "ick" })).toEqual([220, 44]);
  });

  it("drops whole meanings from the end when they do not fit", async () => {
    const meanings = Array.from({ length: 12 }, (_, i) => `irgendeine Bedeutung ${i}`);
    const { blocks } = await layoutWord({ meanings, word: PHRASE });
    const shown = JSON.stringify(blocks[1]!.node);
    expect(shown).toContain("irgendeine Bedeutung 0, irgendeine Bedeutung 1");
    expect(shown).not.toContain("irgendeine Bedeutung 11");
    expect(shown).not.toContain("lineClamp");
  });

  it("cuts a single meaning that is too long after four lines", async () => {
    const { blocks } = await layoutWord({ meanings: ["bla ".repeat(100).trim()], word: "ick" });
    expect(blocks[1]).toMatchObject({ node: { style: { lineClamp: 4 } }, size: 44 });
  });

  it("drops the article and breaks inside a word that is too wide at the smallest size", async () => {
    const word = "Donaudampfschifffahrtsgesellschaftskapitänsmütze";
    const { blocks } = await layoutWord({ article: "die", meanings: [], word });
    expect(blocks[0]).toMatchObject({ node: { style: { overflowWrap: "break-word" } }, size: 60 });
    expect(JSON.stringify(blocks[0]!.node)).not.toContain("die\u00a0");
  });
});

describe("layoutTitle", () => {
  it.each([
    ["Die Suche bremst nicht mehr", "Version 7.8.2", [92, 62]],
    ["Berliner oder nicht", "Berliner Schnauze", [118, 62]],
    ["Berliner Schnauze", "Wörterbuch für Berlinerisch", [118, 62]],
  ])("sizes „%s“ as in the spec", async (title, below, expected) => {
    expect((await layoutTitle(title, below)).map((b) => b.size)).toEqual(expected);
  });

  it("cuts a title that is too long after four lines", async () => {
    const [title, below] = await layoutTitle(
      "Sehr langer Titel ".repeat(12).trim(),
      "Version 1.0.0",
    );
    expect(title).toMatchObject({ node: { style: { lineClamp: 4 } }, size: 56 });
    expect(below!.size).toBe(52);
  });
});

describe("renderWordCard", () => {
  it("draws a 1200 × 630 png", async () => {
    const png = await renderWordCard({ meanings: ["ich"], word: "ick" });
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});
