import type { ArrayField } from "payload";

import { sourceError } from "bs-shared/sources";
import { SOURCE_TEXT_MAX, SOURCE_URL_MAX, SOURCES_MAX } from "bs-shared/submissionLimits";
import { text } from "payload/shared";

import type { AnyValidate } from "../lib/requiredField";

/**
 * Sources of a suggestion, a word or one fact: rows of free text (book, dictionary) and/or a link. Optional; the rules
 * (text or url, link http(s) only) live in `bs-shared/sources`, which the site's forms use too.
 */
export const sourcesField = (admin: ArrayField["admin"]): ArrayField => ({
  name: "sources",
  label: "Quellen",
  type: "array",
  maxRows: SOURCES_MAX,
  admin,
  fields: [
    { name: "text", type: "text", maxLength: SOURCE_TEXT_MAX },
    {
      name: "url",
      type: "text",
      maxLength: SOURCE_URL_MAX,
      // The row's rule (text or link, link http(s)) needs both values: it sits on the link, which sees the text through
      // `siblingData`. The stock validator first keeps `maxLength`.
      validate: ((value, options) => {
        const stock = (text as AnyValidate)(value, options);
        return stock === true
          ? (sourceError({ text: options.siblingData?.text, url: value }) ?? true)
          : stock;
      }) as AnyValidate,
    },
  ],
});
