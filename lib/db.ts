import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const g = globalThis as unknown as { __sql?: ReturnType<typeof postgres> };
// Serverless-friendly: small pool, no prepared statements (works with pooled/PgBouncer URLs such as Neon's).
const sql = g.__sql ?? postgres(url, { max: 5, prepare: false, idle_timeout: 20, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : "require" });
if (process.env.NODE_ENV !== "production") g.__sql = sql;
export const db = drizzle(sql, { schema });
export { sql };
