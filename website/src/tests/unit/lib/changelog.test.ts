import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("astro:env/server", () => ({
  IMAGOR_HOST: "https://img.example",
  IMAGOR_SECRET: "geheim",
}));

const {
  cleanTitle,
  dayOfMonth,
  groupByYear,
  heroSources,
  imagorCrop,
  neighbours,
  screenshotSrc,
  splitChangelogNodes,
  versionKind,
} = await import("@lib/changelog.ts");

const entry = (version: string, releaseDate: string) => ({ releaseDate, version });

describe("versionKind", () => {
  it.each([
    ["6.0.0", "major"],
    ["1.0.0", "major"],
    ["5.2.0", "minor"],
    ["6.10.0", "minor"],
    ["5.2.1", "patch"],
    ["4.0.2", "patch"],
  ])("%s is a %s version", (version, kind) => {
    expect(versionKind(version)).toBe(kind);
  });
});

describe("cleanTitle", () => {
  it("drops the version from both stored title forms", () => {
    expect(cleanTitle("Version 6.0.0: Die Suche ist neu")).toBe("Die Suche ist neu");
    expect(cleanTitle("Trends und Zeitstempel (Version 5.2.1)")).toBe("Trends und Zeitstempel");
    expect(cleanTitle("Ohne Nummer")).toBe("Ohne Nummer");
  });
});

describe("groupByYear", () => {
  const entries = [
    entry("6.0.0", "2026-11-30"),
    entry("5.2.1", "2026-11-28"),
    entry("4.0.0", "2026-10-01"),
    entry("3.22.0", "2025-12-20"),
    entry("3.3.0", "2025-01-04"),
  ];

  it("groups newest first by year and month, with count and version span", () => {
    const years = groupByYear(entries);
    expect(years.map((y) => y.year)).toEqual(["2026", "2025"]);
    expect(years[0]).toMatchObject({ count: 3, newest: "6.0.0", oldest: "4.0.0" });
    expect(years[0]!.months.map((m) => [m.month, m.entries.map((e) => e.version)])).toEqual([
      ["November", ["6.0.0", "5.2.1"]],
      ["Oktober", ["4.0.0"]],
    ]);
    expect(years[1]).toMatchObject({ count: 2, newest: "3.22.0", oldest: "3.3.0" });
    expect(years[1]!.months.map((m) => m.month)).toEqual(["Dezember", "Januar"]);
  });

  it("gives no years for no entries", () => {
    expect(groupByYear([])).toEqual([]);
  });
});

describe("dayOfMonth", () => {
  it("shows the day only, without a leading zero", () => {
    expect(dayOfMonth("2026-11-30")).toBe("30.");
    expect(dayOfMonth("2026-10-01")).toBe("1.");
  });
});

describe("neighbours", () => {
  const list = [
    entry("6.0.0", "2026-11-30"),
    entry("5.2.1", "2026-11-28"),
    entry("5.2.0", "2026-11-27"),
  ];

  it("has an older and a newer version in the middle", () => {
    const { newer, older } = neighbours(list, "5.2.1");
    expect(newer?.version).toBe("6.0.0");
    expect(older?.version).toBe("5.2.0");
  });

  it("has no newer version at the newest and no older at the oldest", () => {
    expect(neighbours(list, "6.0.0")).toEqual({ newer: undefined, older: list[1] });
    expect(neighbours(list, "5.2.0")).toEqual({ newer: list[1], older: undefined });
  });

  it("has neither for an unknown version", () => {
    expect(neighbours(list, "9.9.9")).toEqual({ newer: undefined, older: undefined });
  });
});

describe("splitChangelogNodes", () => {
  const text = (value: string) => ({ text: value, type: "text" });
  const h2 = (value: string) => ({ children: [text(value)], tag: "h2", type: "heading" });
  const p = (value: string) => ({ children: [text(value)], type: "paragraph" });
  const list = (...items: string[]) => ({
    children: items.map((item) => ({ children: [text(item)], type: "listitem" })),
    type: "list",
  });
  const hr = { type: "horizontalrule" };

  it("splits lede, body and the technical section, dropping rules and its heading", () => {
    const nodes = [
      p("Vorspann"),
      hr,
      h2("Suche"),
      list("a"),
      hr,
      h2("Verbesserungen im Hintergrund"),
      list("x", "y", "z"),
    ];
    const { body, lede, tech, techCount } = splitChangelogNodes(nodes);
    expect(lede).toEqual([nodes[0]]);
    expect(body).toEqual([nodes[2], nodes[3]]);
    expect(tech).toEqual([nodes[6]]);
    expect(techCount).toBe(3);
  });

  it("still finds the technical heading with a trailing colon", () => {
    const nodes = [hr, h2("Verbesserungen im Hintergrund:"), list("x")];
    expect(splitChangelogNodes(nodes).techCount).toBe(1);
  });

  it("has no lede without a rule and no technical section without its heading", () => {
    const nodes = [p("Text"), h2("Suche")];
    expect(splitChangelogNodes(nodes)).toEqual({ body: nodes, lede: [], tech: [], techCount: 0 });
  });

  it("ends the technical section at the next h2", () => {
    const nodes = [hr, h2("Verbesserungen im Hintergrund"), list("x"), h2("Danach"), p("weiter")];
    const { body, tech } = splitChangelogNodes(nodes);
    expect(tech).toEqual([nodes[2]]);
    expect(body).toEqual([nodes[3], nodes[4]]);
  });
});

describe("Imagor urls", () => {
  const url = "https://cms.example/api/media/file/suche.png";
  const encoded = encodeURIComponent(url);
  const signed = (path: string) =>
    `https://img.example/${createHmac("sha256", "geheim").update(path).digest("base64url").slice(0, 40)}/${path}`;

  it("crops around the focal point, divided by 100, with a signed hash (not unsafe)", () => {
    const path = `390x293/filters:format(avif):quality(80):focal(0.25,0.6)/${encoded}`;
    expect(imagorCrop({ focalX: 25, focalY: 60, url }, 390, 293)).toBe(signed(path));
    expect(signed(path)).not.toContain("unsafe");
  });

  it("keeps a focal point of 100% below 1, which Imagor would read as a pixel", () => {
    expect(imagorCrop({ focalX: 100, focalY: 0, url }, 390, 293)).toContain("focal(0.999,0)");
  });

  it("uses smart cropping without a focal point", () => {
    expect(imagorCrop({ focalX: null, focalY: null, url }, 390, 293)).toBe(
      signed(`390x293/smart/filters:format(avif):quality(80)/${encoded}`),
    );
  });

  it("builds the mobile 4:3 srcset, the desktop size and a jpeg og image", () => {
    const sources = heroSources({ focalX: 50, focalY: 50, url });
    expect(sources.mobile).toMatch(/\/390x293\/.+ 1x, .+\/780x585\/.+ 2x$/);
    expect(sources.desktop).toContain("/1800x944/");
    expect(sources.og).toContain("/1200x630/filters:format(jpeg)");
  });

  it("only scales screenshots down (fit-in, height 0), never crops", () => {
    expect(screenshotSrc(url, 1280)).toBe(
      signed(`fit-in/1280x0/filters:format(avif):quality(80)/${encoded}`),
    );
  });
});
