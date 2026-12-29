import type { Field } from "payload";

import { mcpPlugin } from "@payloadcms/plugin-mcp";

import { version } from "../package.json";
import { readChangelogTool, writeChangelogTool } from "./lib/mcpChangelog";
import { mcpAuditLine } from "./lib/mcpGuards";
import { createMediaUploadTool, updateMediaTextsTool } from "./lib/mcpMedia";
import { mergeWordsTool } from "./lib/mcpMergeWords";
import { addPostImagesTool } from "./lib/mcpPostImages";
import { MCP_GLOBAL_LABELS, MCP_GLOBALS, mcpDocTools } from "./lib/mcpPublish";
import { createRedirectsBulkTool } from "./lib/mcpRedirects";
import { replaceTextTool } from "./lib/mcpReplaceText";
import { shortAnswer } from "./lib/mcpResult";
import { getStatsTool } from "./lib/mcpStats";
import { updateWordsBulkTool } from "./lib/mcpWords";

/** The plugin ticks every custom tool on every key by default (and on every existing key via the migration default). */
const toolsOffByDefault = (fields: Field[]): Field[] => {
  let found = false;
  const walk = (list: Field[]): Field[] =>
    list.map((field) => {
      if (field.type === "group" && "name" in field && field.name === "payload-mcp-tool") {
        found = true;
        return {
          ...field,
          fields: field.fields.map((f) => ({ ...f, defaultValue: false }) as Field),
        };
      }
      if ("fields" in field && Array.isArray(field.fields))
        return { ...field, fields: walk(field.fields) } as Field;
      return field;
    });
  const result = walk(fields);
  // Fail closed: if a plugin update renames or moves the group, the tools would silently default to on.
  if (!found)
    throw new Error("MCP api keys: group payload-mcp-tool not found, tools would default to on");
  return result;
};

const draft = (what: string) =>
  `${what}. Schreiben nur als Entwurf: immer "draft": true, nie "_status": "published"; live geht es erst mit publishDocs nach Freigabe. Bei find immer \`select\` setzen, und "draft": true, um offene Entwürfe zu sehen (sonst kommt die Live-Version).`;
const read = (what: string) => `${what}. Bei find immer \`select\` setzen.`;

/**
 * MCP endpoint (`/api/mcp`) so Claude can read the site's content, inbox, BON games and media, and edit content as
 * drafts. Auth is a per-user API key made in the admin; the tools run with that user's access. No delete, no users/BON
 * players; media are added and their texts changed only by the tools in lib/mcpMedia.ts; personal fields are hidden by `notOverMcp` field access.
 * Plugin writes stay drafts (hooks/mcpDraftOnly), and so do addPostImages and replaceText; only the tools in lib/mcpPublish.ts,
 * lib/mcpRedirects.ts, lib/mcpMergeWords.ts and lib/mcpMedia.ts and the plugin's createRedirects change what is live.
 */
export const mcp = mcpPlugin({
  // Kill switch without a schema change (the keys table stays): MCP_DISABLED=true on the cms container.
  disabled: process.env.MCP_DISABLED === "true",
  overrideApiKeyCollection: (collection) => ({
    ...collection,
    fields: toolsOffByDefault(collection.fields),
  }),
  mcp: {
    // One checkbox per key for each tool (default off); the tools that change the live site also have `ask` rules in .claude/settings.json.
    tools: [
      ...mcpDocTools,
      getStatsTool,
      addPostImagesTool,
      replaceTextTool,
      writeChangelogTool,
      readChangelogTool,
      createRedirectsBulkTool,
      updateWordsBulkTool,
      mergeWordsTool,
      createMediaUploadTool,
      updateMediaTextsTool,
    ],
    serverOptions: { serverInfo: { name: "Berliner Schnauze CMS", version } },
    // Audit trail of what runs over the keys, in the cms container's log (metadata only, see mcpAuditLine).
    handlerOptions: {
      onEvent: (event) => {
        const line = mcpAuditLine(event);
        if (line)
          ((event as { type?: string }).type === "ERROR" ? console.error : console.info)(line);
      },
    },
  },
  collections: {
    words: {
      enabled: { find: true, create: true, update: true },
      overrideResponse: shortAnswer,
      description:
        'Berliner Wörter (Entwürfe und veröffentlicht). Abgeleitete Felder (derived) berechnet das CMS beim Speichern. Wörter sind groß (Rich Text, derived): bei find immer `select` setzen, z. B. { slug: true, berlinerisch: true }, und "draft": true, um offene Entwürfe zu sehen. Schreiben nur als Entwurf: immer "draft": true, nie "_status": "published".',
    },
    suggestions: {
      // No create: the site's form makes suggestions, and every create mails the editors.
      enabled: { find: true, update: true },
      overrideResponse: shortAnswer,
      // userName/userMail of the sender never reach the model: field access in collections/Suggestions.ts.
      description:
        "Wortvorschläge aus dem Formular. status: new | accepted | rejected (accepted setzt nur der Admin, über MCP wird es abgelehnt); type: word | example | fact | related (bei example, fact und related ist targetWord das betroffene Wort, nie `word`: das sperrt den Vorschlag); word verweist auf das daraus entstandene Wort; sources (bei word und fact): Belege des Absenders als Liste aus { text, url } (höchstens 3, mindestens text oder url, url nur http/https), setzen oder ändern ersetzt die ganze Liste; beim Übernehmen kommen sie in das neue Wort bzw. den Fakt. lockedByWord=true heißt: Wort ist veröffentlicht, der Vorschlag lässt sich nicht ändern (erst das Wort zurück in den Entwurf setzen). Bei find `select` setzen, z. B. { word: true, status: true }.",
    },
    // Content with drafts: MCP writes only drafts (hooks/mcpDraftOnly); publishDocs makes them live after approval.
    posts: {
      enabled: { find: true, create: true, update: true },
      overrideResponse: shortAnswer,
      description: draft(
        "Magazin-Artikel. publishedAt (Datum auf der Seite und Reihenfolge im Magazin) selbst setzen, das CMS füllt es nicht. Einzelne Textstellen ändern mit replaceText, Bilder mit addPostImages",
      ),
    },
    // No plugin create: new entries come from writeChangelog (Markdown in, no hand-built Lexical).
    changelogs: {
      enabled: { find: true, update: true },
      overrideResponse: shortAnswer,
      description: draft(
        "Nutzer-Changelogs „Was ist neu?“ (version x.y.z, releaseDate, title, description, content). Anlegen und Text ändern mit writeChangelog, lesen als Markdown mit readChangelog",
      ),
    },
    themen: {
      enabled: { find: true, create: true, update: true },
      overrideResponse: shortAnswer,
      description: draft("Themen (Wortgruppen mit Sprüchen)"),
    },
    "word-types": {
      enabled: { find: true, update: true },
      overrideResponse: shortAnswer,
      description: draft("Wortarten"),
    },
    pages: {
      enabled: { find: true, update: true },
      overrideResponse: shortAnswer,
      description: draft(
        "Rechtliche Seiten (Impressum, Datenschutz); Änderungen besonders sorgfältig, einzelne Textstellen mit replaceText",
      ),
    },
    // Create only (no update, no delete). No drafts: a new redirect is live at once, so the hook refuses external targets.
    redirects: {
      enabled: { find: true, create: true },
      overrideResponse: shortAnswer,
      description:
        '301-Weiterleitungen alter Pfade. Ab zwei Weiterleitungen createRedirectsBulk nehmen (eine Freigabe für alle). Anlegen geht sofort live (kein Entwurf): from = alter Pfad mit führendem "/" (z. B. /themen/alt), to = {"type":"reference","reference":{"relationTo":"themen|words|posts|pages","value":<id>}} oder {"type":"custom","url":"/interner/pfad"}; type "301". Greift nur bei einem 404; bei einem Dokument-Ziel nur, wenn es veröffentlicht ist. Vorher mit find prüfen, ob from schon existiert. Bei find immer `select` setzen.',
    },
    // authorName/authorTag/editKeyHash are hidden from MCP (field access in collections/Comments.ts).
    comments: {
      enabled: { find: true },
      overrideResponse: shortAnswer,
      description: read(
        "Jeschichten (Kommentare) zu Wörtern, ohne Autorendaten; status: published | pending | hidden | removed | deleted",
      ),
    },
    // Only status is writable over MCP; the reporter's email is hidden (collections/Reports.ts).
    reports: {
      enabled: { find: true, update: true },
      overrideResponse: shortAnswer,
      description: read(
        "Fehlermeldungen zu Wörtern (Fehler melden). Über MCP lässt sich nur status ändern: open | closed (closed löscht die Mail)",
      ),
    },
    // Read only here: uploads and text changes go through createMediaUpload and updateMediaTexts (lib/mcpMedia.ts).
    media: {
      enabled: { find: true },
      overrideResponse: shortAnswer,
      description: read(
        'Medien (Bilder, Audio) mit id, filename, alt, caption, description (Bildnachweis der Wortseite, sonst caption), mimeType, width, height. Neueste zuerst: sort "-createdAt", z. B. select { filename: true, alt: true }. Hochladen mit createMediaUpload, Texte ändern mit updateMediaTexts',
      ),
    },
    // Who played is hidden (visitor, token, player, playerName in collections/BonGames.ts).
    "bon-games": {
      enabled: { find: true },
      overrideResponse: shortAnswer,
      description: read(
        "BON-Spiele (Berlinerisch oder nicht): ausgeteilte Karten, Antworten, Punkte. Für Auswertungen besser getStats",
      ),
    },
  },
  globals: Object.fromEntries(
    MCP_GLOBALS.map((slug) => [
      slug,
      {
        enabled: { find: true, update: true },
        overrideResponse: shortAnswer,
        description: `Texte: ${MCP_GLOBAL_LABELS[slug]}. Ändern nur als Entwurf: Felder direkt als Argumente, immer "draft": true, nie "_status": "published"; live mit publishGlobal nach Freigabe. Zeigt die Live-Version; den offenen Entwurf liest readGlobalDraft.`,
      },
    ]),
  ),
});
