import type { Endpoint, PayloadRequest } from "payload";

import { createHmac, timingSafeEqual } from "node:crypto";
import { APIError, createLocalReq } from "payload";
import { z } from "zod";

import { batchResult, describeError, forEachItem, orNull, type DocResult } from "./mcpPublish";
import { textResult } from "./mcpResult";
import { textToLexical } from "./suggestionEntry";

const UPLOAD_PATH = "/mcp-media";
const LINK_MINUTES = 15;
const MAX_MB = 10;
const MAX_BYTES = MAX_MB * 1024 * 1024;

const id = z.number().int().positive();
const alt = z.string().trim().min(3).max(300);
const caption = z.string().trim().min(1).max(500);

/** Throws unless every id is an existing image the user may see. */
export const assertImages = async (local: PayloadRequest, mediaIds: number[]) => {
  const { docs } = await local.payload.find({
    collection: "media",
    where: { id: { in: mediaIds } },
    select: { mimeType: true },
    depth: 0,
    pagination: false,
    overrideAccess: false,
    req: local,
  });
  const mimeTypes = new Map(docs.map((m) => [m.id, m.mimeType]));
  for (const mediaId of mediaIds) {
    if (!mimeTypes.has(mediaId)) throw new APIError(`Medium ${mediaId} nicht gefunden`, 400);
    if (!mimeTypes.get(mediaId)?.startsWith("image/"))
      throw new APIError(`Medium ${mediaId} ist kein Bild`, 400);
  }
};

const uploadParams = {
  files: z
    .array(
      z.strictObject({
        filename: z
          .string()
          .max(100)
          .regex(/^[a-z0-9]+(-[a-z0-9]+)*\.(png|jpg|webp)$/),
        alt,
        caption: caption.optional(),
      }),
    )
    .min(1)
    .max(50),
};
const ticketSchema = z.object({
  alt: z.string(),
  caption: z.string().optional(),
  exp: z.number(),
  filename: z.string(),
  user: z.number(),
});
type Ticket = z.infer<typeof ticketSchema>;

/** The prefix keeps the signature from being valid for anything else signed with the Payload secret. */
const signatureOf = (secret: string, body: string) =>
  createHmac("sha256", secret).update(`mcp-media-upload:${body}`).digest();

export const signTicket = (secret: string, ticket: Ticket) => {
  const body = Buffer.from(JSON.stringify(ticket)).toString("base64url");
  return `${body}.${signatureOf(secret, body).toString("base64url")}`;
};

/** The ticket of a link, or null when it is forged, damaged or expired. */
const readTicket = (secret: string, token: string): Ticket | null => {
  const [body = "", signature = ""] = token.split(".");
  const given = Buffer.from(signature, "base64url");
  const expected = signatureOf(secret, body);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const ticket = ticketSchema.parse(JSON.parse(Buffer.from(body, "base64url").toString()));
  return ticket.exp > Date.now() ? ticket : null;
};

/** The type by the file's first bytes; the name and the Content-Type header prove nothing. No SVG: it can carry scripts. */
const imageTypeOf = (data: Buffer) => {
  if (data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")))
    return { ext: "png", mimetype: "image/png" };
  if (data.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex")))
    return { ext: "jpg", mimetype: "image/jpeg" };
  if (data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP")
    return { ext: "webp", mimetype: "image/webp" };
  return null;
};

/** The request body, or null as soon as it exceeds the limit (Content-Length can be missing or wrong). */
const readBody = async (body: ReadableStream<Uint8Array> | null | undefined) => {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of body ?? []) {
    size += chunk.length;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};

const filenameTaken = async (req: PayloadRequest, filename: string) =>
  (await req.payload.count({ collection: "media", where: { filename: { equals: filename } } }))
    .totalDocs > 0;
const taken = (filename: string) => `Es gibt schon ein Medium mit dem Namen ${filename}`;

const refuse = (status: number, error: string) => Response.json({ ok: false, error }, { status });

/**
 * Takes the file for a link from `createMediaUpload`: `curl -T <file> "<url>"`. A tool argument would send the bytes
 * through the model. The signed link is the login; the taken filename is what makes it work only once.
 */
export const mediaUploadEndpoint: Endpoint = {
  path: UPLOAD_PATH,
  method: "put",
  handler: async (req) => {
    if (process.env.MCP_DISABLED === "true") return refuse(404, "nicht gefunden");
    const ticket = readTicket(req.payload.secret, req.searchParams.get("token") ?? "");
    if (!ticket) return refuse(401, "Link ungültig oder abgelaufen");
    const { filename } = ticket;
    try {
      const user = await req.payload
        .findByID({ collection: "users", id: ticket.user, depth: 0 })
        .catch(orNull);
      if (!user) return refuse(401, "Link ungültig oder abgelaufen");
      if (await filenameTaken(req, filename)) return refuse(409, taken(filename));
      const data = await readBody(req.body);
      if (!data) return refuse(413, `Datei größer als ${MAX_MB} MB`);
      const type = imageTypeOf(data);
      if (!type || !filename.endsWith(`.${type.ext}`))
        return refuse(415, "Inhalt passt nicht zum Dateinamen (erlaubt: PNG, JPEG, WebP)");
      const doc = await req.payload.create({
        collection: "media",
        data: { alt: ticket.alt, caption: ticket.caption },
        file: { data, mimetype: type.mimetype, name: filename, size: data.length },
        overrideAccess: false,
        req: await createLocalReq({ user: { ...user, collection: "users" } }, req.payload),
      });
      req.payload.logger.info(
        `[mcp] mediaUpload user=${ticket.user} id=${doc.id} bytes=${data.length}`,
      );
      return Response.json(
        { ok: true, id: doc.id, filename: doc.filename, width: doc.width, height: doc.height },
        { status: 201 },
      );
    } catch (error) {
      const { message, system } = describeError(req, `mediaUpload ${filename}`, error);
      return refuse(system ? 500 : 400, message);
    }
  },
};

export const createMediaUploadTool = {
  name: "createMediaUpload",
  description: `Bilder hochladen, bis zu 50 auf einmal. files = [{ filename, alt, caption? }]: filename klein, a-z, 0-9, Bindestrich, Endung .png, .jpg oder .webp; alt beschreibt das Bild. Antwort: pro Datei ein Link (${LINK_MINUTES} Minuten gültig, einmal nutzbar). Danach jede Datei selbst hochladen: curl -T <datei> "<url>" (höchstens ${MAX_MB} MB), die Antwort nennt die Medien-id. Ein vergebener Dateiname wird abgelehnt, nichts wird überschrieben. Das Bild ist danach unter seiner Adresse öffentlich abrufbar, aber nirgends eingebunden: an Wörter mit updateWordsBulk (append.images), in Artikel mit addPostImages. Bei Zeichnungen gehört „Illustration: …“ in caption, sonst schreibt die Wortseite „Foto:“ davor.`,
  parameters: uploadParams,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { files } = z.object(uploadParams).parse(args);
    if (!req.user) throw new APIError("Nicht angemeldet.", 401);
    const user = Number(req.user.id);
    const base = `${req.payload.config.serverURL || new URL(req.url!).origin}/api${UPLOAD_PATH}`;
    const exp = Date.now() + LINK_MINUTES * 60_000;
    const results = await Promise.all(
      files.map(async (file) =>
        (await filenameTaken(req, file.filename))
          ? { filename: file.filename, ok: false, error: taken(file.filename) }
          : {
              filename: file.filename,
              ok: true,
              url: `${base}?token=${signTicket(req.payload.secret, { ...file, exp, user })}`,
            },
      ),
    );
    req.payload.logger.info(`[mcp] createMediaUpload user=${user} files=${files.length}`);
    return textResult(
      { results },
      results.every((r) => !r.ok),
    );
  },
};

const textParams = {
  updates: z
    .array(
      z.strictObject({
        id,
        alt: alt.optional(),
        caption: caption.nullable().optional(),
        description: z.string().trim().min(1).max(2000).nullable().optional(),
      }),
    )
    .min(1)
    .max(50),
};
type TextUpdate = z.infer<(typeof textParams)["updates"]>[number];

/** Media have no drafts, so the new texts are live at once. */
const updateMediaTexts = (req: PayloadRequest, updates: TextUpdate[]) =>
  forEachItem<TextUpdate, DocResult>(
    req,
    "updateMediaTexts",
    updates,
    (u) => `id=${u.id}`,
    async (local, { id: mediaId, description, ...texts }) => {
      const data = {
        ...texts,
        ...(description !== undefined && {
          description: description === null ? null : textToLexical(description),
        }),
      };
      if (Object.keys(data).length === 0)
        throw new APIError("alt, caption oder description angeben", 400);
      await local.payload.update({
        collection: "media",
        id: mediaId,
        data: data as never,
        depth: 0,
        overrideAccess: false,
        req: local,
      });
      return { id: mediaId, ok: true, status: "live", url: null };
    },
    (u, error) => ({ id: u.id, ok: false, error }),
  );

export const updateMediaTextsTool = {
  name: "updateMediaTexts",
  description:
    "Texte von bis zu 50 Medien ändern, SOFORT LIVE (Medien haben keinen Entwurf): vorher die Liste zeigen und freigeben lassen. updates = [{ id, alt?, caption?, description? }]; nicht genannte Felder bleiben, null leert caption bzw. description. description ist Klartext (Leerzeile = neuer Absatz, vorhandene Links und Formatierung gehen verloren) und steht auf der Wortseite als Bildnachweis, sonst caption. Datei und Dateiname lassen sich nicht ändern. Ein Ergebnis pro Medium.",
  parameters: textParams,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { updates } = z.object(textParams).parse(args);
    return batchResult(
      req,
      "updateMediaTexts media",
      await updateMediaTexts(req, updates),
      (r) => r.id,
    );
  },
};
