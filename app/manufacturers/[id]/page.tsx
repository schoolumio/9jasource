import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getManufacturer, productsOf } from "@/lib/queries";
import { CHECKS, HUE } from "@/lib/constants";
import { Badge, Mono, ProductCard, SampleTag } from "@/components/ui";

export const dynamic = "force-dynamic";
type Params = Promise<{ id: string }>;
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> { const m = await getManufacturer((await params).id); return { title: m?.name ?? "Manufacturer", description: m?.about }; }
export default async function ManufacturerPage({ params }: { params: Params }) {
  const m = await getManufacturer((await params).id); if (!m) notFound();
  const ps = await productsOf(m.id), h = HUE[m.categories[0]] ?? 150;
  return (
    <>
      <section className="mhead" style={{ "--h": h } as React.CSSProperties}><div className="wrap"><p className="crumb light"><Link href="/manufacturers">Manufacturers</Link> › {m.name}</p>
        <div className="mh-in"><Mono name={m.name} cat={m.categories[0]} xl /><div><h1>{m.name} {m.isDemo && <SampleTag />}</h1><p>{m.city}, {m.state} · {m.categories.join(", ")}</p><p><Badge level={m.level} /></p></div><Link className="btn gold lg" href={`/rfq/new?m=${m.id}`}>Request a quotation</Link></div></div></section>
      <div className="wrap sec"><div className="layout r"><section><h2 className="first">About</h2><p>{m.about}</p>
        <h2>Verification record</h2><ul className="checks">{CHECKS.map(([k, label]) => <li key={k} className={m.checks[k] ? "ok" : ""}><span>{m.checks[k] ? "✔" : "○"}</span>{label}<em>{m.checks[k] ? "Completed" : "Not completed"}</em></li>)}</ul>
        <p className="note">{m.isDemo ? "Sample business: the checks shown are illustrative and were not performed." : m.level ? "Checks above were completed by 9jaSource staff." : "Not yet verified. Treat all claims as self-declared."}</p>
        <h2>Products ({ps.length})</h2><div className="grid g2">{ps.map((p) => <ProductCard key={p.id} p={p} />)}{!ps.length && <p>No products listed yet.</p>}</div></section>
        <aside><div className="card facts"><h2 className="first">Business facts</h2><dl>
          <div><dt>Minimum order</dt><dd>{m.moq} units</dd></div><div><dt>Capacity</dt><dd>{m.capacity}</dd></div><div><dt>Typical lead time</dt><dd>~{m.leadDays} days</dd></div>
          <div><dt>Customisation</dt><dd>{m.customisation.join(", ") || "—"}</dd></div><div><dt>Certifications</dt><dd>{m.certifications.join(", ") || "None on file"}</dd></div><div><dt>Export-ready</dt><dd>{m.exportReady ? "Self-declared" : "No"}</dd></div><div><dt>Reviews</dt><dd>None yet — open after completed orders</dd></div></dl>
          <Link className="btn block" href={`/rfq/new?m=${m.id}`}>Request a quotation</Link><p className="muted sm">Contact details are shared after a quotation request.</p></div></aside></div></div>
    </>
  );
}
