import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { BasePayload, PayloadRequest } from "payload";

import { sql } from "@payloadcms/db-postgres/drizzle";

/** Ids as the inside of an SQL `in (…)`. */
export const inList = (ids: number[]) =>
  sql.join(
    ids.map((id) => sql`${id}`),
    sql`, `,
  );

/** Rows of a raw SQL read outside any transaction. It bypasses access and hooks: filter published words yourself. */
export const queryRows = async <R>(payload: BasePayload, query: ReturnType<typeof sql>) =>
  (await (payload.db as unknown as PostgresAdapter).drizzle.execute(query)).rows as R[];

const sessionDb = async (req: PayloadRequest) => {
  const db = req.payload.db as unknown as PostgresAdapter;
  return req.transactionID ? db.sessions?.[await req.transactionID]?.db : undefined;
};

/** The database handle for raw SQL inside the request's transaction, or the plain connection when it has none. */
export const requestDb = async (req: PayloadRequest) =>
  (await sessionDb(req)) ?? (req.payload.db as unknown as PostgresAdapter).drizzle;

/** Like `requestDb`, for writes that must not run on their own: Payload drops the transaction when an operation fails. */
export const transactionDb = async (req: PayloadRequest) => {
  const db = await sessionDb(req);
  if (!db) throw new Error("transaction missing or already rolled back");
  return db;
};
