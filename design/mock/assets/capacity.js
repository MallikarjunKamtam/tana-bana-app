/* Order enquiry check: can this order be made and packed in the wanted days, from stock, own capacity and jobwork.
   All the logic is here (TB.cap.*), screens/enquiry.js only draws. The numbers come from the other files:
   looms, units, shifts and real efficiency from TB.ls, DB and TB.calc, stock and materials from TB.stock, open orders from DB.orders,
   dyers and twisters from TB.jw, agreed rates between our companies from TB.grp, pieces per person a day from TB.STANDARDS.personDay.
   Only the planning rules in P.DEF are new. It is a calculator, not an optimiser.
   Unit of the plan: good packed pieces. A step that loses pieces later has its capacity cut by that loss. Day 0 is today. */
(function () {
  const P = (TB.cap = {}), C = TB.calc, S = TB.stock, LS = TB.ls, sum = S.sum;
  const DAY = 864e5, T0 = Date.parse(C.TODAY + 'T00:00:00Z'), FAR = 9999, MAX = 420;
  P.iso = (d) => new Date(T0 + Math.round(d) * DAY).toISOString().slice(0, 10);
  P.dayOf = (iso) => Math.round((Date.parse(iso + 'T00:00:00Z') - T0) / DAY);
  P.parse = (t) => Math.round((Date.parse(t + ' UTC') - T0) / DAY); // '12 Jan 2027' to a day number
  P.date = (d) => (d >= FAR ? 'not known' : S.date(d));
  P.full = (d) => S.date(d) + ' ' + P.iso(d).slice(0, 4);
  P.canSee = () => ['super', 'admin'].includes(TB.state.role);

  /* ---------- planning rules: the only new numbers. v = first value, u = unit, min and max = what may be entered ---------- */
  P.DEF = {
    basis: { t: 'Efficiency used for the plan', v: '90', opts: { std: 'Standard of the loom type', 30: 'Average of the last 30 days', 90: 'Average of the last 90 days', low: 'The lower of standard and 90 days' }, why: 'The likely date uses this. The best date uses the standard when it is higher.' },
    buffer: { t: 'Safety days before the wanted date', v: 2, u: 'days', min: 0, max: 15, why: 'Inside these days the answer is "Tight".' },
    chJP: { t: 'Beam and design change, jacquard powerloom', v: 10, u: 'hours', min: 0, max: 72, why: 'Knotting, gaiting and the design change before the first metre.' },
    chDR: { t: 'Beam and design change, dobby rapier', v: 6, u: 'hours', min: 0, max: 72, why: 'Knotting, gaiting and the design change before the first metre.' },
    chJR: { t: 'Beam and design change, jacquard rapier', v: 8, u: 'hours', min: 0, max: 72, why: 'Knotting, gaiting and the design change before the first metre.' },
    batch: { t: 'Pieces ready before the next step starts', v: 400, u: 'pcs', min: 1, max: 5000, why: 'About one lot. Steps overlap after the first lot.' },
    share: { t: 'Most of the free looms one order may take', v: 75, u: '%', min: 5, max: 100, why: 'The rest stays free for other buyers.' },
    hold: { t: 'Days a quote holds looms and stock', v: 5, u: 'days', min: 1, max: 60, why: 'After this the hold ends by itself.' },
    extra: { t: 'More finishing and warping in an extra shift', v: 50, u: '%', min: 0, max: 100, why: 'Looms get one more full shift. People in warping and finishing give this much more.' },
    owM: { t: 'Outside weaver, metres a day', v: 600, u: 'm', min: 0, max: 20000, why: 'About 8 to 10 looms. Assumed, no outside weaver is entered yet.' },
    owD: { t: 'Outside weaver, days on the road and to start', v: 4, u: 'days', min: 0, max: 30, why: 'Beam out, setting up, rolls back.' },
    osP: { t: 'Outside stitching unit, pieces a day', v: 900, u: 'pcs', min: 0, max: 50000, why: 'Cut, stitched, checked and packed. Assumed, no unit is entered yet.' },
    osD: { t: 'Outside stitching unit, days on the road and to start', v: 3, u: 'days', min: 0, max: 30, why: 'Fabric out, packed towels back.' },
    late: { t: 'Days a jobworker may come late, careful date', v: 3, u: 'days', min: 0, max: 30, why: 'Added in the careful date only.' },
  };
  P.R = {}; P.META = {}; P.LOG = [];
  P.reset = () => Object.keys(P.DEF).forEach((k) => { P.R[k] = P.DEF[k].v; P.META[k] = { from: '1 Dec 2026', by: 'Meera Kulkarni' }; });
  P.reset();
  P.badRule = (k, v) => { const d = P.DEF[k]; if (d.opts) return d.opts[v] ? '' : 'Pick one of the list.'; return v === '' || !Number.isFinite(Number(v)) || Number(v) < d.min || Number(v) > d.max ? `Enter ${d.min} to ${TB.n(d.max)}.` : ''; };
  P.setRule = (k, v, by) => { const d = P.DEF[k], x = d.opts ? String(v) : Number(v); if (P.badRule(k, v) || x === P.R[k]) return false; P.LOG.unshift({ t: d.t, a: d.opts ? d.opts[P.R[k]] : P.R[k] + ' ' + d.u, b: d.opts ? d.opts[x] : x + ' ' + d.u, by, on: P.full(0) }); P.R[k] = x; P.META[k] = { from: P.full(0), by }; return true; };

  /* ---------- real efficiency per loom type, from the shift sheets ---------- */
  P.TYPES = ['JP', 'DR', 'JR'];
  const unitOf = (t) => TB.STANDARDS.loom[t].unit, mean = (a) => { const h = sum(a, (x) => x.hours); return h ? sum(a, (x) => x.eff * x.hours) / h : 0; };
  let effC = {}, effV = -1;
  P.eff = (type) => {
    if (effV !== C.ver) { effC = {}; effV = C.ver; } if (effC[type]) return effC[type];
    const o = { unit: unitOf(type) }, all = LS.daily('nov', o).concat(LS.daily('dec', o)).filter((x) => P.dayOf(x.iso) > -90), low = all.slice().sort((a, b) => a.eff - b.eff).slice(0, Math.max(1, Math.round(all.length / 4)));
    return (effC[type] = { std: TB.STANDARDS.loom[type].eff, d90: mean(all), d30: mean(all.filter((x) => P.dayOf(x.iso) > -30)), weak: mean(low), days: all.length, nov: LS.month('nov', o).eff, dec: LS.month('dec', o).eff });
  };
  P.effUse = (type, over) => {
    const e = P.eff(type), set = over && over['eff' + type], b = P.R.basis, x = set || (b === 'std' ? e.std : b === '30' ? e.d30 : b === 'low' ? Math.min(e.std, e.d90) : e.d90);
    return { likely: x, best: Math.max(x, e.std), careful: Math.min(x, e.weak) };
  };

  /* ---------- people and machines: pieces or metres a day of each step for the whole group ---------- */
  P.STEPS = { yarn: 'Yarn and TFO', warp: 'Warping', weave: 'Weaving', dye: 'Dyeing', cut: 'Cutting', stitch: 'Stitching', check: 'Checking', pack: 'Packing' };
  const FIN = ['cut', 'stitch', 'check', 'pack'];
  P.people = () => { const f = (re) => DB.employees.filter((e) => re.test(e.job) && !e.left).length; return { warp: f(/^Warper/), cut: f(/^Cutter/), stitch: TB.day.stitchOn, check: f(/^Checker/), pack: f(/^Packer/) }; };
  P.dayCap = (over = {}) => { const p = P.people(), d = TB.STANDARDS.personDay, o = {}; ['warp'].concat(FIN).forEach((k) => { o[k] = over[k] || p[k] * d[k]; }); o.dye = over.dye || S.R.dyeCap; return o; };
  /* good packed pieces that come from one piece at this step */
  const keep = (ks) => C.losses(ks).reduce((x, l) => x * (1 - l / 100), 1), GOOD = { cut: () => keep(['cut', 'stitch', 'check']), stitch: () => keep(['stitch', 'check']), check: () => keep(['check']), pack: () => 1 };

  /* ---------- one loom: metres and good pieces a day ---------- */
  P.loomM = (l, sku, eff, hours) => C.loomMetres(l.rpm, hours || C.dayHours(l.unit), eff, LS.ppi(sku));
  P.mPc = (sku, type) => { const r = C.recipe(sku); return r.pieceM / C.acrossFor(sku, type) / S.good(); }; // fabric metres for one good piece
  P.fits = (sku, type) => { const r = C.recipe(sku); return !!r && (LS.CAN[sku] || []).includes(type) && C.loomFit(r.wid * 2.54, C.acrossFor(sku, type), type).ok; };
  const isJac = (sku) => /^JT|^NP|^KHT/.test(sku);
  const chDays = (type, unit) => P.R['ch' + type] / Math.max(1, C.dayHours(unit));

  /* ---------- open orders ----------
     left = still to send, ready = already packed and reserved, make = must still come from the looms */
  P.orders = () => DB.orders.filter((o) => o.qty > o.done && o.unit !== 'beams').map((o) => {
    const row = P.rows().find((r) => r.so === o.no), sku = row ? row.sku : o.sku || (/Lotus/.test(o.item) ? 'KHT-LOTUS' : ''), left = o.qty - o.done;
    return { no: o.no, buyer: o.customer, item: o.item, sku, row, left, ready: row ? Math.min(left, row.res) : 0, make: row ? Math.max(0, left - row.res) : left, due: P.parse(o.due), enq: o.enq };
  });
  let bC = null, bK = '';
  const key = () => JSON.stringify([S.R, P.R, C.ver, DB.orders.map((o) => o.no + o.done), DB.towelStock.map((t) => t.reserved + t.pcs), P.ENQ ? P.ENQ.map((e) => e.no + e.st + e.until + e.ver) : 0]);
  const build = () => { const k = key(); if (k !== bK) { bC = { D: S.build() }; bK = k; } return bC; };
  P.rows = () => build().D.rows; P.mats = () => build().D.mats;

  /* ---------- the loom book: who has each loom, and from which day it is free ----------
     use: order = an open order needs it, stock = the stock plan keeps it busy, free = nothing planned after the beam that runs now */
  P.book = () => {
    const B = build(); if (B.book) return B.book;
    const rows = P.rows(), left = {}, ords = P.orders(), kht = ords.find((o) => o.sku === 'KHT-LOTUS');
    DB.looms.forEach((l) => (left[l.sku + l.co] = left[l.sku + l.co] || []).push(l));
    const out = [], eff = (l) => P.effUse(l.type).likely;
    rows.forEach((r) => Object.keys(r.on).forEach((co) => (left[r.sku + co] || []).splice(0, r.on[co]).forEach((l) => {
      const ppi = LS.ppi(r.sku), mDay = C.loomMetres(l.rpm, C.dayHours(l.unit), eff(l), ppi), beam = (r.w.left || 0) / Math.max(1, r.looms) / mDay, need = ords.find((o) => o.row === r && o.make > 0);
      out.push({ l, no: l.no, co: l.co, unit: l.unit, type: l.type, sku: r.sku, r, ppd: S.loomDay(r.sku, co), beam: Math.ceil(beam), use: r.go === 'less' ? 'free' : need ? 'order' : 'stock', ref: need ? need.no : '', from: r.go === 'less' ? Math.ceil(beam) : FAR });
    })));
    Object.values(left).forEach((a) => a.forEach((l, i, z) => {
      const n = z.length, ppd = S.loomDay(l.sku, l.co), end = kht && l.sku === 'KHT-LOTUS' ? Math.ceil(kht.make / (ppd * n)) : 0;
      out.push({ l, no: l.no, co: l.co, unit: l.unit, type: l.type, sku: l.sku, r: null, ppd, beam: end, use: end ? 'order' : 'free', ref: end ? kht.no : '', from: end });
    }));
    /* stock planning asks for more looms for some colours: they take the freed looms first, the ones free first */
    rows.filter((r) => r.go === 'more').sort((a, b) => a.cover - b.cover).forEach((r) => { for (let i = 0; i < r.xl; i++) { const x = out.filter((y) => y.from < 30 && P.fits(r.sku, y.type)).sort((a, b) => a.from - b.from || a.no - b.no)[0]; if (x) { x.ask = (x.ask || []).concat(r); x.from += Math.ceil(r.xd + chDays(x.type, x.unit)); } } });
    out.sort((a, b) => a.no - b.no);
    return (B.book = out);
  };

  /* ---------- what is taken every day in finishing, dyeing and warping by the looms that stay busy ----------
     The load comes from the looms, some days later: first roll, then the dyer. So a freed loom also frees people in finishing. */
  P.lag = () => ({ roll: S.R.weave, fin: S.R.finish, warp: S.R.warp });
  const busy = (x, d, taken) => d < (taken && taken[x.no] != null ? taken[x.no] : x.from);
  P.base = (d, taken) => {
    const B = build(), k = JSON.stringify(taken || {}), m = (B.base = B.base || {})[k] || (B.base[k] = {}); if (m[d]) return m[d];
    const L = P.lag(), bk = P.book(); let fin = 0, plain = 0, plain0 = 0, warp = 0;
    bk.forEach((x) => {
      const jac = isJac(x.sku), wait = L.roll + (jac ? 0 : S.R.dye);
      if (busy(x, d - wait, taken)) fin += x.ppd;
      if (!jac) { plain0 += x.ppd * x.l.kgp; if (busy(x, d - L.roll, taken)) plain += x.ppd * x.l.kgp; }
      if (busy(x, d + L.warp, taken)) warp += (x.r ? x.ppd * x.r.rec_m : x.ppd * x.l.mp) * 2; // one pile and one ground beam
    });
    const dy = P.mats().find((m) => m.cap);
    return (m[d] = { fin, dye: plain0 ? (dy.plan * plain) / plain0 : 0, warp });
  };
  const prep = () => { // weight and fabric metres of one good piece, once per loom
    P.book().forEach((x) => { const p = DB.products.find((y) => y.sku === x.sku), pm = C.recipe(x.sku); x.l.kgp = p ? p.wt / 1000 : 0; const m = (pm ? pm.pieceM : 21 * C.M_IN + 0.01) / C.acrossFor(x.sku, x.type) / S.good(); x.l.mp = m; if (x.r) x.r.rec_m = m; });
  };

  /* ---------- quotes that hold looms, stock and people ---------- */
  P.holding = (e) => (e.st === 'quoted' && P.parse(e.until) >= 0) || (e.st === 'won' && e.plan);
  P.holds = (skip) => { const o = { looms: {}, taken: {}, stock: {}, wip: {}, flow: [], list: [] }; const i = skip ? P.ENQ.findIndex((e) => e.no === skip) : -1;
    P.ENQ.forEach((e, j) => { if (e.no === skip || !P.holding(e) || (i >= 0 && P.holding(P.ENQ[i]) && j > i)) return; const p = e.plan || P.forEnq(e), id = e.in.sku + '|' + e.in.col; if (!p || p.err) return;
      o.list.push(e); p.looms.forEach((x) => { if (x.moved) o.taken[x.no] = x.from; o.looms[x.no] = Math.max(o.looms[x.no] || 0, p.run.end.weave == null ? 0 : p.run.end.weave + 1); });
      if (!e.booked) o.stock[id] = (o.stock[id] || 0) + p.stock; o.wip[id] = (o.wip[id] || 0) + p.wip; o.flow.push(p.run); });
    return o; };

  /* ---------- free capacity of a day, per step. Pieces for finishing, kg for dyeing, metres for warping ---------- */
  P.heldOn = (hold, step, d) => sum(hold.flow, (r) => ((r.use[step] || {})[d] || 0) * (step === 'dye' ? r.kg : step === 'warp' ? r.mWarp : 1));
  const capFn = (o) => {
    const cap = P.dayCap(o.over), memo = {}, up = o.shift ? 1 + P.R.extra / 100 : 1, wt = o.wt / 1000;
    return (step, d) => {
      const k = step + d; if (memo[k] != null) return memo[k];
      const iso = P.iso(d), b = memo['b' + d] || (memo['b' + d] = P.base(d, o.taken)), held = P.heldOn(o.hold, step, d);
      let x;
      if (step === 'warp') x = C.unitRuns('u2', iso) ? (cap.warp * up - b.warp) : 0;
      else if (step === 'dye') x = cap.dye - b.dye;
      else x = C.unitRuns('u3', iso) ? cap[step] * GOOD[step]() * up - b.fin : 0;
      return (memo[k] = Math.max(0, x - held) / (step === 'dye' ? wt : step === 'warp' ? o.mWarp : 1));
    };
  };

  /* ---------- the day by day plan ----------
     Each day each step takes the smaller of its free capacity and the pieces that wait for it. use[step][day] = pieces done, free[step][day] = what was free */
  P.run = (o) => {
    const q = o.q, use = {}, free = {}, first = {}, end = {}, s0 = o.start, out = { use, free, first, end, q, packed: {}, uJ: {}, fJ: {} };
    Object.keys(P.STEPS).forEach((k) => { use[k] = {}; free[k] = {}; });
    if (q <= 0) { out.done = s0; return out; }
    const R = P.R, lot = Math.min(R.batch, q), wJ = Math.min(q, o.wJ || 0), fJ = Math.min(q, o.fJ || 0), qW = q - wJ, qF = q - fJ, eps = 0.01;
    const cum = { warp: Math.min(q, o.rack), weave: 0, wj: 0, din: 0, cut: 0, stitch: 0, check: 0, pack: 0, fj: 0 }, hist = [], at = (d, k) => (d < s0 ? (k === 'warp' ? Math.min(q, o.rack) : 0) : (hist[Math.min(d, hist.length - 1 + s0) - s0] || {})[k] || 0);
    const on = {}, ok = (k, have) => on[k] || (have >= lot - eps && (on[k] = true));
    const add = (k, d, x, cap) => { free[k][d] = cap; if (x > eps) { use[k][d] = (use[k][d] || 0) + x; if (first[k] == null) first[k] = d; end[k] = d; } };
    const gate = (g, d) => (!g ? q : d - s0 >= g.lead ? q : Math.min(q, g.free));
    if (o.gates.warp) { first.yarn = s0; end.yarn = o.gates.warp.free >= q - cum.warp ? s0 : s0 + o.gates.warp.lead; } else { first.yarn = end.yarn = s0; }
    let d = s0;
    for (; d < s0 + MAX; d++) {
      const f = o.cap, warpWas = at(d - 1, 'warp');
      /* warping */
      const cW = f('warp', d) * (o.boost.warp || 1), wx = Math.max(0, Math.min(cW, Math.min(q, gate(o.gates.warp, d) + Math.min(q, o.rack)) - cum.warp)); add('warp', d, wx, cW); cum.warp += wx;
      /* weaving, own looms first */
      const cL = o.loom(d) * (o.boost.weave || 1), weft = gate(o.gates.weave, d); let have = Math.min(warpWas, weft) - cum.weave - cum.wj;
      const go = ok('weave', Math.min(warpWas, weft)), vx = go ? Math.max(0, Math.min(cL, qW - cum.weave, have)) : 0; add('weave', d, vx, cL); cum.weave += vx; have -= vx;
      const jx = go && d >= o.jwW.from ? Math.max(0, Math.min(o.jwW.day(d), wJ - cum.wj, have)) : 0; cum.wj += jx; if (jx > eps) out.uJ[d] = jx;
      /* rolls: the first after some days, the last one the day after weaving ends */
      const grey = (cum.weave >= qW - eps ? Math.max(at(d - 1, 'weave'), at(d - o.roll, 'weave')) : at(d - o.roll, 'weave')) + at(d - o.jwW.lag, 'wj');
      let cloth = grey;
      if (o.dye) { const cD = f('dye', d) * (o.boost.dye || 1), dx = ok('dye', grey) ? Math.max(0, Math.min(cD, grey - cum.din)) : 0; add('dye', d, dx, cD); cum.din += dx; cloth = at(d - o.dyeLag, 'din'); }
      /* finishing: own people first, the rest goes to the outside unit */
      const cc = f('cut', d) * (o.boost.cut || 1), cx = ok('cut', cloth) ? Math.max(0, Math.min(cc, qF - cum.cut, cloth - cum.cut - cum.fj)) : 0; add('cut', d, cx, cc); cum.cut += cx;
      const fx = on.cut && fJ ? Math.max(0, Math.min(o.jwF.day(d), fJ - cum.fj, cloth - cum.cut - cum.fj)) : 0; cum.fj += fx; if (fx > eps) out.fJ[d] = fx;
      [['stitch', 'cut'], ['check', 'stitch'], ['pack', 'check']].forEach(([k, b]) => { const c = f(k, d) * (o.boost[k] || 1), w = at(d - 1, b), x = ok(k, Math.min(w, qF) + (qF < lot && w >= qF - eps ? lot : 0)) && (k !== 'pack' || d - s0 >= o.packFrom || o.packFree >= cum.pack + 1) ? Math.max(0, Math.min(c, w - cum[k])) : 0; add(k, d, x, c); cum[k] += x; });
      hist.push(Object.assign({}, cum));
      const pk = cum.pack + at(d - o.jwF.lag, 'fj'); out.packed[d] = pk;
      if (pk >= q - 0.5) break;
    }
    if (o.dye && end.dye != null) end.dye = Math.min(d, end.dye + o.dyeLag);
    out.done = d >= s0 + MAX ? FAR : d; out.last = d;
    return out;
  };
  P.packedBy = (r, d) => { let x = 0; for (const k in r.packed) if (Number(k) <= d) x = Math.max(x, r.packed[k]); return Math.min(r.q, x); };

  /* ---------- dyers: days a lot really stays out ---------- */
  P.dyeDays = () => {
    const iso = (t) => P.parse(t), a = []; TB.jw.DYED.forEach((x) => { for (let i = 0; i < (x.n || 1); i++) a.push(x.days); }); TB.jw.LOTS.filter((x) => x.proc === 'dye' && x.back).forEach((x) => a.push(iso(x.back) - iso(x.sentOn))); TB.jw.OPEN.filter((x) => x.proc === 'dye' && x.late > 0).forEach((x) => a.push(x.age));
    a.sort((x, y) => x - y); const n = a.length, bad = a.slice(-Math.max(1, Math.round(n / 4)));
    return { agreed: S.R.dye, avg: sum(a.filter((x) => x <= 21), (x) => x) / a.filter((x) => x <= 21).length, slow: Math.min(14, Math.round(sum(bad, (x) => x) / bad.length)), n };
  };

  /* ---------- outside work: who can take it ---------- */
  const pr = (k) => TB.grp.PL.find((x) => x.kind === 'jw' && x.k === k);
  P.sisters = (sku, cos, hold) => DB.companies.filter((c) => !cos.includes(c.id) && Object.keys(c.looms || {}).some((t) => P.fits(sku, t))).map((c) => { const fr = P.book().filter((x) => x.co === c.id && P.fits(sku, x.type) && x.from < FAR).map((x) => Object.assign({}, x, { from: Math.max(x.from, hold.looms[x.no] || 0) })); return { c, looms: fr }; });
  P.takers = (o) => {
    const jac = isJac(o.sku), G = TB.grp, wOwn = pr(jac ? 'weaveJR' : 'weaveDR'), fin = pr('finish'), out = [], mp = P.mPc(o.sku, 'JP');
    P.sisters(o.sku, o.cos, o.hold).forEach((s) => { const t = Object.keys(s.c.looms)[0], x = pr('weave' + t), rate = x ? G.plNow(x).p : G.JWRATE['weave' + t].rate, day = sum(s.looms, (l) => P.loomPcs(l, o.sku, P.effUse(l.type).likely)), m = P.mPc(o.sku, t);
      out.push({ step: 'weave', own: true, co: s.c.id, n: s.c.name, day, looms: s.looms, from: s.looms.length ? Math.min(...s.looms.map((l) => l.from)) : FAR, lag: S.R.weave, rate, u: 'm', cost: Math.max(0, rate - wOwn.cost) * m, score: null, why: s.looms.length ? `${s.looms.length} free loom${s.looms.length > 1 ? 's' : ''}` : 'No loom is free' }); });
    out.push({ step: 'weave', n: 'Outside weaver', day: P.R.owM / mp, m: P.R.owM, from: 0, lag: P.R.owD, rate: wOwn.mk[5], u: 'm', cost: (wOwn.mk[5] - wOwn.cost) * mp, score: null, src: wOwn.src });
    out.push({ step: 'stitch', n: 'Outside stitching unit', day: P.R.osP, from: 0, lag: P.R.osD, rate: fin.mk[5], u: 'pcs', cost: fin.mk[5] - fin.cost, score: null, src: fin.src });
    return out;
  };
  P.loomPcs = (x, sku, eff, hours) => P.loomM(x.l, sku, eff, hours) / P.mPc(sku, x.type);

  /* ---------- material: what is free, and what is short ---------- */
  P.GATE = { y20: 'warp', y30: 'warp', b40: 'warp', w10: 'weave', care: 'stitch', brand: 'stitch', poly60: 'pack', poly24: 'pack', cloth: 'pack', carton: 'pack' };
  P.material = (row, q) => P.mats().filter((m) => !m.cap && !(row.party && /^(y|w|b)\d/.test(m.id))).map((m) => { const per = m.per(row); if (!per) return null; const free = Math.max(0, m.ok + m.coming - (m.day || 0) * m.leadD), need = per * q; return { m, id: m.id, t: m.t, u: m.u, per, need, free, pcs: free / per, short: Math.max(0, need - free), lead: m.leadD, gate: P.GATE[m.id], sup: m.sup }; }).filter(Boolean);

  /* a product and colour that is not on Stock planning gets the same product with no stock */
  P.row = (sku, col, buyer) => {
    const rs = P.rows(), hit = rs.find((r) => r.sku === sku && r.col === col), p = DB.products.find((x) => x.sku === sku), any = rs.find((r) => r.sku === sku), brand = /^Coastal/.test(buyer || '');
    if (hit) return Object.assign({}, hit, { coastal: brand, known: true });
    return Object.assign({ sku, name: p.name, size: p.size.replace(' in', ''), gsm: p.quality, wt: p.wt, rec: C.recipe(sku), per: C.perTowel(sku), price: any ? any.price : 0 }, { col, free: 0, stock: 0, res: 0, onFin: 0, onDye: 0, onGrey: 0, onLoom: 0, order: 0, w: {}, coastal: brand, border: /Maroon/.test(col) && /^JT|^HT/.test(sku), known: false, party: /^KHT/.test(sku) });
  };
  P.skus = () => DB.products.filter((p) => TB.RECIPES[p.sku]);
  P.colours = (sku) => { const a = P.rows().filter((r) => r.sku === sku).map((r) => r.col), two = /^JT-3060-500$/.test(sku); if (/^KHT/.test(sku)) return ['Party design']; return a.concat(Object.keys(S.COL).filter((c) => !a.includes(c) && / \/ gold/.test(c) === two && c !== 'Red / white')); };
  P.product = (sku) => { const p = DB.products.find((x) => x.sku === sku); return p ? `${p.name} ${p.size}${/^JT|^KHT/.test(sku) ? ' ' + p.design.split(' (')[0] : ''}` : sku; };

  P.IN = () => ({ buyer: '', sku: 'BT-3060-450', col: 'White', pcs: 10000, days: 25, start: C.TODAY, stock: true, wip: true, jw: true, jwWeave: true, jwStitch: true, shift: false, part: false, cos: null, more: 0, over: {} });
  P.check = (i) => { if (!C.recipe(i.sku)) return 'This product has no recipe yet, so nothing can be worked out.'; if (!(i.pcs > 0) || i.pcs > 1e6) return 'Enter the pieces, 1 to 10,00,000.'; if (!(i.days >= 0) || i.days > 365) return 'Enter the days, 0 to 365.'; if (!/^\d{4}-\d\d-\d\d$/.test(i.start || '') || P.dayOf(i.start) < 0) return 'The start date cannot be before today.'; if (i.cos && !i.cos.length) return 'Pick at least one company.'; return ''; };

  /* ---------- the whole answer for one enquiry ---------- */
  P.plan = (input, opt = {}) => {
    const i = Object.assign(P.IN(), input), err = P.check(i); if (err) return { err, in: i };
    prep(); i.pcs = Math.round(i.pcs); i.days = Math.round(i.days);
    const all = DB.companies.map((c) => c.id), cos = (i.cos || all).filter((c) => all.includes(c)), sku = i.sku, row = P.row(sku, i.col, i.buyer), jac = isJac(sku), hold = P.holds(opt.skip), id = sku + '|' + i.col, over = i.over || {};
    const start = P.dayOf(i.start), wanted = start + i.days, buffer = over.buffer != null ? over.buffer : P.R.buffer, target = Math.max(start, wanted - buffer), good = S.good();
    /* 1. stock: packed first, then what is in finishing, at the dyer and in grey rolls. Pieces promised to other buyers are taken out */
    const heldS = hold.stock[id] || 0, heldW = hold.wip[id] || 0, freeS = Math.max(0, Math.round(row.free - heldS)), stock = i.stock ? Math.min(i.pcs, freeS) : 0;
    let owe = Math.max(0, (row.order || 0) - (row.res || 0)) + heldW, need = i.pcs - stock; const dyeIn = row.w.dyeIn == null ? null : row.w.dyeIn;
    const wips = [['fin', 'In cutting to packing', row.onFin, S.R.finish], ['dye', 'At the dyer', row.onDye, dyeIn == null ? null : dyeIn + S.R.finish], ['grey', 'Grey rolls', row.onGrey, (jac ? 0 : S.R.dye) + S.R.finish]].map(([k, t, pcs, d]) => { const off = Math.min(owe, pcs); owe -= off; const fr = d == null ? 0 : pcs - off, take = i.wip ? Math.min(need, fr) : 0; need -= take; return { k, t, pcs, off, free: fr, take, day: d == null ? null : Math.max(start, d), late: d == null && pcs > 0 }; });
    const wip = sum(wips, (x) => x.take), make = i.pcs - stock - wip;
    /* 2. looms: right type, right company, wide enough, free */
    const bk = P.book().map((x) => Object.assign({}, x, { from: Math.max(x.from, hold.looms[x.no] || 0), held: !!hold.looms[x.no] })), usable = bk.filter((x) => cos.includes(x.co) && P.fits(sku, x.type)), free = usable.filter((x) => x.from < start + 60).sort((a, b) => a.from - b.from || P.loomPcs(b, sku, 85) - P.loomPcs(a, sku, 85) || a.no - b.no);
    const most = free.length ? Math.max(1, Math.floor((free.length * P.R.share) / 100 + 1e-9)) : 0, looms = free.slice(0, most), taken = Object.assign({}, hold.taken);
    /* a loom taken from the stock plan or from an order leaves after the beam that runs now */
    const booked = usable.filter((x) => x.from >= FAR && !x.held && x.use !== 'free').sort((a, b) => (a.use === 'order') - (b.use === 'order') || (b.r ? b.r.cover : 0) - (a.r ? a.r.cover : 0) || a.no - b.no), extra = booked.slice(0, i.more || 0).map((x) => Object.assign({}, x, { from: Math.max(x.beam, 0), moved: true }));
    extra.forEach((x) => { taken[x.no] = x.from; });
    const used = make > 0 ? looms.concat(extra) : [];
    const mats = make > 0 ? P.material(row, make) : [], pick = (k) => { const a = mats.filter((m) => m.gate === k && m.short > 0); return a.length ? { free: Math.min(...a.map((m) => m.pcs)), lead: Math.max(...a.map((m) => m.lead)) } : null; };
    const rackSets = S.SETS[sku] || 0, mFab = P.mPc(sku, (used[0] || { type: jac ? 'JP' : 'JP' }).type), rack = i.wip && rackSets ? (rackSets * S.SETM) / mFab : 0, dd = P.dyeDays();
    const sp = { wt: row.wt / good, over, shift: i.shift, hold, taken, mWarp: 2 * mFab }, cap = capFn(sp), jobs = P.takers({ sku, cos, hold });
    const wT = jobs.filter((x) => x.step === 'weave' && x.day > 0), sT = jobs.filter((x) => x.step === 'stitch' && x.day > 0);
    const open = {}, runs = (u, d) => { const k = u + d; return open[k] == null ? (open[k] = C.unitRuns(u, P.iso(d))) : open[k]; }; // does the unit work on this day
    const pk = pick('pack'), mode = (m, boost) => {
      const eff = {}; P.TYPES.forEach((t) => { eff[t] = P.effUse(t, over)[m]; }); const late = m === 'careful' ? P.R.late : 0;
      const rate = used.map((x) => { const h = C.dayHours(x.unit) + (i.shift ? C.shiftHours(x.unit, 'A') : 0), f = Math.max(start, x.from) + P.R['ch' + x.type] / Math.max(1, h); return { u: x.unit, f, p: P.loomPcs(x, sku, eff[x.type], h) }; });
      const sis = wT.filter((x) => x.own).flatMap((x) => x.looms.filter((l) => l.from < FAR).map((l) => ({ f: l.from + chDays(l.type, l.unit), u: l.unit, p: P.loomPcs(l, sku, eff[l.type]) }))), ow = wT.find((x) => !x.own), share = (a, d) => sum(a, (x) => (runs(x.u, d) ? x.p * Math.min(1, Math.max(0, d + 1 - x.f)) : 0));
      return { start, rack, roll: S.R.weave, dye: !jac, dyeLag: over.dyeDays || (m === 'best' ? Math.min(dd.agreed, Math.round(dd.avg)) : m === 'likely' ? Math.round(dd.avg) : Math.max(dd.slow, Math.round(dd.avg))), gates: { warp: pick('warp'), weave: pick('weave') }, packFrom: pk ? pk.lead : 0, packFree: pk ? pk.free : 1e9, cap, boost: boost || {},
        loom: (d) => share(rate, d), jwW: { day: (d) => Math.max(0, share(sis, d) + (ow ? ow.day : 0) - sum(hold.flow, (r) => r.uJ[d] || 0)), from: start, lag: (ow ? ow.lag : S.R.weave) + late }, jwF: { day: (d) => Math.max(0, sum(sT, (x) => x.day) - sum(hold.flow, (r) => r.fJ[d] || 0)), lag: (sT[0] ? sT[0].lag : 0) + late } };
    };
    const go = (m, wJ, fJ, boost, q) => P.run(Object.assign(mode(m, boost), { q: q == null ? make : q, wJ, fJ })), wipEnd = Math.max(start, ...wips.filter((x) => x.take > 0).map((x) => x.day)), fin = (r) => Math.max(r.done, wipEnd);
    /* 3. own work first. What it cannot pack by the target day goes out, at the step where that helps */
    const own = go('likely', 0, 0), ownBy = make > 0 ? Math.floor(P.packedBy(own, target)) : 0; let wJ = 0, fJ = 0, split = 'none', met = false;
    if (make > 0 && i.jw && fin(own) > target) {
      const kinds = [i.jwStitch && sT.length && ['stitch', 0, 1], i.jwWeave && wT.length && ['weave', 1, 0], i.jwWeave && i.jwStitch && wT.length && sT.length && ['both', 1, 1]].filter(Boolean), tries = [];
      kinds.forEach(([k, a, b]) => { for (let s = 1; s <= 20; s++) { const x = Math.round((make * s) / 20), r = go('likely', a * x, b * x); tries.push({ k, a, b, x, done: r.done }); } });
      const hit = tries.filter((t) => t.done <= target).sort((x, y) => x.x - y.x || (x.a + x.b) - (y.a + y.b))[0], best = hit || tries.sort((x, y) => x.done - y.done || x.x - y.x || (x.a + x.b) - (y.a + y.b))[0];
      if (best && best.done < own.done) { let x = best.x; const lo = Math.max(0, x - Math.ceil(make / 20)); for (let a = lo, b = x; b - a > 5; ) { const mid = Math.round((a + b) / 2); if (go('likely', best.a * mid, best.b * mid).done <= best.done) { b = mid; x = mid; } else a = mid; } wJ = best.a * x; fJ = best.b * x; split = best.k; met = !!hit; }
    }
    const run = wJ || fJ ? go('likely', wJ, fJ) : own; run.kg = sp.wt / 1000; run.mWarp = sp.mWarp; const b = go('best', wJ, fJ), c = go('careful', wJ, fJ), jw = Math.max(wJ, fJ), done = fin(run), days = done >= FAR ? FAR : done - start, tone = days <= i.days - buffer ? 'fits' : days <= i.days ? 'tight' : 'no';
    /* 4. the bottleneck: the step that would end last if every other step had no limit. gain = days won when it runs twice as fast.
       When jobwork saves the date, it is the slow step of the own plan, so the reason why work goes out */
    const load = {}; Object.keys(P.STEPS).forEach((k) => { if (k === 'yarn' || run.first[k] == null) return; let u = 0, f = 0; for (let d = run.first[k]; d <= Math.min(run.end[k], run.last); d++) { u += run.use[k][d] || 0; f += run.free[k][d] || 0; } load[k] = f ? (u / f) * 100 : 0; });
    let neck = '', gain = 0; if (make > 0) {
      const all = ['warp', 'weave'].concat(jac ? [] : ['dye'], FIN), a = met ? 0 : wJ, z = met ? 0 : fJ, ks = all.filter((k) => !(a && k === 'weave') && !(z && FIN.includes(k))), alone = {}; ks.forEach((k) => { const o = {}; all.forEach((x) => { if (x !== k) o[x] = 1000; }); alone[k] = go('likely', a, z, o).done; });
      neck = !used.length ? 'weave' : ks.slice().sort((x, y) => alone[y] - alone[x] || (load[y] || 0) - (load[x] || 0))[0]; gain = Math.max(0, (met ? own : run).done - go('likely', a, z, { [neck]: 2 }).done);
    }
    /* material to buy: needed on the day the free part is used up, order it the waiting days before */
    mats.forEach((m) => { if (!(m.short > 0)) return; let c = m.gate === 'warp' ? Math.min(make, rack) : 0, day = run.first[m.gate]; for (let d = start; d <= run.last; d++) { c += run.use[m.gate][d] || 0; if (c > m.pcs + 0.5) { day = d; break; } } m.need1 = day == null ? start : day; m.orderBy = Math.max(start, m.need1 - m.lead); });
    const by = (d, r = run) => Math.min(i.pcs, stock + sum(wips, (x) => (x.take && x.day <= d ? x.take : 0)) + (make > 0 ? Math.floor(P.packedBy(r, d) + 0.5) : 0));
    /* metres, share of loom time, and the cost of jobwork */
    const mT = (t) => P.mPc(sku, t), types = [...new Set(used.map((x) => x.type))], loomRows = []; used.forEach((x) => { const k = x.type + x.co + (x.moved ? 'm' : ''); let g = loomRows.find((y) => y.k === k); if (!g) loomRows.push((g = { k, type: x.type, co: x.co, unit: x.unit, nos: [], from: x.from, moved: x.moved, free: free.filter((y) => y.type === x.type && y.co === x.co).length })); g.nos.push(x.no); g.from = Math.min(g.from, x.from); g.to = Math.max(g.to || 0, x.from); });
    const weaveDays = run.end.weave == null ? 0 : run.end.weave - start + 1, mine = sum(used, (x) => Math.max(0, start + weaveDays - Math.max(start, x.from))), allF = sum(free.concat(extra), (x) => Math.max(0, start + weaveDays - Math.max(start, x.from)));
    const list = P.rank(jobs.filter((x) => (x.step === 'weave' ? i.jwWeave : i.jwStitch)).map((x) => Object.assign({}, x, { can: Math.max(0, Math.floor(x.day * Math.max(0, target - Math.max(start, x.from) - x.lag))) }))), cost = jw ? (wJ * (wT.length ? P.mix(wT, wJ) : 0) + fJ * (sT.length ? sT[0].cost : 0)) : 0;
    return { in: i, row, cos, start, wanted, buffer, target, stock, freeS, heldS, wips, wip, make, mats, looms: used, free, most, usable, booked, extra, loomRows, met, share: allF ? (mine / allF) * 100 : 0, rack, rackSets, run, best: Math.min(fin(b), done), likely: done, careful: Math.max(fin(c), done), days, tone, ownRun: own, ownDone: fin(own), ownBy: Math.min(make, ownBy), short: Math.max(0, make - ownBy), wJ, fJ, jw, own: make - jw, split, neck, gain, load, by, jac, dd, jobs: list, cost, mFab, types, m: make * mFab, hold, runs: { b, c }, cap, dyeLag: mode('likely').dyeLag, eff: Object.fromEntries(P.TYPES.map((t) => [t, P.effUse(t, over)])), mT };
  };
  P.mix = (ts, q) => { let left = q, c = 0; ts.slice().sort((a, b) => a.cost - b.cost).forEach((t, i, z) => { const share = t.day / sum(z, (x) => x.day), x = q * share; c += x * t.cost; left -= x; }); return q ? c / q : 0; };
  /* own sister companies first, then outside parties: score, free pieces a day, days out, rate */
  P.rank = (a) => a.sort((x, y) => !!y.own - !!x.own || (y.score || 0) - (x.score || 0) || y.day - x.day || x.lag - y.lag || x.rate - y.rate);

  /* ---------- other ways to fit ---------- */
  P.options = (p) => {
    if (p.err || p.make <= 0) return [];
    const i = p.in, out = [], again = (x) => P.plan(Object.assign({}, i, x), { skip: p.skip });
    if (!i.more) {
      let hit = null; for (const k of [2, 4, 6, 8, 12]) { if (k > p.booked.length && k !== 2) break; const r = again({ more: Math.min(k, p.booked.length) }); if (r.likely < (hit ? hit.r.likely : p.likely)) hit = { k: Math.min(k, p.booked.length), r }; if (r.likely <= p.target) break; }
      if (hit) out.push({ k: 'more', n: hit.k, p: hit.r, slips: P.slips(hit.r.extra), set: { more: hit.k } }); else out.push({ k: 'more', n: 0, p: null, why: p.booked.length ? `More looms do not bring the date forward. ${P.STEPS[p.neck]} is the slow step.` : 'No more looms of this type in the picked companies.' });
    }
    if (!i.shift) { const r = again({ shift: true }); out.push({ k: 'shift', p: r, gain: p.likely - r.likely, set: { shift: true } }); }
    if (!i.jw) { const r = again({ jw: true }); out.push({ k: 'jw', p: r, gain: p.likely - r.likely, set: { jw: true } }); }
    if (p.likely > p.wanted) out.push({ k: 'part', now: p.by(p.wanted), rest: i.pcs - p.by(p.wanted), p, on: p.wanted, set: { part: true } });
    return out;
  };
  /* looms taken away: which order or stock colour loses, and by how much */
  P.slips = (ex) => { const o = {}; ex.forEach((x) => { const k = x.use === 'order' ? x.ref : x.r ? x.r.id : x.no; (o[k] = o[k] || { ref: x.ref, r: x.r, n: 0, use: x.use, ppd: 0 }).n++; o[k].ppd += x.ppd; }); const ords = P.orders();
    return Object.values(o).map((s) => { const all = s.r ? s.r.rate : s.ppd; if (s.use === 'order') { const od = ords.find((y) => y.no === s.ref), rest = all - s.ppd; s.slip = rest > 1 ? Math.ceil(od.make / rest) - Math.ceil(od.make / all) : FAR; s.o = od; } else s.less = s.ppd; return s; }); };

  /* ---------- free capacity, next 30 days ---------- */
  P.now = () => {
    prep(); const hold = P.holds(), bk = P.book(), cap = P.dayCap(), H = S.H, steps = ['warp', 'weave', 'dye'].concat(FIN).map((k) => {
      const f = []; for (let d = 0; d < H; d++) { const b = P.base(d, hold.taken), held = P.heldOn(hold, k, d);
        if (k === 'weave') { const on = bk.filter((x) => C.unitRuns(x.unit, P.iso(d))), all = on.length, fr = on.filter((x) => Math.max(x.from, hold.looms[x.no] || 0) <= d).length; f.push({ d, cap: all, free: fr, held: 0 }); }
        else { const c = k === 'dye' ? cap.dye : k === 'warp' ? (C.unitRuns('u2', P.iso(d)) ? cap.warp : 0) : C.unitRuns('u3', P.iso(d)) ? cap[k] : 0, g = FIN.includes(k) ? GOOD[k]() : 1, load = (k === 'dye' ? b.dye + held : k === 'warp' ? b.warp + held : (b.fin + held) / g); f.push({ d, cap: c, load, free: Math.max(0, c - load) }); } }
      const tot = sum(f, (x) => x.cap), fr = sum(f, (x) => x.free); return { k, t: P.STEPS[k], u: k === 'weave' ? 'looms' : k === 'dye' ? 'kg' : k === 'warp' ? 'm' : 'pcs', cap: tot / H, today: f[0].free, avg: fr / H, last: f[H - 1].free, use: tot ? 100 - (fr / tot) * 100 : 0, f };
    });
    const looms = []; bk.forEach((x) => { let g = looms.find((y) => y.type === x.type && y.co === x.co); if (!g) looms.push((g = { type: x.type, co: x.co, unit: x.unit, all: 0, order: 0, stock: 0, held: 0, free: 0, from: FAR, days: 0, nos: [] })); g.all++; const at = Math.max(x.from, hold.looms[x.no] || 0), held = hold.looms[x.no]; if (held) g.held++; else if (x.from < H && x.use !== 'order') g.free++; else g[x.use === 'free' ? 'stock' : x.use]++; if (at < H) { g.from = Math.min(g.from, at); g.days += H - at; g.nos.push(x.no); } });
    looms.forEach((g) => { g.fd = g.all ? (g.days / (g.all * H)) * 100 : 0; });
    return { steps, looms, people: P.people(), cap, hold, book: bk };
  };

  /* ---------- enquiries. The samples keep only what was asked, the answer is worked out from the plan ---------- */
  P.ST = { draft: ['Draft', ''], quoted: ['Quoted', 'info'], won: ['Won', 'ok'], lost: ['Lost', 'bad'], expired: ['Expired', 'warn'] };
  P.ENQ = [];
  const E = (no, date, st, x, more) => P.ENQ.push(Object.assign({ no, date, st, ver: 0, in: Object.assign(P.IN(), x) }, more || {}));
  P.state = (e) => (e.st === 'quoted' && P.parse(e.until) < 0 ? 'expired' : e.st);
  P.forEnq = (e) => { const p = P.plan(e.in, { skip: e.no }); p.skip = e.no; return p; };
  P.nextNo = (a, pre, k) => pre + String(Math.max(...a.map((x) => (x.startsWith(pre) ? Number(x.slice(pre.length)) || 0 : 0)), 0) + 1).padStart(k, '0');
  P.save = (i, e) => { if (e && ['draft', 'quoted'].includes(e.st)) { e.in = JSON.parse(JSON.stringify(i)); e.ver++; if (e.st === 'quoted') { e.st = 'draft'; e.until = ''; } e.plan = null; return e; } const x = { no: P.nextNo(P.ENQ.map((y) => y.no), 'EQ-', 4), date: P.full(0), st: 'draft', ver: 0, in: JSON.parse(JSON.stringify(i)) }; P.ENQ.unshift(x); return x; };
  P.quote = (e) => { e.plan = null; e.st = 'draft'; e.plan = P.forEnq(e); e.st = 'quoted'; e.until = P.full(P.R.hold); e.ver++; return e; };
  P.win = (e) => { const p = e.plan || P.forEnq(e), i = e.in, no = P.nextNo(DB.orders.map((o) => o.no), 'SO-', 4), db = DB.towelStock.find((x) => x.sku === i.sku && x.color === i.col), pr0 = DB.products.find((x) => x.sku === i.sku);
    DB.orders.push({ no, date: P.full(0), customer: i.buyer || 'Buyer not entered', item: `${pr0.name} ${pr0.size.replace(' in', '')} · ${pr0.quality} · ${i.col}`, qty: i.pcs, done: 0, due: P.full(p.wanted), value: i.pcs * (p.row.price || 0), status: 'ok', sku: i.sku, enq: e.no });
    if (db && p.stock) { db.reserved += p.stock; e.booked = true; } e.plan = p; e.st = 'won'; e.ref = no; e.ver++; return no; };
  E('EQ-0036', '26 Dec 2026', 'draft', { buyer: 'Deccan Hotel Supplies', sku: 'BT-3060-450', col: 'White', pcs: 40000, days: 30, part: true });
  E('EQ-0035', '24 Dec 2026', 'draft', { buyer: 'Coastal Linen Traders', sku: 'JT-3060-500P', col: 'Maroon', pcs: 12000, days: 30 });
  E('EQ-0034', '23 Dec 2026', 'draft', { buyer: 'Northstar Exports', sku: 'JT-3060-500', col: 'Navy / gold', pcs: 8000, days: 25, jw: false });
  E('EQ-0033', '22 Dec 2026', 'quoted', { buyer: 'Coastal Linen Traders', sku: 'HT-1624-450', col: 'White', pcs: 21000, days: 12 }, { until: '29 Dec 2026' });
  E('EQ-0030', '15 Dec 2026', 'quoted', { buyer: 'Deccan Hotel Supplies', sku: 'FT-1212-400', col: 'White', pcs: 20000, days: 20 }, { until: '20 Dec 2026' });
  E('EQ-0029', '14 Dec 2026', 'lost', { buyer: 'Kaveri Home Textiles', sku: 'BT-2754-400', col: 'Navy', pcs: 6000, days: 14 }, { why: 'Buyer could not wait' });
  E('EQ-0028', '14 Dec 2026', 'won', { buyer: 'Coastal Linen Traders', sku: 'HT-1624-450', col: 'White', pcs: 12000, days: 16 }, { ref: 'SO-0421' });
  P.lose = (e, why) => { e.st = 'lost'; e.plan = null; e.why = why; e.ver++; };
})();
