import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { adminStats, allOrders, listManufacturers } from "@/lib/queries";
import { toggleCheckAction } from "@/app/actions";
import { CHECKS } from "@/lib/constants";
import { Badge, Mono, SampleTag, Stat } from "@/components/ui";
import { OrderCard } from "@/components/orders";
import { Submit } from "@/components/forms";

export const metadata: Metadata = { title: "Admin dashboard" };
export const dynamic = "force-dynamic";
export default async function AdminDash() {
  await requireUser("admin", "/admin");
  const [st, ms, orders] = await Promise.all([adminStats(), listManufacturers(), allOrders()]);
  return (
    <div className="wrap sec"><div className="dh"><div><h1>Admin dashboard</h1><p className="muted">Verification, orders and disputes</p></div></div>
      <div className="stats"><Stat v={st.manufacturers} l="Manufacturers" /><Stat v={ms.filter((m) => m.level >= 1).length} l="Level 1+" /><Stat v={st.buyers} l="Buyers" /><Stat v={st.rfqs} l="RFQs" /><Stat v={st.quotes ? Math.round((100 * st.accepted) / st.quotes) + "%" : "—"} l="Quote → order" /><Stat v={orders.filter((o) => o.dispute?.status === "Open").length} l="Open disputes" /></div>
      <h2>Verification queue</h2><p className="note">Each action is recorded with your account and time in the audit log. Level is derived: L1 = identity + registration · L2 adds premises · L3 adds quality documents + reference.</p>
      <div className="grid g2">{ms.map((m) => <div className="card" key={m.id}><div className="mc-head"><Mono name={m.name} cat={m.categories[0]} /><div><h3>{m.name} {m.isDemo && <SampleTag />}</h3><Badge level={m.level} /></div></div>
        <div className="checkgrid">{CHECKS.map(([k, label]) => <form key={k} action={toggleCheckAction} className="inline" style={{ justifyContent: "space-between", alignItems: "center" }}><input type="hidden" name="mid" value={m.id} /><input type="hidden" name="check" value={k} /><input type="hidden" name="passed" value={String(!m.checks[k])} /><span>{m.checks[k] ? "✔" : "○"} {label}</span><Submit className={m.checks[k] ? "btn ghost sm" : "btn sm"}>{m.checks[k] ? "Undo" : "Mark done"}</Submit></form>)}</div></div>)}</div>
      <h2>Orders &amp; disputes</h2>{orders.map((o) => <OrderCard key={o.id} o={o} role="admin" />)}{!orders.length && <div className="empty"><p>No orders yet.</p></div>}</div>
  );
}
