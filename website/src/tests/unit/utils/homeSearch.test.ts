import { groupHits, highlight, navigate, searchUrl, suggestUrl } from "@utils/homeSearch.ts";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SearchIndexEntry } from "@/pages/api/search/index.json";

// Invented entries: only the fields the helpers read.
const doc = (slug: string, berlinerisch: string, translations: string[], tier = 0) => ({
  entry: { slug, wordProperties: { berlinerisch, translations } } as SearchIndexEntry,
  tier,
});

describe("highlight", () => {
  it("marks the query case-insensitively", () => {
    expect(highlight("Wasserbrötchen", "Brö")).toEqual([
      { mark: false, text: "Wasser" },
      { mark: true, text: "brö" },
      { mark: false, text: "tchen" },
    ]);
  });

  it("marks every occurrence and a leading match", () => {
    expect(highlight("ab ab", "ab").filter((p) => p.mark)).toHaveLength(2);
    expect(highlight("Bröselbrö", "brö")[0]).toEqual({ mark: true, text: "Brö" });
  });

  it("treats regex characters literally and returns plain text without a hit", () => {
    expect(highlight("a.b", ".")).toEqual([
      { mark: false, text: "a" },
      { mark: true, text: "." },
      { mark: false, text: "b" },
    ]);
    expect(highlight("Stulle", "xyz")).toEqual([{ mark: false, text: "Stulle" }]);
    expect(highlight("Stulle", "  ")).toEqual([{ mark: false, text: "Stulle" }]);
  });
});

describe("groupHits", () => {
  it("splits lemma hits from meaning hits and shows the matching meaning", () => {
    const groups = groupHits(
      [
        doc("schrippe", "Schrippe", ["Brötchen"], 3),
        doc("broesel", "Brösel", ["Krümel"]),
        doc("knueppel", "Knüppel", ["Stock", "längliches Brötchen"], 4),
      ],
      "brö",
    );
    expect(groups.lemma).toEqual([{ lemma: "Brösel", meaning: "Krümel", slug: "broesel" }]);
    expect(groups.meaning).toEqual([
      { lemma: "Schrippe", meaning: "Brötchen", slug: "schrippe" },
      { lemma: "Knüppel", meaning: "längliches Brötchen", slug: "knueppel" },
    ]);
  });

  it("shows the first meaning when the words stand apart in it", () => {
    const groups = groupHits([doc("dussel", "Dussel", ["Mensch, dummer"], 4)], "dummer mensch");
    expect(groups.lemma).toEqual([]);
    expect(groups.meaning).toEqual([
      { lemma: "Dussel", meaning: "Mensch, dummer", slug: "dussel" },
    ]);
  });

  it("keeps fuzzy hits without a literal match in the lemma group", () => {
    const groups = groupHits([doc("stulle", "Stulle", [])], "stule");
    expect(groups.lemma).toEqual([{ lemma: "Stulle", meaning: "", slug: "stulle" }]);
    expect(groups.meaning).toEqual([]);
  });

  it("caps the list at 6 entries in total", () => {
    const docs = Array.from({ length: 9 }, (_, i) => doc(`w${i}`, `Wort${i}`, ["x"]));
    const { lemma, meaning } = groupHits(docs, "wort");
    expect(lemma.length + meaning.length).toBe(6);
  });
});

describe("groupHits alternative words", () => {
  const withAlt = (
    slug: string,
    lemma: string,
    alternatives: { kind: "family" | "short" | "spelling" | null; word: string }[],
  ) => {
    const { entry, tier } = doc(slug, lemma, ["x"]);
    return { entry: { ...entry, alternatives } as SearchIndexEntry, tier };
  };

  it("puts a hit found only through an alternative word in its own group with the kind", () => {
    const groups = groupHits(
      [
        withAlt("a", "Cislaweng", [{ kind: "spelling", word: "Schisslaweng" }]),
        withAlt("b", "Bullerloge", [{ kind: "short", word: "Buller" }]),
        withAlt("c", "Bummeln", [{ kind: null, word: "Bummelei" }]),
      ],
      "schiss",
    );
    expect(groups.alternative).toEqual([
      { kind: "spelling", lemma: "Cislaweng", meaning: "Schisslaweng", slug: "a" },
    ]);
    expect(
      groupHits([withAlt("c", "Bummeln", [{ kind: null, word: "Bummelei" }])], "bummele")
        .alternative[0]?.kind,
    ).toBeNull();
  });

  it("keeps a lemma hit in the lemma group even when an alternative matches too", () => {
    const groups = groupHits(
      [withAlt("a", "Brösel", [{ kind: "family", word: "Brösler" }])],
      "brö",
    );
    expect(groups.lemma).toHaveLength(1);
    expect(groups.alternative).toEqual([]);
  });

  it("caps the total including alternative hits", () => {
    const docs = Array.from({ length: 9 }, (_, i) =>
      withAlt(`w${i}`, `Wort${i}`, [{ kind: "short", word: "kurz" }]),
    );
    const g = groupHits(docs, "kurz");
    expect(g.lemma.length + g.meaning.length + g.alternative.length).toBe(6);
  });
});

describe("urls", () => {
  it("builds the search page url from the trimmed, encoded query", () => {
    expect(searchUrl("  dicke Luft ")).toBe("/wort?q=dicke%20Luft");
    expect(searchUrl("Straße über")).toBe("/wort?q=Stra%C3%9Fe%20%C3%BCber");
    expect(searchUrl("a&b=c")).toBe("/wort?q=a%26b%3Dc");
  });

  it("builds the suggestion url with the term", () => {
    expect(suggestUrl(" schnudel ")).toBe("/wort-vorschlagen?wort=schnudel");
  });
});

describe("navigate", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("loads the url as a full page load", () => {
    const location = { href: "" };
    vi.stubGlobal("window", { location });
    navigate("/wort?q=a");
    expect(location.href).toBe("/wort?q=a");
  });
});
