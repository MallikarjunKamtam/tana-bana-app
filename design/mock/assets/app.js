/* Tana Bana mock shell: sidebar, top bar, hash router and small UI helpers.
   A screen is one file in /screens that calls TB.screen({ id, title, sub, actions, render, mount }).
   Everything is static mock data; nothing is saved. */
(function () {
  const TB = (window.TB = { screens: {}, state: { role: 'super', unit: 'all', notes: true, theme: 'light' } });

  TB.screen = (def) => { TB.screens[def.id] = def; };

  /* ---------- theme: light or dark ----------
     First visit follows the system setting. A choice is kept in localStorage (key tb-theme) when the browser allows it.
     #/<screen>?theme=dark or ?theme=light forces one (handy for screenshots) and keeps it.
     The small script in the head of index.html sets the theme before the first paint; this repeats it in case that script is missing. */
  const THEME_KEY = 'tb-theme';
  const store = {
    get() { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(THEME_KEY, v); } catch (e) { /* blocked: the theme still works for this visit */ } },
  };
  const mq = (q) => (window.matchMedia ? window.matchMedia(q) : { matches: false, addEventListener() {} });
  TB.setTheme = (t, keep = true) => {
    t = t === 'dark' ? 'dark' : 'light';
    TB.state.theme = t;
    document.documentElement.dataset.theme = t;
    if (keep) store.set(t);
    const b = document.getElementById('theme-btn');
    if (b) { b.title = t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'; b.setAttribute('aria-label', b.title); }
  };
  (() => { const s = store.get(); TB.setTheme(document.documentElement.dataset.theme || (s === 'dark' || s === 'light' ? s : mq('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), false); })();
  mq('(prefers-color-scheme: dark)').addEventListener('change', (e) => { if (!store.get()) TB.setTheme(e.matches ? 'dark' : 'light', false); });

  /* theme-aware colour for inline styles: a hex colour becomes var(--k-xxxxxx, #xxxxxx), so the dark theme can lift
     the few series colours that are too dark on a dark card (list in app.css). Anything else passes through unchanged. */
  TB.tc = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? `var(--k-${c.slice(1).toLowerCase()},${c})` : c);

  /* ---------- navigation (r = roles that see the item) ---------- */
  TB.NAV = [
    { g: 'Overview', c: '#f2c14e', items: [
      { id: 'home', t: 'Home', r: 'super admin sup' },
      { id: 'group', t: 'Group view', r: 'super' },
      { id: 'trace', t: 'Trace a lot code', r: 'super admin sup' },
      { id: 'calc', t: 'Yield calculator', r: 'super admin sup' } ] },
    { g: 'Buying and stores', c: '#e8c48a', items: [
      { id: 'suppliers', t: 'Suppliers', r: 'super admin' },
      { id: 'inward', t: 'Goods inward', r: 'super admin sup' },
      { id: 'returns', t: 'Returns and notes', r: 'super admin sup' },
      { id: 'yarn-stock', t: 'Yarn stock', r: 'super admin sup' },
      { id: 'stores', t: 'Packing and spares', r: 'super admin sup' } ] },
    { g: 'Jobwork', c: '#c4a5f7', items: [
      { id: 'jw-tfo', t: 'TFO sent out', r: 'super admin sup' },
      { id: 'jw-dye', t: 'Dyeing sent out', r: 'super admin sup' },
      { id: 'jw-ledger', t: 'Jobwork balance', r: 'super admin', get cnt() { return TB.jw && TB.jw.OPEN && TB.coShow('c1') ? TB.jw.OPEN.filter((x) => x.late).length : 0; } },
      { id: 'jw-control', t: 'Jobwork control', r: 'super admin sup' },
      { id: 'jw-in', t: 'Work for other parties', r: 'super admin sup' } ] },
    { g: 'Production', c: '#74d1c6', items: [
      { id: 'warping', t: 'Warping', r: 'super admin sup' },
      { id: 'looms', t: 'Loom floor', r: 'super admin sup' },
      { id: 'loom-allot', t: 'Loom allocation', r: 'super admin sup' },
      { id: 'loom-spec', t: 'Loom spec control', r: 'super admin sup' },
      { id: 'weaving', t: 'Weaving entry', r: 'super admin sup' },
      { id: 'rolls', t: 'Fabric rolls', r: 'super admin sup' },
      { id: 'finishing', t: 'Cutting to packing', r: 'super admin sup' } ] },
    { g: 'Stock and sales', c: '#8fd69b', items: [
      { id: 'towel-stock', t: 'Towel stock', r: 'super admin sup' },
      { id: 'stock-plan', t: 'Stock planning', r: 'super admin' },
      { id: 'sales', t: 'Orders and dispatch', r: 'super admin' },
      { id: 'enquiry', t: 'Order enquiry check', r: 'super admin' },
      { id: 'buyer-returns', t: 'Buyer returns and notes', r: 'super admin sup' },
      { id: 'buyers', t: 'Buyers', r: 'super admin' } ] },
    { g: 'Between our companies', c: '#f59bb5', items: [
      { id: 'inter-company', t: 'Sale and jobwork', r: 'super admin' },
      { id: 'loans', t: 'Material loans', r: 'super admin sup' } ] },
    { g: 'People', c: '#8db9ff', items: [
      { id: 'employees', t: 'Employees', r: 'super admin sup' },
      { id: 'targets', t: 'Tasks and targets', r: 'super admin sup' },
      { id: 'performance', t: 'Performance', r: 'super admin' },
      { id: 'advances', t: 'Advances and deductions', r: 'super admin' },
      { id: 'phone', t: 'Floor entry (phone)', r: 'super admin sup emp' } ] },
    { g: 'Reports', c: '#f6a97c', items: [
      { id: 'monthly', t: 'Monthly report', r: 'super admin' },
      { id: 'reports', t: 'Report library', r: 'super admin' },
      { id: 'documents', t: 'Documents', r: 'super admin sup' },
      { id: 'wa-summary', t: 'WhatsApp summary', r: 'super admin' } ] },
    { g: 'Setup', c: '#b8bfdc', items: [
      { id: 'products', t: 'Products and designs', r: 'super admin' },
      { id: 'machines', t: 'Units and machines', r: 'super admin' },
      { id: 'parties', t: 'Parties', r: 'super admin' },
      { id: 'modules', t: 'Modules', r: 'super' },
      { id: 'users', t: 'Users and roles', r: 'super' },
      { id: 'languages', t: 'Languages', r: 'super admin' } ] },
    { g: 'About this mock', c: '#f2c14e', items: [
      { id: 'start', t: 'Start here', r: 'super admin sup emp' },
      { id: 'register', t: 'Register a company', r: 'super admin sup emp' } ] },
  ];
  /* menu icons: 24 x 24 line drawings, drawn here so nothing is loaded from outside */
  TB.ICONS = {
    group: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2.5" y="16" width="5" height="5" rx="1"/><rect x="9.5" y="16" width="5" height="5" rx="1"/><rect x="16.5" y="16" width="5" height="5" rx="1"/><path d="M12 8v8M5 16v-4h14v4"/>',
    'inter-company': '<path d="M3 21V9l5-3v15M16 21V6l5 3v12"/><path d="M10 10h4M12.5 8.500l1.5 1.500-1.5 1.500M14 15h-4M11.5 13.500L10 15l1.500 1.500"/><path d="M2 21h20"/>',
    loans: '<path d="M7 4h10l1.500 7h-13z"/><path d="M4 15a8 5 0 0 0 14 2.500"/><path d="M18.500 21v-3.800h-3.800"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    trace: '<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M6 8.2V12a4 4 0 0 0 4 4h5.8"/><path d="M14 3h6M14 6.5h4"/>',
    start: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 1h13"/><path d="M9 8h6M9 12h4"/>',
    suppliers: '<path d="M3 21V10l6 4v-4l6 4V4h4v17z"/><path d="M7 17h2M12 17h2"/>',
    inward: '<path d="M12 3v10"/><path d="M8 9l4 4 4-4"/><path d="M4 14v6h16v-6"/>',
    'yarn-stock': '<path d="M8 3h8l2 18H6z"/><path d="M7.4 8l9.6 3M7 12.5l10.4 3M6.6 17l10.8 2"/>',
    stores: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/>',
    'jw-tfo': '<path d="M8 3c0 5 8 4 8 9s-8 4-8 9"/><path d="M16 3c0 5-8 4-8 9s8 4 8 9"/>',
    'jw-dye': '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.500a2.6 2.6 0 0 0 2.5 2.5"/>',
    'jw-ledger': '<path d="M4 8h15"/><path d="M16 5l3 3-3 3"/><path d="M20 16H5"/><path d="M8 13l-3 3 3 3"/>',
    'jw-in': '<path d="M4 13l3-8h10l3 8v6H4z"/><path d="M4 13h5a3 3 0 0 0 6 0h5"/>',
    warping: '<path d="M5 6v12M19 6v12"/><path d="M5 8.500h14M5 12h14M5 15.500h14"/><path d="M2 12h3M19 12h3"/>',
    looms: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    'loom-allot': '<circle cx="8" cy="7" r="3"/><path d="M3 20c0-3.300 2.200-6 5-6s5 2.700 5 6"/><rect x="15" y="4" width="6" height="6" rx="1"/><rect x="15" y="14" width="6" height="6" rx="1"/>',
    'loom-spec': '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
    weaving: '<path d="M5 3h9l5 5v13H5z"/><path d="M14 3v5h5"/><path d="M8 13h8M8 17h5"/>',
    rolls: '<circle cx="9" cy="11" r="6"/><circle cx="9" cy="11" r="1.8"/><path d="M9 17h12v-5"/>',
    finishing: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8.2 8.300L20 17M8.2 15.700L20 7"/>',
    'towel-stock': '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16l9 5 9-5"/>',
    sales: '<path d="M2 6h11v10H2z"/><path d="M13 10h5l3 3v3h-8z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    buyers: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    employees: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.200a3.2 3.2 0 0 1 0 5.6"/><path d="M18 14.500c1.8.9 3 2.9 3 5.5"/>',
    targets: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9"/>',
    performance: '<path d="M4 5v14h16"/><path d="M7.5 15l4-4 3 3 5-6"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17.500h2"/>',
    monthly: '<rect x="4" y="5" width="16" height="15" rx="1.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    reports: '<path d="M3 20h18"/><path d="M6.5 20v-8M12 20V5M17.5 20v-5"/>',
    products: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    machines: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.1 2.100M16.3 16.300l2.1 2.100M5.6 18.400l2.1-2.100M16.3 7.700l2.1-2.1"/>',
    parties: '<rect x="6" y="3" width="13" height="18" rx="1.5"/><path d="M3 7h3M3 12h3M3 17h3"/><circle cx="12.5" cy="10" r="2"/><path d="M9.5 16c.6-2.2 5.4-2.2 6 0"/>',
    users: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9.5 12l2 2 3.5-4"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><path d="M8.5 12v.01M12 12v.01M15.5 12v.01M8.5 16v.01M12 16v.01M15.5 16v.01"/>',
    returns: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 6 6v1"/><path d="M14 4h6v5"/>',
    'buyer-returns': '<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 0 0-6 6v1"/><path d="M10 4H4v5"/>',
    'wa-summary': '<path d="M4 20l1.3-4A8 8 0 1 1 8.200 18.800z"/><path d="M8.500 10h7M8.500 13.500h4.500"/>',
    enquiry: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M8.5 14.5l2.5 2.5 4.5-4.5"/>',
    'stock-plan': '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="13" width="3" height="5"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="11" width="3" height="7"/><path d="M6 9h14" stroke-dasharray="2 2"/>',
    'jw-control': '<path d="M12 3l8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="M12 8v5"/><path d="M12 16v.01"/>',
    documents: '<path d="M4 6a2 2 0 0 1 2-2h4l2 2.5h6a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8.5 12.5h7M8.5 16h4"/>',
    languages: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
    modules: '<rect x="3" y="6" width="18" height="5" rx="2.5"/><circle cx="17" cy="8.5" r="1.2"/><rect x="3" y="13" width="18" height="5" rx="2.5"/><circle cx="7" cy="15.5" r="1.2"/>',
    advances: '<rect x="3" y="6" width="14" height="9" rx="1.5"/><circle cx="10" cy="10.5" r="2"/><path d="M20 11v5a3 3 0 0 1-3 3H8"/><path d="M10.500 16.500L8 19l2.5 2.5"/>',
    register: '<path d="M4 21V5l8-2v18"/><path d="M12 9h8v12"/><path d="M2 21h20"/><path d="M7.5 8.5v.01M7.5 12.5v.01M7.5 16.5v.01"/><path d="M16 13v4M14 15h4"/>',
  };
  TB.icon = (id) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${TB.ICONS[id] || '<circle cx="12" cy="12" r="3"/>'}</svg>`;
  TB.ROLES = { super: 'Super admin', admin: 'Admin', sup: 'Supervisor', emp: 'Employee' };

  TB.STAGES = {
    yarn: 'Yarn', tfo: 'TFO', warp: 'Warping', weave: 'Weaving', roll: 'Fabric roll', dye: 'Dyeing',
    cut: 'Cutting', stitch: 'Stitching', check: 'Checking', pack: 'Packing', sale: 'Dispatch',
  };

  /* ---------- formatting ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  TB.esc = esc;
  TB.n = (x, d = 0) => Number(x).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }); // 1,84,300
  TB.inr = (x, d = 0) => '₹' + TB.n(x, d);
  TB.cr = (x) => (x >= 1e7 ? '₹' + (x / 1e7).toFixed(2) + ' Cr' : x >= 1e5 ? '₹' + (x / 1e5).toFixed(1) + ' L' : TB.inr(x)); // crore / lakh
  TB.pct = (x, d = 1) => Number(x).toFixed(d) + '%';

  /* ---------- small parts ---------- */
  TB.tag = (code, big) => `<a class="tag${big ? ' lg' : ''}" href="#/trace?code=${encodeURIComponent(code)}" title="Trace ${esc(code)}">${esc(code)}</a>`;
  TB.stage = (k, label) => `<span class="stage st-${k}">${esc(label || TB.STAGES[k] || k)}</span>`;
  TB.pill = (text, tone = '') => `<span class="pill ${tone}">${esc(text)}</span>`;
  TB.note = (html) => `<aside class="note"><b>Design note.</b> ${html}</aside>`;
  TB.btn = (text, cls = '', href) => (href ? `<a class="btn ${cls}" href="${href}">${esc(text)}</a>` : `<button type="button" class="btn ${cls}">${esc(text)}</button>`);
  const hue = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  TB.av = (name) => `<span class="av" style="background:hsl(${hue(name)} 42% 42%)" aria-hidden="true">${esc(name.split(' ').map((w) => w[0]).slice(0, 2).join(''))}</span>`;
  TB.emp = (name, sub) => `<span class="emp">${TB.av(name)}<span>${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></span>`;
  TB.meter = (pct, o = {}) => {
    const tone = o.tone || (pct >= (o.good || 95) ? 'ok' : pct >= (o.warn || 80) ? 'warn' : 'bad');
    const m = `<div class="meter ${tone}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i>${o.mark != null ? `<em style="left:${o.mark}%"></em>` : ''}</div>`;
    return o.bare ? m : `<div class="meter-row">${m}<span class="num sm b">${o.label != null ? esc(o.label) : Math.round(pct) + '%'}</span></div>`;
  };
  TB.legend = (items) => `<div class="legend">${items.map((i) => `<span><i style="background:${TB.tc(i.c)}"></i>${esc(i.t)}</span>`).join('')}</div>`;
  TB.dl = (pairs) => `<dl class="dl">${pairs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;

  /* ---------- loom label: the unit always travels with the loom number ----------
     TB.loom(27) -> short chip "U1 | L27" for tables, tiles and chips.
     TB.loom(27, { long: true }) -> "Unit 1 · Loom 27" for sentences and detail panels.
     TB.loom([25, 28]) or TB.loom('25-28') -> a range of looms.
     o.text = plain text, no HTML (for titles, inputs, options, TB.emp sub lines).
     o.unit = unit id to show instead of today's unit: an old record keeps the unit where the work was done. */
  TB.loomUnit = (no) => { const l = ((window.DB || {}).looms || []).find((x) => x.no === Number(no)); return l ? l.unit : ''; };
  TB.unitNo = (u) => String(u || '').replace(/^u/, '');
  TB.loom = (no, o = {}) => {
    const [a, b] = (Array.isArray(no) ? no : String(no).replace(/^\s*looms?\s*/i, '').split(/\s*(?:-|to)\s*/)).map(Number);
    if (b && b !== a && !o.unit) { /* a range that crosses units is split at the unit line */
      const parts = [];
      for (let n = a; n <= b; n++) { const u = TB.loomUnit(n), p = parts[parts.length - 1]; if (p && p.u === u) p.b = n; else parts.push({ u, a: n, b: n }); }
      if (parts.length > 1) return parts.map((p) => TB.loom(p.a === p.b ? p.a : [p.a, p.b], Object.assign({}, o, { unit: p.u }))).join(o.text ? ' and ' : ' ');
    }
    const u = o.unit || TB.loomUnit(a), un = TB.unitNo(u) || '?', nos = b && b !== a ? a + '-' + b : String(a), word = b && b !== a ? 'Looms ' : 'Loom ';
    const long = `Unit ${un} · ${word}${nos}`;
    if (o.text) return o.long ? long : `U${un}·L${nos}`;
    if (o.long) return `<span class="lu-l lu-${u}"><span>Unit ${un}</span> · <b>${word}${nos}</b></span>`;
    return `<span class="lu lu-${u}" title="${long}"><i>U${un}</i><b>L${nos}</b></span>`;
  };
  /* unit chip in the same colours as the loom label: TB.unitTag('u2') -> "Unit 2" */
  TB.unitTag = (u, label) => `<span class="lu-c lu-${u}">${esc(label || 'Unit ' + TB.unitNo(u))}</span>`;

  TB.card = ({ title, sub, right, body, flush, cls = '' }) =>
    `<section class="card ${cls}">${title ? `<div class="card-h"><div><h3>${esc(title)}</h3>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${right ? `<div class="right">${right}</div>` : ''}</div>` : ''}<div class="card-b${flush ? ' flush' : ''}">${body}</div></section>`;

  TB.kpi = ({ label, value, unit, sub, delta, good = true, tone = '', spark }) => {
    const d = delta == null ? '' : `<span class="delta ${delta >= 0 ? 'up' : 'down'} ${(delta >= 0) === good ? 'g' : 'r'}">${Math.abs(delta)}%</span>`;
    return `<div class="kpi ${tone ? 't-' + tone : ''}"><span class="l">${esc(label)}</span><span class="v">${value}${unit ? `<small>${esc(unit)}</small>` : ''}</span><span class="s">${d}${sub ? `<span>${sub}</span>` : ''}</span>${spark ? `<div class="spark">${TB.spark(spark)}</div>` : ''}</div>`;
  };

  /* table: cols [{k, t, num, f(value,row), w}], rows [objects], foot {k: html} */
  TB.table = ({ cols, rows, foot, dense }) => {
    const th = cols.map((c) => `<th class="${c.num ? 'num' : ''}"${c.w ? ` style="width:${c.w}"` : ''}>${esc(c.t)}</th>`).join('');
    const tr = rows.map((r) => `<tr>${cols.map((c) => `<td class="${c.num ? 'num' : ''}${c.nowrap ? ' nowrap' : ''}">${c.f ? c.f(r[c.k], r) : r[c.k] == null ? '' : r[c.k]}</td>`).join('')}</tr>`).join('');
    const tf = foot ? `<tfoot><tr>${cols.map((c) => `<td class="${c.num ? 'num' : ''}">${foot[c.k] == null ? '' : foot[c.k]}</td>`).join('')}</tr></tfoot>` : '';
    return `<div class="scroll-x"><table class="tbl${dense ? ' dense' : ''}"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody>${tf}</table></div>`;
  };

  /* form field. o: {l label, v value, type text|select|date|time|num|area|check, unit, hint, auto, req, span, nb, add, opts}
     nb = item number in the handwritten notebook; add = field proposed by the design, not in the notebook. */
  TB.field = (o) => {
    const id = 'f-' + (o.id || String(o.l).toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '-' + (TB._fid = (TB._fid || 0) + 1);
    const marks = `${o.nb != null ? `<span class="nb" title="Item ${esc(o.nb)} in the notebook">${esc(o.nb)}</span>` : ''}${o.add ? '<span class="add" title="Not in the notebook. Proposed.">added</span>' : ''}`;
    let ctl;
    const v = o.v == null ? '' : o.v;
    if (o.type === 'select') ctl = `<select id="${id}">${[v].concat(o.opts || []).map((x) => `<option>${esc(x)}</option>`).join('')}</select>`;
    else if (o.type === 'area') ctl = `<textarea id="${id}">${esc(v)}</textarea>`;
    else if (o.type === 'check') ctl = `<span class="check"><input id="${id}" type="checkbox"${v ? ' checked' : ''}><span>${esc(o.text || 'Yes')}</span></span>`;
    else { const inp = `<input id="${id}" type="text" value="${esc(v)}"${o.auto ? ' readonly' : ''}>`; ctl = o.unit ? `<span class="inwrap">${inp}<span class="u">${esc(o.unit)}</span></span>` : inp; }
    return `<div class="f${o.span ? ' span' + o.span : ''}${o.auto ? ' auto' : ''}"><label for="${id}">${esc(o.l)}${o.req ? '<span class="req">*</span>' : ''}${marks}</label>${ctl}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</div>`;
  };
  TB.form = (fields, cls = '') => `<div class="form ${cls}">${fields.map((f) => (typeof f === 'string' ? `<div class="form-sec">${esc(f)}</div>` : TB.field(f))).join('')}</div>`;

  /* tabs: items [{k, t, cnt, html}] */
  TB.tabs = (items, active) => {
    const a = active || items[0].k;
    return `<div class="tabs-wrap"><div class="tabs" role="tablist">${items.map((i) => `<button type="button" role="tab" data-tab="${i.k}" class="${i.k === a ? 'on' : ''}">${esc(i.t)}${i.cnt != null ? `<span class="cnt">${i.cnt}</span>` : ''}</button>`).join('')}</div>${items.map((i) => `<div class="tabpanel${i.k === a ? ' on' : ''}" data-panel="${i.k}">${i.html}</div>`).join('')}</div>`;
  };

  /* ---------- charts (inline SVG, no library) ---------- */
  const niceMax = (v) => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const m = v / p; return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((x) => x >= m - 1e-9) * p; };
  const short = (v) => (v >= 1e7 ? (v / 1e7).toFixed(1) + 'Cr' : v >= 1e5 ? (v / 1e5).toFixed(1) + 'L' : v >= 1e3 ? (v / 1e3).toFixed(v >= 1e4 ? 0 : 1) + 'k' : String(Math.round(v * 10) / 10));
  const C = ['#2c3fa8', '#1f97a6', '#e9ac1c', '#d04a78', '#7d9c34', '#7a5fd0', '#e07b2e', '#5a657f'];
  TB.COLORS = C;

  /* phone width: charts get a narrower drawing so the labels stay readable when it is scaled down to the card */
  TB.isPhone = () => mq('(max-width: 600px)').matches;
  function frame(o, n) {
    const W = TB.isPhone() ? Math.min(o.w || 640, 380) : o.w || 640, H = o.h || 210, pl = 40, pr = 12, pt = 14, pb = 24;
    return { W, H, pl, pr, pt, pb, iw: (W - pl - pr) / n, ih: H - pt - pb };
  }
  /* grid, axis, target line and dots use classes (c-grid, c-axis, c-target, c-dot in app.css) so they follow the theme */
  function grid(fr, min, max, unit) {
    let s = '';
    for (let i = 0; i <= 4; i++) {
      const v = min + ((max - min) * i) / 4, y = fr.pt + fr.ih * (1 - i / 4);
      s += `<line class="${i ? 'c-grid' : 'c-axis'}" x1="${fr.pl}" x2="${fr.W - fr.pr}" y1="${y}" y2="${y}"/><text class="ct" x="${fr.pl - 6}" y="${y + 3.5}" text-anchor="end">${short(v)}${unit || ''}</text>`;
    }
    return s;
  }
  const xlabels = (fr, labels) => { const step = Math.ceil(labels.length / Math.max(3, Math.floor((fr.W - fr.pl - fr.pr) / 42))); return labels.map((l, i) => (i % step ? '' : `<text class="ct" x="${fr.pl + fr.iw * (i + 0.5)}" y="${fr.H - 7}" text-anchor="middle">${esc(l)}</text>`)).join(''); };
  const targetLine = (fr, y, label) => `<line class="c-target" x1="${fr.pl}" x2="${fr.W - fr.pr}" y1="${y}" y2="${y}" stroke-dasharray="5 4" stroke-width="1.2"/><text class="ct v" x="${fr.W - fr.pr}" y="${y - 4}" text-anchor="end">${esc(label)}</text>`;
  const wrapSvg = (fr, inner, label) => `<svg viewBox="0 0 ${fr.W} ${fr.H}" width="100%" style="max-width:${Math.round(fr.W * 1.7)}px" role="img" aria-label="${esc(label || 'chart')}">${inner}</svg>`;

  /* bar chart. o: {labels, series:[{name,data,color}], stacked, target, targetLabel, unit, max, h} */
  TB.bar = (o) => {
    const n = o.labels.length, fr = frame(o, n);
    const tot = o.labels.map((_, i) => (o.stacked ? o.series.reduce((s, x) => s + x.data[i], 0) : Math.max(...o.series.map((x) => x.data[i]))));
    const mx = o.max || niceMax(Math.max(...tot, o.target || 0));
    const y = (v) => fr.pt + fr.ih * (1 - v / mx);
    let s = grid(fr, 0, mx, o.unit);
    const k = o.series.length, gw = Math.min(fr.iw * 0.72, o.stacked || k === 1 ? 34 : 60), bw = o.stacked ? gw : gw / k;
    o.labels.forEach((_, i) => {
      let acc = 0; const x0 = fr.pl + fr.iw * (i + 0.5) - gw / 2;
      o.series.forEach((se, j) => {
        const v = se.data[i], col = (se.colors && se.colors[i]) || se.color || C[j % C.length];
        const h = fr.ih * (v / mx);
        const x = o.stacked ? x0 : x0 + bw * j, yy = o.stacked ? y(acc + v) : y(v);
        s += `<rect x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${Math.max(1, bw - (o.stacked ? 0 : 2)).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="2" style="fill:${TB.tc(col)}"><title>${esc(o.labels[i])} · ${esc(se.name || '')} ${TB.n(v, v % 1 ? 1 : 0)}${o.unit || ''}</title></rect>`;
        acc += v;
      });
    });
    if (o.target) s += targetLine(fr, y(o.target), o.targetLabel || 'Target ' + short(o.target) + (o.unit || ''));
    return wrapSvg(fr, s + xlabels(fr, o.labels), o.label);
  };

  /* line chart. o: {labels, series:[{name,data,color,fill}], min, max, target, targetLabel, unit, h} */
  TB.line = (o) => {
    if (!o.labels.length || !o.series.some((s) => s.data.length)) return '<div class="empty">No data yet.</div>';
    const n = o.labels.length, fr = frame(o, n);
    const all = o.series.flatMap((s) => s.data);
    const mn = o.min != null ? o.min : 0, mx = o.max || niceMax(Math.max(...all, o.target || 0));
    const y = (v) => fr.pt + fr.ih * (1 - (v - mn) / (mx - mn)), x = (i) => fr.pl + fr.iw * (i + 0.5);
    let s = grid(fr, mn, mx, o.unit);
    o.series.forEach((se, j) => {
      const col = TB.tc(se.color || C[j % C.length]);
      const pts = se.data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
      if (se.fill) s += `<polygon points="${x(0)},${y(mn)} ${pts.join(' ')} ${x(n - 1)},${y(mn)}" style="fill:${col}" opacity=".12"/>`;
      s += `<polyline points="${pts.join(' ')}" fill="none" style="stroke:${col}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
      const li = se.data.length - 1;
      s += `<circle class="c-dot" cx="${x(li)}" cy="${y(se.data[li])}" r="4" style="stroke:${col}" stroke-width="2.2"/>`;
      se.data.forEach((v, i) => { s += `<circle cx="${x(i)}" cy="${y(v)}" r="7" fill="transparent"><title>${esc(o.labels[i])} · ${esc(se.name || '')} ${TB.n(v, v % 1 ? 1 : 0)}${o.unit || ''}</title></circle>`; });
    });
    if (o.target != null) s += targetLine(fr, y(o.target), o.targetLabel || 'Target ' + o.target + (o.unit || ''));
    return wrapSvg(fr, s + xlabels(fr, o.labels), o.label);
  };

  TB.spark = (data, o = {}) => {
    if (!data || data.length < 2 || !data.every(Number.isFinite)) return ''; // no line without two points
    const W = 120, H = 26, mn = Math.min(...data), mx = Math.max(...data), r = mx - mn || 1;
    const p = data.map((v, i) => `${((i / (data.length - 1)) * (W - 6) + 3).toFixed(1)},${(H - 4 - ((v - mn) / r) * (H - 8)).toFixed(1)}`);
    const col = TB.tc(o.color || '#2c3fa8'), last = p[p.length - 1].split(',');
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polygon points="3,${H} ${p.join(' ')} ${W - 3},${H}" style="fill:${col}" opacity=".10"/><polyline points="${p.join(' ')}" fill="none" style="stroke:${col}" stroke-width="1.6"/><circle cx="${last[0]}" cy="${last[1]}" r="2.6" style="fill:${col}"/></svg>`;
  };

  /* donut. items [{t, v, c}] */
  TB.donut = (items, o = {}) => {
    const tot = items.reduce((s, i) => s + i.v, 0), R = 52, CIRC = 2 * Math.PI * R; let off = 0, s = '';
    items.forEach((i, j) => { const len = (i.v / tot) * CIRC; s += `<circle cx="70" cy="70" r="${R}" fill="none" style="stroke:${TB.tc(i.c || C[j % C.length])}" stroke-width="20" stroke-dasharray="${len.toFixed(2)} ${(CIRC - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 70 70)"><title>${esc(i.t)} ${TB.n(i.v)}</title></circle>`; off += len; });
    const svg = `<svg viewBox="0 0 140 140" width="${o.size || 140}" height="${o.size || 140}" role="img" aria-label="${esc(o.label || 'share chart')}">${s}<text x="70" y="68" text-anchor="middle" class="c-center">${esc(o.center || '')}</text><text x="70" y="84" text-anchor="middle" class="ct">${esc(o.centerSub || '')}</text></svg>`;
    const leg = `<div class="hb" style="grid-template-columns:max-content minmax(0,1fr) max-content">${items.map((i, j) => `<span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${TB.tc(i.c || C[j % C.length])}"></i></span><span>${esc(i.t)}</span><span class="val">${o.fmt ? o.fmt(i.v) : TB.pct((i.v / tot) * 100)}</span>`).join('')}</div>`;
    return `<div class="row" style="gap:18px;flex-wrap:nowrap">${svg}<div style="flex:1;min-width:0">${leg}</div></div>`;
  };

  /* one bar that adds to 100%. items [{t, v, c}] */
  TB.stack100 = (items) => {
    const tot = items.reduce((s, i) => s + i.v, 0);
    return `<div class="stack100">${items.map((i, j) => `<i style="width:${(i.v / tot) * 100}%;background:${TB.tc(i.c || C[j % C.length])}" title="${esc(i.t)} ${i.v}">${(i.v / tot) * 100 >= 10 ? TB.pct((i.v / tot) * 100, 1) : ''}</i>`).join('')}</div>`;
  };

  /* horizontal bars. items [{t, v, c, sub}] */
  TB.hbars = (items, o = {}) => {
    const mx = o.max || Math.max(...items.map((i) => i.v));
    return `<div class="hb">${items.map((i, j) => `<span>${i.t}</span><span><span class="bar" style="display:block;width:${(i.v / mx) * 100}%;background:${TB.tc(i.c || o.color || C[0])}"></span></span><span class="val">${o.fmt ? o.fmt(i.v, i) : TB.n(i.v)}${i.sub ? ` <span class="muted" style="font-weight:400">${i.sub}</span>` : ''}</span>`).join('')}</div>`;
  };

  /* ---------- shell ---------- */
  function parse() {
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [id, q] = h.split('?');
    return { id, params: Object.fromEntries(new URLSearchParams(q || '')) };
  }
  const allowed = (it) => it.r.split(' ').includes(TB.state.role) && (typeof TB.navAllowedByModules !== 'function' || TB.navAllowedByModules(it.id));
  document.addEventListener('tb:setup', () => { const cur = parse().id; if (cur !== 'register' && cur !== 'modules') render(); });
  TB.refreshNav = () => { const n = document.getElementById('nav'); if (n) n.innerHTML = navHtml(parse().id); };
  const findNav = (id) => { for (const g of TB.NAV) for (const it of g.items) if (it.id === id) return { g: g.g, it }; return null; };

  function navHtml(cur) {
    const closed = TB.state.navClosed || (TB.state.navClosed = {});
    return TB.NAV.map((g) => {
      const items = g.items.filter(allowed);
      if (!items.length) return '';
      const here = items.some((it) => it.id === cur), shut = closed[g.g] && !here;
      const links = items.map((it) => `<a href="#/${it.id}" class="${it.id === cur ? 'on' : ''}"${it.id === cur ? ' aria-current="page"' : ''}>${TB.icon(it.id)}<span class="lbl">${it.t}</span>${it.cnt ? `<span class="cnt">${it.cnt}</span>` : ''}</a>`).join('');
      return `<div class="nav-g${shut ? ' shut' : ''}" style="--gc:${g.c}"><button type="button" class="nav-h" data-navg="${esc(g.g)}" aria-expanded="${shut ? 'false' : 'true'}"><i></i><span>${g.g}</span><em>${items.length}</em><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="nav-items">${links}</div></div>`;
    }).join('');
  }

  /* side scroll boxes (tables, tabs, chip rows): mark the side that has more to see, app.css fades that edge */
  function edge(el) {
    const ox = getComputedStyle(el).overflowX, max = el.scrollWidth - el.clientWidth, on = (ox === 'auto' || ox === 'scroll') && max > 2;
    el.classList.toggle('more-l', on && el.scrollLeft > 2);
    el.classList.toggle('more-r', on && el.scrollLeft < max - 2);
  }
  TB.edges = (root) => {
    const r = root || document, set = new Set(r.querySelectorAll('.scroll-x, .tabs, .chips'));
    r.querySelectorAll('.chip').forEach((c) => c.parentElement && set.add(c.parentElement));
    set.forEach(edge);
  };
  /* drawer menu (tablet and phone) and the More panel of the top bar (phone) */
  function setNav(open, focusBack) {
    document.body.classList.toggle('nav-open', open);
    const mb = document.getElementById('menu-btn');
    if (mb) mb.setAttribute('aria-expanded', String(open));
    if (open) { const a = document.querySelector('#nav a.on') || document.querySelector('#nav a'); if (a) setTimeout(() => a.focus({ preventScroll: true }), 40); }
    else if (focusBack && mb) mb.focus();
  }
  function setCtl(open, focusBack) {
    const top = document.getElementById('top'), mb = document.getElementById('more-btn');
    if (!top) return;
    top.classList.toggle('ctl-open', open);
    if (mb) { mb.setAttribute('aria-expanded', String(open)); if (!open && focusBack) mb.focus(); }
  }

  TB.render = () => render();
  function render() {
    const { id, params } = parse();
    if (typeof TB.companyHook === 'function') TB.companyHook(params); /* company switch and brand names, assets/group.js */
    if (TB.langFromLink) TB.langFromLink(params); /* ?lang=te and ?missing=1, assets/i18n.js */
    if (TB.wtFromLink) TB.wtFromLink(params); /* ?wt=g or ?wt=gsm, assets/weight.js */
    /* ?theme=dark or ?theme=light in the link: applied once per link, so a later click on the toggle still wins */
    if ((params.theme === 'dark' || params.theme === 'light') && TB._themeHash !== location.hash) { TB._themeHash = location.hash; TB.setTheme(params.theme); }
    const def = TB.screens[id], nav = findNav(id);
    TB._fid = 0;
    document.getElementById('nav').innerHTML = navHtml(id);
    const main = document.getElementById('page');
    const ctx = { params, state: TB.state, db: window.DB };
    let body, head = '';
    if (!def) body = `<div class="card"><div class="empty"><b>${esc(nav ? nav.it.t : id)}</b><br>This screen is not built yet.</div></div>`;
    else {
      const actions = typeof def.actions === 'function' ? def.actions(ctx) : def.actions || '';
      head = `<header class="ph"><div><div class="crumb">${esc(nav ? nav.g : '')}</div><h1>${esc(def.title)}</h1>${def.sub ? `<p>${def.sub}</p>` : ''}</div><div class="ph-actions">${actions}</div></header>`;
      const roleOk = nav && nav.it.r.split(' ').includes(TB.state.role);
      const lock = nav && !allowed(nav.it) ? `<div class="banner">${roleOk ? 'This screen belongs to a module that is switched off for this company. It is not in the menu.' : 'A ' + esc(TB.ROLES[TB.state.role]) + ' does not see this screen in the menu.'} It is shown here only because you opened it directly.</div>` : '';
      const trial = typeof TB.setupBanner === 'function' && id !== 'register' && id !== 'modules' ? TB.setupBanner() : '';
      try { body = trial + lock + def.render(ctx); } catch (e) { body = `<div class="card"><div class="empty">Could not draw this screen: ${esc(e.message)}</div></div>`; console.error(e); }
    }
    main.innerHTML = head + body;
    if (def && def.mount) { try { def.mount(main, ctx); } catch (e) { console.error(e); } }
    /* every table goes in a side scroll box, so a wide table never makes the page wider than the screen */
    main.querySelectorAll('table').forEach((t) => { if (t.closest('.scroll-x')) return; const w = document.createElement('div'); w.className = 'scroll-x'; t.parentNode.insertBefore(w, t); w.appendChild(t); });
    TB.edges(main);
    document.title = (def ? (TB.t ? TB.t(def.title) : def.title) + ' · ' : '') + 'Yemul Textiles mock';
    setNav(false);
    window.scrollTo(0, 0);
  }

  TB.start = function () {
    const db = window.DB || { units: [] };
    document.getElementById('app').innerHTML = `
      <div class="shell">
        <nav class="side" id="side" aria-label="Main menu">
          <div class="brand"><span class="brand-mark"></span><span><b id="brand-name">Yemul Textiles</b><small id="brand-sub">Textile operations · mock</small></span></div>
          <div id="nav"></div>
        </nav>
        <div class="scrim" id="scrim"></div>
        <div class="main">
          <div class="top" id="top">
            <button type="button" class="btn menu-btn" id="menu-btn" aria-label="Menu" aria-controls="side" aria-expanded="false"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span class="t">Menu</span></button>
            <span class="top-brand" id="top-brand">Yemul Textiles</span>
            <div class="search"><input id="trace-q" type="text" placeholder="Scan or type a lot code, e.g. R-NOV26-142" aria-label="Trace a lot code"></div>
            <span class="sp"></span>
            <div class="top-ctl" id="top-ctl">
              <label for="sel-co" id="co-switch" hidden>Company<select id="sel-co"></select></label>
              <label for="sel-unit">Unit<select id="sel-unit"><option value="all">All units</option>${db.units.map((u) => `<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select></label>
              <label for="sel-period">Period<select id="sel-period"><option>Dec 2026</option><option>Today, 26 Dec</option><option>This week</option><option>Nov 2026</option><option>FY 2026-27</option></select></label>
              <label for="sel-role">View as<select id="sel-role">${Object.entries(TB.ROLES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
              <label class="tog" for="tog-notes"><input id="tog-notes" type="checkbox"${TB.state.notes ? ' checked' : ''}> Design notes</label>
            </div>
            <button type="button" class="btn sm wa-btn" id="wa-btn" hidden title="WhatsApp me today's summary" aria-label="WhatsApp me today's summary">${TB.icon('wa-summary')}<span class="t">WhatsApp</span></button>
            ${TB.langSwitch ? TB.langSwitch() : ''}
            <button type="button" class="btn sm theme-btn" id="theme-btn"><svg class="bi i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="bi i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg><span class="t"><span class="t-dark">Dark mode</span><span class="t-light">Light mode</span></span></button>
            <button type="button" class="btn more-btn" id="more-btn" aria-label="More controls: unit, period, view as, design notes" aria-controls="top-ctl" aria-expanded="false"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/></svg></button>
          </div>
          <main class="page" id="page"></main>
        </div>
      </div>`;
    document.getElementById('sel-role').addEventListener('change', (e) => { TB.state.role = e.target.value; const cur = findNav(parse().id); if (cur && !allowed(cur.it)) location.hash = '#/' + (TB.state.role === 'emp' ? 'phone' : 'home'); else render(); });
    document.getElementById('sel-unit').addEventListener('change', (e) => { TB.state.unit = e.target.value; render(); });
    document.getElementById('tog-notes').addEventListener('change', (e) => { TB.state.notes = e.target.checked; document.body.classList.toggle('notes-on', e.target.checked); });
    document.getElementById('trace-q').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.value.trim()) location.hash = '#/trace?code=' + encodeURIComponent(e.target.value.trim().toUpperCase()); });
    document.getElementById('menu-btn').addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
    document.getElementById('scrim').addEventListener('click', () => setNav(false, true));
    document.getElementById('nav').addEventListener('click', (e) => {
      if (e.target.closest('a')) { setNav(false); return; } /* picking a screen closes the drawer, also when it is the screen already open */
      const b = e.target.closest('[data-navg]'); if (!b) return; const c = TB.state.navClosed || (TB.state.navClosed = {}); c[b.dataset.navg] = !c[b.dataset.navg]; document.getElementById('nav').innerHTML = navHtml(parse().id);
    });
    document.getElementById('theme-btn').addEventListener('click', () => TB.setTheme(TB.state.theme === 'dark' ? 'light' : 'dark'));
    TB.setTheme(TB.state.theme, false); /* sets the toggle's label */
    document.getElementById('more-btn').addEventListener('click', (e) => { e.stopPropagation(); setCtl(!document.getElementById('top').classList.contains('ctl-open')); });
    document.addEventListener('click', (e) => { if (!e.target.closest('#top')) setCtl(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (document.body.classList.contains('nav-open')) setNav(false, true);
      else if (document.getElementById('top').classList.contains('ctl-open')) setCtl(false, true);
    });
    document.addEventListener('scroll', (e) => { if (e.target.nodeType === 1) edge(e.target); }, true);
    let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => TB.edges(), 120); });
    mq('(max-width: 600px)').addEventListener('change', () => render()); /* charts redraw for the phone or the wider layout */
    mq('(min-width: 1025px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });
    /* tabs, filter chips and segmented buttons switch without a reload */
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-tab]');
      if (t) { const w = t.closest('.tabs-wrap'); w.querySelectorAll(':scope > .tabs > [data-tab]').forEach((b) => b.classList.toggle('on', b === t)); w.querySelectorAll(':scope > .tabpanel').forEach((p) => p.classList.toggle('on', p.dataset.panel === t.dataset.tab)); TB.edges(w); return; }
      const c = e.target.closest('.chip, .seg button');
      if (c && c.parentElement) { if (c.classList.contains('chip') && !c.parentElement.dataset.single) c.classList.toggle('on'); else [...c.parentElement.children].forEach((b) => b.classList.toggle('on', b === c)); }
    });
    window.addEventListener('hashchange', () => { setCtl(false); render(); });
    if (TB.langStart) TB.langStart(); /* the user's saved language, English when there is none */
    render();
  };
})();
