import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, Submit } from "@/components/forms";
import { submitRfqAction } from "@/app/actions";
import { getUser } from "@/lib/auth";
import { getManufacturer, getProduct } from "@/lib/queries";
import { CATS, STATES } from "@/lib/constants";
import { Badge, Mono } from "@/components/ui";

export const metadata: Metadata = { title: "Request a quotation" };
export const dynamic = "force-dynamic";
export default async function RfqNew({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const user = await getUser();
  if (!user) redirect("/login?next=" + encodeURIComponent("/rfq/new?" + new URLSearchParams(Object.entries(q).filter((e): e is [string, string] => !!e[1]))));
  if (user.role !== "buyer") return <div className="wrap sec narrow"><div className="empty"><h2>Buyer account required</h2><p>Only buyer accounts can request quotations. You are signed in as {user.role}.</p></div></div>;
  const p = q.p ? await getProduct(q.p) : null;
  const m = p ? p.mfr : q.m ? await getManufacturer(q.m) : null;
  const [city, st] = (q.dest ?? "").split(",").map((s) => s.trim());
  return (
    <div className="wrap sec"><p className="crumb"><Link href="/">Home</Link> › New RFQ</p>
      <div className="layout r"><section><h1>Request for quotation</h1><p className="muted">Tell manufacturers exactly what you need. You&apos;ll receive priced quotations to compare.</p>
        <ActionForm action={submitRfqAction}><input type="hidden" name="mid" value={m?.id ?? ""} />
          <fieldset><legend><span className="n">1</span> What do you need?</legend><label>Product<input name="product" required defaultValue={p?.name ?? q.pn ?? ""} placeholder="e.g. Men's leather loafers" /></label>
            <div className="row"><label>Category<select name="cat" defaultValue={p?.category ?? m?.categories[0] ?? "Footwear"}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label><label>Quantity<input type="number" name="qty" min={1} required defaultValue={p ? Math.max(p.moq, 500) : q.qty ?? ""} /></label></div>
            <label>Specifications<textarea name="specs" rows={3} required placeholder="Material, sizes, colours, standards…" /></label>
            <label>Customisation <span className="opt">optional</span><textarea name="custom" rows={2} placeholder="Logo, labels, packaging…" /></label></fieldset>
          <fieldset><legend><span className="n">2</span> Budget &amp; supplier preference</legend><div className="row"><label>Budget per unit, min (₦) <span className="opt">optional</span><input type="number" name="bmin" min={0} /></label><label>Budget per unit, max (₦) <span className="opt">optional</span><input type="number" name="bmax" min={0} /></label></div>
            <label>Preferred manufacturer state<select name="loc" defaultValue={m?.state ?? ""}><option value="">Any location</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></label></fieldset>
          <fieldset><legend><span className="n">3</span> Delivery</legend><div className="row"><label>City<input name="destCity" required defaultValue={city ?? ""} placeholder="e.g. Lagos" /></label><label>State<select name="destState" defaultValue={STATES.find((s) => s.toLowerCase() === (st ?? "").toLowerCase()) ?? "Lagos"}>{STATES.map((s) => <option key={s}>{s}</option>)}</select></label></div>
            <label>Required by<input type="date" name="needBy" required min={new Date().toISOString().slice(0, 10)} /></label></fieldset>
          <Submit className="btn lg">Submit RFQ</Submit></ActionForm></section>
        <aside><div className="card"><h2 className="first">{m ? "Sending to" : "Open RFQ"}</h2>{m ? <><div className="sup"><Mono name={m.name} cat={m.categories[0]} /><div><b>{m.name}</b><small>{m.city}, {m.state}</small></div></div><Badge level={m.level} /><p><Link href="/rfq/new">Make it open to all matching manufacturers</Link></p></> : <p>Visible to manufacturers whose category and location match.</p>}
          <h3>What happens next</h3><ol className="next"><li>Manufacturers review your specs</li><li>You receive written quotations</li><li>Accept one to create a purchase order</li></ol></div></aside></div></div>
  );
}
