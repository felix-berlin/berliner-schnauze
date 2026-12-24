import * as z from "zod/mini";

/** The id of a database row: a larger number passes as an integer but breaks the query (Postgres `integer`). */
export const rowId = z.int().check(z.positive(), z.maximum(2_147_483_647));
