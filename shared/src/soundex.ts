/**
 * American Soundex as `natural` computes it (payload/tests/wordDerived.test.ts compares the two): the CMS stores the code,
 * the search computes it for the query. Own code because natural's index does not belong in the browser bundle.
 */
export const soundex = (word: string): string => {
  if (!word) return "";
  const t = word.toLowerCase();
  const digits = (s: string) =>
    s
      .replace(/l/g, "4")
      .replace(/[mn]/g, "5")
      .replace(/r/g, "6")
      .replace(/[dt]/g, "3")
      .replace(/[cgjkqsxz]/g, "2")
      .replace(/[bfpv]/g, "1");
  const condense = (s: string) => s.replace(/(\d)?\1+/g, "$1");
  let rest = condense(digits(t.slice(1)));
  if (rest.charAt(0) === digits(t.charAt(0))) rest = rest.slice(1);
  rest = rest.replace(/\D/g, "");
  return t.charAt(0).toUpperCase() + rest.padEnd(3, "0").slice(0, 3);
};
