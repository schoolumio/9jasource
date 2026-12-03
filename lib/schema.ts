import { pgTable, uuid, text, integer, boolean, timestamp, jsonb, primaryKey, unique, serial, index } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull(), // buyer | manufacturer | admin
  name: text("name").notNull(),
  company: text("company"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const manufacturers = pgTable("manufacturers", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  address: text("address").notNull(),
  about: text("about").notNull(),
  categories: text("categories").array().notNull(),
  moq: integer("moq").notNull(),
  capacity: text("capacity").notNull().default("Not yet provided"),
  leadDays: integer("lead_days").notNull(),
  customisation: text("customisation").array().notNull().default([]),
  certifications: text("certifications").array().notNull().default([]),
  exportReady: boolean("export_ready").notNull().default(false),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("mfr_state_idx").on(t.state)]);

export const verificationChecks = pgTable("verification_checks", {
  manufacturerId: uuid("manufacturer_id").notNull().references(() => manufacturers.id, { onDelete: "cascade" }),
  checkType: text("check_type").notNull(),
  passed: boolean("passed").notNull().default(false),
  performedBy: uuid("performed_by").references(() => users.id),
  performedAt: timestamp("performed_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.manufacturerId, t.checkType] })]);

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  manufacturerId: uuid("manufacturer_id").notNull().references(() => manufacturers.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  moq: integer("moq").notNull(),
  leadDays: integer("lead_days").notNull(),
  attributes: jsonb("attributes").$type<Record<string, string>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("prod_cat_idx").on(t.category), index("prod_mfr_idx").on(t.manufacturerId)]);

export const priceTiers = pgTable("price_tiers", {
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  minQty: integer("min_qty").notNull(),
  unitPrice: integer("unit_price").notNull(), // Naira per unit
}, (t) => [primaryKey({ columns: [t.productId, t.minQty] })]);

export const rfqs = pgTable("rfqs", {
  id: uuid("id").primaryKey().defaultRandom(),
  buyerId: uuid("buyer_id").notNull().references(() => users.id),
  targetManufacturerId: uuid("target_manufacturer_id").references(() => manufacturers.id),
  product: text("product").notNull(),
  category: text("category").notNull(),
  specs: text("specs").notNull(),
  quantity: integer("quantity").notNull(),
  preferredState: text("preferred_state"),
  budgetMin: integer("budget_min"),
  budgetMax: integer("budget_max"),
  destCity: text("dest_city").notNull(),
  destState: text("dest_state").notNull(),
  needBy: text("need_by").notNull(), // YYYY-MM-DD
  customisation: text("customisation"),
  status: text("status").notNull().default("open"), // open | ordered | closed
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("rfq_status_idx").on(t.status, t.category)]);

export const quotes = pgTable("quotes", {
  id: uuid("id").primaryKey().defaultRandom(),
  rfqId: uuid("rfq_id").notNull().references(() => rfqs.id),
  manufacturerId: uuid("manufacturer_id").notNull().references(() => manufacturers.id),
  unitPrice: integer("unit_price").notNull(),
  quantity: integer("quantity").notNull(),
  leadDays: integer("lead_days").notNull(),
  validUntil: text("valid_until").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("sent"), // sent | accepted | declined | closed
  isSample: boolean("is_sample").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [unique("quote_once").on(t.rfqId, t.manufacturerId)]);

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  po: text("po").notNull().unique(),
  quoteId: uuid("quote_id").notNull().unique().references(() => quotes.id),
  buyerId: uuid("buyer_id").notNull().references(() => users.id),
  manufacturerId: uuid("manufacturer_id").notNull().references(() => manufacturers.id),
  product: text("product").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
  status: text("status").notNull().default("Order confirmed"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("orders_party_idx").on(t.buyerId, t.manufacturerId)]);

export const orderEvents = pgTable("order_events", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  actorId: uuid("actor_id").references(() => users.id),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const disputes = pgTable("disputes", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().unique().references(() => orders.id, { onDelete: "cascade" }),
  raisedBy: uuid("raised_by").notNull().references(() => users.id),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("Open"), // Open | Resolved
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const authAttempts = pgTable("auth_attempts", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  success: boolean("success").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("auth_email_idx").on(t.email, t.createdAt)]);

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  actorId: uuid("actor_id").references(() => users.id),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  meta: jsonb("meta"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
