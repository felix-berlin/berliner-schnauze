import type { PayloadRequest, Where } from "payload";

import { sql } from "@payloadcms/db-postgres/drizzle";
import { APIError, commitTransaction, initTransaction, killTransaction } from "payload";
import { z } from "zod";

import type { Word } from "../payload-types";

import { stampCacheChange } from "../hooks/cacheStamp";
import { pingIndexNow } from "./indexNow";
import { type DocResult, forEachItem, NOT_FOUND, publishOne, trashOne } from "./mcpPublish";
import { textResult } from "./mcpResult";
import { type Row, rowKey } from "./mcpWords";
import { transactionDb } from "./requestDb";
import { docPath } from "./routes";

const id = z.number().int().positive();
const params = {
  merges: z
    .array(z.strictObject({ target: id, duplicates: z.array(id).min(1).max(10) }))
    .min(1)
    .max(50),
};
const schema = z.object(params).refine(
  ({ merges }) => {
    const ids = merges.flatMap((m) => [m.target, ...m.duplicates]);
    return new Set(ids).size === ids.length;
  },
  { message: "Jede Wort-id darf im ganzen Paket nur einmal vorkommen" },
);
type Merge = z.infer<(typeof params)["merges"]>[number];

const CREDITED = ["examples", "facts", "related"] as const;
type CreditedField = (typeof CREDITED)[number];

/** What a merge needs of a word; a draft may lack its required fields. */
type LinkedWord = Pick<Word, "_status" | "examples" | "facts" | "grammar" | "id" | "related">;

type Moved = Record<
  "comments" | "feedback" | "reports" | "statDays" | "references" | "redirects" | "trashed",
  number
>;
/** A credited row of a duplicate whose text is not on the target, so its credit is no longer shown. */
type LostCredit = { word: number; field: CreditedField; text: string };
type Merged = { moved: Moved; lostCredits: LostCredit[] };
type MergeResult =
  | ({ target: number; ok: true } & Merged)
  | { target: number; ok: false; error: string };

const refuse = (message: string) => new APIError(message, 400);
const orThrow = (result: DocResult) => {
  if (!result.ok) throw refuse(`Wort ${result.id}: ${result.error}`);
};
/** Says which document a validation error is about; the result itself only names the target. */
const naming = (what: string) => (error: unknown) => {
  throw error instanceof APIError && error.status < 500
    ? refuse(`${what}: ${error.message}`)
    : error;
};
const base = (local: PayloadRequest) =>
  ({ depth: 0, overrideAccess: false, pagination: false, req: local }) as const;

/**
 * Words whose `related` rows or diminutive point at a duplicate, in their latest version. One with unpublished draft
 * changes on top of a live page is refused: saving the new link would put those changes live unreviewed.
 */
const referencingWords = async (local: PayloadRequest, { target, duplicates }: Merge) => {
  const where: Where = {
    and: [
      { id: { not_in: [...duplicates, target] } },
      {
        or: [{ "related.word": { in: duplicates } }, { "grammar.diminutive": { in: duplicates } }],
      },
    ],
  };
  const [live, latest] = [
    await local.payload.find({ collection: "words", where, draft: false, ...base(local) }),
    await local.payload.find({ collection: "words", where, draft: true, ...base(local) }),
  ];
  const published = new Set(live.docs.filter((w) => w._status === "published").map((w) => w.id));
  const latestIds = new Set(latest.docs.map((w) => w.id));
  // Live link already removed in a draft (not in `latest`), or a draft on top of the live page.
  const candidates = latest.docs.filter((w) => w._status !== "published").map((w) => w.id);
  const { docs: alsoLive } = candidates.length
    ? await local.payload.find({
        collection: "words",
        where: { id: { in: candidates }, _status: { equals: "published" } },
        draft: false,
        ...base(local),
      })
    : { docs: [] };
  const pending = [
    ...[...published].filter((wordId) => !latestIds.has(wordId)),
    ...alsoLive.map((w) => w.id),
  ];
  if (pending.length)
    throw refuse(
      `Verweisende Wörter mit unveröffentlichten Änderungen, erst veröffentlichen: ${[...new Set(pending)].join(", ")}`,
    );
  return latest.docs;
};

/** Fills the empty fields of a kept row from another row that says the same. */
const fill = (kept: Row, other: Row, fields: readonly string[]) => {
  for (const field of fields) kept[field] ??= other[field];
};
const CREDIT_FIELDS = ["contributorName", "contributorSuggestion"] as const;

/** Copies the credits of the duplicates onto the target's rows with the same text, as a draft; lists the others. */
const carryCredits = async (local: PayloadRequest, main: LinkedWord, duplicates: Word[]) => {
  const data: Record<string, Row[]> = {};
  const lostCredits: LostCredit[] = [];
  for (const field of CREDITED) {
    const rows = ((main[field] ?? []) as Row[]).map((row) => Object.assign({}, row));
    for (const word of duplicates)
      for (const old of (word[field] ?? []) as Row[]) {
        if (!CREDIT_FIELDS.some((f) => old[f])) continue;
        const key = rowKey(field, old);
        const row = rows.find((r) => rowKey(field, r) === key);
        if (!row) lostCredits.push({ word: word.id, field, text: key.slice(0, 80) });
        else if (!CREDIT_FIELDS.some((f) => row[f])) {
          fill(row, old, CREDIT_FIELDS);
          data[field] = rows;
        }
      }
  }
  const changed = Object.keys(data).length > 0;
  if (changed)
    await local.payload.update({
      collection: "words",
      id: main.id,
      data,
      draft: true,
      overrideAccess: false,
      req: local,
    });
  return { changed, lostCredits };
};

/** The word's link fields with every duplicate replaced by the target; no row twice and none pointing at itself. */
const relink = (word: LinkedWord, { target, duplicates }: Merge) => {
  const swap = (ref: unknown) => (duplicates.includes(ref as number) ? target : ref);
  const related: NonNullable<Word["related"]> = [];
  for (const row of word.related ?? []) {
    const wordId = swap(row.word) as number | null;
    const kept = wordId === target ? related.find((r) => r.word === target) : undefined;
    if (kept) fill(kept, row, ["note", "relation", ...CREDIT_FIELDS]);
    else if (wordId !== word.id) related.push({ ...row, word: wordId });
  }
  const diminutive = swap(word.grammar?.diminutive);
  return {
    related,
    grammar: {
      ...word.grammar,
      diminutive: (diminutive === word.id ? null : diminutive) as number | null,
    },
  };
};

const linksTo = (word: LinkedWord, ids: number[]) =>
  ids.includes(word.grammar?.diminutive as number) ||
  (word.related ?? []).some((row) => ids.includes(row.word as number));

const updateReferences = async (local: PayloadRequest, merge: Merge, words: LinkedWord[]) => {
  const target = await local.payload.findByID({
    collection: "words",
    id: merge.target,
    draft: false,
    ...base(local),
  });
  const all = [...words, ...(linksTo(target, merge.duplicates) ? [target] : [])];
  for (const word of all) {
    const live = word._status === "published";
    // oxlint-disable-next-line no-await-in-loop -- one shared transaction
    await local.payload
      .update({
        collection: "words",
        id: word.id,
        data: { ...relink(word, merge), ...(live && { _status: "published" as const }) },
        draft: !live,
        overrideAccess: false,
        req: local,
      })
      .catch(naming(`Wort ${word.id}`));
  }
  return all.length;
};

/** The start page's try words. If they hold a duplicate, a pending draft is refused: it would go live with the change. */
const updateHome = async (local: PayloadRequest, { target, duplicates }: Merge) => {
  const read = (draft: boolean) =>
    local.payload.findGlobal({ slug: "home", depth: 0, draft, overrideAccess: false, req: local });
  const latest = await read(true);
  const uses = (home: typeof latest) =>
    (home.tryWords ?? []).some((w) => duplicates.includes(w as number));
  if (!uses(latest) && !uses(await read(false))) return 0;
  if (latest._status !== "published")
    throw refuse("Die Startseite hat unveröffentlichte Änderungen, erst veröffentlichen");
  const tryWords = [
    ...new Set(
      (latest.tryWords ?? []).map((w) =>
        duplicates.includes(w as number) ? target : (w as number),
      ),
    ),
  ];
  await local.payload
    .updateGlobal({
      slug: "home",
      data: { ...latest, tryWords, _status: "published" } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    })
    .catch(naming("Startseite"));
  return 1;
};

/**
 * Moves what visitors left on the duplicates. Raw SQL: one statement per table, and the hooks would refuse locked
 * suggestions and a second featured Jeschichte. No hook runs, so the caller stamps the cache. The feedback's visitor
 * hash is made per word, so it means nothing on the target.
 */
const moveVisitorData = async (local: PayloadRequest, { target, duplicates }: Merge) => {
  const db = await transactionDb(local);
  const from = sql.join(
    duplicates.map((d) => sql`${d}`),
    sql`, `,
  );
  // At most one published featured Jeschichte per word: the target's own, else the oldest of the duplicates.
  await db.execute(sql`
    update comments set featured = false
    where word_id in (${from}) and featured and id is distinct from (
      select min(id) from comments
      where word_id in (${from}) and featured and status = 'published' and not exists (
        select 1 from comments where word_id = ${target} and featured and status = 'published'
      )
    )`);
  const count = async (query: ReturnType<typeof sql>) => (await db.execute(query)).rowCount ?? 0;
  const comments = await count(
    sql`update comments set word_id = ${target} where word_id in (${from})`,
  );
  const feedback = await count(
    sql`update word_feedback set word_id = ${target}, visitor = null where word_id in (${from})`,
  );
  const reports = await count(
    sql`update reports set word_id = ${target} where word_id in (${from})`,
  );
  const suggestions = await count(
    sql`update suggestions set target_word_id = ${target} where target_word_id in (${from})`,
  );
  // Delete and add in one statement, so a view counted meanwhile is not lost.
  const statDays = await count(sql`
    with gone as (delete from word_stats where word_id in (${from}) returning *)
    insert into word_stats (word_id, day, views, audio, shares, clicks)
    select ${target}::int, day, sum(views), sum(audio), sum(shares), sum(clicks) from gone group by day
    on conflict (word_id, day) do update set
      views = word_stats.views + excluded.views,
      audio = word_stats.audio + excluded.audio,
      shares = word_stats.shares + excluded.shares,
      clicks = word_stats.clicks + excluded.clicks`);
  return { comments, feedback, reports, suggestions, statDays };
};

/** Redirects to a duplicate or from its path go to the target; a path without one gets one (it only acts on a 404). */
const updateRedirects = async (
  local: PayloadRequest,
  { target, duplicates }: Merge,
  words: Word[],
) => {
  const paths = words.filter((w) => w.slug).map((w) => docPath("words", w.slug!));
  const { docs } = await local.payload.find({
    collection: "redirects",
    where: {
      or: [
        {
          and: [
            { "to.reference.relationTo": { equals: "words" } },
            { "to.reference.value": { in: duplicates } },
          ],
        },
        { from: { in: paths } },
      ],
    },
    ...base(local),
  });
  const to = {
    type: "reference" as const,
    reference: { relationTo: "words" as const, value: target },
  };
  const stale = docs.filter(
    (r) => r.to?.reference?.relationTo !== "words" || r.to.reference.value !== target,
  );
  const missing = paths.filter((path) => !docs.some((r) => r.from === path));
  for (const redirect of stale)
    // oxlint-disable-next-line no-await-in-loop -- one shared transaction
    await local.payload.update({
      collection: "redirects",
      id: redirect.id,
      data: { to, type: "301" },
      overrideAccess: false,
      req: local,
    });
  for (const from of missing)
    // oxlint-disable-next-line no-await-in-loop -- one shared transaction
    await local.payload.create({
      collection: "redirects",
      data: { from, to, type: "301" },
      overrideAccess: false,
      req: local,
    });
  return stale.length + missing.length;
};

/** Like `lockWord` in `adoptSuggestion.ts`: an accepted suggestion or a second merge of the same words waits here. */
const lockWords = async (local: PayloadRequest, ids: number[]) => {
  if (!ids.length) return;
  const list = sql.join(
    ids.map((i) => sql`${i}`),
    sql`, `,
  );
  await (
    await transactionDb(local)
  ).execute(sql`select id from words where id in (${list}) order by id for no key update`);
};

const mergeOne = async (local: PayloadRequest, merge: Merge): Promise<Merged> => {
  const { target, duplicates } = merge;
  const ids = [target, ...duplicates];
  await lockWords(local, ids);
  // `find`, not `findByID`: a thrown NotFound would roll the transaction back underneath the caller.
  const { docs } = await local.payload.find({
    collection: "words",
    where: { id: { in: ids } },
    draft: true,
    trash: true,
    ...base(local),
  });
  const main = docs.find((w) => w.id === target);
  if (!main || main.deletedAt) throw refuse(`Hauptwort ${NOT_FOUND}`);
  const gone = duplicates.filter((d) => !docs.some((w) => w.id === d));
  if (gone.length) throw refuse(`Dubletten nicht gefunden: ${gone.join(", ")}`);
  const { docs: stored } = await local.payload.find({
    collection: "words",
    where: { id: { in: duplicates } },
    draft: false,
    trash: true,
    ...base(local),
  });

  await lockWords(
    local,
    (await referencingWords(local, merge)).map((w) => w.id),
  );
  // Read again under the lock: their link lists are written back as a whole.
  const references = await referencingWords(local, merge);
  const { changed, lostCredits } = await carryCredits(local, main, stored);
  if (changed || main._status !== "published") orThrow(await publishOne(local, "words", target));
  const linked = await updateReferences(local, merge, references);
  const home = await updateHome(local, merge);
  const { suggestions, ...moved } = await moveVisitorData(local, merge);
  const redirects = await updateRedirects(local, merge, stored);
  // Last: trashing marks the request so that later saves keep their old "content changed" date.
  const live = stored.filter((w) => !w.deletedAt);
  for (const word of live)
    // oxlint-disable-next-line no-await-in-loop -- one shared transaction
    orThrow(await trashOne(local, "words", word.id).catch(naming(`Wort ${word.id}`)));
  // The trash hook does not ping: these addresses now answer with a 301.
  pingIndexNow(
    live.flatMap((w) => (w._status === "published" && w.slug ? [docPath("words", w.slug)] : [])),
    (message) => local.payload.logger.warn(message),
  );
  if (moved.comments) await stampCacheChange(local);
  return {
    moved: {
      ...moved,
      references: linked + home + suggestions,
      redirects,
      trashed: live.length,
    },
    lostCredits,
  };
};

/** Merges duplicates into their target, live. Each merge is one transaction: all of it or nothing. */
export const mergeWords = (req: PayloadRequest, merges: Merge[]) =>
  forEachItem<Merge, MergeResult>(
    req,
    "mergeWords",
    merges,
    (m) => `target=${m.target}`,
    async (local, merge) => {
      await initTransaction(local);
      try {
        const merged = await mergeOne(local, merge);
        // Payload swallows some errors (cleaning up old versions). Postgres then turns COMMIT into a silent rollback,
        // but refuses this query.
        await (await transactionDb(local)).execute(sql`select 1`);
        await commitTransaction(local);
        return { target: merge.target, ok: true, ...merged };
      } catch (error) {
        await killTransaction(local);
        throw error;
      }
    },
    (m, error) => ({ target: m.target, ok: false, error }),
  );

export const mergeWordsTool = {
  name: "mergeWords",
  description:
    "Legt Dubletten live zu einem Wort zusammen, bis zu 50 Gruppen: merges = [{ target, duplicates: [ids] }]. Vorher den zusammengeführten Inhalt als Entwurf ins Hauptwort schreiben (updateWordsBulk): Texte werden hier nicht kombiniert, Namensnennungen der Dubletten gehen auf gleiche Texte im Hauptwort über (lostCredits nennt die ohne gleichen Text: dem Owner melden). Jede Wort-id darf im ganzen Aufruf nur einmal vorkommen, sonst wird der ganze Aufruf abgelehnt. Eine Gruppe wird abgelehnt, wenn ein veröffentlichtes Wort, das auf eine Dublette verweist, oder die Startseite, wenn sie eine zeigt, unveröffentlichte Änderungen hat. Je Gruppe, alles oder nichts: veröffentlicht den neuesten Entwurf des Hauptworts, hängt Jeschichten, Bewertungen, Meldungen, Tagesstatistik und Verweise (verwandte Wörter, Verkleinerungsform, Startseite, Vorschläge zum Wort) um, leitet die alten Adressen weiter (auch vorhandene Weiterleitungen) und legt die Dubletten in den Papierkorb. Dubletten im Papierkorb sind erlaubt (holt ihre Daten nach). restoreDocs bringt nur das Wort zurück, nicht die umgehängten Daten. Nur nach ausdrücklicher Freigabe genau dieser Gruppen durch den Owner.",
  parameters: params,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { merges } = schema.parse(args);
    const results = await mergeWords(req, merges);
    const targets = (ok: boolean) => results.filter((r) => r.ok === ok).map((r) => r.target);
    const [ok, failed] = [targets(true), targets(false)];
    req.payload.logger.info(
      `[mcp] mergeWords words user=${String(req.user?.id)} ok=[${ok.join(",")}] failed=[${failed.join(",")}]`,
    );
    return textResult(
      { ok: ok.length, failed: failed.length, results },
      failed.length === results.length,
    );
  },
};
