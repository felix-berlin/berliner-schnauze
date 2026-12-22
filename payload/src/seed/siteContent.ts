import type { Payload, PayloadRequest } from "payload";

import { sql } from "@payloadcms/db-postgres";

import { ANKI_FAQS, ANKI_FULL_FEATURES, ANKI_LITE_FEATURES } from "../lib/ankiPage";
import { htmlToLexical } from "../lib/htmlToLexical";

/** What /anki, the home page and /spenden showed while these texts lived in the Astro pages. */
export const ANKI_CONTENT = {
  steps: [
    {
      title: "Karte sehen",
      text: "Anki zeigt Dir ein Berliner Wort. Du überlegst kurz: Wat heißt ditt nochmal?",
    },
    {
      title: "Aufdecken",
      text: "Du drehst die Karte um und siehst Bedeutung und Beispielsatz. Jetzt weißte, ob Du richtig lagst.",
    },
    {
      title: "Ehrlich bewerten",
      text: "Nochmal, Schwer, Gut oder Einfach. Danach entscheidet Anki, wann die Karte wiederkommt.",
    },
  ],
  liteFeatures: ANKI_LITE_FEATURES,
  fullFeatures: ANKI_FULL_FEATURES,
  faqs: ANKI_FAQS,
};

/** Fact texts as HTML; stored as rich text. */
export const HOME_FACTS = [
  {
    headline: "Häufig kürzer als Hochdeutsch",
    html: 'Wir Berliner halten uns kurz, einfache Vokale sprechen wa meist verkürzt aus. Aus "mal" wird z.B. "ma".',
  },
  {
    headline: "Wie verbreitet ist Berlinisch?",
    html: "Dialekt sprechen in Berlin bei weitem nicht alle. Laut <a href='https://de.statista.com/statistik/daten/studie/1116703/umfrage/verbreitung-berliner-dialekt/'>dieser Umfrage</a> sprechen bis zu <strong>62%</strong> der Berliner im heimischen Dialekt.",
  },
  {
    headline: "Ausgetauschte Wortendungen",
    html: "Wortendungen auf <strong>'-er'</strong> werden von uns konsequent durch <strong>'a'</strong> ausgetauscht: 'seiner' -> 'seina', 'Alter' -> 'Alta'",
  },
  {
    headline: "Viele Bezeichnungen für ein und das Selbe",
    html: "Der Berliner Metrolekt wird häufig auch als <strong>Berlinisch</strong>, <strong>Berliner Jargon</strong>, <strong>Berlinerisch</strong> oder <strong>Berliner Mundart</strong> bezeichnet.",
  },
  {
    headline: "Ist Berlinerisch ein Dialekt?",
    html: "Sprachwissenschaftlich gesehen ist Berlinerisch <strong>kein Dialekt</strong>, sondern ein <strong><a href='https://www.wikiwand.com/de/Metrolekt'>Metrolekt</a></strong>. Eine in großstädtischen Zentren entstehende Stadtsprache.",
  },
];

export const DONATION_HIGHLIGHTS = ["Keene Werbung", "Keene Tracker", "Open Source"];

/** Fills the anki and home globals and the donation highlights with the texts above. */
export async function seedSiteContent(
  payload: Payload,
  _req: Partial<PayloadRequest> | undefined,
  // The migration's own handle (its transaction sees the tables it just created).
  db: { execute: (query: ReturnType<typeof sql>) => Promise<unknown> },
): Promise<void> {
  const facts = [];
  for (const { headline, html } of HOME_FACTS) {
    // oxlint-disable-next-line no-await-in-loop -- five short facts
    facts.push({ headline, text: await htmlToLexical(`<p>${html}</p>`, payload.config) });
  }
  // Raw SQL, not the Local API: this runs inside an old migration, and the Local API reads every column and table of
  // the current config, including those later migrations add (columns, `_status`, the `_<global>_v` drafts tables), so
  // a fresh database would fail here. Only when no row exists yet: a restored dump or a repeated run must not create a
  // second singleton.
  if (!(await hasRow(db, "anki"))) await insertAnki(db);
  if (!(await hasRow(db, "home"))) await insertHome(db, facts);
  await insertDonationHighlights(db);
}

type Db = { execute: (query: ReturnType<typeof sql>) => Promise<unknown> };

const hasRow = async (db: Db, table: "anki" | "home") =>
  (
    (await db.execute(sql`SELECT "id" FROM ${sql.identifier(table)} LIMIT 1`)) as {
      rows: unknown[];
    }
  ).rows.length > 0;

async function insertAnki(db: Db): Promise<void> {
  const { rows } = (await db.execute(
    sql`INSERT INTO "anki" ("updated_at", "created_at") VALUES (now(), now()) RETURNING "id"`,
  )) as { rows: { id: number }[] };
  const ankiId = rows[0]?.id;
  if (ankiId === undefined) throw new Error("seedSiteContent: the anki insert returned no id");
  const { steps, liteFeatures, fullFeatures, faqs } = ANKI_CONTENT;
  const inserts = [
    ...steps.map(
      (r, i) =>
        sql`INSERT INTO "anki_steps" ("_order", "_parent_id", "id", "title", "text") VALUES (${i + 1}, ${ankiId}, ${crypto.randomUUID()}, ${r.title}, ${r.text})`,
    ),
    ...liteFeatures.map(
      (r, i) =>
        sql`INSERT INTO "anki_lite_features" ("_order", "_parent_id", "id", "text") VALUES (${i + 1}, ${ankiId}, ${crypto.randomUUID()}, ${r.text})`,
    ),
    ...fullFeatures.map(
      (r, i) =>
        sql`INSERT INTO "anki_full_features" ("_order", "_parent_id", "id", "text") VALUES (${i + 1}, ${ankiId}, ${crypto.randomUUID()}, ${r.text})`,
    ),
    ...faqs.map(
      (r, i) =>
        sql`INSERT INTO "anki_faqs" ("_order", "_parent_id", "id", "question", "answer") VALUES (${i + 1}, ${ankiId}, ${crypto.randomUUID()}, ${r.question}, ${r.answer})`,
    ),
  ];
  // oxlint-disable-next-line no-await-in-loop -- a few dozen rows, in order
  for (const q of inserts) await db.execute(q);
}

/** The `company` row may already exist (platforms, wallets); the highlights are its `company_texts` rows. */
async function insertDonationHighlights(db: Db): Promise<void> {
  const existing = (await db.execute(sql`SELECT "id" FROM "company" LIMIT 1`)) as {
    rows: { id: number }[];
  };
  const companyId =
    existing.rows[0]?.id ??
    (
      (await db.execute(
        sql`INSERT INTO "company" ("updated_at", "created_at") VALUES (now(), now()) RETURNING "id"`,
      )) as { rows: { id: number }[] }
    ).rows[0]?.id;
  if (companyId === undefined) throw new Error("seedSiteContent: no company row");
  const has = (await db.execute(
    sql`SELECT 1 FROM "company_texts" WHERE "parent_id" = ${companyId} AND "path" = 'donationHighlights' LIMIT 1`,
  )) as { rows: unknown[] };
  if (has.rows.length) return;
  for (const [i, text] of DONATION_HIGHLIGHTS.entries())
    // oxlint-disable-next-line no-await-in-loop -- three rows
    await db.execute(
      sql`INSERT INTO "company_texts" ("order", "parent_id", "path", "text") VALUES (${i + 1}, ${companyId}, 'donationHighlights', ${text})`,
    );
}

async function insertHome(db: Db, facts: { headline: string; text: unknown }[]): Promise<void> {
  const { rows } = (await db.execute(
    sql`INSERT INTO "home" ("updated_at", "created_at") VALUES (now(), now()) RETURNING "id"`,
  )) as { rows: { id: number }[] };
  const homeId = rows[0]?.id;
  if (homeId === undefined) throw new Error("seedSiteContent: the home insert returned no id");
  for (const [i, fact] of facts.entries()) {
    // oxlint-disable-next-line no-await-in-loop -- five rows
    await db.execute(
      sql`INSERT INTO "home_facts" ("_order", "_parent_id", "id", "headline", "text") VALUES (${i + 1}, ${homeId}, ${crypto.randomUUID()}, ${fact.headline}, ${JSON.stringify(fact.text)}::jsonb)`,
    );
  }
}
