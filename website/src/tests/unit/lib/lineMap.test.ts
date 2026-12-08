import { buildLines } from "@lib/lineMap.ts";
import { describe, expect, it } from "vitest";

const rel = (label: string, relation?: string, extra: Record<string, unknown> = {}) => ({
  label,
  ...(relation && { relation }),
  ...extra,
});

describe("buildLines", () => {
  it("returns no line for no entries", () => {
    expect(buildLines([])).toEqual([]);
  });

  it("builds one line per type in the SPEC order, skipping empty types", () => {
    const lines = buildLines([
      rel("Hell", "verwandt"),
      rel("Dunkel", "gegenteil"),
      rel("Licht", "gleich"),
    ]);
    expect(lines.map((l) => [l.type, l.label])).toEqual([
      ["gleich", "Gleiche Bedeutung"],
      ["gegenteil", "Gegenteil"],
      ["verwandt", "Verwandt"],
    ]);
    expect(buildLines([rel("Dunkel", "gegenteil")]).map((l) => l.type)).toEqual(["gegenteil"]);
  });

  it("sorts the stations alphabetically without case, with the German collation", () => {
    const [line] = buildLines([
      rel("zebra", "gleich"),
      rel("Äpfel", "gleich"),
      rel("Apfel", "gleich"),
      rel("Birne", "gleich"),
    ]);
    expect(line!.stations.map((s) => s.name)).toEqual(["Apfel", "Äpfel", "Birne", "zebra"]);
  });

  it("keeps the link, the first translation and a text-only entry without a link", () => {
    const [line] = buildLines([
      rel("Mit", "gleich", { translation: "Uebersetzung", url: "/wort/mit" }),
      rel("Ohne", "gleich"),
    ]);
    expect(line!.stations).toEqual([
      { name: "Mit", translation: "Uebersetzung", url: "/wort/mit" },
      { name: "Ohne" },
    ]);
  });

  it("keeps the public credit of a contributed entry", () => {
    const [line] = buildLines([
      rel("Mit", "gleich", { contributor: { name: "Testkind" } }),
      rel("Anonym", "gleich", { contributor: {} }),
    ]);
    expect(line!.stations.map((s) => s.credit)).toEqual([
      "vorjeschlagen von aus der Community",
      "vorjeschlagen von Testkind",
    ]);
  });

  it("treats an unknown relation as verwandt and drops exact duplicates", () => {
    const lines = buildLines([
      rel("Eins", "komisch", { url: "/wort/eins" }),
      rel("Eins", "verwandt", { url: "/wort/eins" }),
    ]);
    expect(lines).toHaveLength(1);
    expect(lines[0]!.type).toBe("verwandt");
    expect(lines[0]!.stations).toHaveLength(1);
  });

  it("gives Redewendung its own last line", () => {
    const lines = buildLines([rel("Spruch", "redewendung"), rel("Gleich", "gleich")]);
    expect(lines.map((l) => l.type)).toEqual(["gleich", "redewendung"]);
    expect(lines[1]!.label).toBe("In Redewendung");
  });
});
