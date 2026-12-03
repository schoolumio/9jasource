import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
const url = process.env.DATABASE_URL; if (!url) throw new Error("DATABASE_URL is not set");
const sql = postgres(url, { max: 1, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : "require" });
migrate(drizzle(sql), { migrationsFolder: "./drizzle" }).then(() => { console.log("Migrations applied"); return sql.end(); }).catch((e) => { console.error(e); process.exit(1); });
