import type { GlobalConfig } from "payload";

import { check, storyPromptTemplate } from "bs-shared/cmsFields";

import { authenticatedGlobal } from "../access";

export const WordPage: GlobalConfig = {
  slug: "word-page",
  label: "Wortseite",
  access: authenticatedGlobal,
  fields: [
    {
      name: "storyPrompt",
      label: "Frage unter dem Jeschichten-Formular",
      type: "text",
      validate: (value: null | string | undefined) => check(storyPromptTemplate, value),
      admin: {
        description:
          "Fragetext unter dem Jeschichten-Formular; {Wort} wird durch das Wort ersetzt. Leer = Standardtext („Wo haste „{Wort}“ zuletzt jehört?“).",
      },
    },
  ],
};
