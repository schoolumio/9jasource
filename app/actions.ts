"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { and, eq, gt, sql as dsql } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { users, manufacturers, products, priceTiers, rfqs, quotes, orders, orderEvents, disputes, verificationChecks, authAttempts, auditLog } from "@/lib/schema";
import { createSession, destroySession, getUser, requireUser, homeFor, safeNext, type Role } from "@/lib/auth";
import { loginSchema, buyerSchema, makerSchema, rfqSchema, quoteSchema, productSchema, idSchema, reasonSchema, firstError } from "@/lib/validators";
import { normalisePhone, STAGES, CHECKS, DEMO_MODE, DEMO_DOMAIN } from "@/lib/constants";
import { getManufacturerByOwner, unitFor } from "@/lib/queries";

export type FormState = { error?: string } | null;
const fd = (f: FormData) => Object.fromEntries([...f.entries()].filter(([, v]) => typeof v === "string"));
const MAX_FAILS = 8;

export async function loginAction(_: FormState, f: FormData): Promise<FormState> {
  const p = loginSchema.safeParse(fd(f)); if (!p.success) return { error: firstError(p.error) };
  const since = new Date(Date.now() - 15 * 60_000);
  const [{ n }] = await db.select({ n: dsql<number>`count(*)::int` }).from(authAttempts).where(and(eq(authAttempts.email, p.data.email), eq(authAttempts.success, false), gt(authAttempts.createdAt, since)));
  if (n >= MAX_FAILS) return { error: "Too many failed attempts. Please wait 15 minutes and try again." };
  const [u] = await db.select().from(users).where(eq(users.email, p.data.email));
  const ok = u ? await bcrypt.compare(p.data.password, u.passwordHash) : await bcrypt.compare(p.data.password, "$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv"); 
  await db.insert(authAttempts).values({ email: p.data.email, success: !!(u && ok) });
  if (!u || !ok) return { error: "Incorrect email or password." };
  await createSession(u.id, u.role as Role);
  redirect(safeNext(String(f.get("next") ?? "")) ?? homeFor(u.role as Role));
}
export async function demoLoginAction(f: FormData) {
  if (!DEMO_MODE) throw new Error("Demo sign-in is disabled");
  const email = String(f.get("email") ?? "").toLowerCase();
  if (!email.endsWith(DEMO_DOMAIN)) throw new Error("Not a demo account");
  const [u] = await db.select().from(users).where(eq(users.email, email)); if (!u) throw new Error("Demo data has not been seeded");
  await createSession(u.id, u.role as Role);
  redirect(safeNext(String(f.get("next") ?? "")) ?? homeFor(u.role as Role));
}
export async function logoutAction() { await destroySession(); redirect("/"); }

export async function registerBuyerAction(_: FormState, f: FormData): Promise<FormState> {
  const p = buyerSchema.safeParse(fd(f)); if (!p.success) return { error: firstError(p.error) };
  const d = p.data;
  const [ex] = await db.select({ id: users.id }).from(users).where(eq(users.email, d.email)); if (ex) return { error: "An account with this email already exists. Please sign in." };
  const [u] = await db.insert(users).values({ email: d.email, phone: normalisePhone(d.phone), passwordHash: await bcrypt.hash(d.password, 11), role: "buyer", name: d.name, company: d.company }).returning();
  await createSession(u.id, "buyer");
  redirect(safeNext(String(f.get("next") ?? "")) ?? "/buyer");
}
export async function registerMakerAction(_: FormState, f: FormData): Promise<FormState> {
  const p = makerSchema.safeParse(fd(f)); if (!p.success) return { error: firstError(p.error) };
  const d = p.data;
  const [ex] = await db.select({ id: users.id }).from(users).where(eq(users.email, d.email)); if (ex) return { error: "An account with this email already exists. Please sign in." };
  const u = await db.transaction(async (tx) => {
    const [u] = await tx.insert(users).values({ email: d.email, phone: normalisePhone(d.phone), passwordHash: await bcrypt.hash(d.password, 11), role: "manufacturer", name: d.owner, company: d.name }).returning();
    await tx.insert(manufacturers).values({ ownerId: u.id, name: d.name, city: d.city, state: d.state, address: d.address, about: d.about, categories: [d.cat], moq: d.moq, leadDays: d.lead });
    return u;
  });
  await createSession(u.id, "manufacturer");
  redirect("/maker?notice=profile-created");
}

export async function submitRfqAction(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser("buyer");
  const p = rfqSchema.safeParse(fd(f)); if (!p.success) return { error: firstError(p.error) };
  const d = p.data;
  const [r] = await db.insert(rfqs).values({ buyerId: user.id, targetManufacturerId: d.mid || null, product: d.product, category: d.cat, specs: d.specs, quantity: d.qty, preferredState: d.loc || null, budgetMin: d.bmin ?? null, budgetMax: d.bmax ?? null, destCity: d.destCity, destState: d.destState, needBy: d.needBy, customisation: d.custom || null }).returning();
  if (d.mid) { // sample quotation, only for fictional demo manufacturers, so the demo flow is visible end-to-end
    const [mf] = await db.select().from(manufacturers).where(eq(manufacturers.id, d.mid));
    if (mf?.isDemo) {
      const ps = await db.select().from(products).where(and(eq(products.manufacturerId, mf.id), eq(products.category, d.cat)));
      const words = d.product.toLowerCase().replace(/[^a-z ]/g, "").split(" ").filter((w) => w.length > 3);
      const prod = ps.find((x) => words.some((w) => x.name.toLowerCase().includes(w))) ?? ps[0];
      if (prod && d.qty >= prod.moq) {
        const tiers = await db.select().from(priceTiers).where(eq(priceTiers.productId, prod.id)).orderBy(priceTiers.minQty);
        const unit = unitFor(tiers, d.qty); const v = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
        if (unit) await db.insert(quotes).values({ rfqId: r.id, manufacturerId: mf.id, unitPrice: unit, quantity: d.qty, leadDays: prod.leadDays, validUntil: v, notes: `Based on published price tier for ${prod.name}`, isSample: true });
      }
    }
  }
  revalidatePath("/buyer"); redirect("/buyer?notice=rfq-sent");
}
export async function submitQuoteAction(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser("manufacturer");
  const m = await getManufacturerByOwner(user.id); if (!m) return { error: "No manufacturer profile found." };
  const p = quoteSchema.safeParse(fd(f)); if (!p.success) return { error: firstError(p.error) };
  const [r] = await db.select().from(rfqs).where(eq(rfqs.id, p.data.rfqId));
  if (!r || r.status !== "open") return { error: "This RFQ is no longer open." };
  if (r.targetManufacturerId && r.targetManufacturerId !== m.id) return { error: "This RFQ was sent to another manufacturer." };
  if (!r.targetManufacturerId && !m.categories.includes(r.category)) return { error: "This RFQ is outside your categories." };
  try { await db.insert(quotes).values({ rfqId: r.id, manufacturerId: m.id, unitPrice: p.data.unit, quantity: r.quantity, leadDays: p.data.lead, validUntil: p.data.valid, notes: p.data.notes || null }); }
  catch { return { error: "You have already sent a quotation for this RFQ." }; }
  revalidatePath("/maker"); redirect("/maker?notice=quote-sent");
}
export async function respondQuoteAction(f: FormData) {
  const user = await requireUser("buyer");
  const id = idSchema.parse(f.get("id")); const accept = f.get("decision") === "accept";
  const [row] = await db.select({ q: quotes, r: rfqs }).from(quotes).innerJoin(rfqs, eq(quotes.rfqId, rfqs.id)).where(eq(quotes.id, id));
  if (!row || row.r.buyerId !== user.id) throw new Error("Not found");
  if (row.q.status !== "sent" || row.r.status !== "open") throw new Error("This quotation can no longer be changed");
  if (!accept) { await db.update(quotes).set({ status: "declined" }).where(eq(quotes.id, id)); redirect("/buyer"); }
  const po = `PO-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  await db.transaction(async (tx) => {
    await tx.update(quotes).set({ status: "accepted" }).where(eq(quotes.id, id));
    await tx.update(quotes).set({ status: "closed" }).where(and(eq(quotes.rfqId, row.r.id), eq(quotes.status, "sent")));
    await tx.update(rfqs).set({ status: "ordered" }).where(eq(rfqs.id, row.r.id));
    const [o] = await tx.insert(orders).values({ po, quoteId: id, buyerId: user.id, manufacturerId: row.q.manufacturerId, product: row.r.product, quantity: row.q.quantity, unitPrice: row.q.unitPrice }).returning();
    await tx.insert(orderEvents).values({ orderId: o.id, actorId: user.id, message: "Purchase order created from accepted quotation" });
  });
  revalidatePath("/buyer"); redirect("/buyer?notice=order-created");
}
export async function advanceOrderAction(f: FormData) {
  const user = await requireUser("manufacturer"); const m = await getManufacturerByOwner(user.id); if (!m) throw new Error("No profile");
  const id = idSchema.parse(f.get("id"));
  const [o] = await db.select().from(orders).where(and(eq(orders.id, id), eq(orders.manufacturerId, m.id))); if (!o) throw new Error("Not found");
  const next = STAGES[STAGES.indexOf(o.status as (typeof STAGES)[number]) + 1]; if (!next) return;
  await db.update(orders).set({ status: next }).where(eq(orders.id, id));
  await db.insert(orderEvents).values({ orderId: id, actorId: user.id, message: `Status: ${next}` });
  revalidatePath("/maker");
}
export async function raiseDisputeAction(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser("buyer"); const p = reasonSchema.safeParse(fd(f)); if (!p.success) return { error: firstError(p.error) };
  const [o] = await db.select().from(orders).where(and(eq(orders.id, p.data.id), eq(orders.buyerId, user.id))); if (!o) return { error: "Order not found." };
  try { await db.insert(disputes).values({ orderId: o.id, raisedBy: user.id, reason: p.data.reason }); } catch { return { error: "A dispute is already open for this order." }; }
  await db.insert(orderEvents).values({ orderId: o.id, actorId: user.id, message: "Dispute raised by buyer" });
  revalidatePath("/buyer"); return null;
}
export async function resolveDisputeAction(f: FormData) {
  const user = await requireUser("admin"); const id = idSchema.parse(f.get("id"));
  const [d] = await db.update(disputes).set({ status: "Resolved" }).where(eq(disputes.id, id)).returning();
  if (d) { await db.insert(orderEvents).values({ orderId: d.orderId, actorId: user.id, message: "Dispute resolved by admin" }); await db.insert(auditLog).values({ actorId: user.id, action: "dispute.resolve", entity: "dispute", entityId: id }); }
  revalidatePath("/admin");
}
export async function addProductAction(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser("manufacturer"); const m = await getManufacturerByOwner(user.id); if (!m) return { error: "No manufacturer profile found." };
  const p = productSchema.safeParse(fd(f)); if (!p.success) return { error: firstError(p.error) };
  const d = p.data; const tiers = [{ minQty: d.t1q, unitPrice: d.t1p }];
  if (d.t2q && d.t2p && d.t2q > d.t1q) tiers.push({ minQty: d.t2q, unitPrice: d.t2p });
  await db.transaction(async (tx) => {
    const [pr] = await tx.insert(products).values({ manufacturerId: m.id, category: d.cat, name: d.name, description: d.desc, moq: d.moq, leadDays: d.lead }).returning();
    await tx.insert(priceTiers).values(tiers.map((t) => ({ ...t, productId: pr.id })));
  });
  revalidatePath("/maker"); redirect("/maker?notice=product-added");
}
export async function toggleCheckAction(f: FormData) {
  const user = await requireUser("admin"); const mid = idSchema.parse(f.get("mid")); const key = String(f.get("check"));
  if (!CHECKS.some(([k]) => k === key)) throw new Error("Unknown check");
  const passed = f.get("passed") === "true";
  await db.insert(verificationChecks).values({ manufacturerId: mid, checkType: key, passed, performedBy: user.id }).onConflictDoUpdate({ target: [verificationChecks.manufacturerId, verificationChecks.checkType], set: { passed, performedBy: user.id, performedAt: new Date() } });
  await db.insert(auditLog).values({ actorId: user.id, action: "verification.set", entity: "manufacturer", entityId: mid, meta: { check: key, passed } });
  revalidatePath("/admin"); revalidatePath("/manufacturers");
}
export { getUser };
