import "server-only";
import { and, desc, eq, ilike, inArray, or, sql as dsql, asc } from "drizzle-orm";
import { db } from "./db";
import { manufacturers, products, priceTiers, verificationChecks, rfqs, quotes, orders, orderEvents, disputes, users } from "./schema";
import { CHECKS, type CheckKey } from "./constants";

export type Mfr = typeof manufacturers.$inferSelect & { checks: Record<CheckKey, boolean>; level: number };
export type Tier = { minQty: number; unitPrice: number };
export type Prod = typeof products.$inferSelect & { tiers: Tier[]; mfr: Mfr };

export function levelOf(c: Record<string, boolean>) {
  if (!c.identity || !c.registration) return 0;
  if (!c.premises) return 1;
  if (!c.quality || !c.reference) return 2;
  return 3;
}
export const unitFor = (tiers: Tier[], q: number) => { let u: number | null = null; for (const t of tiers) if (q >= t.minQty) u = t.unitPrice; return u; };

async function attachChecks(rows: (typeof manufacturers.$inferSelect)[]): Promise<Mfr[]> {
  if (!rows.length) return [];
  const cs = await db.select().from(verificationChecks).where(inArray(verificationChecks.manufacturerId, rows.map((r) => r.id)));
  return rows.map((m) => {
    const checks = Object.fromEntries(CHECKS.map(([k]) => [k, false])) as Record<CheckKey, boolean>;
    cs.filter((c) => c.manufacturerId === m.id && c.passed).forEach((c) => { checks[c.checkType as CheckKey] = true; });
    return { ...m, checks, level: levelOf(checks) };
  });
}
export async function listManufacturers(f: { cat?: string; state?: string; city?: string } = {}) {
  const w = [f.state ? eq(manufacturers.state, f.state) : undefined, f.city ? eq(manufacturers.city, f.city) : undefined, f.cat ? dsql`${f.cat} = ANY(${manufacturers.categories})` : undefined].filter(Boolean);
  const rows = await db.select().from(manufacturers).where(w.length ? and(...w) : undefined).orderBy(desc(manufacturers.isDemo), asc(manufacturers.name));
  return attachChecks(rows);
}
export async function getManufacturer(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const [m] = await db.select().from(manufacturers).where(eq(manufacturers.id, id));
  return m ? (await attachChecks([m]))[0] : null;
}
export async function getManufacturerByOwner(ownerId: string) {
  const [m] = await db.select().from(manufacturers).where(eq(manufacturers.ownerId, ownerId));
  return m ? (await attachChecks([m]))[0] : null;
}
async function attachProducts(rows: (typeof products.$inferSelect)[]): Promise<Prod[]> {
  if (!rows.length) return [];
  const [tiers, ms] = await Promise.all([
    db.select().from(priceTiers).where(inArray(priceTiers.productId, rows.map((r) => r.id))).orderBy(asc(priceTiers.minQty)),
    db.select().from(manufacturers).where(inArray(manufacturers.id, [...new Set(rows.map((r) => r.manufacturerId))])).then(attachChecks),
  ]);
  return rows.map((p) => ({ ...p, tiers: tiers.filter((t) => t.productId === p.id), mfr: ms.find((m) => m.id === p.manufacturerId)! }));
}
const SYN: Record<string, string[]> = { shoes: ["footwear", "shoe", "loafer", "boot", "sandal", "slide"], shoe: ["footwear", "shoe", "loafer", "boot", "sandal", "slide"], bags: ["bag", "backpack", "duffel"], uniform: ["uniform"], leather: ["leather"] };
export async function listProducts(f: { q?: string; cat?: string; state?: string; minl?: number; sort?: string; limit?: number; cats?: string[] } = {}) {
  const kw = (f.q ?? "").trim().toLowerCase().slice(0, 80);
  const terms = kw ? SYN[kw] ?? [kw] : [];
  const like = (t: string) => { const p = `%${t.replace(/[%_\\]/g, "\\$&")}%`; return or(ilike(products.name, p), ilike(products.description, p), ilike(products.category, p), ilike(manufacturers.name, p)); };
  const w = [f.cat ? eq(products.category, f.cat) : undefined, f.cats ? inArray(products.category, f.cats) : undefined, f.state ? eq(manufacturers.state, f.state) : undefined, terms.length ? or(...terms.map(like)) : undefined].filter(Boolean);
  const rows = await db.select({ p: products }).from(products).innerJoin(manufacturers, eq(products.manufacturerId, manufacturers.id)).where(w.length ? and(...w) : undefined).orderBy(desc(products.createdAt)).limit(f.limit ?? 200);
  let list = await attachProducts(rows.map((r) => r.p));
  if (f.minl) list = list.filter((p) => p.mfr.level >= f.minl!);
  const low = (p: Prod) => p.tiers.at(-1)?.unitPrice ?? 0;
  if (f.sort === "low") list.sort((a, b) => low(a) - low(b));
  if (f.sort === "moq") list.sort((a, b) => a.moq - b.moq);
  return list;
}
export async function getProduct(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const [p] = await db.select().from(products).where(eq(products.id, id));
  return p ? (await attachProducts([p]))[0] : null;
}
export async function productsOf(mid: string) {
  return attachProducts(await db.select().from(products).where(eq(products.manufacturerId, mid)).orderBy(desc(products.createdAt)));
}
export async function categoryCounts() {
  const r = await db.select({ c: products.category, n: dsql<number>`count(*)::int` }).from(products).groupBy(products.category);
  return Object.fromEntries(r.map((x) => [x.c, x.n])) as Record<string, number>;
}
export async function mfrProductCounts() {
  const r = await db.select({ m: products.manufacturerId, n: dsql<number>`count(*)::int` }).from(products).groupBy(products.manufacturerId);
  return Object.fromEntries(r.map((x) => [x.m, x.n])) as Record<string, number>;
}

export async function rfqsForBuyer(buyerId: string) {
  const rs = await db.select().from(rfqs).where(eq(rfqs.buyerId, buyerId)).orderBy(desc(rfqs.createdAt));
  const qs = rs.length ? await db.select({ q: quotes, mname: manufacturers.name }).from(quotes).innerJoin(manufacturers, eq(quotes.manufacturerId, manufacturers.id)).where(inArray(quotes.rfqId, rs.map((r) => r.id))) : [];
  const tn = rs.length ? await db.select({ id: manufacturers.id, name: manufacturers.name }).from(manufacturers).where(inArray(manufacturers.id, rs.map((r) => r.targetManufacturerId).filter(Boolean) as string[])) : [];
  return rs.map((r) => ({ ...r, targetName: tn.find((t) => t.id === r.targetManufacturerId)?.name ?? null, quotes: qs.filter((x) => x.q.rfqId === r.id).map((x) => ({ ...x.q, mname: x.mname })) }));
}
export async function inboxFor(m: Mfr) {
  const open = await db.select().from(rfqs).where(and(eq(rfqs.status, "open"), or(eq(rfqs.targetManufacturerId, m.id), and(dsql`${rfqs.targetManufacturerId} IS NULL`, inArray(rfqs.category, m.categories))))).orderBy(desc(rfqs.createdAt));
  const mine = open.length ? await db.select().from(quotes).where(and(eq(quotes.manufacturerId, m.id), inArray(quotes.rfqId, open.map((r) => r.id)))) : [];
  return open.filter((r) => !r.preferredState || r.preferredState === m.state || r.targetManufacturerId === m.id).map((r) => ({ ...r, quoted: mine.some((q) => q.rfqId === r.id) }));
}
export type OrderView = typeof orders.$inferSelect & { mname: string; history: { createdAt: Date; message: string }[]; dispute: typeof disputes.$inferSelect | null };
export async function ordersWhere(cond: ReturnType<typeof eq>): Promise<OrderView[]> {
  const os = await db.select({ o: orders, mname: manufacturers.name }).from(orders).innerJoin(manufacturers, eq(orders.manufacturerId, manufacturers.id)).where(cond).orderBy(desc(orders.createdAt));
  if (!os.length) return [];
  const ids = os.map((x) => x.o.id);
  const [ev, ds] = await Promise.all([db.select().from(orderEvents).where(inArray(orderEvents.orderId, ids)).orderBy(asc(orderEvents.id)), db.select().from(disputes).where(inArray(disputes.orderId, ids))]);
  return os.map((x) => ({ ...x.o, mname: x.mname, history: ev.filter((e) => e.orderId === x.o.id), dispute: ds.find((d) => d.orderId === x.o.id) ?? null }));
}
export const ordersForBuyer = (id: string) => ordersWhere(eq(orders.buyerId, id));
export const ordersForMfr = (id: string) => ordersWhere(eq(orders.manufacturerId, id));
export const allOrders = () => ordersWhere(dsql`true` as unknown as ReturnType<typeof eq>);
export async function adminStats() {
  const [[m], [b], [r], [q], [qa]] = await Promise.all([
    db.select({ n: dsql<number>`count(*)::int` }).from(manufacturers), db.select({ n: dsql<number>`count(*)::int` }).from(users).where(eq(users.role, "buyer")),
    db.select({ n: dsql<number>`count(*)::int` }).from(rfqs), db.select({ n: dsql<number>`count(*)::int` }).from(quotes), db.select({ n: dsql<number>`count(*)::int` }).from(quotes).where(eq(quotes.status, "accepted")),
  ]);
  return { manufacturers: m.n, buyers: b.n, rfqs: r.n, quotes: q.n, accepted: qa.n };
}
