#!/usr/bin/env node
/**
 * Proposes a `kind` (spelling | short | family) for every alternative word that has none yet, as a table for review.
 * Writes nothing: the import happens only after Felix has checked the list (v23 SPEC G1).
 *
 * Usage:
 *   infisical run -- pnpm dlx tsx scripts/alternative-kind-suggest.ts            # table on stdout
 *   infisical run -- pnpm dlx tsx scripts/alternative-kind-suggest.ts --csv      # CSV
 *
 * Requires env vars: PAYLOAD_URL, PAYLOAD_API_KEY
 */

import { proposeKinds } from "../payload/src/lib/alternativeKind.ts";
import { payloadFetch } from "./lib/payload-rest.ts";

const CSV = process.argv.includes("--csv");
const PAGE_SIZE = 100;

interface Word {
  alternativeWords?: { alternativeWord?: string | null; kind?: string | null }[] | null;
  berlinerisch: string;
}

const words: Word[] = [];
for (let page = 1; ; page++) {
  const result = await payloadFetch<{ docs: Word[]; hasNextPage: boolean }>(
    `/words?limit=${PAGE_SIZE}&page=${page}&depth=0&draft=false&select[berlinerisch]=true&select[alternativeWords]=true`,
  );
  words.push(...result.docs);
  if (!result.hasNextPage) break;
}

const rows = proposeKinds(words);
// A cell starting with = + - @ would run as a formula in a spreadsheet: prefix it with an apostrophe.
const quote = (v: string) => `"${v.replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
console.log(CSV ? "Wort,Alternativwort,Vorschlag" : "Wort\tAlternativwort\tVorschlag");
for (const r of rows)
  console.log(
    CSV
      ? [quote(r.lemma), quote(r.alt), r.suggestion].join(",")
      : `${r.lemma}\t${r.alt}\t${r.suggestion}`,
  );
console.error(
  `${rows.length} Alternativwörter ohne Art (nur veröffentlichte Stände, Entwürfe fehlen). Es wurde nichts geschrieben.`,
);
