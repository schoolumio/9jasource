"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/actions";
import { naira } from "@/lib/constants";

export function Submit({ children, className = "btn", pending: p }: { children: React.ReactNode; className?: string; pending?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending}>{pending ? p ?? "Please wait…" : children}</button>;
}
export function ActionForm({ action, children, className = "form", resetOnSuccess }: { action: (s: FormState, f: FormData) => Promise<FormState>; children: React.ReactNode; className?: string; resetOnSuccess?: boolean }) {
  const [state, act] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (resetOnSuccess && state === null) ref.current?.reset(); }, [state, resetOnSuccess]);
  return <form ref={ref} action={act} className={className}>{state?.error && <p className="err" role="alert">{state.error}</p>}{children}</form>;
}
export function PriceCalc({ tiers, moq }: { tiers: { minQty: number; unitPrice: number }[]; moq: number }) {
  const [q, setQ] = useState(Math.max(moq, moq * 6 > 500 ? moq : 500));
  let u: number | null = null; for (const t of tiers) if (q >= t.minQty) u = t.unitPrice;
  return (
    <>
      <label>Quantity<input id="calcq" type="number" min={1} value={q} onChange={(e) => setQ(Math.max(0, Number(e.target.value) || 0))} /></label>
      <p className="calc" aria-live="polite">{q < moq || u == null ? <span className="warn">Below the minimum order of {moq}</span> : <><span>{naira(u)} <small>per unit</small></span><b>{naira(u * q)}</b><small>indicative total</small></>}</p>
    </>
  );
}
