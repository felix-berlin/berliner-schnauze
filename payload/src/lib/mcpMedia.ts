import type { Endpoint, PayloadRequest } from "payload";

import { createHmac, timingSafeEqual } from "node:crypto";
import { APIError, createLocalReq, FileUploadError } from "payload";
import { z } from "zod";

import { batchResult, describeError, forEachItem, orNull, type DocResult } from "./mcpPublish";
import { textResult } from "./mcpResult";
import { textToLexical } from "./suggestionEntry";

const UPLOAD_PATH = "/mcp-media";
const TICKET_HEADER = "X-Upload-Ticket";
const TICKET_MINUTES = 15;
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

/** The content of a ticket, or null when it is forged, damaged or expired. */
const readTicket = (secret: string, token: string): Ticket | null => {
  const [body = "", signature = ""] = token.split(".");
  const given = Buffer.from(signature, "base64url");
  const expected = signatureOf(secret, body);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const ticket = ticketSchema.parse(JSON.parse(Buffer.from(body, "base64url").toString()));
  return ticket.exp > Date.now() ? ticket : null;
};

const PNG_START = Buffer.from("89504e470d0a1a0a", "hex");
const PNG_END = Buffer.from("49454e44ae426082", "hex");
const JPEG_START = Buffer.from("ffd8ff", "hex");
const JPEG_END = Buffer.from("ffd9", "hex");

/**
 * The type by the file's own bytes; the name and the Content-Type header prove nothing. No SVG: it can carry scripts.
 * The end is checked too: Payload reads only the header, so a cut-off file would become a broken public image.
 */
const imageTypeOf = (data: Buffer) => {
  const framed = (start: Buffer, end: Buffer) =>
    data.subarray(0, start.length).equals(start) && data.subarray(-end.length).equals(end);
  if (framed(PNG_START, PNG_END)) return { ext: "png", mimetype: "image/png" };
  if (framed(JPEG_START, JPEG_END)) return { ext: "jpg", mimetype: "image/jpeg" };
  if (
    data.toString("latin1", 0, 4) === "RIFF" &&
    data.toString("latin1", 8, 12) === "WEBP" &&
    data.readUInt32LE(4) + 8 <= data.length
  )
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
const BAD_TICKET = "Ticket ungültig oder abgelaufen";

/** Names being uploaded right now: Payload would store a parallel upload of the same name as `x-1.png`. */
// shortcut: per process, move to a database lock when the cms runs in more than one container
const uploading = new Set<string>();

/**
 * Takes the file for a ticket from `createMediaUpload` (`curl -T`). A tool argument would send the bytes through the
 * model. The signed ticket is the login (a header, so it stays out of the access log); the taken filename is what makes
 * it work only once.
 */
export const mediaUploadEndpoint: Endpoint = {
  path: UPLOAD_PATH,
  method: "put",
  handler: async (req) => {
    if (process.env.MCP_DISABLED === "true") return refuse(404, "nicht gefunden");
    const ticket = readTicket(req.payload.secret, req.headers.get(TICKET_HEADER) ?? "");
    if (!ticket) return refuse(401, BAD_TICKET);
    const { filename } = ticket;
    if (uploading.has(filename)) return refuse(409, taken(filename));
    uploading.add(filename);
    try {
      const user = await req.payload
        .findByID({ collection: "users", id: ticket.user, depth: 0 })
        .catch(orNull);
      if (!user) return refuse(401, BAD_TICKET);
      if (await filenameTaken(req, filename)) return refuse(409, taken(filename));
      const data = await readBody(req.body);
      if (!data) return refuse(413, `Datei größer als ${MAX_MB} MB`);
      const type = imageTypeOf(data);
      if (!type || !filename.endsWith(`.${type.ext}`))
        return refuse(
          415,
          "Datei unvollständig oder Inhalt passt nicht zum Namen (erlaubt: PNG, JPEG, WebP)",
        );
      const doc = await req.payload.create({
        collection: "media",
        data: { alt: ticket.alt, caption: ticket.caption },
        file: { data, mimetype: type.mimetype, name: filename, size: data.length },
        overrideAccess: false,
        req: await createLocalReq({ user: { ...user, collection: "users" } }, req.payload),
      });
      // The name was free in the database but not on the disk (left over from a failed upload).
      if (doc.filename !== filename) {
        await req.payload.delete({ collection: "media", id: doc.id });
        return refuse(409, `${filename} liegt schon auf dem Server, anderen Namen nehmen`);
      }
      req.payload.logger.info(
        `[mcp] mediaUpload user=${ticket.user} id=${doc.id} bytes=${data.length}`,
      );
      return Response.json(
        { ok: true, id: doc.id, filename: doc.filename, width: doc.width, height: doc.height },
        { status: 201 },
      );
    } catch (error) {
      // Payload reports a full or read-only disk as a 400 of the caller.
      const cause = error instanceof FileUploadError ? new Error(error.message) : error;
      const { message, system } = describeError(req, `mediaUpload ${filename}`, cause);
      return refuse(system ? 500 : 400, message);
    } finally {
      uploading.delete(filename);
    }
  },
};

export const createMediaUploadTool = {
  name: "createMediaUpload",
  description: `Bilder hochladen, bis zu 50 auf einmal. files = [{ filename, alt, caption? }]: filename klein, a-z, 0-9, Bindestrich, Endung .png, .jpg oder .webp; alt beschreibt das Bild. Antwort: url und pro Datei ein ticket (${TICKET_MINUTES} Minuten gültig, einmal nutzbar). Danach jede Datei selbst hochladen: curl -T <datei> -H "${TICKET_HEADER}: <ticket>" "<url>" (höchstens ${MAX_MB} MB), die Antwort nennt die Medien-id. Ein vergebener Dateiname wird abgelehnt, nichts wird überschrieben. Das Bild ist danach unter seiner Adresse öffentlich abrufbar, aber nirgends eingebunden: an Wörter mit updateWordsBulk (append.images), in Artikel mit addPostImages. caption ist auf der Wortseite der Bildnachweis: bei Zeichnungen muss „Illustration: <Name>“ darin stehen (genau so geschrieben), sonst setzt die Seite „Foto: “ davor; ohne caption steht kein Nachweis da.`,
  parameters: uploadParams,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { files } = z.object(uploadParams).parse(args);
    if (!req.user) throw new APIError("Nicht angemeldet.", 401);
    const user = Number(req.user.id);
    const url = `${req.payload.config.serverURL || new URL(req.url!).origin}/api${UPLOAD_PATH}`;
    const exp = Date.now() + TICKET_MINUTES * 60_000;
    const results = await Promise.all(
      files.map(async (file) =>
        (await filenameTaken(req, file.filename))
          ? { filename: file.filename, ok: false, error: taken(file.filename) }
          : {
              filename: file.filename,
              ok: true,
              ticket: signTicket(req.payload.secret, { ...file, exp, user }),
            },
      ),
    );
    req.payload.logger.info(`[mcp] createMediaUpload user=${user} files=${files.length}`);
    return textResult(
      { url, results },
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
    "Texte von bis zu 50 Medien ändern, SOFORT LIVE (Medien haben keinen Entwurf): vorher die Liste zeigen und freigeben lassen. updates = [{ id, alt?, caption?, description? }]; nicht genannte Felder bleiben, null leert caption bzw. description. description ist Klartext (Leerzeile = neuer Absatz, vorhandene Links und Formatierung gehen verloren) und ist auf der Wortseite der Bildnachweis, ohne description ist es caption; bei Zeichnungen muss darin „Illustration: “ stehen, sonst setzt die Seite „Foto: “ davor. caption steht auch unter Bildern in Magazin und Changelog. Datei und Dateiname lassen sich nicht ändern. Ein Ergebnis pro Medium.",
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
