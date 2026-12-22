import type { Field, GlobalConfig } from "payload";

import { authenticatedGlobal } from "../access";
import {
  PROJECT_START,
  SUPPORT_AMOUNTS,
  SUPPORT_FAQS,
  SUPPORT_TEXTS,
  type SupportTextKey,
} from "../lib/supportPage";

const text = (
  name: SupportTextKey,
  label: string,
  type: "text" | "textarea" = "text",
  description?: string,
) =>
  ({
    name,
    label,
    type,
    defaultValue: SUPPORT_TEXTS[name],
    ...(description ? { admin: { description } } : {}),
  }) as Field;

/** Texts, images and costs of /unterstuetzen. Empty texts, amounts, FAQs and project start show the default; costs and
 * images are left out. Services and addresses stay in `company`. */
export const SupportPage: GlobalConfig = {
  slug: "support-page",
  label: "Spendenseite",
  access: authenticatedGlobal,
  fields: [
    text("seoTitle", "SEO-Titel"),
    text("seoDescription", "SEO-Beschreibung", "textarea"),
    text("title", "Überschrift"),
    text("intro", "Einleitung", "textarea"),
    text("amountsLegend", "Frage über den Beträgen"),
    {
      name: "amounts",
      label: "Beträge",
      type: "array",
      maxRows: 6,
      defaultValue: SUPPORT_AMOUNTS,
      fields: [
        { name: "name", type: "text", required: true },
        { name: "amount", label: "Euro", type: "number", required: true, min: 1 },
        { name: "preselected", label: "Vorausgewählt", type: "checkbox", defaultValue: false },
      ],
    },
    text("otherAmountLabel", "Beschriftung „Anderer Betrag“"),
    text("platformsIntro", "Zeile über den Plattformen"),
    text("cryptoLinkLead", "Krypto-Link: Frage"),
    text("cryptoLinkText", "Krypto-Link: Linktext"),
    { name: "imagePortrait", label: "Bild hoch (4:5)", type: "upload", relationTo: "media" },
    { name: "imageLandscape", label: "Bild quer", type: "upload", relationTo: "media" },
    text("imageCaption", "Bildunterschrift"),
    text("imageAlt", "Alt-Text des Bildes", "textarea"),
    text("backgroundHeading", "Überschrift „Was dahintersteckt“"),
    text("backgroundSubline", "Unterzeile", "textarea"),
    text("hoursLabel", "Beschriftung der Stunden"),
    text("hoursNote", "Erklärung der Stunden", "textarea", "{seit} = „ seit Oktober 2022“"),
    text("costsLabel", "Beschriftung der Kosten", "text", "{start} = Projektstart"),
    text("costsNote", "Erklärung der Kosten", "textarea", "{monate} = angefangene Monate"),
    {
      name: "costs",
      label: "Laufende Kosten",
      type: "array",
      admin: { description: "Posten auf dem Kassenbon, Euro pro Monat." },
      fields: [
        { name: "label", label: "Posten", type: "text", required: true },
        { name: "amount", label: "Euro pro Monat", type: "number", required: true, min: 0 },
      ],
    },
    { name: "costsAsOf", label: "Stand der Kosten", type: "date" },
    { name: "projectStart", label: "Projektstart", type: "date", defaultValue: PROJECT_START },
    text("bonThanks", "Fußzeile des Bons"),
    text("cryptoHeading", "Überschrift „Mit Krypto“"),
    text("cryptoSubline", "Unterzeile Krypto", "textarea"),
    text("cryptoWarning", "Hinweis unter den Adressen", "textarea"),
    text("helpHeading", "Überschrift „Ohne Geld helfen“"),
    text("helpSubline", "Unterzeile Helfen"),
    text("suggestTitle", "Wort vorschlagen: Titel"),
    text("suggestText", "Wort vorschlagen: Text"),
    text("reportTitle", "Fehler melden: Titel"),
    text("reportText", "Fehler melden: Text"),
    text("shareTitle", "Weitersagen: Titel"),
    text("shareText", "Weitersagen: Text"),
    text("starTitle", "Stern auf GitHub: Titel"),
    text("starText", "Stern auf GitHub: Text"),
    text("faqHeading", "Überschrift der Fragen"),
    {
      name: "faqs",
      label: "Fragen",
      type: "array",
      defaultValue: SUPPORT_FAQS,
      fields: [
        { name: "question", type: "text", required: true },
        { name: "answer", type: "textarea", required: true },
      ],
    },
    text("closing", "Schlusssatz", "textarea"),
  ],
};
