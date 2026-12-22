import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { PayloadRequest } from "payload";

/** The database handle for raw SQL inside the request's transaction, or the plain connection when it has none. */
export const requestDb = async (req: PayloadRequest) => {
  const db = req.payload.db as unknown as PostgresAdapter;
  const session = req.transactionID ? db.sessions?.[await req.transactionID]?.db : undefined;
  return session ?? db.drizzle;
};
