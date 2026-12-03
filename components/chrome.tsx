import Link from "next/link";
import { getUser, homeFor } from "@/lib/auth";
import { logoutAction } from "@/app/actions";
import { CATS, DEMO_MODE } from "@/lib/constants";

export async function Header() {
  const u = await getUser();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {DEMO_MODE && <div className="util"><div className="wrap"><span>Demo environment · sample manufacturers and prices are fictional · payment, verification-partner and logistics integrations are not connected</span><span className="hide-sm">Pilot cluster: Aba, Abia State</span></div></div>}
      <header className="top"><div className="wrap bar">
        <Link className="logo" href="/" aria-label="9jaSource home"><svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="3" fill="#cfa85a" /><path d="M8 24V10l8-4 8 4v14M8 10l8 4 8-4M16 14v12" stroke="#06231a" strokeWidth="2.2" fill="none" strokeLinejoin="round" /></svg><span>9ja<b>Source</b></span></Link>
        <form className="search" action="/products" role="search"><label className="sr" htmlFor="q">Search</label>
          <select name="cat" aria-label="Category" defaultValue=""><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <input id="q" name="q" placeholder="Search products, e.g. leather shoes, school bags, uniforms" autoComplete="off" /><button className="btn gold">Search</button></form>
        <div className="acts">{u ? <><Link href={homeFor(u.role)}>Dashboard</Link><form action={logoutAction}><button className="link">Sign out</button></form></> : <><Link href="/login">Sign in</Link><Link className="btn gold sm" href="/register-manufacturer">List your factory</Link></>}</div></div>
        <nav className="catnav" aria-label="Main"><div className="wrap"><Link href="/products">All products</Link><Link href="/manufacturers">Manufacturers</Link>{["Footwear", "Leather goods", "Bags and luggage", "Garments and fashion"].map((c) => <Link key={c} className="hide-sm" href={`/products?cat=${encodeURIComponent(c)}`}>{c}</Link>)}<Link href="/verification">Verification</Link><Link href="/rfq/new" className="rfqlink">Request a quotation</Link></div></nav>
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer><div className="wrap fgrid"><div><div className="logo light"><span>9ja<b>Source</b></span></div><p>Digital trade infrastructure for Nigerian manufacturing. Pilot cluster: Aba, Abia State.</p></div>
      <div><h4>Buyers</h4><Link href="/products">Browse products</Link><Link href="/manufacturers">Find manufacturers</Link><Link href="/rfq/new">Request a quotation</Link></div>
      <div><h4>Manufacturers</h4><Link href="/register-manufacturer">List your factory</Link><Link href="/verification">Verification levels</Link><Link href="/login">Sign in</Link></div>
      <div><h4>Important</h4><p className="sm">Payments are arranged directly between buyer and manufacturer; 9jaSource does not hold funds. Verification levels reflect only the checks recorded for each manufacturer.</p></div></div></footer>
  );
}
