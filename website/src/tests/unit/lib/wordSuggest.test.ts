import type { WordDb } from "@services/wordSearchDb.ts";

import { suggestWords } from "@lib/wordSuggest.ts";
import { expect, it, vi } from "vitest";

vi.mock("@services/wordSearchDb.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@services/wordSearchDb.ts")>();
  const { entry } = await import("../components/search/fixtures");
  const words = ["Zuppel", "Zuppelkiste", "Zuppelbude"].map((word) => entry(word));
  return { ...actual, getWordDb: (): Promise<WordDb> => actual.buildWordDb(words) };
});

it("never offers the word itself, and still fills the limit", async () => {
  const found = await suggestWords("Zuppel", "zuppel", 2);
  expect(found.map((s) => s.slug).toSorted()).toEqual(["zuppelbude", "zuppelkiste"]);
  expect(found[0]!.meaning).toMatch(/^Bedeutung von /);
});
