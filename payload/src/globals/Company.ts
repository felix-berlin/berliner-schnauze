import type { GlobalConfig } from "payload";

import { authenticatedGlobal } from "../access";

export const Company: GlobalConfig = {
  slug: "company",
  access: authenticatedGlobal,
  fields: [
    {
      name: "platforms",
      type: "array",
      admin: { description: "Spenden-Plattformen (/unterstuetzen)." },
      fields: [
        { name: "name", type: "text", required: true },
        {
          name: "link",
          type: "text",
          required: true,
          validate: (value: unknown) =>
            (typeof value === "string" && value.startsWith("https://") && URL.canParse(value)) ||
            "Vollständige Adresse mit https:// eintragen.",
        },
        { name: "subtitle", label: "Untertitel", type: "text" },
        {
          name: "primary",
          label: "Hauptdienst",
          type: "checkbox",
          defaultValue: false,
          admin: { description: "Der große Knopf auf /unterstuetzen, ohne Markierung PayPal." },
        },
      ],
    },
    {
      name: "wallets",
      type: "array",
      admin: { description: "Krypto-Adressen; eine Adresse kann auf mehreren Chains gelten." },
      fields: [
        {
          name: "address",
          type: "text",
          required: true,
          validate: (value: unknown) =>
            (typeof value === "string" && /^[A-Za-z0-9]+$/.test(value)) ||
            "Nur die Adresse, ohne Leerzeichen oder unsichtbare Zeichen.",
        },
        { name: "chains", type: "text", hasMany: true, required: true },
      ],
    },
    {
      name: "donationHighlights",
      type: "text",
      hasMany: true,
      admin: {
        description: "Ungenutzt seit /unterstuetzen; wird in einem späteren Release gelöscht.",
      },
    },
    {
      name: "socialMedia",
      type: "array",
      fields: [
        { name: "label", type: "text", required: true },
        { name: "profile", type: "text", required: true },
        {
          name: "relMe",
          type: "checkbox",
          admin: { description: 'Link mit rel="me" (z. B. Mastodon-Verifizierung).' },
        },
      ],
    },
  ],
};
