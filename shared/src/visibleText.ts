import * as z from "zod/mini";

import "./zodSetup";

/** Format characters (bidi overrides, zero-width) removed: "\u202EizaN" renders as "Nazi". ZWJ stays for emoji sequences. */
export const visibleName = (name: string): string => name.replace(/(?!\u200D)\p{Cf}/gu, "");

/** Visitor text without invisible format characters, trimmed. */
export const visible = z.pipe(
  z.pipe(z.string(), z.transform(visibleName)),
  z.string().check(z.trim()),
);

/** Like `visible`, on one line: whitespace and newlines collapse to one space (a name ends up in mail bodies). */
export const visibleLine = z.pipe(
  visible,
  z.transform((s: string) => s.replace(/\s+/g, " ")),
);
