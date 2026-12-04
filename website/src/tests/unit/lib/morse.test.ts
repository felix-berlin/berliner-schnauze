import { loopMs, morse, UNIT_MS } from "@lib/morse.ts";
import { describe, expect, it } from "vitest";

const syms = (word: string) =>
  morse(word)
    .symbols.map((s) => (s.sym === "dot" ? "." : "-"))
    .join("");

describe("morse", () => {
  it("encodes Kiez like the mock (_morse_ul.py)", () => {
    const { symbols, units } = morse("Kiez");
    expect(syms("Kiez")).toBe("-.-...--..");
    // --dl of the mock in ms
    expect(symbols.map((s) => s.start * UNIT_MS)).toEqual([
      0, 600, 900, 1800, 2100, 2700, 3300, 3900, 4500, 4800,
    ]);
    expect(symbols.map((s) => s.gap)).toEqual([
      undefined,
      undefined,
      undefined,
      "letter",
      undefined,
      "letter",
      "letter",
      undefined,
      undefined,
      undefined,
    ]);
    expect(units).toBe(33);
    expect(loopMs(morse("Kiez"))).toBe(6150);
  });

  it("knows Ä, Ö and Ü", () => {
    expect(morse("äöü").letters).toEqual([
      { code: ".-.-", letter: "Ä" },
      { code: "---.", letter: "Ö" },
      { code: "..--", letter: "Ü" },
    ]);
  });

  it("writes ß as SS", () => {
    expect(morse("ß").letters.map((l) => l.letter)).toEqual(["S", "S"]);
    expect(syms("ß")).toBe(syms("ss"));
  });

  it("puts a word pause of 7 units at a space", () => {
    const { symbols } = morse("e e");
    expect(symbols).toEqual([
      { start: 0, sym: "dot" },
      { gap: "word", start: 8, sym: "dot" },
    ]);
  });

  it("skips characters without Morse and spaces at the edges", () => {
    expect(morse(" a-b’1 ")).toEqual(morse("ab"));
    expect(morse("-1")).toEqual({ letters: [], symbols: [], units: 0 });
  });
});
