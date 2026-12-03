import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getManufacturerByOwner, inboxFor, ordersForMfr, productsOf } from "@/lib/queries";
import { submitQuoteAction, addProductAction } from "@/app/actions";
import { CATS, naira } from "@/lib/constants";
import { Badge, Notice, ProductCard, Stat } from "@/components/ui";
import { OrderCard } from "@/components/orders";
import { ActionForm, Submit } from "@/components/forms";

export const metadata: Metadata = { title: "Manufacturer dashboard" };
export const dynamic = "force-dynamic";
export default async function MakerDash({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const u = await requireUser("manufacturer", "/maker");
  const m = await getManufacturerByOwner(u.id);
  if (!m) return <div className="wrap sec narrow"><div className="empty"><h2>No manufacturer profile</h2><Link className="btn" href="/register-manufacturer">Create one</Link></div></div>;
  const [inbox, orders, ps, sp] = await Promise.all([inboxFor(m), ordersForMfr(m.id), productsOf(m.id), searchParams]);
  const minDate = new Date().toISOString().slice(0, 10);
  return (
    <div className="wrap sec"><Notice k={sp.notice} />
      <div className="dh"><div><h1>{m.name}</h1><p className="muted"><Badge level={m.level} /> · <Link href={`/manufacturers/${m.id}`}>View public profile</Link></p></div></div>
      <div className="stats"><Stat v={inbox.filter((r) => !r.quoted).length} l="RFQs awaiting quote" /><Stat v={ps.length} l="Products" /><Stat v={orders.length} l="Orders" /><Stat v={`L${m.level}`} l="Verification" /></div>
      {m.level === 0 && <p className="note">Next step: identity and CAC registration checks earn the Level 1 badge. Only 9jaSource staff can verify — you cannot self-certify.</p>}
      <h2>RFQ inbox</h2>
      {inbox.map((r) => <div className="card" key={r.id}><h3>{r.product} · {r.quantity} units</h3><p className="muted sm">Deliver to {r.destCity}, {r.destState} by {r.needBy}{r.budgetMax ? ` · Budget ${naira(r.budgetMin ?? 0)}–${naira(r.budgetMax)}/unit` : ""}</p><p>{r.specs}</p>{r.customisation && <p className="muted sm">Customisation: {r.customisation}</p>}
        {r.quoted ? <p><b>✔ Quotation sent</b></p> : <details className="qform"><summary className="btn">Send quotation</summary>
          <ActionForm action={submitQuoteAction}><input type="hidden" name="rfqId" value={r.id} /><div className="row"><label>Unit price (₦)<input type="number" name="unit" min={1} required /></label><label>Lead time (days)<input type="number" name="lead" min={1} required defaultValue={m.leadDays} /></label></div>
            <label>Valid until<input type="date" name="valid" required min={minDate} /></label><label>Notes<textarea name="notes" rows={2} /></label><Submit>Submit quotation</Submit></ActionForm></details>}</div>)}
      {!inbox.length && <div className="empty"><p>No matching RFQs right now.</p></div>}
      <h2>Products</h2><div className="grid">{ps.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      <details className="card addp"><summary className="btn ghost">+ Add a product</summary>
        <ActionForm action={addProductAction}><label>Product name<input name="name" required /></label><div className="row"><label>Category<select name="cat" defaultValue={m.categories[0]}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label><label>Description<input name="desc" required /></label></div>
          <div className="row"><label>MOQ<input type="number" name="moq" min={1} defaultValue={m.moq} required /></label><label>Lead time (days)<input type="number" name="lead" min={1} defaultValue={m.leadDays} required /></label></div>
          <div className="row"><label>Tier 1, from qty<input type="number" name="t1q" min={1} defaultValue={m.moq} required /></label><label>Tier 1 price (₦)<input type="number" name="t1p" min={1} required /></label></div>
          <div className="row"><label>Tier 2, from qty <span className="opt">optional</span><input type="number" name="t2q" min={1} /></label><label>Tier 2 price (₦)<input type="number" name="t2p" min={1} /></label></div><Submit>Publish product</Submit></ActionForm></details>
      <h2>Orders</h2>{orders.map((o) => <OrderCard key={o.id} o={o} role="manufacturer" />)}{!orders.length && <div className="empty"><p>No orders yet.</p></div>}</div>
  );
}
