// Morse underline of a word (wortseite-v22 SPEC §13, a design handoff that is not in the repo; mock generator `_morse_ul.py`).
// Times are in units: dot 1, dash 3, gap inside a letter 1, between letters 3, between words 7, 8 at the loop's end.

/** One unit in the idle loop (SPEC §13). */
export const UNIT_MS = 150;
/** Pause after the last symbol before the loop starts over. */
export const END_UNITS = 8;

// International table A-Z plus Ä, Ö, Ü. ß has no ITU code: it is written as SS (owner decision), which
// `toUpperCase()` already does. The word is normalised to NFC first, so a decomposed Ä (A + U+0308) maps too. Characters outside the table (hyphen, apostrophe, digits) are skipped.
export const MORSE: Readonly<Record<string, string>> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  Ä: ".-.-",
  Ö: "---.",
  Ü: "..--",
};

export type MorseSymbol = {
  sym: "dot" | "dash";
  /** Start time in units from the first symbol. */
  start: number;
  /** The symbol opens a letter (after a letter pause) or a word (after a word pause). */
  gap?: "letter" | "word";
};

export type Morse = {
  symbols: MorseSymbol[];
  /** Letters as written in Morse, for the tooltip. */
  letters: { letter: string; code: string }[];
  /** Units from the first symbol's start to the last symbol's end. */
  units: number;
};

export function morse(word: string): Morse {
  const symbols: MorseSymbol[] = [];
  const letters: Morse["letters"] = [];
  let t = 0;
  let pause = 0; // pending pause before the next letter: 0 at the start, 3 between letters, 7 after a space
  for (const letter of word.normalize("NFC").toUpperCase()) {
    if (/\s/u.test(letter)) {
      if (pause) pause = 7;
      continue;
    }
    const code = MORSE[letter];
    if (!code) continue;
    t += pause;
    const gap = pause === 7 ? "word" : pause === 3 ? "letter" : undefined;
    for (let i = 0; i < code.length; i++) {
      if (i) t += 1;
      const dot = code[i] === ".";
      symbols.push({ start: t, sym: dot ? "dot" : "dash", ...(i === 0 && gap && { gap }) });
      t += dot ? 1 : 3;
    }
    letters.push({ code, letter });
    pause = 3;
  }
  return { letters, symbols, units: t };
}

/** Length of one idle loop in ms: all symbols plus the end pause. */
export const loopMs = ({ units }: Morse, unitMs = UNIT_MS): number => (units + END_UNITS) * unitMs;
