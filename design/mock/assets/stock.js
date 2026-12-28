/* Stock planning: one line per SKU (product x size x colour x quality), the advice for the looms, and the material each SKU needs.
   Used by screens/stock-plan.js, the tiles on Home and the WhatsApp summary (assets/notify.js).
   Bale stock comes from DB.towelStock, so it is the same as on Towel stock. Colours kept as folded pieces on shelves are sample data here.
   Yarn per towel, loom speed and pieces come from TB.calc and TB.RECIPES. All rules sit in S.R and can be changed on the screen. */
(function () {
  const S = (TB.stock = {}), C = TB.calc, DAY = 864e5, BASE = Date.parse('26 Dec 2026 UTC');
  S.money = () => ['super', 'admin'].includes(TB.state.role);
  S.date = (d) => { const x = new Date(BASE + Math.round(d) * DAY); return x.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getUTCMonth()]; };

  /* ---------- the rules, each company sets its own ---------- */
  S.DEF = { min: 25, target: 40, max: 60, dead: 60, old: 45, catchUp: 14, safety: 2, warp: 2, weave: 3, dye: 7, finish: 3, mill: 8, tfo: 8, combed: 9, weft: 6, dyed: 6, poly: 5, label: 7, cloth: 4, carton: 4, dyeCap: 750 };
  S.R = Object.assign({}, S.DEF);
  S.H = 30; // the plan looks 30 days ahead

  /* ---------- colours: the real cloth colour, a second one is the border ---------- */
  S.COL = { Navy: ['#1f2a5a'], White: ['#ffffff'], 'Sky blue': ['#8cc4ea'], Maroon: ['#7b1f2e'], 'Silver grey': ['#a9aeb8'], Beige: ['#d9c7a3'], Peach: ['#f2b79a'], 'Bottle green': ['#1e5b3a'], Teal: ['#1f8a8a'], Rust: ['#b4532a'],
    'Maroon / gold': ['#7b1f2e', '#d4a63a'], 'Navy / gold': ['#1f2a5a', '#d4a63a'], 'Teal / gold': ['#1f8a8a', '#d4a63a'], 'Green / gold': ['#1e5b3a', '#d4a63a'], 'Red / white': ['#c2362c', '#ffffff'] };
  S.dot = (c) => { const k = S.COL[c] || ['#cccccc']; return `<span class="sk-dot" style="background:${k[1] ? `linear-gradient(135deg, ${k[0]} 50%, ${k[1]} 50%)` : k[0]}" aria-hidden="true"></span>`; };
  const PRICE = { 'BT-3060-450': 155, 'BT-2754-400': 112, 'JT-3060-500': 260, 'JT-3060-500P': 260, 'HT-1624-450': 51, 'FT-1212-400': 17.5, 'NP-1421-300': 28 }; // sale rate, as on the invoices
  const COST = { 'BT-3060-450': 128, 'BT-2754-400': 94, 'JT-3060-500': 214, 'JT-3060-500P': 214, 'HT-1624-450': 41, 'FT-1212-400': 14, 'NP-1421-300': 21 }; // making cost, as on Towel stock

  /* ---------- SKUs ----------
     [sku, colour, company that weaves most of it, stock, promised, sale a day 30 days, sale a day 90 days, days since the last sale, oldest piece in days,
      looms on it now per company (per product they add to the loom board: 48 looms and 4 on the party design), { left: fabric metres still on the running beams, grey, dye, dyeIn: days until it is due, fin: with cutting, stitching and checking }, extra]
     Sale and looms belong together: all SKUs sell about 3,360 pieces a day, and the 48 looms on our own towels give about 3,560 good pieces a day (TB.ls.month).
     stock null = take stock and promised from DB.towelStock. */
  const L = [
    ['BT-3060-450', 'Navy', 'c1', null, 0, 235, 216, 1, 11, { c1: 4, c2: 1 }, { left: 2650, dye: 5242, dyeIn: 5, fin: 1420 }, { coastal: true }],
    ['BT-3060-450', 'White', 'c1', null, 0, 300, 288, 1, 9, { c1: 4, c2: 2 }, { left: 3100, dye: 5000, dyeIn: 2, fin: 1860 }, { so: 'SO-0418' }],
    ['BT-3060-450', 'Sky blue', 'c1', null, 0, 36, 34, 3, 4, { c1: 1 }, { left: 390, dye: 926, dyeIn: 3 }],
    ['BT-2754-400', 'White', 'c2', null, 0, 190, 214, 2, 18, { c1: 2, c2: 1 }, { left: 1240, dye: 5730 + 626, dyeIn: 5, fin: 1080 }],
    ['JT-3060-500', 'Maroon / gold', 'c1', null, 0, 110, 96, 8, 7, { c1: 3 }, { left: 1380, fin: 1180 }, { so: 'SO-0423', border: true }],
    ['JT-3060-500P', 'Teal', 'c3', null, 0, 0, 5, 68, 68, {}, {}],
    ['HT-1624-450', 'White', 'c1', null, 0, 330, 345, 2, 6, { c1: 3 }, { left: 1350, dye: 12000, dyeIn: 1, fin: 4740 }],
    ['HT-1624-450', 'Bottle green', 'c2', null, 0, 45, 56, 5, 0, {}, { dye: 2712, dyeIn: null, lot: 'D-NOV26-011' }],
    ['FT-1212-400', 'White', 'c2', null, 0, 340, 352, 4, 12, { c2: 1 }, { left: 410, fin: 4200 }],
    ['NP-1421-300', 'Red / white', 'c1', null, 0, 200, 186, 3, 52, { c1: 2 }, { left: 900, fin: 610 }],

    ['BT-3060-450', 'Maroon', 'c2', 1900, 0, 55, 50, 4, 24, { c2: 1 }, { left: 510 }],
    ['BT-3060-450', 'Silver grey', 'c1', 1000, 0, 14, 16, 9, 39, { c1: 1 }, { left: 520 }],
    ['BT-3060-450', 'Beige', 'c1', 300, 0, 8, 8, 6, 21, {}, { grey: 160 }],
    ['BT-2754-400', 'Navy', 'c2', 420, 0, 35, 26, 1, 12, { c2: 1 }, { left: 860 }],
    ['BT-2754-400', 'Sky blue', 'c1', 1400, 0, 45, 41, 5, 25, { c1: 1 }, { left: 370 }],
    ['BT-2754-400', 'Maroon', 'c1', 520, 0, 15, 16, 7, 30, {}, { grey: 330 }],
    ['BT-2754-400', 'Peach', 'c2', 1000, 0, 8, 17, 21, 57, {}, {}],
    ['HT-1624-450', 'Navy', 'c2', 2600, 500, 150, 128, 2, 19, { c2: 1 }, { left: 610 }],
    ['HT-1624-450', 'Maroon', 'c2', 1300, 0, 70, 58, 1, 14, {}, {}, { border: true }],
    ['HT-1624-450', 'Sky blue', 'c2', 1500, 0, 80, 74, 3, 23, {}, { grey: 3600 }],
    ['HT-1624-450', 'Silver grey', 'c2', 3900, 0, 45, 62, 11, 54, {}, {}],
    ['FT-1212-400', 'Navy', 'c2', 2300, 0, 150, 121, 2, 13, {}, { grey: 2600 }],
    ['FT-1212-400', 'Sky blue', 'c2', 1900, 0, 90, 92, 4, 26, {}, { grey: 3000 }],
    ['FT-1212-400', 'Maroon', 'c2', 3900, 0, 60, 76, 6, 43, {}, {}],
    ['FT-1212-400', 'Peach', 'c2', 1800, 0, 0, 9, 73, 81, {}, {}],
    ['JT-3060-500', 'Navy / gold', 'c1', 3900, 200, 125, 106, 2, 16, { c1: 3 }, { left: 1140, fin: 1300 }],
    ['JT-3060-500', 'Teal / gold', 'c1', 4200, 0, 105, 99, 5, 29, { c1: 3 }, { left: 1320, fin: 1250 }],
    ['JT-3060-500', 'Green / gold', 'c1', 3000, 0, 90, 84, 6, 24, { c1: 3 }, { left: 960, fin: 1100 }],
    ['JT-3060-500P', 'Maroon', 'c1', 2500, 0, 150, 121, 1, 10, { c1: 3, c3: 1 }, { left: 1510, fin: 1500 }, { border: true }],
    ['JT-3060-500P', 'Navy', 'c1', 6200, 0, 95, 108, 7, 41, { c1: 1, c3: 1 }, { left: 700, fin: 1100 }],
    ['JT-3060-500P', 'Beige', 'c1', 3400, 0, 95, 88, 4, 22, { c1: 1, c3: 1 }, { left: 840, fin: 1150 }],
    ['JT-3060-500P', 'Rust', 'c1', 2900, 0, 85, 79, 9, 27, { c1: 1, c3: 1 }, { left: 620, grey: 500, fin: 1000 }],
  ];
  const CODE = (c) => c.split(' / ').map((w) => w.replace(/[aeiou ]/gi, '').slice(0, 3).toUpperCase()).join('-');
  S.companies = () => ((window.DB || {}).companies || []).length ? DB.companies : [{ id: 'c1', name: 'Yemul Industries', looms: { JP: 40 } }, { id: 'c2', name: 'Yemul Udyog', looms: { DR: 8 } }, { id: 'c3', name: 'Madhavi Udyog', looms: { JR: 4 } }];
  S.co = (id) => S.companies().find((c) => c.id === id) || { name: id };
  const loomType = (co) => Object.keys(S.co(co).looms || {})[0] || { c1: 'JP', c2: 'DR', c3: 'JR' }[co];

  /* ---------- what the looms really give, from assets/loomspec.js ----------
     piece: size and picks of a SKU. The napkin has no recipe yet, so 21 in + 1 cm at 40 picks, as on the loom board
     S.good = pieces left after cutting, stitching and seconds. S.made(period) = pieces woven per SKU, party designs not counted */
  const PARTY = /^KHT/, piece = (sku) => C.recipe(sku) || { lenM: 21 * C.M_IN, hemM: 0.01, pieceM: 21 * C.M_IN + 0.01, ppi: TB.ls.ppi(sku) };
  S.good = () => C.losses(['cut', 'stitch', 'check']).reduce((x, l) => x * (1 - l / 100), 1);
  S.cells = (period) => TB.ls.cells(period).filter((x) => !PARTY.test(TB.ls.loom(x.no).sku));
  S.made = (period) => { const o = {}; S.cells(period).forEach((x) => { const k = TB.ls.loom(x.no).sku; o[k] = (o[k] || 0) + x.pcs; }); return o; };
  /* good pieces a day of one loom: December efficiency of the company, all its shifts, towels side by side (formulas 12, 15, 17) */
  S.loomDay = (sku, co) => { const t = loomType(co), std = TB.STANDARDS.loom[t], p = piece(sku); return ((C.loomMetres(std.rpm, C.dayHours(std.unit), TB.ls.month('dec', { co }).eff, p.ppi) * C.acrossFor(sku, t)) / p.pieceM) * S.good(); };
  /* yarn for the pieces woven, kg: good pieces x yarn per good towel (formula 19). Napkin without recipe: its weight and the usual loss */
  S.yarnUsed = (period) => { const m = S.made(period), g = S.good(); return Object.keys(m).reduce((t, k) => { const p = C.perTowel(k); return t + (m[k] * g * (p ? p.total : DB.products.find((x) => x.sku === k).wt / (g * (1 - C.std('weave') / 100) * (1 - C.std('warp') / 100)))) / 1000; }, 0); };
  S.yarnDay = () => S.yarnUsed('dec') / TB.ls.month('dec').days;

  /* ---------- materials ----------
     per(r) = quantity for one good towel of SKU r. use = use a day now, worked out from the pieces woven in December; the plan is taken when it is higher.
     hold = kg that may not be used. coming = ordered, on the truck or at the twister. lead = names of the rules that add up to the waiting time */
  const holdKg = () => { try { return TB.purchase.get('RC-DEC26-08').hold || 0; } catch (e) { return 410; } };
  /* balance of the yarn lots of all companies, because they share one store. more = twisted yarn, as on Yarn stock */
  const lotKg = (re, more, color) => TB.purchase.lots({ all: true }).filter((l) => re.test(l.count) && (!color || l.color === color)).reduce((s, l) => s + l.bal, 0) + (more || 0);
  const bath = (r) => /^BT|^JT/.test(r.sku), g = (r, k, t) => (r.per && r.rec[k + 'T'] === t ? r.per[k] / 1000 : 0);
  /* border yarn: 190 kg of the maroon lot went into 26 Peacock rolls of about 179 pieces. A hand towel is taken by its width */
  S.BORDER = 190 / (26 * 179);
  S.MATS = () => [
    { id: 'y20', t: '20s cotton, twisted to 2/20s', kind: 'Pile and ground yarn', u: 'kg', stock: lotKg(/^20s carded/, 2340 + 1192), coming: 3000, eta: 'back from Balaji Twisters 28 Dec', sup: 'Sri Lakshmi Spinners', lead: ['mill', 'tfo'], per: (r) => g(r, 'pile', '2/20s') + g(r, 'ground', '2/20s'), stop: 'Every plain towel and the ground of every jacquard towel', link: 'yarn-stock' },
    { id: 'y30', t: '30s combed, twisted to 2/30s', kind: 'Jacquard pile yarn', u: 'kg', stock: lotKg(/^30s combed/, 4590), hold: 293, why: '6 bags of T-DEC26-02 on hold for a second test', coming: 2820, eta: 'back from Om Sai Doubling 1 Jan', sup: 'Godavari Cotspin', lead: ['combed', 'tfo'], per: (r) => g(r, 'pile', '2/30s'), stop: 'All Peacock and Paisley towels', link: 'yarn-stock' },
    { id: 'w10', t: '10s OE cotton', kind: 'Weft yarn', u: 'kg', stock: lotKg(/^10s OE/), coming: 5900, eta: '118 good bags at the gate today', sup: 'Krishna Valley Yarns', lead: ['weft'], per: (r) => g(r, 'weft', '10s OE'), stop: 'All looms, within hours', link: 'yarn-stock' },
    { id: 'b40', t: '2/40s dyed, maroon', kind: 'Border yarn', u: 'kg', stock: lotKg(/^2\/40s dyed/, 0, 'Maroon'), hold: holdKg(), why: 'Lot Y-DEC26-01 is on hold, quality claim RC-DEC26-08. It goes back on 28 Dec', coming: 0, eta: 'nothing ordered', sup: 'Krishna Valley Yarns', lead: ['dyed'], per: (r) => (r.border ? (S.BORDER * (/^HT/.test(r.sku) ? 16 / 30 : 1)) : 0), stop: 'Towels with a maroon border', link: 'returns?case=RC-DEC26-08' },
    { id: 'dye', t: 'Dyeing and bleaching jobwork', kind: 'Dye house capacity', u: 'kg', cap: true, sup: 'Rangoli Dye House, Indigo Process Works', per: (r) => (/^JT|^NP/.test(r.sku) ? 0 : r.wt / 1000), stop: 'Every plain towel. Jacquard towels are yarn dyed', link: 'jw-dye' },
    { id: 'poly60', t: 'Poly bags 30 × 60 in', kind: 'Packing', u: 'pcs', stock: 6800, coming: 0, sup: 'Shree Ganesh Packaging', lead: ['poly'], per: (r) => (bath(r) ? 1 : 0), stop: 'Packing of bath towels', link: 'stores' },
    { id: 'poly24', t: 'Poly bags 16 × 24 in', kind: 'Packing', u: 'pcs', stock: 34500, coming: 0, sup: 'Shree Ganesh Packaging', lead: ['poly'], per: (r) => (/^HT/.test(r.sku) ? 0.1 : 0), stop: 'Packing of hand towels', link: 'stores' },
    { id: 'care', t: 'Care labels', kind: 'Label', u: 'pcs', stock: 61000, coming: 0, sup: 'Shree Ganesh Packaging', lead: ['label'], per: () => 1, stop: 'Stitching of every towel', link: 'stores' },
    { id: 'brand', t: 'Brand labels, Coastal Linen', kind: 'Label', u: 'pcs', stock: 4200, coming: 0, sup: 'Shree Ganesh Packaging', lead: ['label'], per: (r) => (r.coastal ? 1 : 0), stop: 'Orders of Coastal Linen Traders', link: 'stores' },
    { id: 'cloth', t: 'Bale cloth', kind: 'Packing', u: 'm', stock: 2100, coming: 0, sup: 'Siddheshwar Bale Cloth', lead: ['cloth'], per: (r) => (r.rec && !/^JT-3060-500$/.test(r.sku) ? 2.2 / r.rec.bale : 0), stop: 'Baling for buyers in India', link: 'stores' },
    { id: 'carton', t: 'Cartons 5-ply', kind: 'Packing', u: 'pcs', stock: 1120, coming: 0, sup: 'Mahalaxmi Corrugators', lead: ['carton'], per: (r) => (/^JT-3060-500$/.test(r.sku) ? 1 / 25 : 0), stop: 'Export orders, Northstar Exports', link: 'stores' },
  ];
  /* beam sets (one pile and one ground beam) that wait for a loom, and the fabric one set gives */
  S.SETS = { 'BT-3060-450': 2, 'BT-2754-400': 1, 'JT-3060-500': 1, 'JT-3060-500P': 1, 'HT-1624-450': 1, 'FT-1212-400': 1 };
  S.SETM = 2350;

  /* ---------- everything the screens show about the SKUs, worked out from the rules ---------- */
  const sum = (S.sum = (a, f) => a.reduce((s, x) => s + f(x), 0));
  S.build = () => {
    const R = S.R, H = S.H;
    const rows = L.map((a, i) => {
      const p = DB.products.find((x) => x.sku === a[0]), db = a[3] == null ? DB.towelStock.find((x) => x.sku === a[0] && x.color === a[1]) || { pcs: 0, reserved: 0 } : null;
      const w = Object.assign({ left: 0, grey: 0, dye: 0, fin: 0 }, a[10]), rec = C.recipe(a[0]), per = C.perTowel(a[0]), pc = piece(a[0]);
      const r = Object.assign({ i, id: a[0] + '-' + CODE(a[1]), sku: a[0], name: p.name + (/^JT/.test(a[0]) ? ' ' + p.design : ''), size: p.size.replace(' in', ''), gsm: p.quality, col: a[1], co: a[2], wt: p.wt, bale: !!db,
        stock: db ? db.pcs : a[3], res: db ? db.reserved : a[4], d30: a[5], d90: a[6], last: a[7], age: a[8], on: a[9], w, rec, per, price: PRICE[a[0]], cost: COST[a[0]] }, a[11] || {});
      r.full = `${r.name} ${r.size}, ${r.col.toLowerCase()}`;
      const ppd = (co) => S.loomDay(r.sku, co), good = S.good();
      r.ppd = ppd(r.co); r.speeds = [...new Set([r.co].concat(Object.keys(r.on)))].map((co) => ({ co, t: (DB.loomTypes || {})[loomType(co)] || loomType(co), ppd: ppd(co) }));
      r.looms = sum(Object.values(r.on), (x) => x); r.rate = sum(Object.keys(r.on), (co) => r.on[co] * ppd(co));
      r.onLoom = Math.round(C.rollPieces(w.left, pc.lenM, pc.hemM, C.acrossFor(r.sku, loomType(Object.keys(r.on)[0] || r.co))) * good);
      r.onGrey = Math.round(w.grey * good); r.onDye = Math.round(w.dye * good); r.onFin = Math.round(C.goodPieces(w.fin, C.std('check')));
      r.after = r.onGrey + r.onDye + r.onFin; r.wip = r.onLoom + r.after;
      r.free = r.stock - r.res;
      const o = r.so && DB.orders.find((x) => x.no === r.so); r.order = o ? o.qty - o.done : 0;
      r.sale = Math.max(r.d30 || r.d90, r.order / H); // an open order bigger than the normal sale counts as the sale
      r.cover = r.sale ? r.free / r.sale : Infinity;
      r.pipe = r.sale ? (r.free + r.wip) / r.sale : Infinity;
      r.min = Math.round(r.sale * R.min); r.max = Math.round(r.sale * R.max);
      r.end = Math.round(r.free + r.after + r.rate * H - r.sale * H); // what is left in 30 days at today's pace
      r.endCover = r.end / r.sale;
      r.gap = Math.round(r.sale * R.target - r.end); r.want = Math.max(0, r.rate + r.gap / H);
      const jac = /^JT|^NP/.test(r.sku), tail = (jac ? 0 : R.dye) + R.finish;
      r.next = r.onFin ? R.finish : r.onDye ? (w.dyeIn == null ? null : w.dyeIn + R.finish) : r.onGrey ? tail : r.onLoom ? R.weave + tail : null;
      r.fresh = R.warp + R.weave + tail; // a new beam started today
      r.lateLot = w.dyeIn === null ? w.lot : '';
      r.idle = r.last >= R.dead && r.stock > 0;
      r.excess = Math.max(0, Math.round(r.free - r.sale * R.max)); if (r.idle) r.excess = r.free;
      r.stuck = r.excess * r.cost;
      return r;
    });
    /* December pieces a day per SKU: the woven pieces of the product, shared over its colours by their sale */
    const made = S.made('dec'), dn = TB.ls.month('dec').days, sold = {}; rows.forEach((r) => { sold[r.sku] = (sold[r.sku] || 0) + r.d30; });
    rows.forEach((r) => { r.made = sold[r.sku] ? ((made[r.sku] || 0) / dn) * S.good() * (r.d30 / sold[r.sku]) : 0; });
    const mats = S.MATS().map((m) => {
      if (!m.cap) { m.use = sum(rows, (r) => m.per(r) * r.made); m.src = 'December weaving'; }
      m.deps = rows.filter((r) => m.per(r) > 0 && r.sale > 0 && !r.idle).map((r) => ({ r, day: m.per(r) * r.sale, need: m.per(r) * r.sale * H })).sort((x, y) => y.need - x.need);
      m.plan = sum(m.deps, (d) => d.day);
      if (m.cap) { m.day = m.plan; m.load = (m.plan / R.dyeCap) * 100; m.tone = m.load > 100 ? 'bad' : m.load > 90 ? 'warn' : 'ok'; return m; }
      m.day = Math.max(m.use || 0, m.plan); m.from = m.use >= m.plan && m.use ? m.src : 'from the sale plan';
      m.hold = Math.min(m.hold || 0, m.stock); m.ok = m.stock - m.hold; m.leadD = sum(m.lead, (k) => R[k]);
      m.cover = m.ok / m.day; m.coverAll = (m.ok + m.coming) / m.day; m.need = m.day * H; m.short = Math.max(0, m.need - m.ok - m.coming);
      m.orderIn = Math.floor(m.coverAll - m.leadD - R.safety); m.late = m.orderIn < 0;
      m.tone = m.orderIn <= 0 ? 'bad' : m.orderIn <= 7 ? 'warn' : 'ok';
      m.by = m.orderIn <= 0 ? 'Today' : S.date(m.orderIn);
      return m;
    });
    const stopped = mats.filter((m) => !m.cap && m.ok <= 0 && m.coming <= 0);
    rows.forEach((r) => {
      r.block = stopped.find((m) => m.per(r) > 0) || null;
      const watch = r.cover < R.min + 7 || r.endCover < R.min || r.block;
      r.st = r.idle ? 'dead' : r.cover < R.min ? 'low' : r.cover > R.max || r.pipe > R.max ? 'high' : watch ? 'watch' : 'ok';
      r.runsOut = !r.idle && r.sale > 0 && r.cover < (r.next == null ? (r.lateLot ? Infinity : r.fresh) : r.next);
      Object.assign(r, S.advice(r));
      r.need = mats.filter((m) => m.per(r) > 0);
    });
    const D = { rows, mats };
    D.by = (k) => rows.filter((r) => r.st === k);
    const rank = { low: 0, watch: 1, high: 2, dead: 3, ok: 4 };
    D.sorted = rows.slice().sort((a, b) => rank[a.st] - rank[b.st] || (a.st === 'low' || a.st === 'watch' ? b.sale * b.price - a.sale * a.price : b.stuck - a.stuck));
    D.rank = (by) => rows.filter((r) => r.d30 > 0).sort((a, b) => (by === 'val' ? b.d30 * b.price - a.d30 * a.price : b.d30 - a.d30));
    D.top = (by) => D.rank(by).slice(0, 10);
    D.age = S.ages(rows); D.matBad = mats.filter((m) => !m.cap && m.orderIn <= 0).sort((a, b) => a.coverAll - b.coverAll);
    return D;
  };
  /* the part of the plan that belongs to these companies. The company that keeps the finished stock and sells it sees every SKU,
     a company that only weaves sees what it weaves. woven = true: always only what they weave. Material figures stay for the one store all use */
  S.weaves = (r, co) => r.co === co || !!r.on[co];
  S.holder = () => { const c = S.companies().find((x) => (x.holds || []).includes('finished')) || S.companies()[0], G = TB.grp, l = typeof TB.coList === 'function' ? TB.coList() : []; return G && G.setHead && l.some((x) => x.id === c.id) ? G.setHead(l, c.id, 'finAt') : c.id; };
  S.view = (D, cos, woven) => {
    if (!woven && cos.includes(S.holder())) return D;
    const f = (r) => cos.some((c) => S.weaves(r, c)), rows = D.rows.filter(f), mats = D.mats.filter((m) => m.cap || rows.some((r) => !r.idle && m.per(r) > 0));
    return { rows, mats, by: (k) => rows.filter((r) => r.st === k), sorted: D.sorted.filter(f), top: (by) => D.rank(by).filter(f).slice(0, 10), rank: D.rank, age: S.ages(rows), matBad: D.matBad.filter((m) => mats.includes(m)), part: true };
  };
  /* material lent between our own companies, from the loans in assets/group.js. m = one material of this screen, or nothing for all */
  const LOANOF = { y20: /^20s carded/, w10: /^10s OE/, y30: /^30s combed/, b40: /^2\/40s/ };
  S.loans = (m) => { const G = TB.grp; if (!G || !G.LOANS || !(typeof TB.coList === 'function' && TB.coList().length > 1)) return []; return G.LOANS.filter((l) => G.see(l) && (G.ln(l).bal > 0 || ['req', 'ok'].includes(l.st)) && (!m || (l.k === 'yarn' && LOANOF[m.id] && LOANOF[m.id].test(l.item)))).map((l) => Object.assign({ l }, G.ln(l), { open: G.ln(l).bal || l.qty })); };
  /* the advice, and the number behind it */
  const n = TB.n, days = (x) => (!Number.isFinite(x) ? 'no sale' : n(Math.max(0, Math.floor(x))) + (Math.floor(x) === 1 ? ' day' : ' days'));
  S.days = days;
  S.advice = (r) => {
    const R = S.R, H = S.H;
    const sumLine = `In 30 days: ${n(r.free)} free + ${n(r.after)} in dyeing and finishing + ${n(r.rate * H)} from the looms − ${n(r.sale * H)} sale = ${n(r.end)}. The target of ${R.target} days is ${n(r.sale * R.target)}.`;
    if (r.idle) return { go: 'stop', t: 'Stop making', d: `No sale for ${r.last} days. Offer the ${n(r.stock)} pcs in one lot.`, why: `Last sale ${r.last} days ago. The rule says dead after ${R.dead} days.`, xl: 0, xd: 0 };
    if (r.block) return { go: 'block', t: `Order ${r.block.t} today`, d: `${r.looms ? `The ${r.looms === 1 ? 'loom' : r.looms + ' looms'} on it will stop when the yarn runs out.` : 'No new beam can start without it.'} None can be used now.`, why: sumLine + ' ' + r.block.why + '.', xl: 0, xd: 0 };
    if (r.st === 'high') {
      const c = Math.max(r.cover, 0);
      return r.looms ? { go: 'less', t: 'Slow down: stop after the current beam', d: `Enough for ${days(c)}, and ${n(r.wip)} pcs more are in production.`, why: sumLine + ` The most to keep is ${n(r.max)}.`, xl: -r.looms, xd: H }
        : { go: 'hold', t: `Hold: enough for ${days(c)}`, d: 'Do not start a new beam.', why: `${n(r.free)} free ÷ ${n(r.sale)} a day = ${days(c)}. The most to keep is ${R.max} days.`, xl: 0, xd: 0 };
    }
    if (r.gap > 0 && (r.st === 'low' || r.st === 'watch') && r.ppd) {
      const ld = r.gap / r.ppd, k = Math.max(1, Math.ceil(ld / R.catchUp)), dd = Math.max(1, Math.ceil(ld / k)), more = r.looms ? ' more' : '';
      return { go: 'more', t: `Speed up: put ${k}${more} loom${k > 1 ? 's' : ''} on it for ${dd} day${dd > 1 ? 's' : ''}`, d: r.lateLot ? `Also call the dyer: lot ${r.lateLot} is late.` : `Short by ${n(r.gap)} pcs in 30 days.`,
        why: sumLine + ` Short ${n(r.gap)} pcs ÷ ${n(r.ppd)} pcs a loom a day = ${n(ld, 1)} loom days.`, xl: k, xd: dd };
    }
    return { go: 'same', t: r.st === 'low' ? 'Keep the pace, finish this lot first' : 'Keep the same pace', d: r.st === 'low' ? `Low today. The lots in production bring it to ${days(r.endCover)}.` : `In 30 days there will be stock for ${days(r.endCover)}.`, why: sumLine, xl: 0, xd: 0 };
  };
  S.ST = { low: ['Low', 'bad'], watch: ['Watch', 'warn'], ok: ['Healthy', 'ok'], high: ['High', 'info'], dead: ['Dead', ''] };
  S.pill = (k) => TB.pill(S.ST[k][0], S.ST[k][1]);

  /* pieces by age. Stock that still sells is mostly young, stock that does not sell is all as old as its oldest piece */
  S.AGES = [['0 to 15 days', 15], ['16 to 30 days', 30], ['31 to 45 days', 45], ['46 to 60 days', 60], ['Over 60 days', Infinity]];
  S.ages = (rows) => {
    const out = S.AGES.map(([t]) => ({ t, pcs: 0, val: 0 }));
    rows.forEach((r) => {
      const at = S.AGES.findIndex((a) => r.age <= a[1]), w = r.d30 ? [4, 2, 1, 0.5, 0.3].slice(0, at + 1) : [0, 0, 0, 0, 0].map((_, i) => (i === at ? 1 : 0)), t = sum(w, (x) => x);
      let left = r.stock; r.ages = out.map(() => 0);
      for (let i = w.length - 1; i >= 0; i--) { const q = i ? Math.round((r.stock * w[i]) / t) : left; r.ages[i] = Math.min(q, left); left -= r.ages[i]; }
      r.ages.forEach((q, i) => { out[i].pcs += q; out[i].val += q * r.cost; });
    });
    return out;
  };
  /* 12 weeks of sale that give exactly the 30 and the 90 day average */
  S.trend = (r) => { const a = Math.max(0, (90 * r.d90 - 30 * r.d30) / 60), wob = [0.04, -0.07, 0.05, -0.02, 0.06, -0.05, 0.03, -0.04]; return wob.map((x, i) => a * (1 + x) + (i > 3 ? (r.d30 - a) * 0.12 * (i - 5.5) : 0)).concat([-0.06, 0.02, -0.01, 0.05].map((x) => r.d30 * (1 + x))); };

  if (typeof document !== 'undefined') {
    const s = document.createElement('style');
    s.textContent = `.sk-dot { display: inline-block; width: 13px; height: 13px; border-radius: 50%; border: 1px solid var(--line-strong); vertical-align: -2px; margin-right: 6px; flex: none; }`;
    document.head.appendChild(s);
  }
})();
