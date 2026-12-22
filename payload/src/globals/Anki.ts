import type { ArrayField, Field, GlobalConfig } from "payload";

import { authenticatedGlobal } from "../access";
import {
  ANKI_AUDIENCES,
  ANKI_FAQS,
  ANKI_FULL_FEATURES,
  ANKI_LITE_FEATURES,
  ANKI_TEXTS,
  type AnkiTextKey,
} from "../lib/ankiPage";

const PLACEHOLDERS = "Platzhalter: {liteWords}, {totalWords}, {missingWords}, {price}.";
const LINK = "[Wörter in eckigen Klammern] werden zum Link, das Ziel ist fest.";

const text = (
  name: AnkiTextKey,
  label: string,
  type: "text" | "textarea" = "text",
  description?: string,
) =>
  ({
    name,
    label,
    type,
    defaultValue: ANKI_TEXTS[name],
    ...(description ? { admin: { description } } : {}),
  }) as Field;

const features = (name: string, label: string, defaultValue: { text: string }[]): ArrayField => ({
  name,
  label,
  type: "array",
  admin: { description: PLACEHOLDERS },
  defaultValue,
  fields: [{ name: "text", type: "text", required: true }],
});

/** Texts and image of /anki. Empty fields show the default. Price (Polar), device list, calendar, toast, button labels
 * and the layout stay in the page. */
export const Anki: GlobalConfig = {
  slug: "anki",
  label: "Anki-Seite",
  access: authenticatedGlobal,
  fields: [
    text("seoTitle", "SEO-Titel"),
    text("seoDescription", "SEO-Beschreibung", "textarea", PLACEHOLDERS),
    text("seoDescriptionNoPrice", "SEO-Beschreibung ohne Preis", "textarea", PLACEHOLDERS),
    text("title", "Überschrift"),
    text("intro", "Einleitung", "textarea", LINK),
    text("heroNote", "Zahlenzeile", "textarea", PLACEHOLDERS),
    text("heroNoteNoPrice", "Zahlenzeile ohne Preis", "textarea", PLACEHOLDERS),
    text("plansHeading", "Überschrift „Lite oder Full“"),
    text("liteNote", "Lite: Zusatz zum Preis"),
    features("liteFeatures", "Lite-Deck", ANKI_LITE_FEATURES),
    text("fullNote", "Full: Zusatz zum Preis"),
    features("fullFeatures", "Full-Deck", ANKI_FULL_FEATURES),
    text("fullFineprint", "Full: Kleingedrucktes", "textarea"),
    text("upgradeLead", "Umstieg: fetter Satz"),
    text("upgradeText", "Umstieg: Text", "textarea", PLACEHOLDERS),
    text("supportNote", "Hinweis zum Kauf", "textarea", LINK),
    text("dialectHeading", "Überschrift „Dialekt lernen“"),
    text("dialectText", "Was auf den Karten steht", "textarea"),
    text("sourceText", "Woher die Karten kommen", "textarea", LINK),
    text("audienceHeading", "Überschrift Zielgruppen"),
    {
      name: "audiences",
      label: "Zielgruppen",
      type: "array",
      defaultValue: ANKI_AUDIENCES,
      fields: [
        { name: "who", label: "Wer", type: "text", required: true },
        { name: "text", type: "text", required: true },
      ],
    },
    text("browseText", "Stöbern", "textarea", LINK),
    { name: "image", label: "Bild (6:5)", type: "upload", relationTo: "media" },
    text("imageCaption", "Bildunterschrift"),
    text("imageAlt", "Alt-Text des Bildes", "textarea"),
    text("ankiHeading", "Überschrift „Was ist Anki“"),
    text("ankiText", "Anki: Absatz 1", "textarea"),
    text("repetitionText", "Anki: Absatz 2", "textarea"),
    text("paceText", "Anki: Absatz 3", "textarea"),
    text("startHeading", "Überschrift „So legste los“"),
    text("getAnkiTitle", "Schritt 1: Titel"),
    text("loadDeckTitle", "Schritt 2: Titel"),
    text("loadDeckText", "Schritt 2: Text", "textarea"),
    text("openFileTitle", "Schritt 3: Titel"),
    text("openFileText", "Schritt 3: Text", "textarea"),
    text("syncNote", "Hinweis zum Synchronisieren", "textarea"),
    text("faqHeading", "Überschrift der Fragen"),
    {
      name: "faqs",
      label: "FAQ",
      type: "array",
      admin: { description: PLACEHOLDERS },
      defaultValue: ANKI_FAQS,
      fields: [
        { name: "question", type: "text", required: true },
        { name: "answer", type: "textarea", required: true },
      ],
    },
    text("calloutText", "Aufruf am Seitenende", "textarea", PLACEHOLDERS),
    text("calloutTextNoPrice", "Aufruf am Seitenende ohne Preis", "textarea", PLACEHOLDERS),
    // Not read since Anki v1; dropped in a later release (payload/CLAUDE.md, Pending contract).
    {
      name: "steps",
      label: "Alt: So funktioniert's",
      type: "array",
      admin: { hidden: true },
      fields: [
        { name: "title", type: "text", required: true },
        { name: "text", type: "textarea", required: true },
      ],
    },
  ],
};
