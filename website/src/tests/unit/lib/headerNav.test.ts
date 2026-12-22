import { currentState, headerLinks } from "@lib/headerNav";
import { describe, expect, it } from "vitest";

describe("headerLinks", () => {
  it("keeps CMS order, only the four header paths, and shortens the game", () => {
    const items = [
      { link: "/anki", title: "Anki" },
      { link: "/games/berliner-oder-nicht", title: "Berliner oder nich?" },
      { link: "/magazin", title: "Magazin" },
      { link: "/themen", title: "Themen" },
      { link: "/wort", title: "Wort-Index" },
    ];
    expect(headerLinks(items).map((i) => i.title)).toEqual([
      "Spiel",
      "Magazin",
      "Themen",
      "Wort-Index",
    ]);
  });
});

describe("currentState", () => {
  it.each([
    ["/wort", "/wort", "page"],
    ["/wort/", "/wort", "page"],
    ["/wort/schrippe", "/wort", "true"],
    ["/games/berliner-oder-nicht/rangliste", "/games/berliner-oder-nicht", "true"],
    ["/wort-vorschlagen", "/wort", undefined],
    ["/", "/wort", undefined],
  ])("%s against %s is %s", (path, link, expected) => {
    expect(currentState(path, link)).toBe(expected);
  });
});
