/* 9jaSource prototype — single-page app, no build step. State lives in localStorage.
   PROTOTYPE ONLY: no real authentication, payments, verification or logistics. */
(function () {
  "use strict";
  const KEY = "9jasource.proto.v1";
  const $app = document.getElementById("app");
  const clone = o => JSON.parse(JSON.stringify(o));
  let S;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    const s = clone(window.SEED); s.session = null; s.seq = 100; s.cats = undefined; return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  S = load();
  const CATS = SEED.CATS, BADGES = SEED.BADGES, CHECKS = SEED.CHECKS;
  const STAGES = ["Order confirmed", "In production", "Quality check", "Dispatched", "Delivered"];
  const uid = p => p + (++S.seq);
  const today = () => new Date().toISOString().slice(0, 10);

  // ---------- helpers ----------
  const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const naira = n => "₦" + Number(n).toLocaleString("en-NG");
  const mf = id => S.manufacturers.find(m => m.id === id);
  const prod = id => S.products.find(p => p.id === id);
  const user = id => S.users.find(u => u.id === id);
  const level = m => { const c = m.checks; if (!c.identity || !c.registration) return 0; if (!c.premises) return 1; if (!c.quality || !c.reference) return 2; return 3; };
  const unitFor = (p, q) => { let u = null; p.tiers.forEach(t => { if (q >= t.min) u = t.price; }); return u; };
  const me = () => S.session;
  const go = h => { location.hash = h; };
  const toast = m => { const t = document.getElementById("toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 4000); };
  const badge = m => { const l = level(m); return `<span class="badge b${l}" title="${e(BADGES[l].desc)}">${l ? "✔ " : ""}L${l} · ${e(BADGES[l].name)}</span>`; };
  const demoTag = '<span class="demo">DEMO DATA</span>';
  const ph = (cat) => `<div class="ph" role="img" aria-label="Placeholder for ${e(cat)} product photo"><span>${e(cat)}</span><small>Illustrative placeholder.<br>Real factory photos required.</small></div>`;

  // ---------- layout ----------
  function header() {
    const s = me();
    const nav = s ? `<a href="#/${s.role === "buyer" ? "buyer" : s.role === "maker" ? "maker" : "admin"}">My dashboard</a><button class="link" data-act="logout">Sign out (${e(s.role)})</button>`
      : `<a href="#/login">Sign in</a><a class="btn sm" href="#/register-manufacturer">List your factory</a>`;
    return `<header class="top"><a class="skip" href="#main">Skip to content</a>
      <div class="wrap bar"><a class="logo" href="#/" aria-label="9jaSource home"><span class="mark">9</span>jaSource</a>
      <form class="search" data-form="search" role="search"><label class="sr" for="q">Search products</label>
        <input id="q" name="q" placeholder="Search Nigerian-made products, e.g. shoes" autocomplete="off"><button class="btn">Search</button></form>
      <nav aria-label="Main"><a href="#/products">Products</a><a href="#/manufacturers">Manufacturers</a><a href="#/rfq/new">Post RFQ</a>${nav}</nav></div></header>
      <div class="proto-banner">PROTOTYPE · fictional demo data · no real payments, verification or logistics are operational</div>`;
  }
  function footer() {
    return `<footer><div class="wrap"><p><strong>9jaSource</strong> is a provisional working name — trademark, domain and CAC business-name availability are unchecked. Aba, Abia State pilot concept.</p>
    <p><button class="link" data-act="reset">Reset demo data</button> · <a href="#/verification">How verification works</a></p></div></footer>`;
  }

  // ---------- pages ----------
  function home() {
    const aba = S.manufacturers.filter(m => m.city === "Aba");
    return `<section class="hero"><div class="wrap hero-in"><div>
      <p class="eyebrow">Digital trade infrastructure · Aba pilot</p>
      <h1>Source directly from Nigerian manufacturers.</h1>
      <p class="lead">Discover factories, compare wholesale prices, and request quotations for bulk orders — starting with Aba's footwear, leather, bag and garment makers.</p>
      <form class="hero-search" data-form="search"><label class="sr" for="hq">What are you sourcing?</label><input id="hq" name="q" placeholder="e.g. leather shoes, school bags, uniforms"><button class="btn lg">Find suppliers</button></form>
      <p class="chips">Popular: ${["shoes", "bags", "polo", "leather", "uniform"].map(w => `<a href="#/products?q=${w}">${w}</a>`).join("")}</p></div>
      <aside class="how"><h2>How it works</h2><ol><li><b>Search</b> products or post an RFQ</li><li><b>Compare</b> manufacturers, tier prices and verification level</li><li><b>Request quotes</b> for your quantity</li><li><b>Order</b> with a purchase order and track production</li></ol></aside></div></section>
    <section class="wrap sec"><h2>Browse by category</h2><div class="cats">${CATS.slice(0, 11).map(c => `<a class="cat" href="#/products?cat=${encodeURIComponent(c)}">${e(c)}<small>${S.products.filter(p => p.cat === c).length} listings</small></a>`).join("")}</div></section>
    <section class="wrap sec"><h2>Aba manufacturers ${demoTag}</h2><div class="grid">${aba.map(mCard).join("")}</div></section>
    <section class="wrap sec trust"><h2>Trust is built in levels, not claimed</h2><div class="grid4">${BADGES.map(b => `<div class="card"><span class="badge b${b.lvl}">L${b.lvl}</span><h3>${e(b.name)}</h3><p>${e(b.desc)}</p></div>`).join("")}</div>
    <p class="note">No demo manufacturer in this prototype has actually been verified. Badges shown illustrate the workflow only.</p></section>`;
  }
  function mCard(m) {
    return `<article class="card mc"><div class="mc-top">${badge(m)}</div><h3><a href="#/m/${m.id}">${e(m.name)}</a></h3>
      <p class="muted">📍 ${e(m.city)}, ${e(m.state)} · ${e(m.cats.join(", "))}</p><p>${e(m.about)}</p>
      <p class="meta">MOQ ${m.moq} · Lead time ~${m.leadDays} days</p><a class="btn ghost" href="#/m/${m.id}">View profile</a></article>`;
  }
  function pCard(p) {
    const m = mf(p.mid), lo = p.tiers[p.tiers.length - 1].price, hi = p.tiers[0].price;
    return `<article class="card pc">${ph(p.cat)}<h3><a href="#/p/${p.id}">${e(p.name)}</a></h3>
      <p class="price">${naira(lo)} – ${naira(hi)} <small>per unit</small></p><p class="meta">MOQ ${p.moq} · ${e(m ? m.city : "")}, ${e(m ? m.state : "")}</p>
      <p class="muted sm">${e(m ? m.name : "")}</p>${m ? badge(m) : ""}</article>`;
  }
  function query() { const q = location.hash.split("?")[1] || ""; return Object.fromEntries(new URLSearchParams(q)); }

  function products() {
    const q = query(), kw = (q.q || "").toLowerCase().trim();
    const syn = { shoes: ["footwear", "shoe", "loafer", "boot", "sandal", "slide"], shoe: ["footwear", "shoe", "loafer", "boot", "sandal", "slide"] };
    const terms = kw ? (syn[kw] || [kw]) : [];
    let list = S.products.filter(p => {
      const m = mf(p.mid); if (!m) return false;
      if (q.cat && p.cat !== q.cat) return false;
      if (q.state && m.state !== q.state) return false;
      if (q.minl && level(m) < +q.minl) return false;
      if (terms.length) { const hay = (p.name + " " + p.cat + " " + p.desc + " " + m.name).toLowerCase(); if (!terms.some(t => hay.includes(t))) return false; }
      return true;
    });
    const states = [...new Set(S.manufacturers.map(m => m.state))].sort();
    return `<div class="wrap sec"><h1>Products ${demoTag}</h1><form class="filters" data-form="filter" data-target="products">
      <input type="hidden" name="q" value="${e(q.q || "")}">
      <label>Category<select name="cat"><option value="">All</option>${CATS.map(c => `<option ${q.cat === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
      <label>State<select name="state"><option value="">All</option>${states.map(c => `<option ${q.state === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
      <label>Min. verification<select name="minl">${[0, 1, 2, 3].map(l => `<option value="${l}" ${+q.minl === l ? "selected" : ""}>${l ? "L" + l + "+" : "Any"}</option>`).join("")}</select></label>
      <button class="btn">Apply</button></form>
      <p class="muted">${list.length} result${list.length === 1 ? "" : "s"}${q.q ? ` for “${e(q.q)}”` : ""}</p>
      <div class="grid">${list.map(pCard).join("") || `<div class="card"><p>No matches. Try fewer filters, or <a href="#/rfq/new">post an RFQ</a> and let manufacturers come to you.</p></div>`}</div></div>`;
  }
  function manufacturers() {
    const q = query(); let list = S.manufacturers.filter(m => (!q.state || m.state === q.state) && (!q.cat || m.cats.includes(q.cat)));
    const states = [...new Set(S.manufacturers.map(m => m.state))].sort();
    return `<div class="wrap sec"><h1>Manufacturers ${demoTag}</h1><form class="filters" data-form="filter" data-target="manufacturers">
      <label>Category<select name="cat"><option value="">All</option>${CATS.map(c => `<option ${q.cat === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
      <label>State<select name="state"><option value="">All</option>${states.map(c => `<option ${q.state === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
      <button class="btn">Apply</button></form><div class="grid">${list.map(mCard).join("")}</div></div>`;
  }
  function mPage(id) {
    const m = mf(id); if (!m) return notFound();
    const l = level(m), ps = S.products.filter(p => p.mid === id);
    return `<div class="wrap sec"><p class="crumb"><a href="#/manufacturers">Manufacturers</a> › ${e(m.name)}</p>
      <div class="profile"><div><h1>${e(m.name)}</h1>${m.demo ? demoTag : ""} ${badge(m)}
      <p class="muted">📍 ${e(m.address)}</p><p>${e(m.about)}</p>
      <h2>Verification</h2><ul class="checks">${CHECKS.map(c => `<li class="${m.checks[c[0]] ? "ok" : ""}">${m.checks[c[0]] ? "✔" : "○"} ${e(c[1])}</li>`).join("")}</ul>
      <p class="note">${m.demo ? "Demo business: these checks are illustrative and were not performed." : l ? "Checks above were completed by 9jaSource staff." : "Not yet verified. Treat all claims as self-declared."}</p></div>
      <aside class="card facts"><h2>Business facts</h2><dl><dt>Categories</dt><dd>${e(m.cats.join(", "))}</dd><dt>Minimum order</dt><dd>${m.moq} units</dd><dt>Capacity</dt><dd>${e(m.capacity)}</dd><dt>Typical lead time</dt><dd>~${m.leadDays} days</dd>
      <dt>Customisation</dt><dd>${e(m.custom.join(", ") || "—")}</dd><dt>Certifications</dt><dd>${e(m.certs.join(", ") || "None on file")}</dd><dt>Export-ready</dt><dd>${m.exportReady ? "Self-declared yes" : "No"}</dd><dt>Reviews</dt><dd>None yet — reviews open only after completed orders.</dd></dl>
      <a class="btn" href="#/rfq/new?m=${m.id}">Request a quotation</a><p class="muted sm">Direct phone/WhatsApp details are shared after a quotation request.</p></aside></div>
      <h2>Product catalogue</h2><div class="grid">${ps.map(pCard).join("") || "<p>No products listed yet.</p>"}</div></div>`;
  }
  function pPage(id) {
    const p = prod(id); if (!p) return notFound(); const m = mf(p.mid);
    return `<div class="wrap sec"><p class="crumb"><a href="#/products">Products</a> › ${e(p.cat)} › ${e(p.name)}</p>
      <div class="profile"><div>${ph(p.cat)}</div><div><h1>${e(p.name)}</h1>${demoTag}
      <p>${e(p.desc)}</p><h2>Wholesale price tiers</h2><table><thead><tr><th>Quantity</th><th>Unit price</th></tr></thead><tbody>${p.tiers.map((t, i) => `<tr><td>${t.min}${p.tiers[i + 1] ? "–" + (p.tiers[i + 1].min - 1) : "+"}</td><td>${naira(t.price)}</td></tr>`).join("")}</tbody></table>
      <p class="muted sm">Indicative list prices (demo). Final price is set in the manufacturer's quotation.</p>
      <label class="calc">Quantity <input type="number" id="calcq" min="1" value="${p.moq}" data-calc="${p.id}"></label><p id="calcout" class="price"></p>
      <h2>Options</h2><ul>${Object.entries(p.variants).map(([k, v]) => `<li><b>${e(k)}:</b> ${e(v)}</li>`).join("")}<li><b>MOQ:</b> ${p.moq} · <b>Lead time:</b> ~${p.leadDays} days</li></ul>
      <a class="btn lg" href="#/rfq/new?p=${p.id}">Request quotation</a>
      <div class="card"><h3>Supplier</h3><p><a href="#/m/${m.id}">${e(m.name)}</a><br>📍 ${e(m.city)}, ${e(m.state)}</p>${badge(m)}</div></div></div></div>`;
  }

  function rfqNew() {
    const q = query(), p = q.p ? prod(q.p) : null, m = q.m ? mf(q.m) : (p ? mf(p.mid) : null);
    const states = [...new Set(S.manufacturers.map(x => x.state))].sort();
    const qty = p ? Math.max(p.moq, 500) : "";
    return `<div class="wrap sec narrow"><h1>Request for quotation</h1>
      ${m ? `<p class="card">Sending directly to <b>${e(m.name)}</b> (${e(m.city)}). <a href="#/rfq/new">Make it open to all matching manufacturers</a></p>` : `<p class="muted">Open RFQ: visible to manufacturers whose category and location match.</p>`}
      <form class="form" data-form="rfq"><input type="hidden" name="mid" value="${m ? m.id : ""}">
      <label>Product needed<input name="product" required value="${e(p ? p.name.replace(" (demo)", "") : "")}" placeholder="e.g. Men's leather loafers"></label>
      <label>Category<select name="cat">${CATS.map(c => `<option ${(p && p.cat === c) || (m && !p && m.cats[0] === c) ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
      <label>Specifications<textarea name="specs" rows="3" required placeholder="Material, sizes, colours, standards…"></textarea></label>
      <div class="row"><label>Quantity<input type="number" name="qty" min="1" required value="${qty}"></label>
      <label>Preferred manufacturer state<select name="loc"><option value="">Any</option>${states.map(s => `<option ${m && m.state === s ? "selected" : ""}>${e(s)}</option>`).join("")}</select></label></div>
      <div class="row"><label>Budget per unit — min (₦, optional)<input type="number" name="bmin" min="0"></label><label>Budget per unit — max (₦, optional)<input type="number" name="bmax" min="0"></label></div>
      <div class="row"><label>Delivery city<input name="destCity" required placeholder="e.g. Lagos"></label><label>Delivery state<input name="destState" required placeholder="e.g. Lagos"></label></div>
      <label>Required delivery date<input type="date" name="needBy" required min="${today()}"></label>
      <label>Customisation (logo, labels, packaging)<textarea name="custom" rows="2"></textarea></label>
      <button class="btn lg">Submit RFQ</button></form></div>`;
  }

  function login() {
    return `<div class="wrap sec narrow"><h1>Sign in</h1><p class="note">Prototype: no passwords are used or stored. Choose a demo persona to walk through each journey.</p>
      <div class="grid3"><div class="card"><h3>Buyer</h3><p>Lagos retailer sourcing shoes in bulk.</p><button class="btn" data-act="demo" data-role="b1">Continue as demo buyer</button></div>
      <div class="card"><h3>Manufacturer</h3><p>Aba footwear workshop (fictional).</p><button class="btn" data-act="demo" data-role="u_m1">Continue as demo manufacturer</button></div>
      <div class="card"><h3>Admin</h3><p>9jaSource verification team.</p><button class="btn" data-act="demo" data-role="u_admin">Continue as demo admin</button></div></div>
      <h2>Create a buyer account</h2><form class="form" data-form="register-buyer"><label>Full name<input name="name" required></label><label>Company<input name="company" required></label>
      <label>Email<input type="email" name="email" required></label><label>Phone (Nigerian format)<input name="phone" required placeholder="08012345678 or +2348012345678" pattern="^(\\+234|0)[789][01]\\d{8}$" title="Nigerian mobile number, e.g. 08012345678"></label>
      <button class="btn">Register as buyer</button></form></div>`;
  }
  function regMaker() {
    return `<div class="wrap sec narrow"><h1>List your factory</h1><p>Create a free profile. You start at <b>L0 · Listed</b>; the 9jaSource team then verifies you in stages.</p>
      <form class="form" data-form="register-maker"><label>Owner name<input name="owner" required></label><label>Business name<input name="name" required></label>
      <label>Email<input type="email" name="email" required></label><label>Phone / WhatsApp<input name="phone" required pattern="^(\\+234|0)[789][01]\\d{8}$" title="Nigerian mobile number, e.g. 08012345678" placeholder="08012345678"></label>
      <div class="row"><label>City<input name="city" required value="Aba"></label><label>State<input name="state" required value="Abia"></label></div>
      <label>Workshop / factory address<input name="address" required></label>
      <label>Main category<select name="cat">${CATS.map(c => `<option>${e(c)}</option>`).join("")}</select></label>
      <label>About your business<textarea name="about" rows="3" required></textarea></label>
      <div class="row"><label>Minimum order quantity<input type="number" name="moq" min="1" required value="50"></label><label>Typical lead time (days)<input type="number" name="lead" min="1" required value="21"></label></div>
      <button class="btn lg">Create profile</button></form></div>`;
  }

  // ---------- dashboards ----------
  const statusPill = s => `<span class="pill ${e(s)}">${e(s)}</span>`;
  function quoteRow(q, canAccept) {
    const m = mf(q.mid);
    return `<div class="quote"><p><b>${e(m.name)}</b> ${q.demo ? '<span class="demo">DEMO AUTO-QUOTE</span>' : ""} ${statusPill(q.status)}</p>
      <p>${naira(q.unit)} / unit × ${q.qty} = <b>${naira(q.unit * q.qty)}</b> · Lead time ${q.lead} days · Valid until ${e(q.valid)}</p>${q.notes ? `<p class="muted">${e(q.notes)}</p>` : ""}
      ${q.demo ? '<p class="note">Generated by the prototype from published tier pricing so the flow can be demonstrated. A live manufacturer would respond manually.</p>' : ""}
      ${canAccept && q.status === "sent" ? `<button class="btn" data-act="accept" data-id="${q.id}">Accept &amp; create purchase order</button> <button class="btn ghost" data-act="decline" data-id="${q.id}">Decline</button>` : ""}</div>`;
  }
  function orderCard(o, role) {
    const m = mf(o.mid), idx = STAGES.indexOf(o.status);
    return `<div class="card order"><h3>${e(o.po)} · ${e(o.product)}</h3><p>${e(m.name)} · ${o.qty} × ${naira(o.unit)} = <b>${naira(o.qty * o.unit)}</b></p>
      <ol class="stages">${STAGES.map((s, i) => `<li class="${i <= idx ? "done" : ""}">${e(s)}</li>`).join("")}</ol>
      <p><b>Payment:</b> ${e(o.payment)} <span class="muted sm">(prototype: no payment is processed)</span></p>
      ${o.dispute ? `<p class="warn"><b>Dispute (${e(o.dispute.status)}):</b> ${e(o.dispute.reason)}</p>` : ""}
      <details><summary>History</summary><ul>${o.history.map(h => `<li>${e(h.t)} — ${e(h.msg)}</li>`).join("")}</ul></details>
      ${role === "maker" && idx < STAGES.length - 1 ? `<button class="btn" data-act="advance" data-id="${o.id}">Mark as “${e(STAGES[idx + 1])}”</button>` : ""}
      ${role === "buyer" && !o.dispute ? `<form class="inline" data-form="dispute" data-id="${o.id}"><input name="reason" placeholder="Describe an issue…" required><button class="btn ghost">Raise dispute</button></form>` : ""}
      ${role === "admin" && o.dispute && o.dispute.status === "Open" ? `<button class="btn" data-act="resolve" data-id="${o.id}">Mark dispute resolved</button>` : ""}</div>`;
  }
  function buyerDash() {
    const s = me(); if (!s || s.role !== "buyer") return needLogin();
    const rf = S.rfqs.filter(r => r.buyerId === s.id).reverse(), od = S.orders.filter(o => o.buyerId === s.id).reverse();
    return `<div class="wrap sec"><h1>Buyer dashboard</h1><p class="muted">${e(s.name)}</p><a class="btn" href="#/rfq/new">New RFQ</a>
      <h2>My RFQs and quotations</h2>${rf.map(r => `<div class="card"><h3>${e(r.product)} — ${r.qty} units</h3><p class="muted">${r.mid ? "To " + e(mf(r.mid).name) : "Open RFQ"} · deliver to ${e(r.destCity)}, ${e(r.destState)} by ${e(r.needBy)} ${statusPill(r.status)}</p>
        ${S.quotes.filter(q => q.rfqId === r.id).map(q => quoteRow(q, true)).join("") || "<p class='muted'>No quotations yet.</p>"}</div>`).join("") || "<p>No RFQs yet.</p>"}
      <h2>Orders</h2>${od.map(o => orderCard(o, "buyer")).join("") || "<p>No orders yet.</p>"}</div>`;
  }
  function makerDash() {
    const s = me(); if (!s || s.role !== "maker") return needLogin();
    const m = mf(s.mid), lvl = level(m);
    const inbox = S.rfqs.filter(r => r.status === "open" && (r.mid === m.id || (!r.mid && m.cats.includes(r.cat) && (!r.loc || r.loc === m.state)))).reverse();
    const od = S.orders.filter(o => o.mid === m.id).reverse(), ps = S.products.filter(p => p.mid === m.id);
    return `<div class="wrap sec"><h1>Manufacturer dashboard</h1><div class="card"><h2>${e(m.name)} ${badge(m)}</h2>
      <p>${lvl === 0 ? "Complete verification to unlock the L1 badge. Admin review is required — you cannot self-certify." : "Verification level set by 9jaSource staff."}</p><a href="#/m/${m.id}">View public profile</a></div>
      <h2>RFQ inbox (${inbox.length})</h2>${inbox.map(r => `<div class="card"><h3>${e(r.product)} — ${r.qty} units</h3><p>${e(r.specs)}</p>
        <p class="muted">Deliver to ${e(r.destCity)}, ${e(r.destState)} by ${e(r.needBy)}${r.budgetMax ? " · Budget " + naira(r.budgetMin || 0) + "–" + naira(r.budgetMax) + "/unit" : ""}${r.custom ? " · Custom: " + e(r.custom) : ""}</p>
        ${S.quotes.some(q => q.rfqId === r.id && q.mid === m.id) ? "<p>✔ Quotation sent</p>" : `<details><summary class="btn">Send quotation</summary><form class="form" data-form="quote" data-id="${r.id}">
          <div class="row"><label>Unit price (₦)<input type="number" name="unit" min="1" required></label><label>Lead time (days)<input type="number" name="lead" min="1" required value="${m.leadDays}"></label></div>
          <label>Valid until<input type="date" name="valid" required min="${today()}"></label><label>Notes<textarea name="notes" rows="2"></textarea></label><button class="btn">Submit quotation</button></form></details>`}</div>`).join("") || "<p>No matching RFQs.</p>"}
      <h2>Products (${ps.length})</h2><div class="grid">${ps.map(pCard).join("")}</div>
      <details class="card"><summary class="btn ghost">Add a product</summary><form class="form" data-form="add-product"><label>Product name<input name="name" required></label>
        <label>Category<select name="cat">${CATS.map(c => `<option ${m.cats[0] === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label><label>Description<textarea name="desc" rows="2" required></textarea></label>
        <div class="row"><label>MOQ<input type="number" name="moq" min="1" value="${m.moq}" required></label><label>Lead time (days)<input type="number" name="lead" min="1" value="${m.leadDays}" required></label></div>
        <p class="muted">Price tiers (₦ per unit)</p><div class="row"><label>Tier 1 — from qty<input type="number" name="t1q" min="1" required value="${m.moq}"></label><label>Price<input type="number" name="t1p" min="1" required></label></div>
        <div class="row"><label>Tier 2 — from qty (optional)<input type="number" name="t2q" min="1"></label><label>Price<input type="number" name="t2p" min="1"></label></div>
        <button class="btn">Publish product</button></form></details>
      <h2>Orders</h2>${od.map(o => orderCard(o, "maker")).join("") || "<p>No orders yet.</p>"}</div>`;
  }
  function adminDash() {
    const s = me(); if (!s || s.role !== "admin") return needLogin();
    const real = S.manufacturers, st = n => S.orders.filter(o => o.status === n).length;
    const gmv = S.orders.reduce((a, o) => a + o.qty * o.unit, 0), acc = S.quotes.filter(q => q.status === "accepted").length;
    return `<div class="wrap sec"><h1>Admin dashboard</h1><div class="grid4">
      ${[["Manufacturers", real.length], ["With L1+ badge", real.filter(m => level(m) >= 1).length], ["Buyers", S.users.filter(u => u.role === "buyer").length], ["RFQs", S.rfqs.length], ["Quotes", S.quotes.length], ["RFQ→order (quotes accepted)", S.quotes.length ? Math.round(100 * acc / S.quotes.length) + "%" : "—"], ["Demo order value", naira(gmv)], ["Open disputes", S.orders.filter(o => o.dispute && o.dispute.status === "Open").length]].map(k => `<div class="card kpi"><b>${k[1]}</b><span>${k[0]}</span></div>`).join("")}</div>
      <h2>Verification queue</h2><p class="note">Ticking a check records that a staff member completed it. Level is derived: L1 = identity + registration; L2 adds premises; L3 adds quality documents + reference.</p>
      ${real.map(m => `<div class="card"><h3>${e(m.name)} ${m.demo ? demoTag : ""} ${badge(m)}</h3><div class="checkgrid">${CHECKS.map(c => `<label><input type="checkbox" data-act="toggle-check" data-m="${m.id}" data-c="${c[0]}" ${m.checks[c[0]] ? "checked" : ""}> ${e(c[1])}</label>`).join("")}</div></div>`).join("")}
      <h2>Orders &amp; disputes</h2>${S.orders.map(o => orderCard(o, "admin")).join("") || "<p>No orders yet.</p>"}</div>`;
  }
  function verification() {
    return `<div class="wrap sec narrow"><h1>How verification works</h1><p>A badge appears only after staff complete the matching checks. Self-declared information is always labelled as such.</p>
      ${BADGES.map(b => `<div class="card"><span class="badge b${b.lvl}">L${b.lvl}</span> <b>${e(b.name)}</b><p>${e(b.desc)}</p></div>`).join("")}
      <p class="note">Verification reduces risk but does not guarantee product quality or delivery. Payments, escrow and insurance are not offered in this prototype.</p></div>`;
  }
  const needLogin = () => `<div class="wrap sec narrow"><h1>Please sign in</h1><p><a class="btn" href="#/login">Go to sign in</a></p></div>`;
  const notFound = () => `<div class="wrap sec"><h1>Page not found</h1><a href="#/">Back home</a></div>`;

  // ---------- router ----------
  function render() {
    const h = (location.hash || "#/").slice(1), path = h.split("?")[0];
    let body;
    if (path === "/") body = home(); else if (path === "/products") body = products(); else if (path === "/manufacturers") body = manufacturers();
    else if (path.startsWith("/m/")) body = mPage(path.slice(3)); else if (path.startsWith("/p/")) body = pPage(path.slice(3));
    else if (path === "/rfq/new") body = (me() && me().role === "buyer") ? rfqNew() : needLoginRfq();
    else if (path === "/login") body = login(); else if (path === "/register-manufacturer") body = regMaker();
    else if (path === "/buyer") body = buyerDash(); else if (path === "/maker") body = makerDash(); else if (path === "/admin") body = adminDash();
    else if (path === "/verification") body = verification(); else body = notFound();
    $app.innerHTML = header() + `<main id="main" tabindex="-1">${body}</main>` + footer();
    document.title = "9jaSource (prototype) — Nigerian manufacturers marketplace";
    window.scrollTo(0, 0); bindCalc();
  }
  function needLoginRfq() { return `<div class="wrap sec narrow"><h1>Sign in to request a quotation</h1><p>Quotation requests are tied to a buyer account.</p><a class="btn" href="#/login" data-act="keepnext">Sign in as demo buyer</a></div>`; }
  function bindCalc() {
    const i = document.getElementById("calcq"); if (!i) return;
    const p = prod(i.dataset.calc), out = document.getElementById("calcout");
    const upd = () => { const q = +i.value, u = unitFor(p, q); out.textContent = q < p.moq ? `Below MOQ of ${p.moq}` : `${naira(u)} / unit · indicative total ${naira(u * q)}`; };
    i.addEventListener("input", upd); upd();
  }

  // ---------- actions ----------
  let nextHash = null;
  const A = {
    logout() { S.session = null; save(); go("#/"); render(); },
    reset() { if (confirm("Reset all demo data?")) { localStorage.removeItem(KEY); S = load(); go("#/"); render(); } },
    keepnext() { nextHash = location.hash; },
    demo(d) { const u = user(d.role); S.session = { role: u.role, id: u.id, mid: u.mid, name: u.name }; save();
      const dest = nextHash || (u.role === "buyer" ? "#/buyer" : u.role === "maker" ? "#/maker" : "#/admin"); nextHash = null; go(dest); render(); },
    accept(d) {
      const q = S.quotes.find(x => x.id === d.id), r = S.rfqs.find(x => x.id === q.rfqId);
      q.status = "accepted"; r.status = "ordered"; S.quotes.filter(x => x.rfqId === r.id && x.id !== q.id).forEach(x => x.status = "closed");
      const id = uid("o"); S.orders.push({ id, po: "PO-" + (2600 + S.seq), quoteId: q.id, buyerId: r.buyerId, mid: q.mid, product: r.product, qty: q.qty, unit: q.unit, status: STAGES[0], payment: "Awaiting payment arrangement", dispute: null, history: [{ t: today(), msg: "Purchase order created from accepted quotation" }] });
      save(); toast("Purchase order created."); render();
    },
    decline(d) { S.quotes.find(x => x.id === d.id).status = "declined"; save(); render(); },
    advance(d) { const o = S.orders.find(x => x.id === d.id), n = STAGES[STAGES.indexOf(o.status) + 1]; o.status = n; o.history.push({ t: today(), msg: "Status: " + n }); if (n === "Dispatched") o.payment = "Awaiting payment arrangement"; save(); render(); },
    resolve(d) { const o = S.orders.find(x => x.id === d.id); o.dispute.status = "Resolved"; o.history.push({ t: today(), msg: "Dispute resolved by admin" }); save(); render(); }
  };
  const F = {
    search(fd) { go("#/products?q=" + encodeURIComponent(fd.get("q") || "")); },
    filter(fd, f) { const p = new URLSearchParams(); fd.forEach((v, k) => { if (v && v !== "0") p.set(k, v); }); go("#/" + f.dataset.target + "?" + p); },
    "register-buyer"(fd) { const u = { id: uid("b"), role: "buyer", name: fd.get("name") + " · " + fd.get("company"), email: fd.get("email"), phone: fd.get("phone") }; S.users.push(u); S.session = { role: "buyer", id: u.id, name: u.name }; save(); toast("Buyer account created (local prototype only)."); go("#/buyer"); },
    "register-maker"(fd) {
      const id = uid("m"), uidd = uid("u");
      S.manufacturers.push({ id, name: fd.get("name"), city: fd.get("city"), state: fd.get("state"), address: fd.get("address"), cats: [fd.get("cat")], about: fd.get("about"), moq: +fd.get("moq"), capacity: "Not yet provided", leadDays: +fd.get("lead"), custom: [], checks: { identity: false, registration: false, premises: false, quality: false, reference: false }, certs: [], exportReady: false, demo: false, joined: today().slice(0, 7), phone: fd.get("phone") });
      S.users.push({ id: uidd, role: "maker", name: fd.get("owner") + " · " + fd.get("name"), email: fd.get("email"), mid: id });
      S.session = { role: "maker", id: uidd, mid: id, name: fd.get("name") }; save(); toast("Profile created at L0 · Listed. Verification pending."); go("#/maker");
    },
    "add-product"(fd) {
      const m = me().mid, tiers = [{ min: +fd.get("t1q"), price: +fd.get("t1p") }];
      if (fd.get("t2q") && fd.get("t2p") && +fd.get("t2q") > tiers[0].min) tiers.push({ min: +fd.get("t2q"), price: +fd.get("t2p") });
      S.products.push({ id: uid("p"), mid: m, name: fd.get("name"), cat: fd.get("cat"), desc: fd.get("desc"), tiers, moq: +fd.get("moq"), leadDays: +fd.get("lead"), variants: {}, demo: false }); save(); toast("Product published."); render();
    },
    rfq(fd) {
      const s = me(), id = uid("r"), mid = fd.get("mid") || null, qty = +fd.get("qty");
      const r = { id, buyerId: s.id, mid, product: fd.get("product"), cat: fd.get("cat"), specs: fd.get("specs"), qty, loc: fd.get("loc"), budgetMin: +fd.get("bmin") || 0, budgetMax: +fd.get("bmax") || 0, destCity: fd.get("destCity"), destState: fd.get("destState"), needBy: fd.get("needBy"), custom: fd.get("custom"), status: "open", created: today() };
      S.rfqs.push(r);
      // Demo auto-quote: only when sent directly to a manufacturer that has a matching tiered product.
      if (mid) {
        const words = r.product.toLowerCase().replace(/[^a-z ]/g, "").split(" ").filter(w => w.length > 3);
        const p = S.products.find(x => x.mid === mid && x.cat === r.cat && words.some(w => x.name.toLowerCase().includes(w))) || S.products.find(x => x.mid === mid && x.cat === r.cat);
        const m = mf(mid);
        if (p && m.demo && qty >= p.moq) { const d = new Date(); d.setDate(d.getDate() + 14);
          S.quotes.push({ id: uid("q"), rfqId: id, mid, unit: unitFor(p, qty), qty, lead: p.leadDays, valid: d.toISOString().slice(0, 10), notes: "Based on published price tier for " + p.name, status: "sent", demo: true }); }
      }
      save(); toast("RFQ submitted."); go("#/buyer");
    },
    quote(fd, f) {
      const r = S.rfqs.find(x => x.id === f.dataset.id);
      S.quotes.push({ id: uid("q"), rfqId: r.id, mid: me().mid, unit: +fd.get("unit"), qty: r.qty, lead: +fd.get("lead"), valid: fd.get("valid"), notes: fd.get("notes"), status: "sent", demo: false }); save(); toast("Quotation sent to buyer."); render();
    },
    dispute(fd, f) { const o = S.orders.find(x => x.id === f.dataset.id); o.dispute = { reason: fd.get("reason"), status: "Open" }; o.history.push({ t: today(), msg: "Dispute raised by buyer" }); save(); toast("Dispute raised; admin notified (demo)."); render(); }
  };
  document.addEventListener("submit", ev => { const f = ev.target.closest("form[data-form]"); if (!f) return; ev.preventDefault(); F[f.dataset.form](new FormData(f), f); });
  document.addEventListener("click", ev => { const el = ev.target.closest("[data-act]"); if (!el || el.type === "checkbox") return; if (A[el.dataset.act]) { if (el.tagName === "BUTTON") ev.preventDefault(); A[el.dataset.act](el.dataset); } });
  document.addEventListener("change", ev => { const el = ev.target; if (el.dataset && el.dataset.act === "toggle-check") { mf(el.dataset.m).checks[el.dataset.c] = el.checked; save(); render(); toast("Verification record updated (admin action)."); } });
  window.addEventListener("hashchange", render);
  render();
})();
