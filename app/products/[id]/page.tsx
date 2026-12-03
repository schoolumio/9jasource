import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/queries";
import { naira } from "@/lib/constants";
import { Tile, Badge, Mono, SampleTag } from "@/components/ui";
import { PriceCalc } from "@/components/forms";

export const dynamic = "force-dynamic";
type Params = Promise<{ id: string }>;
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> { const p = await getProduct((await params).id); return { title: p?.name ?? "Product", description: p?.description }; }
export default async function ProductPage({ params }: { params: Params }) {
  const p = await getProduct((await params).id); if (!p) notFound();
  const m = p.mfr;
  return (
    <div className="wrap sec"><p className="crumb"><Link href="/">Home</Link> › <Link href={`/products?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link> › {p.name}</p>
      <div className="pdp"><div><Tile cat={p.category} big /></div>
        <div><h1>{p.name} {m.isDemo && <SampleTag />}</h1><p className="lead2">{p.description}</p>
          <h2>Wholesale pricing</h2><div className="tiers">{p.tiers.map((t, i) => <div key={t.minQty} className="tier"><span>{t.minQty}{p.tiers[i + 1] ? `–${p.tiers[i + 1].minQty - 1}` : "+"} units</span><b>{naira(t.unitPrice)}</b><small>per unit</small></div>)}</div>
          <p className="muted sm">Indicative list prices. The final price is set in the manufacturer&apos;s written quotation.</p>
          <h2>Specifications</h2><dl className="spec">{Object.entries(p.attributes).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}<div><dt>Minimum order</dt><dd>{p.moq} units</dd></div><div><dt>Lead time</dt><dd>~{p.leadDays} days</dd></div></dl></div>
        <aside className="buybox"><h2 className="first">Estimate your order</h2><PriceCalc tiers={p.tiers} moq={p.moq} />
          <Link className="btn lg block" href={`/rfq/new?p=${p.id}`}>Request quotation</Link>
          <div className="sup"><Mono name={m.name} cat={m.categories[0]} /><div><Link href={`/manufacturers/${m.id}`}><b>{m.name}</b></Link><small>{m.city}, {m.state}</small></div></div><Badge level={m.level} /></aside></div></div>
  );
}
