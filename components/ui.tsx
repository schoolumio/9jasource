import Link from "next/link";
import { ICO, HUE, BADGES, naira } from "@/lib/constants";
import type { Prod, Mfr } from "@/lib/queries";

export const initials = (n: string) => n.split(" ").filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export function Icon({ cat, size = 64 }: { cat: string; size?: number }) {
  return <svg className="ico" viewBox="0 0 64 64" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICO[cat] ?? ICO.Other }} />;
}
export function Tile({ cat, big }: { cat: string; big?: boolean }) {
  return <div className={`tile${big ? " big" : ""}`} style={{ "--h": HUE[cat] ?? 160 } as React.CSSProperties} role="img" aria-label={`${cat} illustration`}><Icon cat={cat} size={72} /><span className="illus">Illustration</span></div>;
}
export function Badge({ level }: { level: number }) {
  const b = BADGES[level];
  return <span className={`badge b${level}`} title={b.desc}>L{level} {b.name}</span>;
}
export const SampleTag = () => <span className="demo" title="Fictional sample data">Sample</span>;
export function Mono({ name, cat, sm, xl }: { name: string; cat: string; sm?: boolean; xl?: boolean }) {
  return <span className={`mono${sm ? " sm" : ""}${xl ? " xl" : ""}`} style={{ "--h": HUE[cat] ?? 150 } as React.CSSProperties}>{initials(name)}</span>;
}
export function ProductCard({ p }: { p: Prod }) {
  const lo = p.tiers.at(-1)?.unitPrice ?? 0, hi = p.tiers[0]?.unitPrice ?? 0, m = p.mfr;
  return (
    <article className="card pc"><Link href={`/products/${p.id}`} className="tl" aria-label={p.name}><Tile cat={p.category} /></Link>
      <div className="pc-body"><h3><Link href={`/products/${p.id}`}>{p.name}</Link></h3>
        <p className="price">{naira(lo)}<span> – {naira(hi)}</span></p><p className="meta">per unit · MOQ <b>{p.moq}</b></p>
        <p className="supplier"><Mono name={m.name} cat={m.categories[0]} sm /><span>{m.name}<small>{m.city}, {m.state}</small></span></p><Badge level={m.level} /></div></article>
  );
}
export function MfrCard({ m, count }: { m: Mfr; count?: number }) {
  return (
    <article className="card mc"><div className="mc-head"><Mono name={m.name} cat={m.categories[0]} /><div><h3><Link href={`/manufacturers/${m.id}`}>{m.name}</Link> {m.isDemo && <SampleTag />}</h3><p className="muted sm">{m.city}, {m.state}</p></div></div>
      <Badge level={m.level} /><p className="clamp">{m.about}</p><div className="chips">{m.categories.map((c) => <span key={c}>{c}</span>)}</div>
      <dl className="mini"><div><dt>MOQ</dt><dd>{m.moq}</dd></div><div><dt>Lead time</dt><dd>~{m.leadDays}d</dd></div><div><dt>Products</dt><dd>{count ?? 0}</dd></div></dl>
      <Link className="btn ghost block" href={`/manufacturers/${m.id}`}>View profile</Link></article>
  );
}
const NOTICES: Record<string, string> = { "rfq-sent": "Your RFQ was submitted.", "order-created": "Purchase order created.", "quote-sent": "Quotation sent to the buyer.", "product-added": "Product published.", "profile-created": "Profile created at Level 0 (Listed). Verification is pending." };
export function Notice({ k }: { k?: string }) { return k && NOTICES[k] ? <p className="notice" role="status">{NOTICES[k]}</p> : null; }
export const Stat = ({ v, l }: { v: React.ReactNode; l: string }) => <div className="stat"><b>{v}</b><span>{l}</span></div>;
export const Pill = ({ s }: { s: string }) => <span className={`pill ${s}`}>{s}</span>;
