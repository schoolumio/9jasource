// Removes ALL fictional sample data (demo manufacturers, products, demo accounts) and anything that references them.
// Real users/manufacturers are untouched. Requires CONFIRM=yes.
import postgres from "postgres";
const url = process.env.DATABASE_URL; if (!url) throw new Error("DATABASE_URL is not set");
if (process.env.CONFIRM !== "yes") { console.error("Refusing to run: set CONFIRM=yes"); process.exit(1); }
const sql = postgres(url, { max: 1, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : "require" });
(async () => {
  await sql.begin(async (t) => {
    const demoUsers = t`SELECT id FROM users WHERE email LIKE '%@demo.9jasource.test'`;
    const demoMfrs = t`SELECT id FROM manufacturers WHERE is_demo`;
    await t`DELETE FROM disputes WHERE order_id IN (SELECT id FROM orders WHERE buyer_id IN (${demoUsers}) OR manufacturer_id IN (${demoMfrs}))`;
    await t`DELETE FROM order_events WHERE order_id IN (SELECT id FROM orders WHERE buyer_id IN (${demoUsers}) OR manufacturer_id IN (${demoMfrs}))`;
    await t`DELETE FROM orders WHERE buyer_id IN (${demoUsers}) OR manufacturer_id IN (${demoMfrs})`;
    await t`DELETE FROM quotes WHERE manufacturer_id IN (${demoMfrs}) OR rfq_id IN (SELECT id FROM rfqs WHERE buyer_id IN (${demoUsers}))`;
    await t`DELETE FROM rfqs WHERE buyer_id IN (${demoUsers}) OR target_manufacturer_id IN (${demoMfrs})`;
    await t`DELETE FROM audit_log WHERE actor_id IN (${demoUsers})`;
    await t`UPDATE verification_checks SET performed_by = NULL WHERE performed_by IN (${demoUsers})`;
    await t`DELETE FROM manufacturers WHERE is_demo`; // cascades products, price tiers, checks
    await t`DELETE FROM auth_attempts WHERE email LIKE '%@demo.9jasource.test'`;
    await t`DELETE FROM users WHERE email LIKE '%@demo.9jasource.test'`;
  });
  const [{ m }] = await sql`SELECT count(*)::int AS m FROM manufacturers`; const [{ u }] = await sql`SELECT count(*)::int AS u FROM users`;
  console.log(`Sample data removed. Remaining: ${m} manufacturers, ${u} users`); await sql.end();
})().catch((e) => { console.error(e); process.exit(1); });
