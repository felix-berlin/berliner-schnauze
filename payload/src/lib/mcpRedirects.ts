import type { PayloadRequest } from "payload";

import { APIError } from "payload";
import { z } from "zod";

import type { Redirect } from "../payload-types";

import { INTERNAL_PATH } from "../hooks/mcpRedirectGuard";
import { idOf } from "./comments";
import { forEachItem } from "./mcpPublish";
import { textResult } from "./mcpResult";
import { type RoutedCollection, ROUTES } from "./routes";

const params = {
  redirects: z
    .array(
      z.strictObject({
        from: z.string().trim().min(2).max(500),
        to: z.union([
          z.strictObject({
            collection: z.enum(Object.keys(ROUTES) as [RoutedCollection, ...RoutedCollection[]]),
            id: z.number().int().positive(),
          }),
          z.strictObject({ url: z.string().min(1).max(500) }),
        ]),
      }),
    )
    .min(1)
    .max(100),
};
type Item = z.infer<(typeof params)["redirects"]>[number];

type RedirectResult =
  | { from: string; id: number; ok: true; status: "created" | "exists" }
  | { from: string; ok: false; error: string };

/** Compares targets, whatever extra keys the stored one carries. */
const targetKey = (to: Redirect["to"]): string => {
  if (to?.type === "custom") return to.url ?? "";
  const ref = to?.reference;
  return ref ? `${ref.relationTo} ${idOf(ref.value)}` : "";
};

/** Creates 301s, live at once. An old path that already has a redirect is never changed, only reported. */
export const createRedirectsBulk = (req: PayloadRequest, items: Item[]) =>
  forEachItem<Item, RedirectResult>(
    req,
    "createRedirectsBulk",
    items,
    (item) => `from=${JSON.stringify(item.from)}`,
    async (local, item) => {
      // Keeps `mcpRedirectGuard` in charge of the target: never another host.
      local.payloadAPI = "MCP";
      const from = item.from.replace(/\/+$/, "");
      if (!INTERNAL_PATH.test(from) || /[?#]/.test(from))
        throw new APIError('from muss ein Pfad dieser Seite sein, z. B. "/wort/alt".', 400);
      const target = item.to;
      let to: Redirect["to"];
      if ("url" in target) to = { type: "custom", url: target.url };
      else {
        const { totalDocs } = await local.payload.count({
          collection: target.collection,
          where: { id: { equals: target.id }, _status: { equals: "published" } },
          overrideAccess: false,
          req: local,
        });
        if (!totalDocs) throw new APIError("Ziel nicht gefunden oder nicht veröffentlicht", 400);
        to = {
          type: "reference",
          reference: { relationTo: target.collection, value: target.id },
        } as Redirect["to"];
      }
      const { docs } = await local.payload.find({
        collection: "redirects",
        where: { from: { equals: from } },
        depth: 0,
        limit: 1,
        overrideAccess: false,
        req: local,
      });
      if (docs[0]) {
        if (docs[0].type === "301" && targetKey(docs[0].to) === targetKey(to))
          return { from: item.from, id: docs[0].id, ok: true, status: "exists" };
        throw new APIError(
          `Weiterleitung ${docs[0].id} für diesen Pfad gibt es schon (${docs[0].type}), Ziel: ${targetKey(docs[0].to)}`,
          400,
        );
      }
      const { id } = await local.payload.create({
        collection: "redirects",
        data: { from, to, type: "301" },
        depth: 0,
        overrideAccess: false,
        req: local,
      });
      return { from: item.from, id, ok: true, status: "created" };
    },
    (item, error) => ({ from: item.from, ok: false, error }),
  );

export const createRedirectsBulkTool = {
  name: "createRedirectsBulk",
  description:
    'Legt bis zu 100 dauerhafte Weiterleitungen (301) auf einmal an, sofort live. redirects = [{ from: "/wort/alt", to: { collection: "words" | "posts" | "themen" | "pages", id } oder { url: "/interner/pfad" } }]. Ein Dokument als Ziel muss veröffentlicht sein. Ein Ergebnis pro Eintrag; ein Pfad mit gleicher Weiterleitung zählt als erledigt (status "exists"), mit anderem Ziel wird er abgelehnt. Greift nur bei einem 404. Nur nach ausdrücklicher Freigabe der Liste durch den Owner. Für Dubletten von Wörtern mergeWords nehmen, das legt sie selbst an.',
  parameters: params,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { redirects } = z.object(params).parse(args);
    const results = await createRedirectsBulk(req, redirects);
    const ok = results.filter((r) => r.ok).length;
    const failed = results.length - ok;
    const created = results.flatMap((r) => (r.ok && r.status === "created" ? [r.id] : []));
    req.payload.logger.info(
      `[mcp] createRedirectsBulk user=${String(req.user?.id)} created=[${created.join(",")}] ok=${ok} failed=${failed}`,
    );
    return textResult({ ok, failed, results }, failed === results.length);
  },
};
