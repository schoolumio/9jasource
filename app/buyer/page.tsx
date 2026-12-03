import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { rfqsForBuyer, ordersForBuyer } from "@/lib/queries";
import { respondQuoteAction } from "@/app/actions";
import { naira } from "@/lib/constants";
import { Notice, Pill, Stat, SampleTag } from "@/components/ui";
import { OrderCard } from "@/components/orders";
import { Submit } from "@/components/forms";

export const metadata: Metadata = { title: "Buyer dashboard" };
export const dynamic = "force-dynamic";
export default async function BuyerDash({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const u = await requireUser("buyer", "/buyer");
  const [rfqs, orders, sp] = await Promise.all([rfqsForBuyer(u.id), ordersForBuyer(u.id), searchParams]);
  const open = rfqs.flatMap((r) => r.quotes).filter((q) => q.status === "sent").length;
  return (
    <div className="wrap sec"><Notice k={sp.notice} />
      <div className="dh"><div><h1>Buyer dashboard</h1><p className="muted">{u.name}</p></div><Link className="btn" href="/rfq/new">+ New RFQ</Link></div>
      <div className="stats"><Stat v={rfqs.length} l="RFQs posted" /><Stat v={open} l="Quotes to review" /><Stat v={orders.length} l="Orders" /></div>
      <h2>My RFQs &amp; quotations</h2>
      {rfqs.map((r) => <div className="card" key={r.id}><div className="o-h"><div><h3>{r.product} · {r.quantity} units</h3><p className="muted sm">{r.targetName ? `To ${r.targetName}` : "Open RFQ"} · deliver to {r.destCity}, {r.destState} by {r.needBy}</p></div><Pill s={r.status} /></div>
        {r.quotes.map((q) => <div className="quote" key={q.id}><div className="q-h"><b>{q.mname}</b> {q.isSample && <SampleTag />} <Pill s={q.status} /></div>
          <div className="q-n"><div><small>Unit price</small><b>{naira(q.unitPrice)}</b></div><div><small>Quantity</small><b>{q.quantity}</b></div><div><small>Total</small><b>{naira(q.unitPrice * q.quantity)}</b></div><div><small>Lead time</small><b>{q.leadDays} days</b></div><div><small>Valid until</small><b>{q.validUntil}</b></div></div>
          {q.notes && <p className="muted sm">{q.notes}</p>}{q.isSample && <p className="note">Sample quotation generated from the published price tier for this demo. A live manufacturer responds manually.</p>}
          {q.status === "sent" && r.status === "open" && <div className="btnrow"><form action={respondQuoteAction}><input type="hidden" name="id" value={q.id} /><input type="hidden" name="decision" value="accept" /><Submit>Accept &amp; create purchase order</Submit></form><form action={respondQuoteAction}><input type="hidden" name="id" value={q.id} /><input type="hidden" name="decision" value="decline" /><Submit className="btn ghost">Decline</Submit></form></div>}</div>)}
        {!r.quotes.length && <p className="muted">Waiting for quotations…</p>}</div>)}
      {!rfqs.length && <div className="empty"><p>No RFQs yet.</p><Link className="btn" href="/rfq/new">Post your first RFQ</Link></div>}
      <h2>Orders</h2>{orders.map((o) => <OrderCard key={o.id} o={o} role="buyer" />)}{!orders.length && <div className="empty"><p>Accept a quotation to create your first purchase order.</p></div>}</div>
  );
}
