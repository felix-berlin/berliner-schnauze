import {
  layoutTitle,
  layoutWord,
  renderTitleCard,
  renderWordCard,
  type WordCard,
} from "@services/ogImage.ts";
import { Renderer } from "@takumi-rs/core";
import { afterEach, describe, expect, it, vi } from "vitest";

const sizes = async (card: WordCard) => (await layoutWord(card)).blocks.map((b) => b.size);
const shown = async (card: WordCard) =>
  JSON.stringify((await layoutWord(card)).blocks.map((b) => b.node));
const LONG = "abc def ghi jkl mno pqr stu vwx yz ".repeat(12).trim();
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

  it.each<[string, WordCard, number[]]>([
    // The example goes before the meaning shrinks below 48 px.
    [
      "example",
      { example: "Ditt is knorke!", meanings: [LONG.slice(0, 60)], word: "ick" },
      [220, 52],
    ],
    ["restart", { meanings: ["ein", "zwei", LONG], word: "ick" }, [220, 76]],
    // Two lines at the start size would leave no room for the meaning.
    [
      "smaller word",
      { example: "Nich doch!", meanings: ["sanfte Abwehr", "bitte nicht"], word: "Nich doch" },
      [160, 62, 44],
    ],
    ["cut", { meanings: [LONG], word: "wat haste denn" }, [104, 44]],
  ])("keeps to the drop order: %s", async (_, card, expected) => {
    expect(await sizes(card)).toEqual(expected);
  });

  it("shrinks the meaning to 44 px before it drops one", async () => {
    const meanings = Array.from({ length: 4 }, (_, i) => `irgendeine Bedeutung ${i}`);
    expect(await sizes({ meanings, word: "Knorke" })).toEqual([220, 44]);
    expect(await shown({ meanings, word: "Knorke" })).toContain("irgendeine Bedeutung 3");
  });

  it("sets the article in red before the word, at 42 % of its size but at least 44 px", async () => {
    const articleOf = async (word: string) =>
      (await layoutWord({ article: " der ", meanings: [], word })).blocks[0]!.node;
    expect(await articleOf("Atze")).toMatchObject({
      children: [{ style: { color: "#b23b27", fontSize: 220 * 0.42 }, text: "der\u00a0" }, {}],
    });
    expect(await articleOf("Uff de Palme bringen")).toMatchObject({
      children: [{ style: { fontSize: 44 } }, {}],
    });
  });

  it("ignores blank texts and spaces around them", async () => {
    const card = { example: "  ", meanings: [" großartig", " ", "toll "], word: " Schrippe  " };
    expect(await sizes(card)).toEqual([188, 76]);
    expect(await shown(card)).toContain('"großartig, toll"');
    expect(await sizes({ meanings: [" "], word: "ick" })).toEqual([220]);
  });

  it.each([
    ["Icke!", "„Icke!“"],
    ["„Nee“, sagt er", "„‚Nee‘, sagt er“"],
    ['"Nee", sagt er', "„‚Nee‘, sagt er“"],
  ])("quotes the example %s", async (example, expected) => {
    expect(await shown({ example, meanings: [], word: "ick" })).toContain(expected);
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
    ["Ein ziemlich langer Titel mit sehr vielen Worten drin hier", "Version 1.0.0", [64, 52]],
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

describe("rendering", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ["word", () => renderWordCard({ meanings: ["ich"], word: "ick" }), "ick"],
    ["title", () => renderTitleCard("Wörter suchen", "Berliner Schnauze"), "Wörter suchen"],
  ])("draws the %s card: 1200 × 630, text, domain and the bear", async (_, draw, title) => {
    const render = vi.spyOn(Renderer.prototype, "render");
    const png = await draw();
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    // Takumi leaves out an image it cannot decode without an error: ~210 KB with the bear, far less without.
    expect(png.length).toBeGreaterThan(100_000);
    const node = JSON.stringify(render.mock.calls[0]![0]);
    expect(node).toContain(title);
    expect(node).toContain("berliner-schnauze.wtf");
  });

  it("fails the render when the renderer does not start, and starts it again on the next one", async () => {
    vi.resetModules();
    vi.spyOn(Renderer.prototype, "registerFont").mockRejectedValueOnce(new Error("boom"));
    const fresh = await import("@services/ogImage.ts");
    await expect(fresh.renderTitleCard("A", "B")).rejects.toThrow("boom");
    await expect(fresh.renderTitleCard("A", "B")).resolves.toBeInstanceOf(Buffer);
  });
});
