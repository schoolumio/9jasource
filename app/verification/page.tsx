import type { Metadata } from "next";
import { BADGES } from "@/lib/constants";
export const metadata: Metadata = { title: "How verification works" };
export default function Verification() {
  return (
    <div className="wrap sec narrow"><h1>How verification works</h1><p className="muted">A badge appears only after staff record the matching checks. Self-declared information is always labelled as such.</p>
      {BADGES.map((b) => <div key={b.lvl} className="card lvl-row"><span className={`badge b${b.lvl}`}>L{b.lvl}</span><div><h3>{b.name}</h3><p>{b.desc}</p></div></div>)}
      <p className="note">Verification reduces risk but does not guarantee product quality or delivery. 9jaSource does not hold funds, provide escrow or insure shipments.</p></div>
  );
}
