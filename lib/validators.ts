import { z } from "zod";
import { CATS, STATES, PHONE_RE } from "./constants";

const text = (min: number, max: number) => z.string().trim().min(min, "This field is required").max(max, `Keep this under ${max} characters`);
const int = (min: number, max = 2_000_000_000) => z.coerce.number({ message: "Enter a number" }).int("Enter a whole number").min(min, `Must be at least ${min}`).max(max, "Value is too large");
const optInt = z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().int().min(0).max(2_000_000_000).optional());
const phone = z.string().trim().regex(PHONE_RE, "Enter a Nigerian mobile number, e.g. 08012345678");
const password = z.string().min(8, "Use at least 8 characters").max(200);
const cat = z.enum(CATS, { message: "Choose a category" });
const state = z.enum(STATES, { message: "Choose a state" });
const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date");
const futureDate = dateStr.refine((d) => d >= new Date().toISOString().slice(0, 10), "Date must be today or later");

export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email"), password: z.string().min(1, "Enter your password") });
export const buyerSchema = z.object({ name: text(2, 100), company: text(2, 120), email: z.string().trim().toLowerCase().email("Enter a valid email"), phone, password });
export const makerSchema = z.object({ owner: text(2, 100), phone, email: z.string().trim().toLowerCase().email("Enter a valid email"), password, name: text(2, 120), city: text(2, 60), state, address: text(5, 200), cat, about: text(10, 1000), moq: int(1, 1_000_000), lead: int(1, 365) });
export const rfqSchema = z.object({ mid: z.string().uuid().optional().or(z.literal("")), product: text(2, 120), cat, specs: text(5, 2000), qty: int(1, 100_000_000), loc: z.string().optional(), bmin: optInt, bmax: optInt, destCity: text(2, 60), destState: state, needBy: futureDate, custom: z.string().trim().max(1000).optional() })
  .refine((d) => !d.bmin || !d.bmax || d.bmax >= d.bmin, { message: "Maximum budget must be at least the minimum", path: ["bmax"] });
export const quoteSchema = z.object({ rfqId: z.string().uuid(), unit: int(1), lead: int(1, 365), valid: futureDate, notes: z.string().trim().max(1000).optional() });
export const productSchema = z.object({ name: text(2, 120), cat, desc: text(5, 1000), moq: int(1, 100_000_000), lead: int(1, 365), t1q: int(1), t1p: int(1), t2q: optInt, t2p: optInt });
export const idSchema = z.string().uuid();
export const reasonSchema = z.object({ id: z.string().uuid(), reason: text(5, 1000) });
export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Please check the form";
