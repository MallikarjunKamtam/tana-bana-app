/* Group: one parent, several sub-companies. Company switch, entries between our own companies, material loans.
   Used by screens/group.js, inter-company.js and loans.js, and by any screen that needs a company tag.
   All names, lots, bills and amounts are invented. CSS prefix: gp-.

   For other screens
     TB.co()          'all' or the id of the sub-company picked in the top bar
     TB.coShow(id)    true when a record of this company may be shown now (switch and role). true when there is no group
     TB.coName(id)    full name     TB.coTag(id, { full })  small coloured chip
     TB.coAllowed()   ids this role may open
     event tb:company on document after a change; the open screen is drawn again by itself */
(function () {
  const TB = window.TB, DB = window.DB, C = TB.calc, esc = TB.esc, G = (TB.grp = {});
  const TODAY = (G.TODAY = DB.today), DAY = 864e5, day = (s) => Date.parse(s + ' UTC');
  const sum = (G.sum = (a, f) => a.reduce((s, x) => s + f(x), 0)), r0 = Math.round, r2 = (x) => Math.round(x * 100) / 100;
  G.days = (from, to) => r0((day(to || TODAY) - day(from)) / DAY);
  G.addDays = (d, n) => { const x = new Date(day(d) + n * DAY), M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '); return `${x.getUTCDate()} ${M[x.getUTCMonth()]} ${x.getUTCFullYear()}`; };
  G.per = (u) => ({ pcs: 'a piece', kg: 'a kg', m: 'a metre', L: 'a litre' })[u] || 'a ' + u;
  const nk = (G.nk = (x) => TB.n(Math.round(x * 10) / 10, Math.abs(x - r0(x)) > 0.049 ? 1 : 0));
  G.num = (v) => { const x = parseFloat(String(v).replace(/,/g, '')); return Number.isFinite(x) ? Math.max(0, x) : 0; };
  G.money = () => ['super', 'admin'].includes(TB.state.role);
  G.mask = (h) => (G.money() ? h : h.replace(/₹\s?[\d,.]*\d( (L|Cr)\b)?/g, '₹ hidden'));

  /* ---------- the switch ---------- */
  const KEY = 'tb-company', grp = () => (TB.state.setup && TB.state.setup.answers.group) || null;
  try { TB.state.company = localStorage.getItem(KEY) || 'all'; } catch (e) { TB.state.company = 'all'; }
  TB.coList = () => (grp() ? grp().companies : []);
  TB.coAllowed = () => { const g = grp(), ids = TB.coList().map((c) => c.id), r = TB.state.role; if (r === 'super') return ids; if (r === 'emp') return []; const a = (g && g.access && g.access[r]) || ids; return ids.filter((x) => a.includes(x)); };
  TB.co = () => { const a = TB.coAllowed(); return !grp() || !a.length ? 'all' : a.length === 1 ? a[0] : a.includes(TB.state.company) ? TB.state.company : 'all'; };
  TB.coShow = (id) => { if (!grp() || TB.state.role === 'emp') return true; const c = TB.co(); return c === 'all' ? TB.coAllowed().includes(id) : c === id; };
  const any = (id) => TB.coList().find((c) => c.id === id) || (DB.companies || []).find((c) => c.id === id);
  TB.coName = (id) => (id === 'all' ? 'All companies' : (any(id) || {}).name || 'Company');
  const tone = (id) => { const i = TB.coList().findIndex((c) => c.id === id), k = /^c([1-3])$/.exec(id); return k ? Number(k[1]) : (Math.max(0, i) % 5) + 1; };
  TB.coTag = (id, o = {}) => { const c = any(id) || { name: 'Company', short: '?' }; return `<span class="co-tag co-${tone(id)}" title="${esc(c.name)}">${esc(o.full ? c.name : c.short || c.name.split(' ').map((w) => w[0]).join('').slice(0, 3))}</span>`; };
  TB.coColor = (id) => ['#1f97a6', '#e07b2e', '#7a5fd0', '#7d9c34', '#d04a78'][tone(id) - 1];
  TB.setCompany = (id) => {
    TB.state.company = id;
    try { localStorage.setItem(KEY, id); } catch (e) { /* works for this visit */ }
    document.dispatchEvent(new CustomEvent('tb:company', { detail: { company: id } }));
    if (TB.render) TB.render();
  };
  /* called by app.js at the start of every draw. ?co=c2 in a link picks a company */
  let usedHash = '';
  TB.companyHook = (params) => {
    if (params && params.co && usedHash !== location.hash) { usedHash = location.hash; TB.state.company = params.co; try { localStorage.setItem(KEY, params.co); } catch (e) { /* fine */ } }
    TB.drawCompany();
  };
  TB.drawCompany = () => {
    const w = document.getElementById('co-switch'), s = document.getElementById('sel-co'), g = grp(), al = TB.coAllowed(), co = TB.co();
    if (!w || !s) return;
    w.hidden = !g || al.length < 2;
    const allT = al.length === TB.coList().length ? 'All companies' : `My companies (${al.length})`;
    s.innerHTML = `<option value="all">${allT}</option>` + al.map((id) => `<option value="${id}"${id === co ? ' selected' : ''}>${esc(TB.coName(id))}</option>`).join('');
    s.value = co;
    const b = document.getElementById('brand-name'), t = document.getElementById('brand-sub'), p = document.getElementById('top-brand'), name = g ? g.name : (TB.state.setup && TB.state.setup.answers.company) || DB.company;
    if (b) b.textContent = name;
    if (t) t.textContent = g && TB.state.role !== 'emp' ? (co === 'all' ? allT : TB.coName(co)) + ' · mock' : 'Textile operations · mock';
    if (p) p.textContent = g && co !== 'all' ? TB.coName(co) : name;
    /* the Unit list follows the company */
    const u = document.getElementById('sel-unit');
    if (u) { const by = (id) => (DB.units.find((x) => x.id === id) || {}).co; [...u.options].forEach((o) => { const c = by(o.value); o.hidden = o.disabled = !!(g && c && !TB.coShow(c)); }); if (u.selectedOptions[0] && u.selectedOptions[0].disabled) { u.value = 'all'; TB.state.unit = 'all'; } }
  };
  document.addEventListener('change', (e) => { if (e.target.id === 'sel-co') TB.setCompany(e.target.value); });
  document.addEventListener('tb:setup', () => { TB.drawCompany(); });

  /* the sample entries exist only for the mock's own three companies */
  G.has = (id) => (DB.companies || []).some((c) => c.id === id);
  G.ids = () => TB.coList().map((c) => c.id).filter((id) => G.has(id) && TB.coShow(id));
  G.all = () => TB.coList().map((c) => c.id).filter(G.has);
  G.dbco = (id) => DB.companies.find((c) => c.id === id);
  G.see = (d) => [d.from, d.to].some((id) => TB.coShow(id));

  /* ---------- settings of each sub-company ----------
     Chosen at registration, changed later in Modules > Sub-companies. They live on answers.group.companies[].
       sellsOut, buysOut   true | false        gst     'own' | 'parent' | id of the company whose GSTIN it uses
       yarnAt, finAt       'own' | id of the company whose store it uses */
  TB.coDefaults = { sellsOut: true, buysOut: true, gst: 'own', yarnAt: 'own', finAt: 'own' };
  const rec = (id) => Object.assign({}, TB.coDefaults, any(id));
  G.set1 = rec;
  G.setHead = (list, id, key) => { let x = id; for (let i = 0; i < 9; i++) { const c = list.find((y) => y.id === x), v = (c && c[key]) || 'own'; if (v === 'own' || v === x) return x; if (v === 'parent') return 'parent'; x = v; } return x; };
  G.sameGst = (a, b, list) => { const l = list || TB.coList(); return G.setHead(l, a, 'gst') === G.setHead(l, b, 'gst'); };
  G.gstin = (id) => { const h = G.setHead(TB.coList(), id, 'gst'); return h === 'parent' ? (grp() && grp().gstin) || 'of the parent' : (any(h) || {}).gstin || 'later'; };
  /* what a company keeps or does for others, worked out from the settings */
  G.holdsOf = (list, id) => [['yarn', 'yarnAt'], ['finished', 'finAt']].filter(([, k]) => list.some((c) => c.id !== id && G.setHead(list, c.id, k) === id)).map(([h]) => h).concat(list.find((c) => c.id === id).sellsOut === false ? [] : ['sales']);
  G.setCo = (list, id, key, v) => {
    const c = list.find((x) => x.id === id), yn = key === 'sellsOut' || key === 'buysOut'; c[key] = yn ? v === 'yes' : v;
    if (!yn && v !== 'own') list.forEach((x) => { if (x[key] === id) x[key] = v; }); // no chains: who used this one follows it
    if (key === 'sellsOut' && Array.isArray(c.mods)) c.mods = v === 'yes' ? [...new Set(c.mods.concat('sales'))] : c.mods.filter((m) => m !== 'sales');
    if (key === 'buysOut' && Array.isArray(c.mods) && v === 'yes') c.mods = [...new Set(c.mods.concat('inward'))];
  };
  G.dropCo = (list, id) => list.forEach((x) => ['gst', 'yarnAt', 'finAt'].forEach((k) => { if (x[k] === id) x[k] = 'own'; }));
  /* one table: settings down, companies across. Used by Register and Modules. data-cset = key, data-csco = company */
  G.setTable = (list, dis) => {
    const pick = (c, key, opts) => `<select data-cset="${key}" data-csco="${c.id}" aria-label="${esc(key + ' ' + c.name)}"${dis ? ' disabled' : ''}>${opts.map(([k, t]) => `<option value="${k}"${k === (key === 'sellsOut' || key === 'buysOut' ? (c[key] === false ? 'no' : 'yes') : c[key] || 'own') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    const YN = [['yes', 'Yes'], ['no', 'No']], use = (c, key, own, of) => [['own', own]].concat(list.filter((x) => x.id !== c.id && ((x[key] || 'own') === 'own' || c[key] === x.id)).map((x) => [x.id, of(x.name)]));
    const ROWS = [['Sells to outside buyers', (c) => pick(c, 'sellsOut', YN)], ['Buys from outside suppliers', (c) => pick(c, 'buysOut', YN)],
      ['GSTIN', (c) => { const o = use(c, 'gst', 'Own GSTIN', (n) => `GSTIN of ${n}`); o.splice(1, 0, ['parent', 'GSTIN of the parent']); return pick(c, 'gst', o); }],
      ['Yarn store', (c) => pick(c, 'yarnAt', use(c, 'yarnAt', 'Own store', (n) => `At ${n}`))], ['Finished stock', (c) => pick(c, 'finAt', use(c, 'finAt', 'Own store', (n) => `At ${n}`))]];
    const heads = {}; list.forEach((c) => { const h = G.setHead(list, c.id, 'gst'); (heads[h] = heads[h] || []).push(c.name); });
    const same = Object.values(heads).filter((a) => a.length > 1), many = Object.keys(heads).length > 1;
    return `<div class="scroll-x"><table class="tbl dense gp-set"><thead><tr><th>Setting</th>${list.map((c) => `<th>${esc(c.name || 'New')}</th>`).join('')}</tr></thead><tbody>${ROWS.map(([t, f]) => `<tr><td class="nowrap"><b>${t}</b></td>${list.map((c) => `<td>${f(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="gp-cons">${same.map((a) => G.say(`<b>${a.map(esc).join(' and ')}</b> share one GSTIN. Goods between them go on a delivery challan, without tax.`, 'warn')).join('')}${many ? G.say(same.length ? 'All other pairs have different GSTINs: a tax invoice for each sale.' : list.length > 1 ? 'Each company has its own GSTIN. A sale between them needs a tax invoice.' : 'One company, one GSTIN.', 'info') : ''}</div>`;
  };

  /* ---------- looms and production ---------- */
  G.coOf = (l) => l.co || (l.no <= 40 ? 'c1' : l.no <= 48 ? 'c2' : 'c3');
  G.looms = (id) => DB.looms.filter((l) => G.coOf(l) === id);
  /* metres, kg, pieces and efficiency come from one place: TB.ls in assets/loomspec.js. Read when needed, never typed here.
     G.prod(id) = December so far: m, kg, pcs, eff, hours. G.running(id) = looms running on the board now. G.EFF[id] = efficiency of the month */
  G.prod = (id) => TB.ls.month('dec', { co: id });
  G.running = (id) => TB.ls.day(TB.ls.NOW.date, { co: id }).running;
  G.EFF = {};
  DB.companies.forEach((c) => Object.defineProperty(G.EFF, c.id, { enumerable: true, get: () => G.prod(c.id).eff }));
  G.effAll = (P) => { const h = sum(P, (x) => x.hours); return h ? sum(P, (x) => x.eff * x.hours) / h : 0; }; // weighted by loom hours

  /* ---------- outside money, the same totals as Buyers, Suppliers and Home ---------- */
  /* sales, to receive, overdue and to pay come from one place: TB.purchase.month in assets/purchase.js. Read when needed, never typed here.
     jwKg = kg at outside jobworkers: 6,420 at TFO + 9,850 at dyeing */
  G.OUT = { sales: {}, recv: {}, over: {}, pay: {}, jwKg: { c1: 16270, c2: 0, c3: 0 }, who: { c2: 'Annapurna Cloth Stores' } };
  [['sales', 'salesOutside'], ['recv', 'receivable'], ['over', 'overdue'], ['pay', 'payable']].forEach(([k, f]) => DB.companies.forEach((c) => Object.defineProperty(G.OUT[k], c.id, { enumerable: true, get: () => TB.purchase.month('dec', { co: c.id })[f] })));
  /* stock in kg by stage and owner. Rows add to the pipeline on Home (1,16,794 kg). Yarn and packed value = the stock screens */
  G.STOCKROWS = [
    { st: 'yarn', t: 'Yarn', kg: { c1: 37500, c2: 850, c3: 250 }, rate: 9610760 / 38600 },
    { st: 'tfo', t: 'At TFO', kg: { c1: 6420, c2: 0, c3: 0 }, rate: 249 },
    { st: 'tfo', t: 'Twisted yarn', kg: { c1: 8700, c2: 600, c3: 0 }, rate: 260 },
    { st: 'warp', t: 'Beams', kg: { c1: 5400, c2: 1150, c3: 600 }, rate: 270 },
    { st: 'roll', t: 'Grey rolls', kg: { c1: 9700, c2: 1500, c3: 700 }, rate: 290 },
    { st: 'dye', t: 'At dyeing', kg: { c1: 9850, c2: 0, c3: 0 }, rate: 290 },
    { st: 'cut', t: 'To cut and stitch', kg: { c1: 8500, c2: 0, c3: 0 }, rate: 325 },
    { st: 'pack', t: 'Packed towels', kg: { c1: 25074, c2: 0, c3: 0 }, rate: 7098820 / 25074 },
  ];
  G.stock = (id) => ({ kg: sum(G.STOCKROWS, (r) => r.kg[id]), val: sum(G.STOCKROWS, (r) => r.kg[id] * r.rate) });

  /* ---------- price rule between our companies ---------- */
  G.RULES = [
    { k: 'yarn', t: 'Yarn', how: 'cost', p: 0, note: 'Bill rate plus freight per kg', gst: 5, hsn: '5205', u: 'kg' },
    { k: 'beam', t: 'Warp beams', how: 'plus', p: 3, note: 'Yarn, TFO and warping cost', gst: 5, hsn: '5205', u: 'kg' },
    { k: 'grey', t: 'Grey terry rolls', how: 'plus', p: 4, note: 'Yarn and weaving cost', gst: 5, hsn: '5802', u: 'kg' },
    { k: 'towel', t: 'Finished towels', how: 'plus', p: 5, note: 'Making cost', gst: 5, hsn: '6302', u: 'pcs' },
    { k: 'pack', t: 'Packing material', how: 'cost', p: 0, note: 'Last bill rate', gst: 18, hsn: '3923', u: 'kg' },
    { k: 'spare', t: 'Spares', how: 'market', p: 0, note: 'Today\'s rate of the outside supplier', gst: 18, hsn: '8448', u: 'pcs' },
    { k: 'oil', t: 'Oils, wax, chemicals', how: 'cost', p: 0, note: 'Last bill rate', gst: 18, hsn: '2710', u: 'L' },
  ];
  G.rule = (k) => G.RULES.find((r) => r.k === k);
  G.ruleText = (r) => ({ cost: 'At cost', plus: `Cost + ${r.p}%`, market: 'Market rate' })[r.how];
  G.price = (k, cost) => { const r = G.rule(k); return r2(cost * (r.how === 'plus' ? 1 + r.p / 100 : 1)); };
  G.JWRATE = { weaveDR: { t: 'Weaving, dobby rapier', rate: 6.5, u: 'm' }, weaveJR: { t: 'Weaving, jacquard rapier', rate: 8.5, u: 'm' }, weaveJP: { t: 'Weaving, jacquard powerloom', rate: 7.2, u: 'm' }, warp: { t: 'Warping', rate: 6.2, u: 'kg' }, finish: { t: 'Cutting, stitching, checking, packing', rate: 3.4, u: 'pcs' } };

  /* what each company can give now: the pickers and the loan form read this. cost = lender's or seller's cost */
  G.GIVE = {
    c1: [ { k: 'yarn', t: '10s OE', lot: 'Y-DEC26-04', q: 4350, u: 'kg', cost: 165.3 }, { k: 'yarn', t: '20s carded', lot: 'Y-DEC26-05', q: 4000, u: 'kg', cost: 253.3 }, { k: 'yarn', t: '16s combed', lot: 'Y-DEC26-02', q: 1200, u: 'kg', cost: 286.6 }, { k: 'beam', t: 'Pile beam 2/20s', lot: 'B-DEC26-129', q: 410, u: 'kg', cost: 268 },
      { k: 'grey', t: 'Grey rolls, jacquard Peacock', lot: 'R-DEC26-377', q: 5200, u: 'kg', cost: 305 }, { k: 'towel', t: 'Bath towel 30 × 60, white', lot: 'P-DEC26-0958', q: 6600, u: 'pcs', cost: 128 }, { k: 'pack', t: 'HDPE bale cloth', lot: '', q: 140, u: 'kg', cost: 118 }, { k: 'oil', t: 'Loom oil', lot: '', q: 160, u: 'L', cost: 210 } ],
    c2: [ { k: 'grey', t: 'Grey rolls, plain dobby', lot: 'R-DEC26-425', q: 1500, u: 'kg', cost: 280 }, { k: 'yarn', t: '16s combed', lot: 'Y-OCT26-09', q: 420, u: 'kg', cost: 284 }, { k: 'spare', t: 'Rapier tape 2.5 m', lot: '', q: 6, u: 'pcs', cost: 2850 }, { k: 'oil', t: 'Loom oil', lot: '', q: 30, u: 'L', cost: 210 } ],
    c3: [ { k: 'grey', t: 'Grey rolls, jacquard Paisley', lot: 'R-DEC26-414', q: 700, u: 'kg', cost: 306 }, { k: 'spare', t: 'Rapier gripper set', lot: '', q: 3, u: 'pcs', cost: 4200 } ],
  };

  /* ---------- sale and jobwork between our companies ----------
     sale: from = seller, to = buyer. jw: from = owner of the material, to = the one who does the work (and bills the charge).
     bills = [{ no, date, qty, paid (with GST), how }]. Every amount on a screen is worked out from these. */
  const mat = (sku, m) => { const k = C.recipe(sku).kgm, f = 1 - C.std('weave') / 100; return { pile: r0((k.pile * m) / f), ground: r0((k.ground * m) / f), weft: r0((k.weft * m) / f) }; };
  G.mat = mat;
  const kgOf = (sku, m) => r0(C.recipe(sku).kgm.total * m), pcsOf = (sku, m) => { const r = C.recipe(sku); return C.rollPieces(m, r.lenM, r.hemM, r.across); };
  G.pcsOf = pcsOf; G.kgOf = kgOf;
  const A = mat('BT-3060-450', 4800), B = mat('JT-3060-500P', 2400), N = mat('BT-2754-400', 3000), bs = C.recipe('JT-3060-500P').kgm;
  const Bs = B.pile + B.ground + B.weft, Ns = N.pile + N.ground + N.weft, beamKg = r0((bs.pile + bs.ground) * 4000);
  G.DOCS = [
    { no: 'IS-DEC26-07', kind: 'sale', it: 'Rapier tape 2.5 m', cat: 'spare', from: 'c2', to: 'c3', date: '26 Dec 2026', item: 'Rapier tape 2.5 m', lots: [], qty: 4, u: 'pcs', cost: 2850, step: 1, truck: 'By hand', bills: [], ask: 'Market rate item. The last outside bill is from October. The price needs a yes.' },
    { no: 'IS-DEC26-06', kind: 'sale', it: '10s OE', cat: 'yarn', from: 'c1', to: 'c2', date: '22 Dec 2026', item: '10s OE grey yarn, 8 bags × 50 kg', lots: ['Y-DEC26-04'], qty: 400, u: 'kg', cost: 165.3, step: 5, truck: 'Own tempo', bills: [{ no: 'YI/IC/041', date: '22 Dec 2026', qty: 400, paid: 0 }] },
    { no: 'IS-DEC26-05', kind: 'sale', it: 'Grey rolls, plain dobby', cat: 'grey', from: 'c2', to: 'c1', date: '20 Dec 2026', item: 'Grey terry rolls, plain dobby 450 GSM, 17 rolls', lots: ['R-DEC26-421', 'R-DEC26-422'], qty: 1632, u: 'kg', cost: 276, sku: 'BT-3060-450', step: 5, truck: 'Own tempo', order: 'SO-0418', offWhy: 'The order was agreed before the price change of 16 Dec.', bills: [{ no: 'YU/IC/018', date: '20 Dec 2026', qty: 1632, paid: 350000, how: 'Bank, 24 Dec' }] },
    { no: 'IS-DEC26-04', kind: 'sale', it: 'Warp beams 2/20s', cat: 'beam', from: 'c1', to: 'c3', date: '11 Dec 2026', item: 'Pile and ground beams, 2 sets × 2,000 m', lots: ['B-DEC26-121', 'B-DEC26-122'], qty: beamKg, u: 'kg', cost: 268, step: 5, truck: 'Own tempo', bills: [{ no: 'YI/IC/038', date: '11 Dec 2026', qty: beamKg, paid: 0 }] },
    { no: 'IS-DEC26-03', kind: 'sale', it: 'Grey rolls, jacquard Paisley', cat: 'grey', from: 'c3', to: 'c1', date: '9 Dec 2026', item: 'Grey terry rolls, jacquard Paisley 500 GSM, 9 rolls', lots: ['R-DEC26-401'], qty: 864, u: 'kg', cost: 306, sku: 'JT-3060-500P', step: 5, truck: 'Bhima Cargo', order: 'SO-0423', bills: [{ no: 'MU/IC/011', date: '9 Dec 2026', qty: 864, paid: 0 }] },
    { no: 'IS-NOV26-06', kind: 'sale', it: 'Loom oil', cat: 'oil', from: 'c1', to: 'c2', date: '28 Nov 2026', item: 'Loom oil, balance of loan ML-OCT26-02', lots: [], qty: 30, u: 'L', cost: 210, step: 5, truck: 'Moved earlier with the loan', loan: 'ML-OCT26-02', bills: [{ no: 'YI/IC/033', date: '28 Nov 2026', qty: 30, paid: 7434, how: 'Bank, 5 Dec' }] },

    { no: 'JI-DEC26-05', kind: 'jw', proc: 'finish', from: 'c3', to: 'c1', date: '20 Dec 2026', due: '2 Jan 2027', item: 'Cut, stitch, check and pack Paisley bath towels', sku: 'JT-3060-500P', m: 1150, ch: 'MU/JC/014', mats: [['Grey terry rolls, 4 rolls', 'R-DEC26-405', kgOf('JT-3060-500P', 1150)]], recv: [], bills: [], step: 2 },
    { no: 'JI-DEC26-04', kind: 'jw', proc: 'weaveDR', from: 'c1', to: 'c2', date: '14 Dec 2026', due: '4 Jan 2027', item: 'Weave bath towel 30 × 60, 450 GSM', sku: 'BT-3060-450', m: 4800, ch: 'YI/JC/027', mats: [['Pile beams 2/20s, 2 beams', 'B-DEC26-123', A.pile], ['Ground beams 2/20s, 2 beams', 'B-DEC26-124', A.ground], ['Weft yarn 10s OE', 'Y-NOV26-11', A.weft]],
      recv: [{ date: '21 Dec 2026', ch: 'YU/RC/061', rolls: 6, m: 1720, kg: kgOf('BT-3060-450', 1720), waste: 11 }, { date: '25 Dec 2026', ch: 'YU/RC/063', rolls: 5, m: 1420, kg: kgOf('BT-3060-450', 1420), waste: 9 }], bills: [{ no: 'YU/JB/019', date: '21 Dec 2026', qty: 1720, paid: 0 }], step: 3 },
    { no: 'JI-DEC26-03', kind: 'jw', proc: 'warp', from: 'c2', to: 'c1', date: '8 Dec 2026', due: '15 Dec 2026', item: 'Warp 16s combed yarn, 4 beams × 1,600 m', m: 0, ch: 'YU/JC/009', mats: [['Yarn 16s combed', 'Y-OCT26-09', 780]], recv: [{ date: '13 Dec 2026', ch: 'YI/RC/044', rolls: 4, m: 6400, kg: 777, waste: 2 }], bills: [{ no: 'YI/JB/031', date: '13 Dec 2026', qty: 777, paid: 5058.27, how: 'Bank, 20 Dec' }], closed: true, step: 5 },
    { no: 'JI-DEC26-02', kind: 'jw', proc: 'weaveJR', from: 'c1', to: 'c3', date: '2 Dec 2026', due: '18 Dec 2026', item: 'Weave jacquard bath towel, Paisley 500 GSM', sku: 'JT-3060-500P', m: 2400, ch: 'YI/JC/024', mats: [['Pile beams 2/30s, 1 beam', 'B-NOV26-061', B.pile], ['Ground beam 2/20s, 1 beam', 'B-NOV26-062', B.ground], ['Weft yarn 10s OE', 'Y-NOV26-11', B.weft]],
      recv: [{ date: '19 Dec 2026', ch: 'MU/RC/020', rolls: 9, m: 2370, kg: r0(Bs * 0.966), waste: 14 }], bills: [{ no: 'MU/JB/012', date: '19 Dec 2026', qty: 2370, paid: 0 }], closed: true, step: 5, why: 'Weaving loss is over the limit. Bring the cut ends back or explain it before the bill is paid.' },
    { no: 'JI-NOV26-03', kind: 'jw', proc: 'weaveDR', from: 'c1', to: 'c2', date: '6 Nov 2026', due: '20 Nov 2026', item: 'Weave bath towel 27 × 54, 400 GSM', sku: 'BT-2754-400', m: 3000, ch: 'YI/JC/019', mats: [['Pile beam 2/20s', 'B-OCT26-031', N.pile], ['Ground beam 2/20s', 'B-OCT26-032', N.ground], ['Weft yarn 10s OE', 'Y-OCT26-12', N.weft]],
      recv: [{ date: '18 Nov 2026', ch: 'YU/RC/052', rolls: 10, m: 2990, kg: r0(Ns * 0.98), waste: 12 }], bills: [{ no: 'YU/JB/014', date: '18 Nov 2026', qty: 2990, paid: r2(2990 * 6.5 * 1.05), how: 'Bank, 30 Nov' }], closed: true, step: 5 },
    { no: 'JI-JAN26-02', kind: 'jw', proc: 'weaveJR', from: 'c1', to: 'c3', date: '28 Jan 2026', due: '20 Feb 2026', item: 'Weave jacquard sample lot. Weft yarn never came back', sku: 'JT-3060-500P', m: 1400, ch: 'YI/JC/003', mats: [['Pile and ground beams', 'B-JAN26-012', 394], ['Weft yarn 10s OE', 'Y-JAN26-05', 226]], left: 84, recv: [{ date: '18 Feb 2026', ch: 'MU/RC/002', rolls: 5, m: 1360, kg: 525, waste: 3 }], bills: [{ no: 'MU/JB/002', date: '18 Feb 2026', qty: 1360, paid: r2(1360 * 8.5 * 1.05), how: 'Bank, 10 Mar' }], closed: true, step: 3 },
  ];
  G.doc = (no) => G.DOCS.find((d) => d.no === no);

  /* ---------- settings an admin or the super admin can change ----------
     chgBy = a changed list price, offBy = a bill away from the list, mktBy = a market rate */
  G.SET = { loanBy: 'admin', diffBy: 'super', invBy: 'super', chgBy: 'admin', offBy: 'admin', mktBy: 'admin', off: 1, gap: 8 }; // who says yes, and the two warning limits in %
  G.WHO = { admin: 'Admin or owner', super: 'Owner only' };
  G.canSet = G.money;
  /* a setting: a picker for admin and super admin, plain text for the others */
  G.setPick = (key, label) => (G.canSet() ? G.sel('set.' + key, Object.entries(G.WHO), G.SET[key], label) : `<b>${G.WHO[G.SET[key]]}</b>`);
  G.setLim = (key, label) => (G.canSet() ? `<input data-g="lim.${key}" class="ic-p" inputmode="decimal" value="${G.SET[key]}" aria-label="${label}"> %` : `<b>${G.SET[key]}%</b>`);
  G.may = (key) => TB.state.role === 'super' || (TB.state.role === 'admin' && G.SET[key] === 'admin');
  G.priceKey = (d) => (d.away ? 'offBy' : 'mktBy'); // which approval a waiting sale needs
  G.whoText = (key) => (G.SET[key] === 'admin' ? 'an admin' : 'the owner');

  /* ---------- price list between our companies ----------
     from = who bills, to = who pays. cost = seller's cost today, lot and basis say where it comes from.
     mk = outside price per month, Jul to Dec. h = history, oldest first: valid from, price, rule, why, set by, approved by */
  const H = (d, p, how, why, by, ap) => ({ d, p, how, why, by: by || 'Meera Kulkarni', ap: ap || 'Shrikant' });
  G.PL = [
    { id: 'PL-01', kind: 'sale', k: 'yarn', it: '10s OE', from: 'c1', to: 'c2', u: 'kg', cost: 165.3, lot: 'Y-DEC26-04', basis: 'Bill ₹164.00 + freight ₹1.30', mk: [158.5, 160, 161.3, 162.8, 163.3, 166.3], src: 'Krishna Valley Yarns, KV-10042, 26 Dec', h: [H('5 Aug 2026', 160, 'At cost', 'First price'), H('26 Oct 2026', 163.3, 'At cost', 'Mill rate went up ₹2'), H('18 Dec 2026', 165.3, 'At cost', 'New lot Y-DEC26-04')] },
    { id: 'PL-02', kind: 'sale', k: 'yarn', it: '20s carded', from: 'c1', to: 'c2', u: 'kg', cost: 253.3, lot: 'Y-DEC26-05', basis: 'Bill ₹252.00 + freight ₹1.30', mk: [244, 246, 247.5, 249.3, 251.3, 253.3], src: 'Godavari Cotspin, GC/2231, 21 Dec', h: [H('5 Aug 2026', 246, 'At cost', 'First price'), H('28 Nov 2026', 251.3, 'At cost', 'New lot Y-NOV26-18'), H('21 Dec 2026', 253.3, 'At cost', 'New lot Y-DEC26-05')] },
    { id: 'PL-03', kind: 'sale', k: 'yarn', it: '20s carded', from: 'c1', to: 'c3', u: 'kg', cost: 253.3, lot: 'Y-DEC26-05', basis: 'Bill ₹252.00 + freight ₹1.30', mk: [244, 246, 247.5, 249.3, 251.3, 253.3], src: 'Godavari Cotspin, GC/2231, 21 Dec', h: [H('28 Nov 2026', 251.3, 'At cost', 'First price'), H('21 Dec 2026', 253.3, 'At cost', 'New lot Y-DEC26-05')] },
    { id: 'PL-04', kind: 'sale', k: 'yarn', it: '16s combed', from: 'c2', to: 'c3', u: 'kg', cost: 284, lot: 'Y-OCT26-09', basis: 'Bill and freight of this lot', mk: [276, 278, 280.5, 284, 285, 286.6], src: 'Godavari Cotspin, GC/2198, 6 Dec', h: [H('12 Oct 2026', 284, 'At cost', 'First price')] },
    { id: 'PL-05', kind: 'sale', k: 'beam', it: 'Warp beams 2/20s', from: 'c1', to: 'c3', u: 'kg', cost: 268, lot: 'B-DEC26-121', basis: 'Yarn, TFO and warping', mk: [270, 272, 275, 277, 280, 284], src: 'Quote of an outside warper, 10 Dec', h: [H('1 Sep 2026', 270.89, 'Cost + 3%', 'First price'), H('1 Dec 2026', 276.04, 'Cost + 3%', 'Yarn cost went up')] },
    { id: 'PL-06', kind: 'sale', k: 'grey', it: 'Grey rolls, plain dobby', from: 'c2', to: 'c1', u: 'kg', cost: 280, lot: 'R-DEC26-425', basis: 'Yarn and weaving', mk: [281, 284, 287, 290, 295, 299], src: 'Quote of an outside weaver, 12 Dec', h: [H('1 Sep 2026', 281.84, 'Cost + 4%', 'First price'), H('1 Nov 2026', 287.04, 'Cost + 4%', 'Yarn cost went up'), H('16 Dec 2026', 291.2, 'Cost + 4%', '10s and 20s yarn cost more')] },
    { id: 'PL-07', kind: 'sale', k: 'grey', it: 'Grey rolls, jacquard Paisley', from: 'c3', to: 'c1', u: 'kg', cost: 306, lot: 'R-DEC26-414', basis: 'Yarn and weaving', mk: [322, 326, 331, 338, 345, 352], src: 'Quote of an outside weaver, 12 Dec', h: [H('1 Sep 2026', 312, 'Cost + 4%', 'First price'), H('1 Nov 2026', 318.24, 'Cost + 4%', 'Yarn cost went up')] },
    { id: 'PL-08', kind: 'sale', k: 'spare', it: 'Rapier tape 2.5 m', from: 'c2', to: 'c3', u: 'pcs', cost: 2850, lot: '', basis: 'Bill PRP-618 of October', mk: [2700, 2700, 2700, 2850, 2850, 2850], src: 'Precision Rapier Parts, PRP-618', h: [H('10 Aug 2026', 2700, 'Market rate', 'First price'), H('20 Oct 2026', 2850, 'Market rate', 'Supplier\'s new rate')] },
    { id: 'PL-09', kind: 'sale', k: 'oil', it: 'Loom oil', from: 'c1', to: 'c2', u: 'L', cost: 210, lot: '', basis: 'Last bill rate', mk: [205, 205, 205, 210, 210, 214], src: 'Shop quote, 20 Dec', h: [H('10 Oct 2026', 210, 'At cost', 'First price')] },
    { id: 'PW-01', kind: 'jw', k: 'weaveDR', it: 'Weaving, dobby rapier', from: 'c2', to: 'c1', u: 'm', cost: 5.95, lot: '', basis: 'Wages, power, repairs', mk: [6.5, 6.5, 6.6, 6.7, 6.8, 6.9], src: 'Outside weaver\'s rate, 10 Dec', h: [H('1 Apr 2026', 6.2, 'Agreed rate', 'New year rate'), H('1 Nov 2026', 6.5, 'Agreed rate', 'Power cost went up')] },
    { id: 'PW-02', kind: 'jw', k: 'weaveJR', it: 'Weaving, jacquard rapier', from: 'c3', to: 'c1', u: 'm', cost: 7.8, lot: '', basis: 'Wages, power, repairs', mk: [8.6, 8.6, 8.7, 8.8, 9, 9], src: 'Outside weaver\'s rate, 10 Dec', h: [H('1 Jan 2026', 8.5, 'Agreed rate', 'First price')] },
    { id: 'PW-03', kind: 'jw', k: 'warp', it: 'Warping', from: 'c1', to: 'c2', u: 'kg', cost: 5.4, lot: '', basis: 'Wages and power', mk: [6, 6, 6.2, 6.2, 6.4, 6.4], src: 'Outside warper\'s rate, 10 Dec', h: [H('1 Apr 2026', 5.9, 'Agreed rate', 'New year rate'), H('1 Oct 2026', 6.2, 'Agreed rate', 'Wages went up')] },
    { id: 'PW-04', kind: 'jw', k: 'finish', it: 'Cutting, stitching, checking, packing', from: 'c1', to: 'c3', u: 'pcs', cost: 3.05, lot: '', basis: 'Piece wages, thread, power', mk: [3.4, 3.4, 3.5, 3.5, 3.6, 3.6], src: 'Outside stitching unit\'s rate, 5 Dec', h: [H('1 Apr 2026', 3.2, 'Agreed rate', 'New year rate'), H('1 Nov 2026', 3.4, 'Agreed rate', 'Stitching wages went up')] },
  ];
  G.pl = (id) => G.PL.find((x) => x.id === id);
  G.plSee = (x) => TB.coShow(x.from) || TB.coShow(x.to);
  G.plAt = (x, date) => x.h.filter((h) => day(h.d) <= day(date)).pop() || null;
  G.plNow = (x) => G.plAt(x, TODAY) || x.h[x.h.length - 1];
  G.plFind = (kind, k, it, from, to) => G.PL.find((x) => x.kind === kind && x.k === k && x.from === from && x.to === to && (kind === 'jw' || k === 'beam' || String(it).startsWith(x.it)));
  G.plOf = (d) => (d.kind === 'sale' ? G.plFind('sale', d.cat, d.it || d.item, d.from, d.to) : G.plFind('jw', d.proc, '', d.to, d.from));
  /* outside price of the month of this date. Only Jul to Dec 2026 are in the mock */
  G.mkAt = (x, date) => { if (!x.mk) return null; const t = new Date(day(date)), i = t.getUTCFullYear() === 2026 ? t.getUTCMonth() - 6 : -1; return i >= 0 && i < 6 ? x.mk[i] : null; };
  /* the price the rule gives today. Jobwork has an agreed rate, no rule */
  G.byRule = (x) => { if (x.kind === 'jw') return null; const r = G.rule(x.k); return r.how === 'market' ? (x.mk ? x.mk[5] : x.cost) : G.price(x.k, x.cost); };
  /* new pair or new item: the first entry opens its line in the price list */
  G.plRef = (kind, k, it) => G.PL.find((y) => y.kind === kind && y.k === k && y.mk && (kind === 'jw' || String(it).startsWith(y.it))); // same item, other pair: the outside price is the same
  G.plOpen = (o) => { const ref = G.plRef(o.kind, o.k, o.it), x = { id: (o.kind === 'jw' ? 'PW-' : 'PL-') + String(G.PL.filter((y) => y.kind === o.kind).length + 1).padStart(2, '0'), kind: o.kind, k: o.k, it: o.it, from: o.from, to: o.to, u: o.u, cost: o.cost, lot: o.lot || '', basis: o.kind === 'jw' ? 'Not worked out yet' : 'Cost of this lot', mk: ref ? ref.mk : null, src: ref ? ref.src : 'No outside price yet', h: [H(TODAY, o.p, o.how, 'First entry between these two', 'System', '-')] }; G.PL.push(x); return x; };
  /* compare one entry: list price of its date, billed rate, outside price */
  G.check = (d) => { const x = G.plOf(d), b = G.rate(d), wait = d.kind === 'sale' && d.step <= 1; if (!x) return { x: null, b, wait }; const l = G.plAt(x, d.date) || x.h[0], mk = G.mkAt(x, d.date), off = (b / l.p - 1) * 100, gap = mk ? (b / mk - 1) * 100 : null; return { x, b, l, mk, off, gap, wait, cost: d.kind === 'sale' ? d.cost : x.cost, badOff: Math.abs(off) > G.SET.off + 1e-9, badGap: gap != null && Math.abs(gap) > G.SET.gap + 1e-9 }; };
  G.gst = (d) => (d.nogst ? 0 : d.kind === 'sale' ? G.rule(d.cat).gst : 5);
  G.rate = (d) => { if (d.rate != null) return d.rate; const x = G.plOf(d); return x ? G.plNow(x).p : d.kind === 'sale' ? G.price(d.cat, d.cost) : G.JWRATE[d.proc].rate; };
  G.unit = (d) => (d.kind === 'sale' ? d.u : G.JWRATE[d.proc].u);
  G.net = (d, b) => b.qty * G.rate(d);
  G.full = (d, b) => r2(G.net(d, b) * (1 + G.gst(d) / 100));
  G.payer = (d) => (d.kind === 'sale' ? d.to : d.from);
  G.biller = (d) => (d.kind === 'sale' ? d.from : d.to);
  G.open = (d) => sum(d.bills, (b) => { const x = G.full(d, b) - b.paid; return x < 1 ? 0 : x; }); // paise differences are not dues
  /* a bill keeps its rate, whatever happens to the rule or the list later. The waiting one follows the list */
  { const OLD = { 'IS-DEC26-05': 287.04 }; G.DOCS.forEach((d) => { if (d.kind === 'jw' || d.step > 1) d.rate = OLD[d.no] || G.plAt(G.plOf(d), d.date).p; }); }
  /* the two bills of December that were set off against each other: no bank payment */
  (() => { const a = G.doc('IS-DEC26-04'), b = G.doc('IS-DEC26-03'), v = Math.min(G.full(a, a.bills[0]), G.full(b, b.bills[0])); [a, b].forEach((d) => { d.bills[0].paid = v; d.bills[0].how = 'Set off, BA-DEC26-01 of 15 Dec'; }); })();

  /* jobwork balance of one entry. std = the loss we allow for this work */
  const LOSS = { warp: ['warp'], finish: ['cut', 'stitch'] };
  G.jw = (d) => {
    const keys = LOSS[d.proc] || ['weave'], std = sum(keys, C.std), limit = sum(keys, C.limit), sent = sum(d.mats, (m) => m[2]), back = sum(d.recv, (r) => r.kg), waste = sum(d.recv, (r) => r.waste || 0), rate = 1 - std / 100;
    const left = d.left != null ? d.left : d.closed ? 0 : Math.max(0, r0(sent - back / rate)), used = sent - left, loss = used - back, u = G.unit(d);
    const did = sum(d.recv, (r) => (u === 'm' ? r.m : u === 'pcs' ? r.pcs || 0 : r.kg));
    return { std, limit, sent, back, waste, left, used, loss, pct: used ? C.lossPct(used, back) : 0, did, age: G.days(d.date), legal: 365 - G.days(d.date), exp: r0(sent * rate), over: d.closed && used && C.lossPct(used, back) > limit + 1e-9 };
  };
  G.state = (d) => {
    if (d.kind === 'sale') return d.step <= 1 ? ['Price to approve', 'warn', 'price'] : d.step < 5 ? ['On the way', 'info', 'move'] : G.open(d) > 0.5 ? [d.bills[0].paid ? 'Part paid' : 'To pay', 'warn', 'pay'] : ['Settled', 'ok', 'done'];
    const j = G.jw(d);
    if (j.left > 0 && j.legal < 60) return [`${j.legal} days to the limit`, 'bad', 'out'];
    if (!d.recv.length) return ['Material sent', 'info', 'out'];
    if (!d.closed) return ['Part back', 'info', 'out'];
    if (j.over && G.open(d) > 0.5) return ['Loss over limit', 'bad', 'pay'];
    return G.open(d) > 0.5 ? ['To pay', 'warn', 'pay'] : ['Settled', 'ok', 'done'];
  };
  G.STATES = { price: 'Price to approve', move: 'On the way', out: 'Material out', pay: 'To pay', done: 'Settled' };
  const DEC = (b) => / Dec 2026$/.test(b.date);
  /* billed in December, before GST. f(d) picks entries */
  G.month = (f) => sum(G.DOCS.filter(f), (d) => sum(d.bills.filter(DEC), (b) => G.net(d, b)));
  G.fin = (id) => {
    const s = G.month((d) => d.kind === 'sale' && d.from === id), j = G.month((d) => d.kind === 'jw' && d.to === id), buy = G.month((d) => G.payer(d) === id);
    const icR = sum(G.DOCS.filter((d) => G.biller(d) === id), G.open), icP = sum(G.DOCS.filter((d) => G.payer(d) === id), G.open);
    return { out: G.OUT.sales[id], icSale: s, icJw: j, sales: G.OUT.sales[id] + s + j, buy, recvOut: G.OUT.recv[id], payOut: G.OUT.pay[id], icR, icP };
  };
  G.owes = (a, b) => sum(G.DOCS.filter((d) => G.payer(d) === a && G.biller(d) === b), G.open);

  /* ---------- material loans in kind. from = lender, to = borrower ----------
     st: req asked, ok approved, out with the borrower, check a different quality came back, inv settled by invoice, no refused */
  const LN = (o) => Object.assign({ rets: [], days: 15, u: 'kg' }, o);
  G.LOANS = [
    LN({ no: 'ML-DEC26-06', k: 'yarn', item: '10s OE', lot: 'Y-DEC26-04', from: 'c1', to: 'c2', ask: '26 Dec 2026', qty: 400, pk: '8 bags × 50 kg', cost: 165.3, st: 'req', by: 'Anil Dasari', why: 'Weft for looms 41 to 48 ends tomorrow. Our truck comes on 2 Jan.' }),
    LN({ no: 'ML-DEC26-05', k: 'spare', item: 'Rapier tape 2.5 m', lot: '', from: 'c2', to: 'c3', ask: '24 Dec 2026', qty: 2, u: 'pcs', pk: '2 pcs', cost: 2850, st: 'ok', by: 'Narsing Bet', ap: 'Meera Kulkarni, 25 Dec', why: 'Loom 50 stands. New tapes are on order.' }),
    LN({ no: 'ML-DEC26-04', k: 'yarn', item: '20s carded', lot: 'Y-NOV26-18', from: 'c1', to: 'c3', ask: '14 Dec 2026', on: '15 Dec 2026', days: 21, qty: 500, pk: '10 bags × 50 kg', cost: 251.3, st: 'out', by: 'Narsing Bet', ap: 'Shrikant, 14 Dec', why: 'No 20s yarn left. Own purchase is late at the mill.',
      rets: [{ date: '24 Dec 2026', qty: 300, lot: 'Y-DEC26-08', note: 'Own purchase, Godavari Cotspin GC/2239, 400 kg. Same count and quality.' }], next: 'The other 200 kg comes back when the second truck arrives, about 30 Dec.',
      trace: [['Sri Lakshmi Spinners', 'bill SLS/4488', ''], ['Y-NOV26-18', '15,000 kg at Yemul Industries', 'yarn'], ['ML-DEC26-04', '500 kg lent, tag "borrowed"', 'loan'], ['B-DEC26-128', 'ground beam at Madhavi Udyog, loom 50', 'warp'], ['R-DEC26-431', 'grey roll, then the towel', 'roll']] }),
    LN({ no: 'ML-DEC26-03', k: 'grey', item: 'Grey rolls, plain dobby 450 GSM', lot: 'R-DEC26-424', from: 'c2', to: 'c1', ask: '17 Dec 2026', on: '18 Dec 2026', days: 14, qty: 576, pk: '6 rolls', cost: 276, st: 'out', by: 'Sunita Jadhav', ap: 'Shrikant, 17 Dec', why: 'To fill order SO-0418 in time.', next: '6 rolls of the same quality come from loom output.' }),
    LN({ no: 'ML-DEC26-01', k: 'beam', item: 'Ground beam 2/20s, 2,400 m', lot: 'B-DEC26-126', from: 'c1', to: 'c2', ask: '2 Dec 2026', on: '2 Dec 2026', days: 20, qty: 146, pk: '1 beam', cost: 268, st: 'out', by: 'Anil Dasari', ap: 'Meera Kulkarni, 2 Dec', why: 'Loom 45 had no ground beam.', rets: [{ date: '19 Dec 2026', qty: 146, lot: 'B-DEC26-127', note: 'Same ends, same metres.' }] }),
    LN({ no: 'ML-NOV26-04', k: 'yarn', item: '20s carded', lot: 'Y-NOV26-17', from: 'c1', to: 'c2', ask: '25 Nov 2026', on: '29 Nov 2026', days: 28, qty: 300, pk: '6 bags × 50 kg', cost: 251.3, st: 'check', by: 'Anil Dasari', ap: 'Meera Kulkarni, 28 Nov', why: 'Twisting lot was short by 6 bags.', pend: { date: '25 Dec 2026', qty: 300, lot: 'Y-DEC26-09', q: '20s combed', rate: 271, note: 'Combed yarn came back in place of carded. Same count, better quality.' } }),
    LN({ no: 'ML-NOV26-02', k: 'yarn', item: '16s combed', lot: 'Y-OCT26-09', from: 'c2', to: 'c3', ask: '4 Nov 2026', on: '5 Nov 2026', days: 30, qty: 300, pk: '6 bags × 50 kg', cost: 284, st: 'out', by: 'Narsing Bet', ap: 'Meera Kulkarni, 5 Nov', why: 'Weft for the Lotus party design.', rets: [{ date: '28 Nov 2026', qty: 120, lot: 'Y-NOV26-21', note: 'Same count and quality.' }], next: 'Ask Madhavi Udyog for a date, or settle by invoice.' }),
    LN({ no: 'ML-OCT26-02', k: 'oil', item: 'Loom oil', lot: '', from: 'c1', to: 'c2', ask: '10 Oct 2026', on: '10 Oct 2026', days: 30, qty: 50, u: 'L', pk: '1 drum', cost: 210, st: 'inv', by: 'Anil Dasari', ap: 'Meera Kulkarni, 10 Oct', why: 'Drum finished on a Sunday.', rets: [{ date: '2 Nov 2026', qty: 20, lot: '', note: 'Same grade.' }], inv: { no: 'IS-NOV26-06', qty: 30, date: '28 Nov 2026' } }),
  ];
  G.loan = (no) => G.LOANS.find((l) => l.no === no);
  G.ln = (l) => {
    const back = sum(l.rets, (r) => r.qty), inv = l.inv ? l.inv.qty : 0, moved = !!l.on, bal = moved && l.st !== 'no' ? Math.max(0, r2(l.qty - back - inv)) : 0, due = moved ? G.addDays(l.on, l.days) : '', late = moved && bal > 0 ? Math.max(0, G.days(due)) : 0;
    const s = l.st === 'no' ? ['Refused', '', 'closed'] : l.st === 'req' ? ['Waiting for approval', 'warn', 'ask'] : l.st === 'ok' ? ['Approved, not moved', 'info', 'ask'] : l.st === 'check' ? ['Different quality back', 'bad', 'open'] : bal <= 0 ? (l.inv ? ['Settled by invoice', 'ok', 'closed'] : ['Closed', 'ok', 'closed']) : late ? [`${late} days late`, 'bad', 'late'] : back ? ['Part returned', 'info', 'open'] : ['With borrower', 'info', 'open'];
    return { back, inv, bal, due, late, age: moved ? G.days(l.on) : 0, val: (moved ? bal : l.qty) * l.cost, s };
  };
  G.canLoan = () => G.may('loanBy'); // no rupee ceiling. The approver is a setting
  /* the price a loan gets when it is settled by invoice: the price list, or the rule when the list has no line yet */
  G.loanPrice = (l) => { const x = G.plFind('sale', l.k, l.item, l.from, l.to); return x ? { p: G.plNow(x).p, t: `Price list ${x.id}, ${G.plNow(x).how}` } : { p: G.price(l.k, l.cost), t: `${G.ruleText(G.rule(l.k))}, no price list line yet` }; };
  TB.groupLock = () => { const l = G.LOANS.filter((x) => G.ln(x).bal > 0).length, d = G.DOCS.filter((x) => G.state(x)[2] !== 'done').length; return l || d ? `${l} material loans and ${d} entries between our companies are open. Close or settle them first.` : ''; };

  /* turn the balance of a loan into a sale between the two companies */
  G.settle = (l) => {
    const b = G.ln(l).bal, pr = G.loanPrice(l), ng = G.sameGst(l.from, l.to); if (!G.plFind('sale', l.k, l.item, l.from, l.to)) G.plOpen({ kind: 'sale', k: l.k, it: l.item, from: l.from, to: l.to, u: l.u, cost: l.cost, lot: l.lot, p: pr.p, how: G.ruleText(G.rule(l.k)) });
    const n = 'IS-DEC26-' + String(8 + G.DOCS.filter((d) => d.fresh).length).padStart(2, '0');
    G.DOCS.unshift({ no: n, kind: 'sale', cat: l.k, it: l.item, rate: pr.p, nogst: ng, from: l.from, to: l.to, date: TODAY, item: `${l.item}, balance of loan ${l.no}`, lots: l.lot ? [l.lot] : [], qty: b, u: l.u, cost: l.cost, step: 5, truck: 'Moved earlier with the loan', loan: l.no, fresh: true, bills: [{ no: `${G.dbco(l.from).short}/${ng ? 'DC' : 'IC'}/0${42 + G.DOCS.filter((d) => d.fresh).length}`, date: TODAY, qty: b, paid: 0 }] });
    l.inv = { no: n, qty: b, date: TODAY }; l.st = 'inv';
    return n;
  };

  /* ---------- shared drawing ---------- */
  G.arrow = (a, b, o) => `<span class="gp-ar">${TB.coTag(a, o)}<i aria-label="to">→</i>${TB.coTag(b, o)}</span>`;
  G.lots = (a) => a.map((x) => TB.tag(x)).join(' ');
  /* steps: [title, text, done | now | wait | skip] */
  G.chain = (steps) => `<ol class="pu-chain">${steps.map(([t, s, c]) => `<li class="${c}"><i aria-hidden="true"></i><b>${t}</b><span>${s || ''}</span></li>`).join('')}</ol>`;
  G.books = (a, b) => `<div class="gp-books">${[a, b].map((x) => `<div class="gp-book"><div class="h">${TB.coTag(x.id, { full: true })}<span>${x.t}</span></div>${x.rows.map(([k, v, c]) => `<div class="l${c ? ' ' + c : ''}"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`).join('')}</div>`;
  G.live = (rows) => `<div class="gp-live">${rows.map(([k, v, c]) => `<span class="${c || ''}">${k}</span><b class="${c || ''}">${v}</b>`).join('')}</div>`;
  G.say = (t, tn = 'ok') => `<div class="gp-say ${tn}" role="status">${t}</div>`;
  G.empty = (t) => `<div class="card"><div class="empty">${t || `<b>${TB.co() === 'all' ? 'These companies have' : esc(TB.coName(TB.co())) + ' has'} no entries yet.</b><br>They show here after the first day of work.`}</div></div>`;
  G.sel = (name, opts, v, label) => `<select data-g="${name}" aria-label="${esc(label || name)}">${opts.map(([k, t]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  G.fld = (label, ctl, o = {}) => `<div class="f${o.span ? ' span' + o.span : ''}${o.auto ? ' auto' : ''}"><label>${esc(label)}</label>${ctl}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</div>`;
  G.inp = (name, v, unit, auto) => { const i = `<input type="text" inputmode="decimal" data-g="${name}" value="${esc(v)}"${auto ? ' readonly' : ''} aria-label="${esc(name)}">`; return unit ? `<span class="inwrap">${i}<span class="u">${esc(unit)}</span></span>` : i; };
  G.row = (o) => `<button type="button" class="pu-row${o.on ? ' on' : ''}" data-pick="${o.no}"><span><b>${o.t}</b><small>${o.s}</small></span><span class="m">${o.ar}<small>${o.m || ''}</small></span><span class="v">${o.v}<small>${o.vs || ''}</small></span><span class="a">${o.p}</span></button>`;

  /* printed papers. head = the company that makes the paper */
  const party = (l, id) => { const c = G.dbco(id); return `<div><small>${l}</small><b>${esc(c.name)}</b><small>${esc(c.addr)}</small><small>GSTIN ${G.gstin(id)} (dummy)</small></div>`; };
  G.paper = (o) => { const c = G.dbco(o.head); return `<article class="pu-paper paper-light"><header><div><b class="co">${esc(c.name)}</b><small>${esc(c.addr)}</small><small>GSTIN ${G.gstin(o.head)} · PAN ${c.pan} (dummy)</small></div><div class="r"><h2>${o.t}</h2><small>No. ${esc(o.no)} · ${o.date}</small></div></header><div class="two">${o.parties.map((p) => party(p[0], p[1])).join('')}<div class="kv">${o.kv.map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div></div>${o.body}<footer>${o.signs.map((s) => `<span>${s}</span>`).join('')}</footer></article>`; };
  G.printPage = (html, back) => `<div class="stack"><div class="row pu-pbar"><a class="btn" href="#/${back}">Back</a><button type="button" class="btn primary" onclick="window.print()">Print</button><span class="sm muted">Print preview. It prints on white in both themes.</span></div>${html ? G.mask(html) : '<div class="card"><div class="empty">This paper is not in the mock.</div></div>'}</div>`;
  G.taxLines = (net, gst) => { if (!gst) return `<div class="tot"><span>Value, no tax</span><b>${TB.inr(net, 2)}</b></div>`; const half = r2((net * gst) / 200); return `<div class="tot"><span>Before GST</span><b>${TB.inr(net, 2)}</b><span>CGST ${gst / 2}%</span><b>${TB.inr(half, 2)}</b><span>SGST ${gst / 2}%</span><b>${TB.inr(half, 2)}</b><span>Total</span><b>${TB.inr(net + 2 * half, 2)}</b></div>`; };

  const st = document.createElement('style');
  st.textContent = `
  :root, .paper-light { --co1: #0d6470; --co1-bg: #d9eff2; --co2: #93430f; --co2-bg: #fce7d8; --co3: #5b3fb0; --co3-bg: #e9e3fa; --co4: #48631a; --co4-bg: #e6eed6; --co5: #9b2a54; --co5-bg: #fbe0ea; }
  @media screen { html[data-theme="dark"] { --co1: #7ad7e2; --co1-bg: #143a42; --co2: #f5b286; --co2-bg: #40291a; --co3: #c3b1fa; --co3-bg: #302754; --co4: #bcd68a; --co4-bg: #2c3819; --co5: #f3a3c0; --co5-bg: #45202f; }
    html[data-theme="dark"] .paper-light { --co1: #0d6470; --co1-bg: #d9eff2; --co2: #93430f; --co2-bg: #fce7d8; --co3: #5b3fb0; --co3-bg: #e9e3fa; } }
  #co-switch[hidden] { display: none; }
  .co-tag { display: inline-flex; align-items: center; gap: 5px; padding: 1px 7px; border-radius: 5px; font-size: 11.5px; font-weight: 700; line-height: 18px; white-space: nowrap; background: var(--cb); color: var(--cf); }
  .co-1 { --cf: var(--co1); --cb: var(--co1-bg); } .co-2 { --cf: var(--co2); --cb: var(--co2-bg); } .co-3 { --cf: var(--co3); --cb: var(--co3-bg); } .co-4 { --cf: var(--co4); --cb: var(--co4-bg); } .co-5 { --cf: var(--co5); --cb: var(--co5-bg); }
  .gp-ar { display: inline-flex; gap: 5px; align-items: center; white-space: nowrap; } .gp-ar i { font-style: normal; color: var(--muted); font-weight: 700; }
  .gp-books { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .gp-book { border: 1px solid var(--line); border-radius: 9px; padding: 10px 12px; min-width: 0; font-size: 13px; background: var(--surface); } .gp-book .h { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 6px; } .gp-book .h span:last-child { color: var(--muted); font-size: 12px; }
  .gp-book .l { display: flex; justify-content: space-between; gap: 12px; padding: 4px 0; border-top: 1px solid var(--line-2); } .gp-book .l span { color: var(--muted); min-width: 0; } .gp-book .l b { text-align: right; font-variant-numeric: tabular-nums; min-width: 0; overflow-wrap: anywhere; } .gp-book .l.in b { color: var(--ok); } .gp-book .l.out b { color: var(--bad); }
  .gp-live { display: grid; grid-template-columns: minmax(0, 1fr) max-content; gap: 7px 12px; font-size: 13px; } .gp-live span { color: var(--muted); } .gp-live b { text-align: right; font-variant-numeric: tabular-nums; } .gp-live .t { border-top: 1px solid var(--line); padding-top: 7px; color: var(--head); font-weight: 700; } .gp-live .bad { color: var(--bad); }
  .gp-say { border-radius: 8px; padding: 9px 12px; font-size: 13px; background: var(--ok-soft); color: var(--ok); } .gp-say.warn { background: var(--warn-soft); color: var(--warn); } .gp-say.bad { background: var(--bad-soft); color: var(--bad); } .gp-say.info { background: var(--info-soft); color: var(--banner-fg); } .gp-say a { color: inherit; text-decoration: underline; }
  .gp-sec { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin: 18px 0 8px; }
  .gp-act { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 14px; } .gp-act .btn:disabled { opacity: .5; cursor: not-allowed; }
  .gp-ro { font-size: 13.5px; padding: 8px 0; }
  .gp-mx td, .gp-mx th { text-align: right; } .gp-mx td:first-child, .gp-mx th:first-child { text-align: left; } .gp-mx .self { background: repeating-linear-gradient(135deg, var(--surface-2) 0 6px, var(--surface) 6px 12px); }
  .gp-tr { display: flex; flex-wrap: wrap; gap: 6px; align-items: stretch; } .gp-tr > span { border: 1px solid var(--line); border-radius: 8px; padding: 6px 10px; font-size: 12px; color: var(--muted); max-width: 100%; } .gp-tr > span b { display: block; color: var(--head); font-size: 12.5px; } .gp-tr > span.loan { border-color: var(--haldi); background: var(--haldi-soft); color: var(--haldi-fg); } .gp-tr > span.loan b { color: var(--haldi-fg); } .gp-tr > i { font-style: normal; align-self: center; color: var(--muted); font-weight: 700; }
  .gp .grid:not(.gp-k) { align-items: start; } .gp .pu-chain + .pu-out, .gp div:has(> .pu-chain) + .pu-out { margin-top: 14px; }
  @media (min-width: 1025px) { .top #sel-unit { width: 118px; } .top #sel-period { width: 128px; } .top #sel-co { width: 132px; } .top-ctl { gap: 8px; } }
  .gp td select { height: 32px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 6px; }
  .gp-set select { height: 34px; max-width: 158px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 6px; font-size: 12.5px; } .gp-cons { display: grid; gap: 6px; padding: 10px 0 0; }
  .gp-k { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  @media (max-width: 1100px) { .gp-k { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 600px) { .gp-books { grid-template-columns: minmax(0, 1fr); } .gp-act .btn { flex: 1 1 auto; justify-content: center; } .pu-row .m small { display: none; } }
  .gp .pu-row { grid-template-columns: minmax(0, 1fr) minmax(130px, max-content) 108px 170px; } .gp .pu-row .a { text-align: right; } .gp .pu-row small { overflow-wrap: anywhere; }
  @media (max-width: 760px) { .gp .pu-row { grid-template-columns: minmax(0, 1fr) max-content; gap: 4px 10px; } .gp .pu-row .a { grid-column: auto; } .gp .pu-row .m { align-self: center; } }`;
  document.head.appendChild(st);
})();
