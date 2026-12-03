import type { Metadata } from "next";
import Link from "next/link";
import { CATS, STATES } from "@/lib/constants";
import { listManufacturers, mfrProductCounts } from "@/lib/queries";
import { MfrCard } from "@/components/ui";

export const metadata: Metadata = { title: "Manufacturers" };
export const dynamic = "force-dynamic";
export default async function Manufacturers({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const [list, counts] = await Promise.all([listManufacturers({ cat: q.cat, state: q.state }), mfrProductCounts()]);
  return (
    <div className="wrap sec"><p className="crumb"><Link href="/">Home</Link> › Manufacturers</p><div className="res-h"><h1>Manufacturers</h1><p className="muted">{list.length} listed</p></div>
      <form className="filters inline-f" action="/manufacturers"><label>Category<select name="cat" defaultValue={q.cat ?? ""}><option value="">All</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>State<select name="state" defaultValue={q.state ?? ""}><option value="">All</option>{STATES.map((c) => <option key={c}>{c}</option>)}</select></label><button className="btn">Apply</button></form>
      <div className="grid">{list.map((m) => <MfrCard key={m.id} m={m} count={counts[m.id]} />)}{!list.length && <div className="empty"><p>No manufacturers match these filters.</p></div>}</div></div>
  );
}
