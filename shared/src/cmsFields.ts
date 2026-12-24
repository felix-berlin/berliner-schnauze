// Rules of CMS fields that have their own `validate` (only the CMS uses them). The messages are what the admin shows.
import * as z from "zod/mini";

import "./zodSetup";

/** The refusal of a schema for a value, or `true` as Payload's `validate` wants it. */
export const check = (schema: z.ZodMiniType, value: unknown): string | true =>
  schema.safeParse(value).error?.issues[0]?.message ?? true;

const LINK = "Vollständige Adresse mit https:// eintragen.";
export const httpsUrl = z.string(LINK).check(
  z.startsWith("https://", LINK),
  z.refine((v) => URL.canParse(v), LINK),
);

const WALLET = "Nur die Adresse, ohne Leerzeichen oder unsichtbare Zeichen.";
export const walletAddress = z.string(WALLET).check(z.regex(/^[A-Za-z0-9]+$/, WALLET));

export const CHANGELOG_VERSION = /^\d+\.\d+\.\d+$/;
export const VERSION_HINT = "Version im Format x.y.z ohne v, z. B. 6.10.0";
export const changelogVersion = z
  .string(VERSION_HINT)
  .check(z.regex(CHANGELOG_VERSION, VERSION_HINT));

/** A template without {Wort} would ask the same question for every word; blank means the default. */
export const storyPromptTemplate = z.nullish(
  z
    .string()
    .check(z.refine((v) => !v.trim() || v.includes("{Wort}"), "Der Text muss {Wort} enthalten.")),
);

const PATH_OR_HTTPS = "Der Link muss mit / oder https:// beginnen.";
/** An internal path (not protocol-relative) or an https link; blank is left to `required`. */
export const pathOrHttpsLink = z.nullish(
  z.union([z.literal(""), z.string().check(z.regex(/^(\/(?!\/)|https:\/\/)/))], PATH_OR_HTTPS),
);
