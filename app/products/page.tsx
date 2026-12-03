import type { Metadata } from "next";
import Link from "next/link";
import { CATS, STATES } from "@/lib/constants";
import { listProducts } from "@/lib/queries";
import { ProductCard } from "@/components/ui";

export const metadata: Metadata = { title: "Products" };
export const dynamic = "force-dynamic";
type SP = Promise<Record<string, string | undefined>>;
export default async function Products({ searchParams }: { searchParams: SP }) {
  const q = await searchParams;
  const minl = Math.min(3, Math.max(0, Number(q.minl) || 0));
  const list = await listProducts({ q: q.q, cat: CATS.includes(q.cat as never) ? q.cat : undefined, state: q.state, minl, sort: q.sort });
  const active = [q.q && `“${q.q}”`, q.cat, q.state, minl > 0 && `L${minl}+`].filter(Boolean);
  return (
    <div className="wrap sec"><p className="crumb"><Link href="/">Home</Link> › Products</p>
      <div className="layout"><aside className="side"><form className="filters" action="/products"><h2>Filters</h2><input type="hidden" name="q" defaultValue={q.q ?? ""} />
        <label>Category<select name="cat" defaultValue={q.cat ?? ""}><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Manufacturer state<select name="state" defaultValue={q.state ?? ""}><option value="">All states</option>{STATES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Minimum verification<select name="minl" defaultValue={String(minl)}>{[0, 1, 2, 3].map((l) => <option key={l} value={l}>{l ? `Level ${l} and above` : "Any level"}</option>)}</select></label>
        <label>Sort by<select name="sort" defaultValue={q.sort ?? ""}><option value="">Newest</option><option value="low">Lowest price</option><option value="moq">Lowest MOQ</option></select></label>
        <button className="btn block">Apply filters</button><Link className="btn ghost block" href="/products">Clear all</Link></form></aside>
        <section><div className="res-h"><h1>{q.q ? `Results for “${q.q}”` : q.cat ?? "All products"}</h1><p className="muted">{list.length} product{list.length === 1 ? "" : "s"} {active.length ? "· " + active.join(" · ") : ""}</p></div>
          <div className="grid g3">{list.map((p) => <ProductCard key={p.id} p={p} />)}{!list.length && <div className="empty"><h3>No products match</h3><p>Try removing a filter, or post an RFQ and let manufacturers come to you.</p><Link className="btn" href="/rfq/new">Post an RFQ</Link></div>}</div></section></div></div>
  );
}
