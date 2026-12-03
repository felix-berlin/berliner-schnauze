// Morse timing for the loading indicator (skeleton SPEC §3). One unit = `unitMs`; a dot lasts 1 unit, a dash 3,
// every symbol is followed by a 1-unit pause and every letter by 2 more.
const CODES: Record<string, string> = { A: ".-", R: ".-.", T: "-", W: ".--" };

export interface MorseSymbol {
  /** A dash (flex 3) instead of a dot. */
  long: boolean;
  /** First symbol of a letter after the first one: gets extra space before it. */
  gap: boolean;
  /** Start of the symbol in the loop, in milliseconds. */
  delayMs: number;
}

/** "WART" gives 10 symbols (.-- .- .-. -). Unknown letters are skipped. */
export const morseSymbols = (text = "WART", unitMs = 110): MorseSymbol[] => {
  const symbols: MorseSymbol[] = [];
  let t = 0;
  text
    .toUpperCase()
    .split("")
    .forEach((letter, index) => {
      const code = CODES[letter];
      if (!code) return;
      code.split("").forEach((mark, i) => {
        const long = mark === "-";
        symbols.push({ delayMs: t * unitMs, gap: i === 0 && index > 0, long });
        t += (long ? 3 : 1) + 1;
      });
      t += 2;
    });
  return symbols;
};
