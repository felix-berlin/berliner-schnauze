// @vitest-environment node
import { readdirSync } from "node:fs";
import { compile } from "sass";

import { sassAliasImporter } from "../../../../sass-aliases.mjs";

// Each bear loads only the sheet of its mood (BerlinerBaer.vue), so every sheet must carry
// everything that mood needs and nothing of the others.
const dir = new URL("../../../styles/kalle/", import.meta.url);
const moods = readdirSync(dir)
  .map((f) => /^kalle-mood-(.+)\.scss$/.exec(f)?.[1])
  .filter((m): m is string => !!m);

// Reactions and transitions every mood can show: tap/roar, typing and the mood-switch spring.
const SHARED = new Set(["roar", "flinch-a", "flinch-b", "type-a", "type-b", "sw-a", "sw-b"]);

const css = (mood: string) =>
  compile(new URL(`kalle-mood-${mood}.scss`, dir).pathname, {
    importers: [sassAliasImporter],
    logger: { debug() {}, warn() {} },
    quietDeps: true,
  }).css;

describe("Kalle mood stylesheets", () => {
  it("exist for all 28 moods", () => {
    expect(moods).toHaveLength(28);
  });

  it.each(moods)("%s is complete and self-contained", (mood) => {
    const sheet = css(mood);
    // Sass drops the quotes around attribute values.
    expect(sheet).toMatch(
      new RegExp(`@scope \\(\\.c-berliner-baer\\[data-kalle-sheet="?${mood}"?\\]\\)`),
    );
    expect(sheet).toMatch(/--_kalle-visibility:\s*visible/);

    const states = new Set([...sheet.matchAll(/data-state~="?([\w-]+)/g)].map((m) => m[1]!));
    expect([...states].filter((s) => s !== mood && !SHARED.has(s))).toEqual([]);
    expect(states).toContain("roar");

    const defined = new Set([...sheet.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]!));
    const animations = sheet.replace(/@keyframes [\w-]+/g, "");
    const used = new Set(animations.match(/\bberliner-baer-[\w-]+/g));
    // Every animation has its keyframes, and no keyframes ship unused.
    expect([...used].filter((n) => !defined.has(n))).toEqual([]);
    expect([...defined].filter((n) => !used.has(n))).toEqual([]);
  });
});
