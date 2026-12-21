import type { Media } from "payload-app";

import { buildImagorPath, signImagorPath } from "@utils/imagor";
import { nodeText } from "payload-app/lexical-html";

// „Was ist neu“ v1 (docs/design/was-ist-neu-v1/SPEC.md): version kinds, year/month groups, neighbours, content split
// and the Imagor urls of the title image and the screenshots.

/** SPEC A: major x.0.0, minor x.y.0 (y > 0), patch x.y.z (z > 0). */
export type VersionKind = "major" | "minor" | "patch";

export const versionKind = (version: string): VersionKind => {
  const [, minor = 0, patch = 0] = version.split(".").map(Number);
  if (patch > 0) return "patch";
  return minor > 0 ? "minor" : "major";
};

// TODO(changelog): SPEC G.1 open: titles hold „(Version 5.2.1)“ or „Version 6.0.0:“. Cleaned at render time until
// it is decided whether the data gets cleaned instead.
export const cleanTitle = (title: string): string =>
  title.replace(/^Version \d+\.\d+\.\d+:\s*/, "").replace(/\s*\(Version \d+\.\d+\.\d+\)\s*$/, "");

type Dated = { releaseDate: string; version: string };

export type ChangelogMonth<T> = { entries: T[]; month: string };
export type ChangelogYear<T> = {
  count: number;
  months: ChangelogMonth<T>[];
  newest: string;
  oldest: string;
  year: string;
};

const MONTH = new Intl.DateTimeFormat("de-DE", { month: "long", timeZone: "UTC" });

/**
 * Entries by year, then month, in the input's order (the service sorts newest version first); `newest`/`oldest` are
 * the first and last version of a year in that order.
 */
export const groupByYear = <T extends Dated>(entries: T[]): ChangelogYear<T>[] => {
  const years = new Map<string, Map<string, T[]>>();
  for (const entry of entries) {
    const year = entry.releaseDate.slice(0, 4);
    const month = MONTH.format(new Date(`${entry.releaseDate.slice(0, 7)}-01T00:00:00Z`));
    const months = years.get(year) ?? years.set(year, new Map()).get(year)!;
    (months.get(month) ?? months.set(month, []).get(month)!).push(entry);
  }
  return [...years].map(([year, months]) => {
    const all = [...months.values()].flat();
    return {
      count: all.length,
      months: [...months].map(([month, monthEntries]) => ({ entries: monthEntries, month })),
      newest: all[0]!.version,
      oldest: all.at(-1)!.version,
      year,
    };
  });
};

/** „30.“: the day of the month only (SPEC B). */
export const dayOfMonth = (releaseDate: string): string => `${Number(releaseDate.slice(8, 10))}.`;

/** The versions next to `version` in a newest-first list; missing at the ends (SPEC C). */
export const neighbours = <T extends Dated>(entries: T[], version: string) => {
  const index = entries.findIndex((entry) => entry.version === version);
  return index < 0
    ? { newer: undefined, older: undefined }
    : { newer: entries[index - 1], older: entries[index + 1] };
};

// TODO(changelog): SPEC G.2 open: the technical section is found by this fixed heading, not by a field.
export const TECH_HEADING = "Verbesserungen im Hintergrund";

type LexicalNode = { children?: unknown[]; tag?: string; type: string };

/**
 * Stored content as the version page shows it: `lede` before the first rule (SPEC C „Vorspann“; empty without a
 * rule, everything is `body` then), `tech` the nodes
 * below the TECH_HEADING up to the next h2 (heading dropped, the summary shows it), `body` the rest without rules.
 */
export const splitChangelogNodes = <N extends LexicalNode>(nodes: N[]) => {
  const rule = nodes.findIndex((node) => node.type === "horizontalrule");
  const lede = rule < 0 ? [] : nodes.slice(0, rule);
  const body: N[] = [];
  const tech: N[] = [];
  let inTech = false;
  for (const node of nodes.slice(rule + 1)) {
    if (node.type === "heading" && node.tag === "h2") {
      // A trailing colon or space in the stored heading still counts.
      inTech =
        nodeText(node)
          .trim()
          .replace(/[:\s]+$/, "") === TECH_HEADING;
      if (inTech) continue;
    }
    if (node.type !== "horizontalrule") (inTech ? tech : body).push(node);
  }
  const count = tech
    .filter((node) => node.type === "list")
    .reduce((sum, list) => sum + (list.children?.length ?? 0), 0);
  return { body, lede, tech: tech.length > 0 ? { count, nodes: tech } : null };
};

/** An uploaded title image: its url, alt text and the focal point Payload stores in percent. */
export type HeroMedia = Pick<Media, "focalX" | "focalY"> & { alt: string; url: string };

/** SPEC F2 screenshot: `fit-in/<width>x0`, only ever scaled down, never cropped. */
export const screenshotSrc = (url: string, width: number): string =>
  signImagorPath(buildImagorPath(url, { format: "avif", height: 0, mode: "fit-in", width }));

// The generated CHANGELOG.md as HTML: a version starts at `<h1|h2 id=…><a href=compare/…>x.y.z</a> (date)` (a prerelease like 2.0.0-beta.1 too, so it ends the section above it), the commit
// sections (`### Features`, `### Bug Fixes` …) and their lists follow up to the next version heading.
const VERSION_HEADING = /<h[12] id="[^"]*"><a href="[^"]*">([^<]+)<\/a>[^<]*<\/h[12]>/g;

/**
 * The commits of `version` out of the compiled CHANGELOG.md: their sections as HTML (the `###` headings one level
 * down, they sit under a heading of the version page) and the number of commits; null for a version without commits.
 */
export const commitsOf = (
  html: string,
  version: string,
): { count: number; html: string } | null => {
  const headings = [...html.matchAll(VERSION_HEADING)];
  const at = headings.findIndex((match) => match[1] === version);
  if (at < 0) return null;
  const start = headings[at]!.index + headings[at]![0].length;
  const section = html.slice(start, headings[at + 1]?.index).trim();
  const count = section.match(/<li>/g)?.length ?? 0;
  if (count === 0) return null;
  return { count, html: section.replaceAll(/<(\/?)h3/g, "<$1h4") };
};
