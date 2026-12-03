import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionForm, Submit } from "@/components/forms";
import { loginAction, registerBuyerAction, demoLoginAction } from "@/app/actions";
import { DEMO_MODE, DEMO_DOMAIN } from "@/lib/constants";
import { getUser, homeFor, safeNext } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const n = safeNext(next) ?? "";
  const u = await getUser(); if (u && !error) redirect(n || homeFor(u.role));
  const personas = [["Buyer", "Lagos retailer sourcing shoes in bulk", "buyer"], ["Manufacturer", "Aba footwear workshop (sample)", "maker"], ["Admin", "Verification & operations team", "admin"]];
  return (
    <div className="wrap sec"><h1>Sign in to 9jaSource</h1>{error === "wrong-role" && <p className="err">That page needs a different account type. Please sign in with the right account.</p>}
      <div className="login-grid"><div><h2 className="first">Sign in</h2>
        <ActionForm action={loginAction}><input type="hidden" name="next" value={n} /><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>Password<input name="password" type="password" required autoComplete="current-password" /></label><Submit>Sign in</Submit></ActionForm>
        {DEMO_MODE && <div className="demobox"><h3>Demo accounts</h3><p className="sm muted">One-click access to sample accounts for this demo environment.</p>
          {personas.map(([t, d, k]) => <form key={k} action={demoLoginAction}><input type="hidden" name="email" value={`${k}${DEMO_DOMAIN}`} /><input type="hidden" name="next" value={n} /><button className="btn ghost" title={d}>{t}</button></form>)}</div>}</div>
        <div><h2 className="first">Create a buyer account</h2>
          <ActionForm action={registerBuyerAction}><input type="hidden" name="next" value={n} /><div className="row"><label>Full name<input name="name" required autoComplete="name" /></label><label>Company<input name="company" required autoComplete="organization" /></label></div>
            <div className="row"><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>Phone (Nigerian)<input name="phone" required inputMode="tel" placeholder="08012345678" autoComplete="tel" /></label></div>
            <label>Password (8+ characters)<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label><Submit>Create buyer account</Submit></ActionForm>
          <p className="muted sm">Manufacturer? <a href="/register-manufacturer">List your factory</a></p></div></div></div>
  );
}
