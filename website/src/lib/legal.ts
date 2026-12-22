import { stripTags } from "@utils/article.ts";

/**
 * Layout of the legal pages (SPEC rechtstexte C to E). No wording of the CMS text changes: its leading h1 is dropped
 * (the page title replaces it), section numbers and the „Stand“ line move, bare addresses get a mailto link.
 */
export type LegalSection = {
  id: string;
  /** Without the leading „9. “; inner HTML of the h2. */
  titleHtml: string;
  number: string | undefined;
  /** Everything after the h2 up to the next one. */
  html: string;
};

type LegalText = {
  /** What stands before the first h2 (the whole text when there is none). */
  introHtml: string;
  sections: LegalSection[];
  /** The closing „Stand: …“ line, moved to the page head. */
  stand: string | undefined;
};

/** Below this many h2 a table of contents helps nobody. */
const TOC_MIN = 4;

/** A bare address becomes a mailto link; one that already sits in a link or a tag stays as it is. */
export const linkMails = (html: string): string =>
  html.replace(
    /(<a\b[^>]*>.*?<\/a>|<[^>]*>)|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/gs,
    (match, skip: string | undefined, mail: string | undefined) =>
      skip ? match : `<a href="mailto:${mail}">${mail}</a>`,
  );

export const prepareLegal = (contentHtml: string): LegalText => {
  let html = contentHtml.replace(/^\s*<h1[^>]*>.*?<\/h1>/s, "");
  let stand: string | undefined;
  const last = /<p[^>]*>((?:(?!<\/p>).)*)<\/p>(?:\s*<p[^>]*>(?:\s|<br\s*\/?>)*<\/p>)*\s*$/s.exec(
    html,
  );
  const lastText = stripTags(last?.[1] ?? "");
  // With a break or a link it is more than the date line: it stays where it is.
  if (last && lastText.startsWith("Stand:") && !/<(br|a)\b/.test(last[1]!)) {
    stand = lastText;
    html = html.slice(0, last.index);
  }
  // A lookahead does not split at position 0, so a text that opens with an h2 needs the check.
  const parts = linkMails(html).split(/(?=<h2[\s>])/);
  const introHtml = /^<h2[\s>]/.test(parts[0]!) ? "" : parts.shift()!;
  const sections = parts.map((part) => {
    const [, attrs = "", inner = "", rest = ""] = /^<h2([^>]*)>(.*?)<\/h2>(.*)$/s.exec(part) ?? [];
    const numbered = /^((?:<[^>]+>)*)\s*(\d+)\.\s+(.*)$/s.exec(inner);
    return {
      html: rest,
      id: /\bid="([^"]*)"/.exec(attrs)?.[1] ?? "",
      number: numbered?.[2],
      titleHtml: numbered ? `${numbered[1]}${numbered[3]}` : inner,
    };
  });
  return { introHtml, sections, stand };
};

/** What the page draws beyond the text itself. Only the privacy page has a contents list, a short card and a switch. */
export const legalLayout = (isPrivacy: boolean, contentHtml: string) => {
  const text = prepareLegal(contentHtml);
  const find = (match: (section: LegalSection) => boolean) =>
    isPrivacy ? text.sections.find(match) : undefined;
  return {
    ...text,
    matomo: find(({ titleHtml }) => titleHtml.includes("Matomo")),
    rights: find(({ titleHtml }) => titleHtml.includes("Rechte")),
    short: find(({ id }) => id === "2-das-wichtigste-in-kuerze"),
    toc: isPrivacy && text.sections.length >= TOC_MIN,
  };
};
