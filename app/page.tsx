import Link from "next/link";
import { CATS, BADGES, HUE } from "@/lib/constants";
import { listProducts, listManufacturers, categoryCounts, mfrProductCounts } from "@/lib/queries";
import { getUser, homeFor } from "@/lib/auth";
import { Icon, ProductCard, MfrCard } from "@/components/ui";

export const dynamic = "force-dynamic";
const ROWS = [["Finding suppliers", "Walk the market, rely on referrals and social media", "Search by category, location, MOQ and verification level"], ["Agreeing a price", "Verbal negotiation, message by message", "Written quotation: unit price, quantity, lead time, validity"], ["Judging credibility", "Reputation and trust in the individual", "Staged checks, each one recorded and dated"], ["Placing the order", "Phone call and a deposit", "Purchase order tied to the accepted quotation"], ["Following production", "Calling to ask", "Order stages visible to both parties"], ["Resolving a problem", "Informal, often no record", "Dispute opened against the order, with its history"]];

function Floor({ title, sub, cats, hue, items }: { title: string; sub: string; cats: string[]; hue: number; items: React.ComponentProps<typeof ProductCard>["p"][] }) {
  return (
    <section className="wrap sec"><div className="floor"><Link className="floor-ban" href={`/products?cat=${encodeURIComponent(cats[0])}`} style={{ "--h": hue } as React.CSSProperties}><p className="kicker light">Collection</p><h3>{title}</h3><p>{sub}</p><span className="btn gold sm">Browse {cats[0].toLowerCase()} →</span></Link>
      <div className="floor-grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div></div></section>
  );
}
export default async function Home() {
  const [counts, mcounts, abaAll, foot, bags, user] = await Promise.all([categoryCounts(), mfrProductCounts(), listManufacturers({ city: "Aba" }), listProducts({ cats: ["Footwear", "Leather goods"], limit: 4 }), listProducts({ cats: ["Bags and luggage", "Garments and fashion"], limit: 4 }), getUser()]);
  const aba = abaAll.slice(0, 4);
  return (
    <>
      <section className="mh"><div className="wrap mh-grid">
        <nav className="sidecat" aria-label="Categories"><h2>Categories</h2><ul>{CATS.map((c) => <li key={c}><Link href={`/products?cat=${encodeURIComponent(c)}`}><span className="si" style={{ "--h": HUE[c] } as React.CSSProperties}><Icon cat={c} size={20} /></span><span>{c}</span><i>›</i></Link></li>)}</ul></nav>
        <div className="banner"><p className="kicker light">Pilot cluster · Aba, Abia State</p><h1>Source directly from<br /><em>Nigerian manufacturers</em></h1>
          <p className="lede">Wholesale price tiers, staged supplier verification and written quotations, with a record of every order.</p>
          <div className="b-actions"><Link className="btn gold lg" href="/products?q=shoes">Browse Aba footwear</Link><Link className="btn lg outline" href="/register-manufacturer">List your factory</Link></div>
          <ul className="b-tags"><li>MOQ &amp; lead times shown</li><li>Naira pricing</li><li>Staged verification</li><li>Order tracking</li></ul>
          <div className="b-tiles">{["Footwear", "Leather goods", "Bags and luggage", "Garments and fashion"].map((c) => <Link key={c} href={`/products?cat=${encodeURIComponent(c)}`} style={{ "--h": HUE[c] } as React.CSSProperties}><Icon cat={c} size={38} /><span>{c}<small>{counts[c] ?? 0} listings</small></span></Link>)}</div></div>
        <aside className="rail"><form className="rfq-q" action="/rfq/new"><h2>Request a quotation</h2><p className="muted sm">Tell suppliers what you need. Compare written quotes.</p>
          <label>Product<input name="pn" required placeholder="e.g. Men's leather loafers" /></label><div className="row"><label>Quantity<input type="number" name="qty" min={1} required placeholder="500" /></label><label>Deliver to<input name="dest" placeholder="City, State" /></label></div>
          <button className="btn gold block">Get quotations</button><p className="sm muted c">Free for buyers during the pilot</p></form>
          <div className="rail-b">{user ? <><p><b>Signed in</b> as {user.role}</p><Link className="btn ghost block" href={homeFor(user.role)}>Open dashboard</Link></> : <><p><b>New to 9jaSource?</b></p><Link className="btn ghost block" href="/login">Sign in / join</Link></>}</div></aside></div></section>
      <section className="trustbar"><div className="wrap tb-in"><div><b>Verification in levels</b><span>Badges only after checks are recorded</span></div><div><b>Written quotations</b><span>Price, quantity, lead time, validity</span></div><div><b>Purchase orders</b><span>Production stages and dispute history</span></div><div><b>Built for Nigeria</b><span>₦ pricing · +234 numbers · mobile-first</span></div></div></section>
      <Floor title="Footwear & leather goods" sub="Loafers, sandals, safety boots, belts and finished leather from Aba and Kano workshops." cats={["Footwear", "Leather goods"]} hue={150} items={foot} />
      <Floor title="Bags, uniforms & garments" sub="School and corporate bags, polo shirts and uniforms made to specification." cats={["Bags and luggage", "Garments and fashion"]} hue={215} items={bags} />
      <section className="rfqband"><div className="wrap rb-in"><div><p className="kicker light">Request for quotation</p><h2>One request. Several written quotations.</h2><p>Describe the product, quantity, delivery place and date. Matching manufacturers respond with a priced quotation you can compare, then accept to create a purchase order.</p><Link className="btn gold lg" href="/rfq/new">Post an RFQ</Link></div>
        <div className="doc" aria-label="Example quotation comparison"><div className="doc-h"><span>Illustrative example</span><span>Not real data</span></div><h3>Men&apos;s leather loafers — 500 pairs</h3><table className="dt"><thead><tr><th>Supplier</th><th>Level</th><th>Lead</th><th className="r">Unit price</th></tr></thead><tbody><tr className="best"><td><b>Supplier A</b><small>Aba</small></td><td>L2</td><td>21 d</td><td className="r"><b>₦15,200</b></td></tr><tr><td><b>Supplier B</b><small>Aba</small></td><td>L1</td><td>28 d</td><td className="r">₦15,900</td></tr><tr><td><b>Supplier C</b><small>Kano</small></td><td>L0</td><td>30 d</td><td className="r">₦14,800</td></tr></tbody></table></div></div></section>
      <section className="wrap sec"><div className="sec-h"><div><p className="kicker">Suppliers</p><h2>Manufacturers in Aba</h2></div><Link className="arrow" href="/manufacturers">All manufacturers →</Link></div><div className="grid g4">{aba.map((m) => <MfrCard key={m.id} m={m} count={mcounts[m.id]} />)}</div></section>
      <section className="dark"><div className="wrap dark-in"><div><p className="kicker light">Why Aba first</p><h2>Aba already makes it. Buyers can&apos;t always find it.</h2></div><div><p>Aba has long been associated with footwear, leather goods, garments and bags. Production is concentrated, makers are within reach of a field team, and buyers already travel there. That makes it the right place to prove that verification, quotations and order records work before expanding to Kano, Lagos, Nnewi, Onitsha and Ogun.</p></div></div></section>
      <section className="wrap sec"><div className="sec-h"><div><p className="kicker">Method</p><h2>From informal sales to structured trade</h2></div></div>
        <table className="cmp"><thead><tr><th></th><th>Typical today <em>(hypothesis — to validate in discovery)</em></th><th>With 9jaSource</th></tr></thead><tbody>{ROWS.map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table></section>
      <section className="wrap sec"><div className="sec-h"><div><p className="kicker">Trust</p><h2>Four levels, defined in advance</h2></div><Link className="arrow" href="/verification">How verification works →</Link></div>
        <div className="ladder">{BADGES.map((b) => <div key={b.lvl} className={`rung r${b.lvl}`}><span className="lv">Level {b.lvl}</span><h3>{b.name}</h3><p>{b.desc}</p></div>)}</div></section>
      <section className="wrap sec duo"><div className="pane"><p className="kicker">For buyers</p><h2>Post what you need. Compare written quotations.</h2><Link className="btn lg" href="/rfq/new">Request a quotation</Link></div><div className="pane alt"><p className="kicker">For manufacturers</p><h2>Create a free profile and receive qualified RFQs.</h2><Link className="btn lg gold" href="/register-manufacturer">List your factory</Link></div></section>
    </>
  );
}
