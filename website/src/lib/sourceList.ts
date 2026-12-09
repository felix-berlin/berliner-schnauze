import { hostOf } from "@lib/wordBook.ts";
import { compactSources } from "payload-app/sources";

/** A source as the word page shows it: `text`, a safe `url`, or both. */
export type SourceItem = { text?: string; url?: string };

/**
 * The sources of a fact or a word for display (CMS data): trimmed, a link only when it is http(s) (a stored
 * `javascript:` link degrades to its text, or is dropped without one), blank entries dropped. `legacy` is the old
 * single `facts[].source` text, shown only while the row yields no displayable source: the migration already copied
 * it into `sources`, so this covers rows saved by old code during the rolling release.
 * TODO(#2017): drop `legacy` with the contract release.
 */
export const sourceItems = (
  sources: Parameters<typeof compactSources>[0],
  legacy?: string | null,
): SourceItem[] => {
  const items = compactSources(sources, true);
  const old = legacy?.trim();
  return items.length || !old ? items : [{ text: old }];
};

/** The words of a link: its text, or the host when the entry is only a link. */
export const sourceLabel = ({ text, url }: SourceItem): string => text ?? hostOf(url);
