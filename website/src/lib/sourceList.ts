import { hostOf } from "@lib/wordBook.ts";
import { compactSources } from "payload-app/sources";

/** A source as the word page shows it: `text`, a safe `url`, or both. */
export type SourceItem = { text?: string; url?: string };

/**
 * The sources of a fact or a word for display (CMS data): trimmed, a link only when it is http(s) (a stored
 * `javascript:` link degrades to its text, or is dropped without one), blank entries dropped.
 */
export const sourceItems = (sources: Parameters<typeof compactSources>[0]): SourceItem[] =>
  compactSources(sources, true);

/** The words of a link: its text, or the host when the entry is only a link. */
export const sourceLabel = ({ text, url }: SourceItem): string => text ?? hostOf(url);
