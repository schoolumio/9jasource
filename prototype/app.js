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
    const s = clone(window.SEED); s.session = null; s.seq = 100; return s;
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
  const initials = n => n.replace(/^DEMO · /, "").split(" ").filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const shortName = n => n.replace(/^DEMO · /, "");
  const ICO = {
    "Footwear": '<path d="M8 42V27q0-4 4-4h9l4 6 15 4q16 2 16 10v3H8z"/><path d="M8 46h48" /><path d="M24 30l3 5M31 32l3 5"/>',
    "Leather goods": '<rect x="9" y="17" width="46" height="31" rx="5"/><path d="M9 28h46"/><circle cx="44" cy="38" r="3"/>',
    "Bags and luggage": '<rect x="12" y="22" width="40" height="32" rx="6"/><path d="M22 22v-4a10 10 0 0120 0v4M12 36h40"/>',
    "Garments and fashion": '<path d="M20 10L7 18l7 10 6-3v29h24V25l6 3 7-10-13-8q-12 8-24 0z"/>',
    "Textiles": '<ellipse cx="32" cy="18" rx="20" ry="7"/><path d="M12 18v26c0 4 9 7 20 7s20-3 20-7V18M12 31c0 4 9 7 20 7s20-3 20-7"/>',
    "Furniture": '<path d="M18 8h28v22H18zM14 30h36v8H14zM18 38v18M46 38v18"/>',
    "Building materials": '<path d="M6 16h52v12H6zM6 28h52v12H6zM6 40h52v12H6zM20 16v12M36 28v12M20 40v12"/>',
    "Industrial components": '<circle cx="32" cy="32" r="9"/><circle cx="32" cy="32" r="20" stroke-dasharray="7 6" stroke-width="6"/><circle cx="32" cy="32" r="15"/>',
    "Plastics and packaging": '<path d="M32 8l22 11v26L32 56 10 45V19zM10 19l22 11 22-11M32 30v26"/>',
    "Agricultural processing": '<path d="M32 56V20M32 28c-8 0-12-4-12-12 8 0 12 4 12 12zM32 28c8 0 12-4 12-12-8 0-12 4-12 12zM32 42c-8 0-12-4-12-12 8 0 12 4 12 12zM32 42c8 0 12-4 12-12-8 0-12 4-12 12z"/>',
    "Machinery and tools": '<path d="M44 8a12 12 0 00-10 17L10 49a5 5 0 007 7l24-24a12 12 0 0017-10l-8 8-7-2-2-7z"/>',
    "Other": '<rect x="10" y="10" width="18" height="18" rx="3"/><rect x="36" y="10" width="18" height="18" rx="3"/><rect x="10" y="36" width="18" height="18" rx="3"/><rect x="36" y="36" width="18" height="18" rx="3"/>'
  };
  const HUE = { "Footwear": 150, "Leather goods": 28, "Bags and luggage": 200, "Garments and fashion": 330, "Textiles": 265, "Furniture": 38, "Building materials": 15, "Industrial components": 215, "Plastics and packaging": 175, "Agricultural processing": 95, "Machinery and tools": 240, "Other": 160 };
  const icon = (cat, sz) => `<svg class="ico" viewBox="0 0 64 64" width="${sz || 64}" height="${sz || 64}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[cat] || ICO.Other}</svg>`;
  const tile = (cat, cls) => { const h = HUE[cat] || 160; return `<div class="tile ${cls || ""}" style="--h:${h}" role="img" aria-label="${e(cat)} illustration">${icon(cat, 72)}<span class="illus">Illustration</span></div>`; };
  const badge = m => { const l = level(m); return `<span class="badge b${l}" title="${e(BADGES[l].desc)}">${l ? '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l2 2h3v3l2 2-2 2v3h-3l-2 2-2-2H3v-3L1 8l2-2V3h3z" fill="currentColor"/><path d="M5.5 8l2 2 3.5-4" stroke="#fff" stroke-width="1.6" fill="none"/></svg>' : ""} L${l} ${e(BADGES[l].name)}</span>`; };
  const demoTag = '<span class="demo" title="Fictional demonstration data">Demo</span>';
  const stars = '<span class="muted sm">No reviews yet</span>';

  // ---------- layout ----------
  function header() {
    const s = me();
    const dash = s ? `#/${s.role === "buyer" ? "buyer" : s.role === "maker" ? "maker" : "admin"}` : "#/login";
    const acct = s ? `<a href="${dash}">Dashboard</a><button class="link" data-act="logout">Sign out</button>` : `<a href="#/login">Sign in</a><a class="btn gold sm" href="#/register-manufacturer">List your factory</a>`;
    return `<a class="skip" href="#main">Skip to content</a>
      <div class="util"><div class="wrap"><span>Working prototype · fictional demonstration data · payments, verification and logistics are not live</span><span class="hide-sm">Pilot cluster: Aba, Abia State</span></div></div>
      <header class="top"><div class="wrap bar"><a class="logo" href="#/" aria-label="9jaSource home"><svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="3" fill="#cfa85a"/><path d="M8 24V10l8-4 8 4v14M8 10l8 4 8-4M16 14v12" stroke="#06231a" stroke-width="2.2" fill="none" stroke-linejoin="round"/></svg><span>9ja<b>Source</b></span></a>
      <form class="search" data-form="search" role="search"><label class="sr" for="q">Search</label><select name="cat" aria-label="Category"><option value="">All categories</option>${CATS.map(c => `<option>${e(c)}</option>`).join("")}</select><input id="q" name="q" placeholder="Search products, e.g. leather shoes, school bags, uniforms" autocomplete="off"><button class="btn gold">Search</button></form>
      <div class="acts">${acct}</div></div>
      <nav class="catnav" aria-label="Main"><div class="wrap"><a href="#/products">All products</a><a href="#/manufacturers">Manufacturers</a>${["Footwear", "Leather goods", "Bags and luggage", "Garments and fashion"].map(c => `<a class="hide-sm" href="#/products?cat=${encodeURIComponent(c)}">${e(c)}</a>`).join("")}<a href="#/verification">Verification</a><a href="#/rfq/new" class="rfqlink">Request a quotation</a></div></nav></header>`;
  }
  function footer() {
    return `<footer><div class="wrap fgrid"><div><div class="logo light"><span>9ja<b>Source</b></span></div><p>Digital trade infrastructure for Nigerian manufacturing. Pilot cluster: Aba, Abia State.</p></div>
      <div><h4>Buyers</h4><a href="#/products">Browse products</a><a href="#/manufacturers">Find manufacturers</a><a href="#/rfq/new">Request a quotation</a></div>
      <div><h4>Manufacturers</h4><a href="#/register-manufacturer">List your factory</a><a href="#/verification">Verification levels</a><a href="#/login">Sign in</a></div>
      <div><h4>About this prototype</h4><p class="sm">All businesses, prices and capacities are fictional. “9jaSource” is a provisional name — trademark, domain and CAC availability are unchecked.</p><button class="link" data-act="reset">Reset demo data</button></div></div></footer>`;
  }

  // ---------- cards ----------
  function mCard(m) {
    return `<article class="card mc"><div class="mc-head"><span class="mono" style="--h:${HUE[m.cats[0]] || 150}">${e(initials(m.name))}</span><div><h3><a href="#/m/${m.id}">${e(shortName(m.name))}</a> ${m.demo ? demoTag : ""}</h3><p class="muted sm">${e(m.city)}, ${e(m.state)}</p></div></div>
      ${badge(m)}<p class="clamp">${e(m.about)}</p><div class="chips">${m.cats.map(c => `<span>${e(c)}</span>`).join("")}</div>
      <dl class="mini"><div><dt>MOQ</dt><dd>${m.moq}</dd></div><div><dt>Lead time</dt><dd>~${m.leadDays}d</dd></div><div><dt>Products</dt><dd>${S.products.filter(p => p.mid === m.id).length}</dd></div></dl>
      <a class="btn ghost block" href="#/m/${m.id}">View profile</a></article>`;
  }
  function pCard(p) {
    const m = mf(p.mid), lo = p.tiers[p.tiers.length - 1].price, hi = p.tiers[0].price;
    return `<article class="card pc"><a href="#/p/${p.id}" class="tl" aria-label="${e(p.name)}">${tile(p.cat)}</a><div class="pc-body"><h3><a href="#/p/${p.id}">${e(p.name.replace(" (demo)", ""))}</a></h3>
      <p class="price">${naira(lo)}<span> – ${naira(hi)}</span></p><p class="meta">per unit · MOQ <b>${p.moq}</b></p>
      <p class="supplier">${m ? `<span class="mono sm" style="--h:${HUE[m.cats[0]] || 150}">${e(initials(m.name))}</span><span>${e(shortName(m.name))}<small>${e(m.city)}, ${e(m.state)}</small></span>` : ""}</p>${m ? badge(m) : ""}</div></article>`;
  }
  function query() { const q = location.hash.split("?")[1] || ""; return Object.fromEntries(new URLSearchParams(q)); }

  // ---------- pages ----------
  function floor(title, sub, cats, hue) {
    const list = S.products.filter(p => cats.includes(p.cat)).slice(0, 4);
    return `<section class="wrap sec"><div class="floor"><a class="floor-ban" href="#/products?cat=${encodeURIComponent(cats[0])}" style="--h:${hue}"><p class="kicker light">Collection</p><h3>${title}</h3><p>${sub}</p><span class="btn gold sm">Browse ${e(cats[0].toLowerCase())} →</span></a><div class="floor-grid">${list.map(pCard).join("")}</div></div></section>`;
  }
  function home() {
    const aba = S.manufacturers.filter(m => m.city === "Aba");
    const rows = [["Finding suppliers", "Walk the market, rely on referrals and social media", "Search by category, location, MOQ and verification level"], ["Agreeing a price", "Verbal negotiation, message by message", "Written quotation: unit price, quantity, lead time, validity"], ["Judging credibility", "Reputation and trust in the individual", "Staged checks, each one recorded and dated"], ["Placing the order", "Phone call and a deposit", "Purchase order tied to the accepted quotation"], ["Following production", "Calling to ask", "Order stages visible to both parties"], ["Resolving a problem", "Informal, often no record", "Dispute opened against the order, with its history"]];
    return `<section class="mh"><div class="wrap mh-grid">
      <nav class="sidecat" aria-label="Categories"><h2>Categories</h2><ul>${CATS.map(c => `<li><a href="#/products?cat=${encodeURIComponent(c)}"><span class="si" style="--h:${HUE[c]}">${icon(c, 20)}</span><span>${e(c)}</span><i>›</i></a></li>`).join("")}</ul></nav>
      <div class="banner"><p class="kicker light">Pilot cluster · Aba, Abia State</p><h1>Source directly from<br><em>Nigerian manufacturers</em></h1>
        <p class="lede">Verified factories, wholesale price tiers and written quotations — with a record of every order.</p>
        <div class="b-actions"><a class="btn gold lg" href="#/products?q=shoes">Browse Aba footwear</a><a class="btn lg outline" href="#/register-manufacturer">List your factory</a></div>
        <ul class="b-tags"><li>MOQ &amp; lead times shown</li><li>Naira pricing</li><li>Staged verification</li><li>Order tracking</li></ul>
        <div class="b-tiles">${["Footwear", "Leather goods", "Bags and luggage", "Garments and fashion"].map(c => `<a href="#/products?cat=${encodeURIComponent(c)}" style="--h:${HUE[c]}">${icon(c, 38)}<span>${e(c)}<small>${S.products.filter(p => p.cat === c).length} listings</small></span></a>`).join("")}</div></div>
      <aside class="rail"><form class="rfq-q" data-form="rfq-quick"><h2>Request a quotation</h2><p class="muted sm">Tell suppliers what you need. Compare written quotes.</p>
        <label>Product<input name="pn" required placeholder="e.g. Men's leather loafers"></label><div class="row"><label>Quantity<input type="number" name="qty" min="1" required placeholder="500"></label><label>Unit<select name="u"><option>pairs</option><option>pieces</option><option>units</option></select></label></div>
        <label>Deliver to<input name="dest" placeholder="City, State"></label><button class="btn gold block">Get quotations</button><p class="sm muted c">Free for buyers during the pilot</p></form>
        <div class="rail-b">${me() ? `<p><b>Signed in</b> as ${e(me().role)}</p><a class="btn ghost block" href="#/${me().role === "buyer" ? "buyer" : me().role === "maker" ? "maker" : "admin"}">Open dashboard</a>` : `<p><b>New to 9jaSource?</b></p><a class="btn ghost block" href="#/login">Sign in / join</a>`}</div></aside></div></section>
    <section class="trustbar"><div class="wrap tb-in"><div><b>Verification in levels</b><span>Badges only after checks are recorded</span></div><div><b>Written quotations</b><span>Price, quantity, lead time, validity</span></div><div><b>Purchase orders</b><span>Production stages and dispute history</span></div><div><b>Built for Nigeria</b><span>₦ pricing · +234 numbers · mobile-first</span></div></div></section>
    ${floor("Footwear &amp; leather goods", "Loafers, sandals, safety boots, belts and finished leather from Aba and Kano workshops.", ["Footwear", "Leather goods"], 150)}
    ${floor("Bags, uniforms &amp; garments", "School and corporate bags, polo shirts and uniforms made to specification.", ["Bags and luggage", "Garments and fashion"], 215)}
    <section class="rfqband"><div class="wrap rb-in"><div><p class="kicker light">Request for quotation</p><h2>One request. Several written quotations.</h2><p>Describe the product, quantity, delivery place and date. Matching manufacturers respond with a priced quotation you can compare side by side, then accept to create a purchase order.</p><a class="btn gold lg" href="#/rfq/new">Post an RFQ</a></div>
      <div class="doc" aria-label="Example quotation comparison"><div class="doc-h"><span>Illustrative example</span><span>Not real data</span></div><h3>Men's leather loafers — 500 pairs</h3><table class="dt"><thead><tr><th>Supplier</th><th>Level</th><th>Lead</th><th class="r">Unit price</th></tr></thead><tbody>
        <tr class="best"><td><b>Supplier A</b><small>Aba</small></td><td>L2</td><td>21 d</td><td class="r"><b>₦15,200</b></td></tr><tr><td><b>Supplier B</b><small>Aba</small></td><td>L1</td><td>28 d</td><td class="r">₦15,900</td></tr><tr><td><b>Supplier C</b><small>Kano</small></td><td>L0</td><td>30 d</td><td class="r">₦14,800</td></tr></tbody></table></div></div></section>
    <section class="wrap sec"><div class="sec-h"><div><p class="kicker">Suppliers · demonstration profiles</p><h2>Manufacturers in Aba</h2></div><a class="arrow" href="#/manufacturers">All manufacturers →</a></div><div class="grid g4">${aba.map(mCard).join("")}</div></section>
    <section class="dark"><div class="wrap dark-in"><div><p class="kicker light">Why Aba first</p><h2>Aba already makes it. Buyers can't always find it.</h2></div><div><p>Aba has long been associated with footwear, leather goods, garments and bags. Production is concentrated, makers are within reach of a field team, and buyers already travel there. That makes it the right place to prove that verification, quotations and order records work before expanding to Kano, Lagos, Nnewi, Onitsha and Ogun.</p></div></div></section>
    <section class="wrap sec"><div class="sec-h"><div><p class="kicker">Method</p><h2>From informal sales to structured trade</h2></div></div>
      <table class="cmp"><thead><tr><th></th><th>Typical today <em>(hypothesis — to validate in discovery)</em></th><th>With 9jaSource</th></tr></thead><tbody>${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table></section>
    <section class="wrap sec"><div class="sec-h"><div><p class="kicker">Trust</p><h2>Four levels, defined in advance</h2></div><a class="arrow" href="#/verification">How verification works →</a></div>
      <div class="ladder">${BADGES.map(b => `<div class="rung r${b.lvl}"><span class="lv">Level ${b.lvl}</span><h3>${e(b.name)}</h3><p>${e(b.desc)}</p></div>`).join("")}</div>
      <p class="note">No demonstration manufacturer has actually been verified; levels shown illustrate the workflow only.</p></section>
    <section class="wrap sec duo"><div class="pane"><p class="kicker">For buyers</p><h2>Post what you need. Compare written quotations.</h2><a class="btn lg" href="#/rfq/new">Request a quotation</a></div><div class="pane alt"><p class="kicker">For manufacturers</p><h2>Create a free profile and receive qualified RFQs.</h2><a class="btn lg gold" href="#/register-manufacturer">List your factory</a></div></section>`;
  }

  function products() {
    const q = query(), kw = (q.q || "").toLowerCase().trim();
    const shoeSyn = ["footwear", "shoe", "loafer", "boot", "sandal", "slide"], syn = { shoes: shoeSyn, shoe: shoeSyn, bags: ["bag", "backpack", "duffel"], uniform: ["uniform"], leather: ["leather"] };
    const terms = kw ? (syn[kw] || [kw]) : [];
    let list = S.products.filter(p => {
      const m = mf(p.mid); if (!m) return false;
      if (q.cat && p.cat !== q.cat) return false; if (q.state && m.state !== q.state) return false; if (q.minl && level(m) < +q.minl) return false;
      if (terms.length) { const hay = (p.name + " " + p.cat + " " + p.desc + " " + m.name).toLowerCase(); if (!terms.some(t => hay.includes(t))) return false; }
      return true;
    });
    if (q.sort === "low") list.sort((a, b) => a.tiers.at(-1).price - b.tiers.at(-1).price); if (q.sort === "moq") list.sort((a, b) => a.moq - b.moq);
    const states = [...new Set(S.manufacturers.map(m => m.state))].sort();
    const active = [q.q && `“${q.q}”`, q.cat, q.state, q.minl > 0 && `L${q.minl}+`].filter(Boolean);
    return `<div class="wrap sec"><p class="crumb"><a href="#/">Home</a> › Products</p><div class="layout"><aside class="side"><form class="filters" data-form="filter" data-target="products"><h2>Filters</h2><input type="hidden" name="q" value="${e(q.q || "")}">
      <label>Category<select name="cat"><option value="">All categories</option>${CATS.map(c => `<option ${q.cat === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
      <label>Manufacturer state<select name="state"><option value="">All states</option>${states.map(c => `<option ${q.state === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
      <label>Minimum verification<select name="minl">${[0, 1, 2, 3].map(l => `<option value="${l}" ${+q.minl === l ? "selected" : ""}>${l ? "Level " + l + " and above" : "Any level"}</option>`).join("")}</select></label>
      <label>Sort by<select name="sort"><option value="">Relevance</option><option value="low" ${q.sort === "low" ? "selected" : ""}>Lowest price</option><option value="moq" ${q.sort === "moq" ? "selected" : ""}>Lowest MOQ</option></select></label>
      <button class="btn block">Apply filters</button><a class="btn ghost block" href="#/products">Clear all</a></form></aside>
      <section><div class="res-h"><h1>${q.q ? `Results for “${e(q.q)}”` : q.cat ? e(q.cat) : "All products"}</h1><p class="muted">${list.length} product${list.length === 1 ? "" : "s"} ${active.length ? "· " + active.map(e).join(" · ") : ""} ${demoTag}</p></div>
      <div class="grid g3">${list.map(pCard).join("") || `<div class="empty"><h3>No products match</h3><p>Try removing a filter — or post an RFQ and let manufacturers come to you.</p><a class="btn" href="#/rfq/new">Post an RFQ</a></div>`}</div></section></div></div>`;
  }
  function manufacturers() {
    const q = query(); let list = S.manufacturers.filter(m => (!q.state || m.state === q.state) && (!q.cat || m.cats.includes(q.cat)));
    const states = [...new Set(S.manufacturers.map(m => m.state))].sort();
    return `<div class="wrap sec"><p class="crumb"><a href="#/">Home</a> › Manufacturers</p><div class="res-h"><h1>Manufacturers</h1><p class="muted">${list.length} listed ${demoTag}</p></div>
      <form class="filters inline-f" data-form="filter" data-target="manufacturers"><label>Category<select name="cat"><option value="">All</option>${CATS.map(c => `<option ${q.cat === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label>
      <label>State<select name="state"><option value="">All</option>${states.map(c => `<option ${q.state === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label><button class="btn">Apply</button></form>
      <div class="grid">${list.map(mCard).join("")}</div></div>`;
  }
  function mPage(id) {
    const m = mf(id); if (!m) return notFound();
    const l = level(m), ps = S.products.filter(p => p.mid === id), h = HUE[m.cats[0]] || 150;
    return `<section class="mhead" style="--h:${h}"><div class="wrap"><p class="crumb light"><a href="#/manufacturers">Manufacturers</a> › ${e(shortName(m.name))}</p><div class="mh-in"><span class="mono xl" style="--h:${h}">${e(initials(m.name))}</span>
      <div><h1>${e(shortName(m.name))} ${m.demo ? demoTag : ""}</h1><p>${e(m.city)}, ${e(m.state)} · ${e(m.cats.join(", "))}</p><p>${badge(m)}</p></div><a class="btn gold lg" href="#/rfq/new?m=${m.id}">Request a quotation</a></div></div></section>
      <div class="wrap sec"><div class="layout r"><section><h2 class="first">About</h2><p>${e(m.about)}</p><h2>Verification record</h2><ul class="checks">${CHECKS.map(c => `<li class="${m.checks[c[0]] ? "ok" : ""}"><span>${m.checks[c[0]] ? "✔" : "○"}</span>${e(c[1])}<em>${m.checks[c[0]] ? "Completed" : "Not completed"}</em></li>`).join("")}</ul>
        <p class="note">${m.demo ? "Demo business: these checks are illustrative and were not performed." : l ? "Checks above were completed by 9jaSource staff." : "Not yet verified — treat all claims as self-declared."}</p>
        <h2>Products (${ps.length})</h2><div class="grid g2">${ps.map(pCard).join("") || "<p>No products listed yet.</p>"}</div></section>
      <aside><div class="card facts"><h2 class="first">Business facts</h2><dl><div><dt>Minimum order</dt><dd>${m.moq} units</dd></div><div><dt>Capacity</dt><dd>${e(m.capacity)}</dd></div><div><dt>Typical lead time</dt><dd>~${m.leadDays} days</dd></div>
      <div><dt>Customisation</dt><dd>${e(m.custom.join(", ") || "—")}</dd></div><div><dt>Certifications</dt><dd>${e(m.certs.join(", ") || "None on file")}</dd></div><div><dt>Export-ready</dt><dd>${m.exportReady ? "Self-declared" : "No"}</dd></div><div><dt>Reviews</dt><dd>None yet — open after completed orders</dd></div></dl>
      <a class="btn block" href="#/rfq/new?m=${m.id}">Request a quotation</a><p class="muted sm">Phone/WhatsApp details are shared after a quotation request.</p></div></aside></div></div>`;
  }
  function pPage(id) {
    const p = prod(id); if (!p) return notFound(); const m = mf(p.mid);
    return `<div class="wrap sec"><p class="crumb"><a href="#/">Home</a> › <a href="#/products?cat=${encodeURIComponent(p.cat)}">${e(p.cat)}</a> › ${e(p.name.replace(" (demo)", ""))}</p>
      <div class="pdp"><div>${tile(p.cat, "big")}</div><div><h1>${e(p.name.replace(" (demo)", ""))} ${demoTag}</h1><p class="lead2">${e(p.desc)}</p>
        <h2>Wholesale pricing</h2><div class="tiers">${p.tiers.map((t, i) => `<div class="tier"><span>${t.min}${p.tiers[i + 1] ? "–" + (p.tiers[i + 1].min - 1) : "+"} units</span><b>${naira(t.price)}</b><small>per unit</small></div>`).join("")}</div>
        <p class="muted sm">Indicative list prices (demo). The final price is set in the manufacturer's written quotation.</p>
        <h2>Specifications</h2><dl class="spec">${Object.entries(p.variants).map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join("")}<div><dt>Minimum order</dt><dd>${p.moq} units</dd></div><div><dt>Lead time</dt><dd>~${p.leadDays} days</dd></div></dl></div>
        <aside class="buybox"><h2 class="first">Estimate your order</h2><label>Quantity<input type="number" id="calcq" min="1" value="${Math.max(p.moq, 500 > p.moq * 6 ? p.moq : 500)}" data-calc="${p.id}"></label><p id="calcout" class="calc"></p>
          <a class="btn lg block" href="#/rfq/new?p=${p.id}">Request quotation</a><div class="sup"><span class="mono" style="--h:${HUE[m.cats[0]] || 150}">${e(initials(m.name))}</span><div><a href="#/m/${m.id}"><b>${e(shortName(m.name))}</b></a><small>${e(m.city)}, ${e(m.state)}</small></div></div>${badge(m)}</aside></div></div>`;
  }

  function rfqNew() {
    const q = query(), p = q.p ? prod(q.p) : null, m = q.m ? mf(q.m) : (p ? mf(p.mid) : null);
    const states = [...new Set(S.manufacturers.map(x => x.state))].sort(), qty = p ? Math.max(p.moq, 500) : (q.qty || "");
    return `<div class="wrap sec"><p class="crumb"><a href="#/">Home</a> › New RFQ</p><div class="layout r"><section><h1>Request for quotation</h1><p class="muted">Tell manufacturers exactly what you need. You'll receive priced quotations to compare.</p>
      <form class="form" data-form="rfq"><input type="hidden" name="mid" value="${m ? m.id : ""}">
      <fieldset><legend><span class="n">1</span> What do you need?</legend><label>Product<input name="product" required value="${e(p ? p.name.replace(" (demo)", "") : (q.pn || ""))}" placeholder="e.g. Men's leather loafers"></label>
      <div class="row"><label>Category<select name="cat">${CATS.map(c => `<option ${(p && p.cat === c) || (m && !p && m.cats[0] === c) ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label><label>Quantity<input type="number" name="qty" min="1" required value="${qty}"></label></div>
      <label>Specifications<textarea name="specs" rows="3" required placeholder="Material, sizes, colours, standards…"></textarea></label><label>Customisation <span class="opt">optional</span><textarea name="custom" rows="2" placeholder="Logo, labels, packaging…"></textarea></label></fieldset>
      <fieldset><legend><span class="n">2</span> Budget &amp; supplier preference</legend><div class="row"><label>Budget per unit — min (₦) <span class="opt">optional</span><input type="number" name="bmin" min="0"></label><label>Budget per unit — max (₦) <span class="opt">optional</span><input type="number" name="bmax" min="0"></label></div>
      <label>Preferred manufacturer state<select name="loc"><option value="">Any location</option>${states.map(s => `<option ${m && m.state === s ? "selected" : ""}>${e(s)}</option>`).join("")}</select></label></fieldset>
      <fieldset><legend><span class="n">3</span> Delivery</legend><div class="row"><label>City<input name="destCity" required placeholder="e.g. Lagos" value="${e((q.dest || "").split(",")[0].trim())}"></label><label>State<input name="destState" required placeholder="e.g. Lagos" value="${e(((q.dest || "").split(",")[1] || "").trim())}"></label></div>
      <label>Required by<input type="date" name="needBy" required min="${today()}"></label></fieldset><button class="btn lg">Submit RFQ</button></form></section>
      <aside><div class="card"><h2 class="first">${m ? "Sending to" : "Open RFQ"}</h2>${m ? `<div class="sup"><span class="mono" style="--h:${HUE[m.cats[0]] || 150}">${e(initials(m.name))}</span><div><b>${e(shortName(m.name))}</b><small>${e(m.city)}, ${e(m.state)}</small></div></div>${badge(m)}<p><a href="#/rfq/new">Make it open to all matching manufacturers</a></p>` : `<p>Visible to manufacturers whose category and location match.</p>`}
      <h3>What happens next</h3><ol class="next"><li>Manufacturers review your specs</li><li>You receive written quotations</li><li>Accept one to create a purchase order</li></ol></div></aside></div></div>`;
  }

  function login() {
    return `<div class="wrap sec narrow"><h1>Welcome to 9jaSource</h1><p class="muted">Prototype: no passwords are used or stored. Pick a demo persona to walk through each journey.</p>
      <div class="persona"><div class="card"><h3>Buyer</h3><p>Lagos retailer sourcing shoes in bulk.</p><button class="btn block" data-act="demo" data-role="b1">Continue as buyer</button></div>
      <div class="card"><h3>Manufacturer</h3><p>Aba footwear workshop (fictional).</p><button class="btn block" data-act="demo" data-role="u_m1">Continue as manufacturer</button></div>
      <div class="card"><h3>Admin</h3><p>Verification &amp; operations team.</p><button class="btn block" data-act="demo" data-role="u_admin">Continue as admin</button></div></div>
      <h2>Or create a buyer account</h2><form class="form" data-form="register-buyer"><div class="row"><label>Full name<input name="name" required></label><label>Company<input name="company" required></label></div>
      <div class="row"><label>Email<input type="email" name="email" required></label><label>Phone (Nigerian)<input name="phone" required placeholder="08012345678" pattern="^(\\+234|0)[789][01]\\d{8}$" title="Nigerian mobile number, e.g. 08012345678"></label></div><button class="btn">Create buyer account</button></form></div>`;
  }
  function regMaker() {
    return `<div class="wrap sec narrow"><h1>List your factory</h1><p class="muted">Create a free profile. You start at <b>Level 0 · Listed</b>; our team then verifies you in stages.</p>
      <form class="form" data-form="register-maker"><fieldset><legend><span class="n">1</span> You</legend><div class="row"><label>Owner name<input name="owner" required></label><label>Phone / WhatsApp<input name="phone" required pattern="^(\\+234|0)[789][01]\\d{8}$" title="Nigerian mobile number" placeholder="08012345678"></label></div><label>Email<input type="email" name="email" required></label></fieldset>
      <fieldset><legend><span class="n">2</span> Your business</legend><label>Business name<input name="name" required></label><div class="row"><label>City<input name="city" required value="Aba"></label><label>State<input name="state" required value="Abia"></label></div>
      <label>Workshop / factory address<input name="address" required></label><label>Main category<select name="cat">${CATS.map(c => `<option>${e(c)}</option>`).join("")}</select></label><label>About your business<textarea name="about" rows="3" required></textarea></label>
      <div class="row"><label>Minimum order quantity<input type="number" name="moq" min="1" required value="50"></label><label>Typical lead time (days)<input type="number" name="lead" min="1" required value="21"></label></div></fieldset><button class="btn lg">Create profile</button></form></div>`;
  }

  // ---------- dashboards ----------
  const statusPill = s => `<span class="pill ${e(s)}">${e(s)}</span>`;
  const stat = (v, l) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`;
  function quoteRow(q, canAccept) {
    const m = mf(q.mid);
    return `<div class="quote"><div class="q-h"><b>${e(shortName(m.name))}</b> ${q.demo ? '<span class="demo">Demo auto-quote</span>' : ""} ${statusPill(q.status)}</div>
      <div class="q-n"><div><small>Unit price</small><b>${naira(q.unit)}</b></div><div><small>Quantity</small><b>${q.qty}</b></div><div><small>Total</small><b>${naira(q.unit * q.qty)}</b></div><div><small>Lead time</small><b>${q.lead} days</b></div><div><small>Valid until</small><b>${e(q.valid)}</b></div></div>
      ${q.notes ? `<p class="muted sm">${e(q.notes)}</p>` : ""}${q.demo ? '<p class="note">Generated by the prototype from published tier pricing so the flow can be demonstrated. A live manufacturer responds manually.</p>' : ""}
      ${canAccept && q.status === "sent" ? `<div class="btnrow"><button class="btn" data-act="accept" data-id="${q.id}">Accept &amp; create purchase order</button><button class="btn ghost" data-act="decline" data-id="${q.id}">Decline</button></div>` : ""}</div>`;
  }
  function orderCard(o, role) {
    const m = mf(o.mid), idx = STAGES.indexOf(o.status);
    return `<div class="card order"><div class="o-h"><div><small class="muted">Purchase order</small><h3>${e(o.po)} · ${e(o.product)}</h3></div><div class="o-t"><small>Order value</small><b>${naira(o.qty * o.unit)}</b></div></div>
      <p class="muted sm">${e(shortName(m.name))} · ${o.qty} × ${naira(o.unit)}</p><ol class="stages">${STAGES.map((s, i) => `<li class="${i < idx ? "done" : i === idx ? "now" : ""}"><span></span>${e(s)}</li>`).join("")}</ol>
      <p class="sm"><b>Payment:</b> ${e(o.payment)} <span class="muted">(prototype: no payment is processed)</span></p>
      ${o.dispute ? `<p class="warn"><b>Dispute (${e(o.dispute.status)}):</b> ${e(o.dispute.reason)}</p>` : ""}
      <details><summary>Order history</summary><ul class="hist">${o.history.map(h => `<li><time>${e(h.t)}</time>${e(h.msg)}</li>`).join("")}</ul></details>
      ${role === "maker" && idx < STAGES.length - 1 ? `<button class="btn" data-act="advance" data-id="${o.id}">Mark as “${e(STAGES[idx + 1])}”</button>` : ""}
      ${role === "buyer" && !o.dispute ? `<form class="inline" data-form="dispute" data-id="${o.id}"><input name="reason" placeholder="Describe an issue with this order…" required><button class="btn ghost">Raise dispute</button></form>` : ""}
      ${role === "admin" && o.dispute && o.dispute.status === "Open" ? `<button class="btn" data-act="resolve" data-id="${o.id}">Mark dispute resolved</button>` : ""}</div>`;
  }
  const dashHead = (t, sub, stats, action) => `<div class="dh"><div><h1>${t}</h1><p class="muted">${sub}</p></div>${action || ""}</div><div class="stats">${stats}</div>`;
  function buyerDash() {
    const s = me(); if (!s || s.role !== "buyer") return needLogin();
    const rf = S.rfqs.filter(r => r.buyerId === s.id).reverse(), od = S.orders.filter(o => o.buyerId === s.id).reverse(), qs = S.quotes.filter(q => rf.some(r => r.id === q.rfqId));
    return `<div class="wrap sec">${dashHead("Buyer dashboard", e(s.name), stat(rf.length, "RFQs posted") + stat(qs.filter(q => q.status === "sent").length, "Quotes to review") + stat(od.length, "Orders"), '<a class="btn" href="#/rfq/new">+ New RFQ</a>')}
      <h2>My RFQs &amp; quotations</h2>${rf.map(r => `<div class="card"><div class="o-h"><div><h3>${e(r.product)} · ${r.qty} units</h3><p class="muted sm">${r.mid ? "To " + e(shortName(mf(r.mid).name)) : "Open RFQ"} · deliver to ${e(r.destCity)}, ${e(r.destState)} by ${e(r.needBy)}</p></div>${statusPill(r.status)}</div>
        ${S.quotes.filter(q => q.rfqId === r.id).map(q => quoteRow(q, true)).join("") || "<p class='muted'>Waiting for quotations…</p>"}</div>`).join("") || `<div class="empty"><p>No RFQs yet.</p><a class="btn" href="#/rfq/new">Post your first RFQ</a></div>`}
      <h2>Orders</h2>${od.map(o => orderCard(o, "buyer")).join("") || `<div class="empty"><p>Accept a quotation to create your first purchase order.</p></div>`}</div>`;
  }
  function makerDash() {
    const s = me(); if (!s || s.role !== "maker") return needLogin();
    const m = mf(s.mid), lvl = level(m);
    const inbox = S.rfqs.filter(r => r.status === "open" && (r.mid === m.id || (!r.mid && m.cats.includes(r.cat) && (!r.loc || r.loc === m.state)))).reverse();
    const od = S.orders.filter(o => o.mid === m.id).reverse(), ps = S.products.filter(p => p.mid === m.id);
    return `<div class="wrap sec">${dashHead(e(shortName(m.name)), `${badge(m)} · <a href="#/m/${m.id}">View public profile</a>`, stat(inbox.length, "Open RFQs") + stat(ps.length, "Products") + stat(od.length, "Orders") + stat("L" + lvl, "Verification"))}
      ${lvl === 0 ? '<p class="note">Next step: complete identity and CAC registration checks to earn the Level 1 badge. Only 9jaSource staff can verify — you cannot self-certify.</p>' : ""}
      <h2>RFQ inbox</h2>${inbox.map(r => `<div class="card"><div class="o-h"><div><h3>${e(r.product)} · ${r.qty} units</h3><p class="muted sm">Deliver to ${e(r.destCity)}, ${e(r.destState)} by ${e(r.needBy)}${r.budgetMax ? " · Budget " + naira(r.budgetMin || 0) + "–" + naira(r.budgetMax) + "/unit" : ""}</p></div></div><p>${e(r.specs)}</p>${r.custom ? `<p class="muted sm">Customisation: ${e(r.custom)}</p>` : ""}
        ${S.quotes.some(q => q.rfqId === r.id && q.mid === m.id) ? "<p><b>✔ Quotation sent</b></p>" : `<details class="qform"><summary class="btn">Send quotation</summary><form class="form" data-form="quote" data-id="${r.id}">
          <div class="row"><label>Unit price (₦)<input type="number" name="unit" min="1" required></label><label>Lead time (days)<input type="number" name="lead" min="1" required value="${m.leadDays}"></label></div>
          <label>Valid until<input type="date" name="valid" required min="${today()}"></label><label>Notes<textarea name="notes" rows="2"></textarea></label><button class="btn">Submit quotation</button></form></details>`}</div>`).join("") || `<div class="empty"><p>No matching RFQs right now.</p></div>`}
      <div class="sec-h"><h2>Products</h2></div><div class="grid">${ps.map(pCard).join("")}</div>
      <details class="card addp"><summary class="btn ghost">+ Add a product</summary><form class="form" data-form="add-product"><label>Product name<input name="name" required></label>
        <div class="row"><label>Category<select name="cat">${CATS.map(c => `<option ${m.cats[0] === c ? "selected" : ""}>${e(c)}</option>`).join("")}</select></label><label>Description<input name="desc" required></label></div>
        <div class="row"><label>MOQ<input type="number" name="moq" min="1" value="${m.moq}" required></label><label>Lead time (days)<input type="number" name="lead" min="1" value="${m.leadDays}" required></label></div>
        <div class="row"><label>Tier 1 — from qty<input type="number" name="t1q" min="1" required value="${m.moq}"></label><label>Tier 1 price (₦)<input type="number" name="t1p" min="1" required></label></div>
        <div class="row"><label>Tier 2 — from qty <span class="opt">optional</span><input type="number" name="t2q" min="1"></label><label>Tier 2 price (₦)<input type="number" name="t2p" min="1"></label></div><button class="btn">Publish product</button></form></details>
      <h2>Orders</h2>${od.map(o => orderCard(o, "maker")).join("") || `<div class="empty"><p>No orders yet.</p></div>`}</div>`;
  }
  function adminDash() {
    const s = me(); if (!s || s.role !== "admin") return needLogin();
    const real = S.manufacturers, gmv = S.orders.reduce((a, o) => a + o.qty * o.unit, 0), acc = S.quotes.filter(q => q.status === "accepted").length;
    return `<div class="wrap sec">${dashHead("Admin dashboard", "Verification, orders and disputes", stat(real.length, "Manufacturers") + stat(real.filter(m => level(m) >= 1).length, "Level 1+") + stat(S.users.filter(u => u.role === "buyer").length, "Buyers") + stat(S.rfqs.length, "RFQs") + stat(S.quotes.length ? Math.round(100 * acc / S.quotes.length) + "%" : "—", "Quote → order") + stat(naira(gmv), "Demo order value") + stat(S.orders.filter(o => o.dispute && o.dispute.status === "Open").length, "Open disputes"))}
      <h2>Verification queue</h2><p class="note">Ticking a check records that staff completed it. Level is derived: L1 = identity + registration · L2 adds premises · L3 adds quality documents + reference.</p>
      <div class="grid g2">${real.map(m => `<div class="card"><div class="mc-head"><span class="mono" style="--h:${HUE[m.cats[0]] || 150}">${e(initials(m.name))}</span><div><h3>${e(shortName(m.name))} ${m.demo ? demoTag : ""}</h3>${badge(m)}</div></div><div class="checkgrid">${CHECKS.map(c => `<label><input type="checkbox" data-act="toggle-check" data-m="${m.id}" data-c="${c[0]}" ${m.checks[c[0]] ? "checked" : ""}> ${e(c[1])}</label>`).join("")}</div></div>`).join("")}</div>
      <h2>Orders &amp; disputes</h2>${S.orders.map(o => orderCard(o, "admin")).join("") || `<div class="empty"><p>No orders yet.</p></div>`}</div>`;
  }
  function verification() {
    return `<div class="wrap sec narrow"><h1>How verification works</h1><p class="muted">A badge appears only after staff complete the matching checks. Self-declared information is always labelled as such.</p>
      ${BADGES.map(b => `<div class="card lvl-row"><span class="badge b${b.lvl}">L${b.lvl}</span><div><h3>${e(b.name)}</h3><p>${e(b.desc)}</p></div></div>`).join("")}
      <p class="note">Verification reduces risk but does not guarantee product quality or delivery. Payments, escrow and insurance are not offered in this prototype.</p></div>`;
  }
  const needLogin = () => `<div class="wrap sec narrow"><div class="empty"><h2>Please sign in</h2><a class="btn" href="#/login">Go to sign in</a></div></div>`;
  const notFound = () => `<div class="wrap sec"><div class="empty"><h1>Page not found</h1><a class="btn" href="#/">Back home</a></div></div>`;
  function needLoginRfq() { return `<div class="wrap sec narrow"><div class="empty"><h2>Sign in to request a quotation</h2><p>Quotation requests are tied to a buyer account.</p><a class="btn" href="#/login" data-act="keepnext">Continue as demo buyer</a></div></div>`; }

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
  function bindCalc() {
    const i = document.getElementById("calcq"); if (!i) return;
    const p = prod(i.dataset.calc), out = document.getElementById("calcout");
    const upd = () => { const q = +i.value, u = unitFor(p, q); out.innerHTML = q < p.moq ? `<span class="warn">Below the minimum order of ${p.moq}</span>` : `<span>${naira(u)} <small>per unit</small></span><b>${naira(u * q)}</b><small>indicative total</small>`; };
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
    "rfq-quick"(fd) { const p = new URLSearchParams({ pn: fd.get("pn"), qty: fd.get("qty"), dest: fd.get("dest") || "" }); go("#/rfq/new?" + p); },
    search(fd) { const p = new URLSearchParams(); if (fd.get("q")) p.set("q", fd.get("q")); if (fd.get("cat")) p.set("cat", fd.get("cat")); go("#/products?" + p); },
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
