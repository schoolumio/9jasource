export const dynamic = "force-dynamic";
// Setup diagnostics. Reports only booleans/hints — never secrets or connection strings.
export async function GET() {
  const c = { databaseUrlSet: !!process.env.DATABASE_URL, authSecretOk: (process.env.AUTH_SECRET?.length ?? 0) >= 32, dbReachable: false, tablesCreated: false, sampleDataLoaded: false };
  let hint = "";
  if (!c.databaseUrlSet) hint = "DATABASE_URL is missing. Add it in Vercel → Settings → Environment Variables, then redeploy.";
  else {
    try {
      const { sql } = await import("@/lib/db");
      await sql`select 1`; c.dbReachable = true;
      const [t] = await sql`select to_regclass('public.manufacturers') as t`; c.tablesCreated = !!t.t;
      if (c.tablesCreated) { const [n] = await sql`select count(*)::int as n from manufacturers`; c.sampleDataLoaded = n.n > 0; }
      if (!c.tablesCreated) hint = "Database is reachable but empty. Run: npm run db:setup (see docs/05-deploy-vercel.md step 6).";
      else if (!c.sampleDataLoaded) hint = "Tables exist but there is no data. Run: npm run db:seed (demo) or add real manufacturers.";
    } catch { hint = "Cannot connect to the database. Check that DATABASE_URL is the pooled connection string and the database is active."; }
  }
  if (!c.authSecretOk) hint = (hint ? hint + " " : "") + "AUTH_SECRET must be set (32+ characters).";
  const ok = c.databaseUrlSet && c.authSecretOk && c.dbReachable && c.tablesCreated;
  return Response.json({ ok, ...c, hint: hint || "All good." }, { status: ok ? 200 : 503 });
}
