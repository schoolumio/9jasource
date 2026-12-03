import type { Metadata } from "next";
import { ActionForm, Submit } from "@/components/forms";
import { registerMakerAction } from "@/app/actions";
import { CATS, STATES } from "@/lib/constants";
export const metadata: Metadata = { title: "List your factory" };
export default function RegisterMaker() {
  return (
    <div className="wrap sec narrow"><h1>List your factory</h1><p className="muted">Create a free profile. You start at <b>Level 0 · Listed</b>; the 9jaSource team then verifies you in stages.</p>
      <ActionForm action={registerMakerAction}>
        <fieldset><legend><span className="n">1</span> You</legend><div className="row"><label>Owner name<input name="owner" required autoComplete="name" /></label><label>Phone / WhatsApp<input name="phone" required inputMode="tel" placeholder="08012345678" /></label></div>
          <div className="row"><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>Password (8+ characters)<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label></div></fieldset>
        <fieldset><legend><span className="n">2</span> Your business</legend><label>Business name<input name="name" required /></label>
          <div className="row"><label>City<input name="city" required defaultValue="Aba" /></label><label>State<select name="state" defaultValue="Abia">{STATES.map((s) => <option key={s}>{s}</option>)}</select></label></div>
          <label>Workshop / factory address<input name="address" required /></label><label>Main category<select name="cat">{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>About your business<textarea name="about" rows={3} required /></label>
          <div className="row"><label>Minimum order quantity<input type="number" name="moq" min={1} required defaultValue={50} /></label><label>Typical lead time (days)<input type="number" name="lead" min={1} required defaultValue={21} /></label></div></fieldset>
        <Submit className="btn lg">Create profile</Submit></ActionForm></div>
  );
}
