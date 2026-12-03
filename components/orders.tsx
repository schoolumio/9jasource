import { STAGES, naira } from "@/lib/constants";
import type { OrderView } from "@/lib/queries";
import { ActionForm, Submit } from "./forms";
import { advanceOrderAction, raiseDisputeAction, resolveDisputeAction } from "@/app/actions";

export function OrderCard({ o, role }: { o: OrderView; role: "buyer" | "manufacturer" | "admin" }) {
  const idx = STAGES.indexOf(o.status as (typeof STAGES)[number]);
  return (
    <div className="card order"><div className="o-h"><div><small className="muted">Purchase order</small><h3>{o.po} · {o.product}</h3></div><div className="o-t"><small>Order value</small><b>{naira(o.quantity * o.unitPrice)}</b></div></div>
      <p className="muted sm">{o.mname} · {o.quantity} × {naira(o.unitPrice)}</p>
      <ol className="stages">{STAGES.map((s, i) => <li key={s} className={i < idx ? "done" : i === idx ? "now" : ""}><span />{s}</li>)}</ol>
      <p className="sm"><b>Payment:</b> arranged directly between buyer and manufacturer. 9jaSource does not hold funds.</p>
      {o.dispute && <p className="warn"><b>Dispute ({o.dispute.status}):</b> {o.dispute.reason}</p>}
      <details><summary>Order history</summary><ul className="hist">{o.history.map((h, i) => <li key={i}><time>{h.createdAt.toISOString().slice(0, 10)}</time>{h.message}</li>)}</ul></details>
      {role === "manufacturer" && idx < STAGES.length - 1 && <form action={advanceOrderAction}><input type="hidden" name="id" value={o.id} /><Submit>Mark as “{STAGES[idx + 1]}”</Submit></form>}
      {role === "buyer" && !o.dispute && <ActionForm className="inline" action={raiseDisputeAction}><input type="hidden" name="id" value={o.id} /><input name="reason" placeholder="Describe an issue with this order…" required minLength={5} /><Submit className="btn ghost">Raise dispute</Submit></ActionForm>}
      {role === "admin" && o.dispute?.status === "Open" && <form action={resolveDisputeAction}><input type="hidden" name="id" value={o.dispute.id} /><Submit>Mark dispute resolved</Submit></form>}</div>
  );
}
