// Seeds FICTIONAL demonstration data. Every demo manufacturer is flagged is_demo=true and is shown as "Sample" in the UI.
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import * as s from "../lib/schema";

const url = process.env.DATABASE_URL; if (!url) throw new Error("DATABASE_URL is not set");
const sql = postgres(url, { max: 1, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : "require" });
const db = drizzle(sql, { schema: s });
const D = "@demo.9jasource.test";
const CHECKS = ["identity", "registration", "premises", "quality", "reference"];

type M = { key: string; name: string; city: string; state: string; cats: string[]; about: string; moq: number; cap: string; lead: number; custom: string[]; checks: number; certs: string[]; exp: boolean };
const MS: M[] = [
  { key: "m1", name: "Ariaria Step Footwear Ltd", city: "Aba", state: "Abia", cats: ["Footwear"], about: "Sample Aba footwear workshop producing men's leather loafers, sandals and safety boots.", moq: 100, cap: "Approx. 2,000 pairs/month (sample figure)", lead: 21, custom: ["Custom sizing", "Own-brand labelling", "Sole colour choice"], checks: 3, certs: [], exp: true },
  { key: "m2", name: "Osisioma Leatherworks", city: "Aba", state: "Abia", cats: ["Footwear", "Leather goods"], about: "Sample Aba workshop making leather sandals, belts and wallets for wholesale.", moq: 50, cap: "Approx. 1,200 units/month (sample figure)", lead: 14, custom: ["Embossed logo", "Custom colours"], checks: 2, certs: [], exp: false },
  { key: "m3", name: "Aba Road Bags & Luggage Co.", city: "Aba", state: "Abia", cats: ["Bags and luggage"], about: "Sample maker of school bags, travel bags and corporate-branded backpacks.", moq: 100, cap: "Approx. 3,000 bags/month (sample figure)", lead: 18, custom: ["Logo print", "Fabric choice", "Size variants"], checks: 1, certs: [], exp: false },
  { key: "m4", name: "Enyimba Garments Hub", city: "Aba", state: "Abia", cats: ["Garments and fashion"], about: "Sample garment cluster: uniforms, polo shirts, native wear. CMT and full-package production.", moq: 50, cap: "Approx. 5,000 pieces/month (sample figure)", lead: 25, custom: ["Embroidery", "Private label", "Uniform sizing"], checks: 2, certs: [], exp: false },
  { key: "m5", name: "Kano Hide & Tan Industries", city: "Kano", state: "Kano", cats: ["Leather goods", "Textiles"], about: "Sample tannery supplying finished leather and leather accessories.", moq: 200, cap: "Approx. 8,000 sq ft/month (sample figure)", lead: 30, custom: ["Colour matching", "Thickness grades"], checks: 3, certs: ["Quality lab report (sample placeholder)"], exp: true },
  { key: "m6", name: "Nnewi Precision Components", city: "Nnewi", state: "Anambra", cats: ["Industrial components"], about: "Sample auto-parts and metal components fabricator.", moq: 500, cap: "Approx. 20,000 parts/month (sample figure)", lead: 35, custom: ["Drawings-based machining"], checks: 2, certs: [], exp: false },
  { key: "m7", name: "Lagos PackRight Plastics", city: "Lagos", state: "Lagos", cats: ["Plastics and packaging"], about: "Sample maker of printed polybags, cartons and bottles.", moq: 1000, cap: "Approx. 500,000 units/month (sample figure)", lead: 20, custom: ["Custom print", "Custom dimensions"], checks: 1, certs: [], exp: false },
  { key: "m8", name: "Ogun Timberline Furniture", city: "Abeokuta", state: "Ogun", cats: ["Furniture"], about: "Sample office and school furniture workshop.", moq: 20, cap: "Approx. 400 pieces/month (sample figure)", lead: 28, custom: ["Dimensions", "Finish choice"], checks: 0, certs: [], exp: false },
];
type P = [string, string, string, string, [number, number][], number, number, Record<string, string>];
const PS: P[] = [
  ["m1", "Men's Leather Loafers", "Footwear", "Genuine-leather slip-on loafer, rubber sole.", [[100, 18500], [250, 16800], [500, 15200]], 100, 21, { Sizes: "40–46", Colours: "Black, Brown, Tan" }],
  ["m1", "Men's Safety Boots", "Footwear", "Steel-toe work boot. Confirm compliance documents before purchase.", [[100, 26000], [300, 24000], [600, 22500]], 100, 28, { Sizes: "40–47", Colours: "Black, Brown" }],
  ["m1", "Ladies' Leather Sandals", "Footwear", "Flat leather sandal for wholesale resale.", [[100, 9800], [300, 8900], [600, 8200]], 100, 18, { Sizes: "36–42", Colours: "Black, Tan, Wine" }],
  ["m2", "Leather Slides", "Footwear", "Everyday leather slide sandals.", [[50, 7500], [200, 6800], [500, 6200]], 50, 14, { Sizes: "38–46", Colours: "Black, Brown" }],
  ["m2", "Leather Belt", "Leather goods", "Full-grain belt with metal buckle.", [[50, 3800], [200, 3400], [500, 3100]], 50, 10, { Sizes: "S–XL", Colours: "Black, Brown" }],
  ["m3", "School Backpack", "Bags and luggage", "Water-resistant 25L school bag.", [[100, 6500], [500, 5800], [1000, 5200]], 100, 18, { Colours: "Navy, Black, Red", Print: "Logo print available" }],
  ["m3", "Branded Travel Duffel", "Bags and luggage", "Corporate-branded duffel bag.", [[100, 9500], [300, 8700], [600, 8000]], 100, 21, { Colours: "Black, Grey" }],
  ["m4", "Polo Shirt – Corporate", "Garments and fashion", "Cotton-blend polo with embroidery option.", [[50, 4800], [200, 4300], [500, 3900]], 50, 20, { Sizes: "S–3XL", Colours: "Multiple" }],
  ["m4", "School Uniform Set", "Garments and fashion", "Shirt and bottoms, made to school specification.", [[100, 7200], [300, 6600], [800, 6000]], 100, 25, { Sizes: "Age 4–18" }],
  ["m5", "Finished Cow Leather, per sq ft", "Leather goods", "Tanned and finished leather hides.", [[200, 1800], [1000, 1600], [3000, 1450]], 200, 30, { Grades: "A, B", Colours: "Custom matching" }],
  ["m6", "Motorcycle Brake Pad Set", "Industrial components", "Fabricated component set. Specifications to be confirmed against drawings.", [[500, 1900], [2000, 1700], [5000, 1500]], 500, 35, { Fit: "Per drawing" }],
  ["m7", "Printed Polybags 12x16", "Plastics and packaging", "Custom-printed polythene bags.", [[1000, 45], [5000, 38], [20000, 32]], 1000, 20, { Print: "1–2 colour" }],
  ["m7", "Corrugated Carton – Medium", "Plastics and packaging", "Custom-size corrugated cartons.", [[500, 520], [2000, 470], [5000, 430]], 500, 18, { Size: "Custom" }],
  ["m8", "Student Desk & Chair Set", "Furniture", "Wood-and-steel school desk set.", [[20, 28000], [100, 25500], [300, 23000]], 20, 28, { Finish: "Varnish, Paint" }],
];

async function main() {
  if (process.env.RESET === "yes") {
    await sql`TRUNCATE audit_log, auth_attempts, disputes, order_events, orders, quotes, rfqs, price_tiers, products, verification_checks, manufacturers, users RESTART IDENTITY CASCADE`;
    console.log("All tables truncated");
  }
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM manufacturers WHERE is_demo`;
  if (n > 0) { console.log("Demo data already present — skipping (use RESET=yes to wipe and reseed)"); return sql.end(); }
  const rnd = () => bcrypt.hash(randomBytes(24).toString("hex"), 10); // demo accounts get unguessable passwords; sign-in is via the demo buttons only
  const mk = async (email: string, role: string, name: string, company?: string) => (await db.insert(s.users).values({ email, role, name, company, passwordHash: await rnd(), phone: "+2348000000000" }).returning())[0];
  const admin = await mk("admin" + D, "admin", "Demo Admin · 9jaSource Ops");
  const b1 = await mk("buyer" + D, "buyer", "Demo Buyer", "Lagos Retail Ltd (sample)");
  const b2 = await mk("buyer2" + D, "buyer", "Demo Buyer Two", "Port Harcourt Stores (sample)");
  void b1;
  const ids: Record<string, string> = {};
  for (const m of MS) {
    const owner = await mk((m.key === "m1" ? "maker" : "maker-" + m.key) + D, "manufacturer", "Demo Maker · " + m.name, m.name);
    const [row] = await db.insert(s.manufacturers).values({ ownerId: owner.id, name: m.name, city: m.city, state: m.state, address: `Sample address, ${m.city}, ${m.state}`, about: m.about, categories: m.cats, moq: m.moq, capacity: m.cap, leadDays: m.lead, customisation: m.custom, certifications: m.certs, exportReady: m.exp, isDemo: true }).returning();
    ids[m.key] = row.id;
    await db.insert(s.verificationChecks).values(CHECKS.map((c, i) => ({ manufacturerId: row.id, checkType: c, passed: i < m.checks, performedBy: admin.id })));
  }
  for (const [k, name, cat, desc, tiers, moq, lead, attrs] of PS) {
    const [p] = await db.insert(s.products).values({ manufacturerId: ids[k], category: cat, name, description: desc, moq, leadDays: lead, attributes: attrs }).returning();
    await db.insert(s.priceTiers).values(tiers.map(([minQty, unitPrice]) => ({ productId: p.id, minQty, unitPrice })));
  }
  await db.insert(s.rfqs).values({ buyerId: b2.id, targetManufacturerId: null, product: "Safety boots, steel toe", category: "Footwear", specs: "Steel toe, slip-resistant sole, black.", quantity: 300, preferredState: "Abia", budgetMin: 20000, budgetMax: 26000, destCity: "Port Harcourt", destState: "Rivers", needBy: new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10), customisation: "Company logo on tongue" });
  console.log("Seeded demo data: 8 sample manufacturers, 14 products, 4 demo sign-ins");
  void eq;
  await sql.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
