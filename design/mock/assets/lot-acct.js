/* Lot account: where every kg of a yarn lot is, and what every stage did with a batch. Used by screens/trace.js (view: assets/lot-acct-view.js).
     TB.yarnAcct('Y-NOV26-14')   one yarn lot: received = left + gone, with the reason for every kg that is left
     TB.stageAcct('R-NOV26-142') any code: one entry per stage, in = good + loss + still here + other + unexplained
   Numbers are read from where they live: yarn lots, bags, claims (assets/purchase.js), TFO and dye lots (assets/jobwork.js), beams, looms and rolls (assets/data.js),
   loans, jobwork and sales between our companies (assets/group.js), standards (assets/calc.js). Only what no other file holds is typed here:
   which rolls came off which beams, where each roll went, and the counts of the finishing registers. */
(function (root) {
  const TB = root.TB, DB = root.DB, P = TB.purchase, C = TB.calc, J = TB.jw, A = (TB.acct = {});
  const T = (s, v) => TB.t(s, v), sum = (a, f) => a.reduce((t, x) => t + (f ? f(x) : x), 0), r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
  const TODAY = '26 Dec 2026', day = (d) => Date.parse(d), days = (a, b) => Math.max(0, Math.round((day(b || TODAY) - day(a)) / 864e5)), dt = (d) => String(d || '').replace(/ 2026$/, '');
  A.days = days; A.dt = dt;
  A.nk = (x) => TB.n(r1(x), r1(x) % 1 ? 1 : 0);
  A.q = (x, u) => `${u === 'kg' ? A.nk(x) : TB.n(Math.round(x))} ${u}`;
  A.TOL = (kg) => Math.max(5, kg * 0.002); // kg that may stay unexplained before it turns red

  /* ---------- yarn lots that are finished in the store and no longer on Yarn stock ---------- */
  const OLD = [{ co: 'c1', code: 'Y-NOV26-12', date: '10 Nov 2026', time: '11:30', count: '20s carded', color: 'Grey', mill: 'Sri Lakshmi Spinners', bags: 100, kgBag: 50, kg: 5000, rate: 247, bill: 'SLS/4463', at: 'Unit 1 gate', transport: 'Shivneri Roadlines', lr: '88191', truck: 'MH 13 CU 4127', receiver: 'Balu Shinde', tfo: true, tfoKg: 4000, out: [[1000, 'sold to Sahyadri Weaves in November']], bal: 0 }];
  /* the record of the company in the link (A.of, set by the trace screen), else of the one picked in the top bar, else the first owner */
  A.lot = (code) => { const a = P.lots({ all: true }).concat(OLD).filter((l) => l.code === code); return a.find((l) => A.of === l.co && P.show(l.co)) || a.find((l) => P.show(l.co) && l.co === 'c1') || a.find((l) => P.show(l.co)) || a.find((l) => l.co === 'c1') || a[0]; };

  /* ---------- TFO: which yarn lot each twisted lot was made from ---------- */
  const TFROM = { 'T-NOV26-09': 'Y-NOV26-14', 'T-NOV26-12': 'Y-NOV26-14', 'T-DEC26-01': 'Y-NOV26-12', 'T-DEC26-03': 'Y-DEC26-02', 'T-DEC26-04': 'Y-DEC26-03', 'T-DEC26-05': 'Y-NOV26-16' };
  A.tfoLot = (t) => {
    if (!TFROM[t]) return null;
    const l = J.lot(t), o = J.OPEN.find((x) => x.code === t), d = DB.tfoLots.find((x) => x.code === t) || {}, a = l || o, got = l ? l.sent : 0, back = l ? l.good + l.dmg : 0, left = o ? o.left : 0;
    return { code: t, y: TFROM[t], party: a.party, dc: d.dc || '', sentOn: a.sentOn, backOn: l ? l.back : '', sent: got + left, got, back, loss: got - back, left, due: o ? o.due : '', late: o ? o.late : 0, rule: l ? J.lotRule(l) : { limit: C.limit('tfo'), std: C.std('tfo') } };
  };
  const tfoOf = (y) => Object.keys(TFROM).filter((t) => TFROM[t] === y).map(A.tfoLot);
  /* twisted yarn that waits, by owner: the bags on Yarn stock */
  const waiting = (t) => { const own = ['c1', 'c2', 'c3'].filter((c) => P.BAGS[`${t}@${c}`]), kg = (b) => sum(b, (x) => x[0] * x[1]); return own.length ? own.map((co) => ({ co, q: kg(P.BAGS[`${t}@${co}`]) })) : P.BAGS[t] ? [{ co: 'c1', q: kg(P.BAGS[t]) }] : []; };

  /* ---------- beams. waste = kg of yarn waste weighed at warping, per twisted lot ---------- */
  const WASTE = { 'T-NOV26-09': 12, 'T-NOV26-12': 0, 'T-DEC26-01': 6 };
  const MC = { 'Shankar Mhetre': 'W-2', 'Vithal Kore': 'W-1', 'Sachin Lavate': 'W-3', 'Mohan Gavade': 'W-1', 'Dnyaneshwar Shelke': 'W-3' };
  const docMat = (no, code) => { const m = TB.grp.doc(no).mats.find((x) => x[1] === code); return m ? m[2] : 0; };
  const FIRMB = { // beams that went to our other companies. kg from their entry in assets/group.js
    'T-NOV26-09': () => [['B-DEC26-123', 'Pile'], ['B-DEC26-124', 'Ground']].map(([code, kind]) => ({ code, kind, n: 2, kg: docMat('JI-DEC26-04', code), mtrs: 4800, date: '12 Dec 2026', emp: 'Shankar Mhetre', jw: 'JI-DEC26-04' })),
    'T-DEC26-01': () => { const d = TB.grp.doc('IS-DEC26-04'); return [{ code: d.lots[0], also: d.lots[1], kind: 'Pile and ground', n: 4, kg: d.qty, mtrs: 4000, date: '10 Dec 2026', emp: 'Vithal Kore', soldTo: 'c3', doc: d.no, soldOn: d.date }]; },
  };
  const beamsOf = (t) => DB.beams.filter((b) => b.from === t).map((b) => Object.assign({ n: 1 }, b)).concat(FIRMB[t] ? FIRMB[t]() : []).sort((a, b) => day(a.date) - day(b.date));

  /* ---------- rolls. m metres, kg, pcs. dye = dye lot it went to, grey = still in the grey store since that day, direct = yarn dyed, no dyeing.
     yarn = kg issued to the loom for this roll, when it was weighed. wl = weft lot. A row with n is several rolls together ---------- */
  const W11 = 'Y-NOV26-11', B45 = 'BT-3060-450', hero = DB.rolls.find((r) => r.code === 'R-NOV26-142'), dbRoll = (code) => { const r = DB.rolls.find((x) => x.code === code); return { c: code, n: 1, d: r.date, m: r.mtrs, kg: r.kg, pcs: r.pcs }; };
  A.ROLL = { 'R-NOV26-139': { c: 'R-NOV26-139', n: 1, d: '25 Nov 2026', m: 282, kg: 95, pcs: 183, dye: 'D-NOV26-015', wl: W11 }, 'R-DEC26-362': { c: 'R-DEC26-362', n: 1, d: '22 Dec 2026', m: 280, kg: 95, pcs: 182, grey: '22 Dec 2026' }, 'R-DEC26-382': { c: 'R-DEC26-382', n: 1, d: '24 Dec 2026', m: 287, kg: 97, pcs: 186, grey: '24 Dec 2026' } };
  const jrec = (i, o) => { const x = TB.grp.doc('JI-DEC26-04').recv[i]; return Object.assign({ n: x.rolls, d: x.date, m: x.m, kg: x.kg, pcs: TB.grp.pcsOf(B45, x.m), wl: W11, ch: x.ch }, o); };
  const YUR = [jrec(0, { dye: 'D-DEC26-026' }), jrec(1, { grey: '25 Dec 2026' })];
  /* a loom with the beams on it. w = weaving loss %, weighed. The metres left are the metres of the loom floor */
  const G = [
    { id: 'L27', t: 'T-NOV26-09', beams: ['B-NOV26-031', 'B-NOV26-028'], loom: 27, w: 2.6, sku: B45, on: '23 Nov 2026', rolls: [
      Object.assign(dbRoll('R-NOV26-142'), { yarn: 99.2, dye: 'D-NOV26-019', wl: W11 }), { n: 2, d: '6 Dec 2026', m: 590, kg: 199, pcs: 382, dye: 'D-DEC26-016' }, { n: 1, d: '11 Dec 2026', m: 295, kg: 100, pcs: 191, dye: 'D-DEC26-021' }, { n: 1, d: '16 Dec 2026', m: 294, kg: 99, pcs: 191, dye: 'D-DEC26-026' }, A.ROLL['R-DEC26-362'], A.ROLL['R-DEC26-382']] },
    { id: 'L28', t: 'T-NOV26-09', beams: ['B-NOV26-029', 'B-NOV26-030'], loom: 28, w: 2.4, sku: B45, on: '22 Nov 2026', done: 1, rolls: [
      A.ROLL['R-NOV26-139'], { n: 3, d: '7 Dec 2026', m: 771, kg: 261, pcs: 498, dye: 'D-DEC26-016' }, { n: 1, d: '11 Dec 2026', m: 257, kg: 87, pcs: 166, dye: 'D-DEC26-021' }] },
    { id: 'YU', t: 'T-NOV26-09', beams: ['B-DEC26-123', 'B-DEC26-124'], jw: 'JI-DEC26-04', sku: B45, on: '14 Dec 2026', rolls: YUR },
    { id: 'L31', t: 'T-NOV26-12', beams: ['B-DEC26-118'], loom: 31, w: 2.2, sku: B45, part: ['pile'], on: '22 Dec 2026', rolls: [Object.assign(dbRoll('R-DEC26-388'), { grey: '25 Dec 2026' })] },
    { id: 'L24', t: 'T-NOV26-12', beams: ['B-DEC26-112'], loom: 24, w: 2.3, sku: 'BT-2754-400', part: ['pile'], on: '19 Dec 2026', rolls: [Object.assign(dbRoll('R-DEC26-381'), { grey: '24 Dec 2026' })] },
    { id: 'L33', t: 'T-DEC26-01', beams: ['B-DEC26-091'], loom: 33, w: 2.1, sku: B45, part: ['pile'], on: '19 Dec 2026', rolls: [{ n: 1, d: '24 Dec 2026', m: 280, kg: 95, pcs: 181, grey: '24 Dec 2026' }] },
    /* weft lot: used on many looms in November, so its rolls are kept as totals of two kinds */
    { id: 'WEFT', y: W11, part: ['weft'], w: 2.2, on: '9 Nov 2026', till: '27 Nov 2026', rest: 1, place: 'Unit 1 · Weaving', rolls: [{ n: 109, d: '27 Nov 2026', m: 31000, kg: 9400, pcs: 23600, dye: 'NOV-PLAIN', sku: B45 }, { n: 45, d: '27 Nov 2026', m: 12650, kg: 4754, pcs: 8219, direct: 'NOV-JAC', sku: 'JT-3060-500' }] },
    { id: 'YUW', y: W11, part: ['weft'], jw: 'JI-DEC26-04', sku: B45, on: '14 Dec 2026', rolls: YUR },
    { id: 'MUW', y: W11, part: ['weft'], jw: 'JI-DEC26-02', sku: 'JT-3060-500P', on: '2 Dec 2026', rolls: [(() => { const x = TB.grp.doc('JI-DEC26-02').recv[0]; return { n: x.rolls, d: x.date, m: x.m, kg: x.kg, pcs: TB.grp.pcsOf('JT-3060-500P', x.m), direct: 'MU-JAC', ch: x.ch }; })()] },
  ];

  /* ---------- finishing registers, totals of the whole lot (Cutting to packing). cutW kg waste, stRej rejected at stitching, sec seconds, ckRej rejected at checking.
     A step with done = pieces finished so far, the rest waits with a reason ---------- */
  const E = (d, who, place, w) => ({ d, who, place, w });
  const FIN = {
    'D-NOV26-019': { cutW: 0.9, stRej: 1, sec: 2, inv: 'INV-1182', bales: 'P-DEC26-0231', cut: E('4 Dec 2026', 'Rekha Bhosale', 'Unit 3 · cutting table 2'), st: E('5 Dec 2026', 'Savita More', 'Unit 3 · sewing machine S-07'), ck: E('6 Dec 2026', 'Farida Mulla', 'Unit 3 · checking table'), pk: E('6 Dec 2026', 'Yusuf Patel', 'Unit 3 · godown rack A-02'), sl: E('8 Dec 2026', 'Meera Kulkarni', 'Coastal Linen Traders') },
    'D-NOV26-015': { cutW: 2.6, stRej: 3, sec: 17, inv: 'INV-1182', bales: '', cut: E('3 Dec 2026', 'Nanda Gaikwad', 'Unit 3 · cutting table 1'), st: E('4 Dec 2026', 'Kalpana Shinde', 'Unit 3 · sewing machine S-01'), ck: E('5 Dec 2026', 'Shabana Inamdar', 'Unit 3 · checking table'), pk: E('6 Dec 2026', 'Yusuf Patel', 'Unit 3 · godown'), sl: E('8 Dec 2026', 'Meera Kulkarni', 'Coastal Linen Traders') },
    'D-DEC26-016': { cutW: 5.2, stRej: 0, sec: 36, ckRej: 4, pack: 400, packOf: 2000, sent: 0, order: 'SO-0418', cut: E('19 Dec 2026', 'Mangal Waghmare', 'Unit 3 · cutting table 1'), st: E('23 Dec 2026', 'Savita More', 'Unit 3 · sewing machine S-07'), ck: E('25 Dec 2026', 'Shabana Inamdar', 'Unit 3 · checking table'), pk: E('26 Dec 2026', 'Yusuf Patel', 'Unit 3 · godown rack A-08') },
    'D-DEC26-021': { cutW: 4.8, stDone: 482, stRej: 2, ckDone: 0, order: 'SO-0418', cut: E('24 Dec 2026', 'Rekha Bhosale', 'Unit 3 · cutting table 2'), st: E('26 Dec 2026', 'Jyoti Kshirsagar', 'Unit 3 · sewing machine S-11') },
    'NOV-PLAIN': { cutW: 46, stRej: 116, sec: 418, cut: E('9 Dec 2026', 'Rekha Bhosale', 'Unit 3'), st: E('11 Dec 2026', 'Savita More', 'Unit 3'), ck: E('12 Dec 2026', 'Farida Mulla', 'Unit 3'), pk: E('13 Dec 2026', 'Yusuf Patel', 'Unit 3'), sl: E('21 Dec 2026', 'Meera Kulkarni', 'Several buyers') },
    'NOV-JAC': { cutW: 23, stRej: 40, sec: 145, cut: E('2 Dec 2026', 'Mangal Waghmare', 'Unit 3'), st: E('4 Dec 2026', 'Kalpana Shinde', 'Unit 3'), ck: E('5 Dec 2026', 'Farida Mulla', 'Unit 3'), pk: E('6 Dec 2026', 'Yusuf Patel', 'Unit 3'), sl: E('18 Dec 2026', 'Meera Kulkarni', 'Several buyers') },
    'MU-JAC': { cutWait: '19 Dec 2026' },
  };
  A.dyeLot = (code) => {
    if (code === 'NOV-PLAIN') return { code: '', many: 8, party: `${DB.parties.dyers[0]}, ${DB.parties.dyers[1]}`, sentOn: '14 Nov 2026', backOn: '8 Dec 2026', kg: 9400, back: 9240, pcs: 23600, short: 3, limit: C.limit('dye') };
    const l = J.lot(code), d = J.DYED.find((x) => x.code === code), o = J.OPEN.find((x) => x.code === code);
    if (l) return { code, party: l.party, sentOn: l.sentOn, backOn: l.back, kg: l.sent, back: l.good + l.dmg, pcs: l.pcs, short: l.short, limit: J.lotRule(l).limit, claim: l.claim };
    if (d) return { code, party: d.party, sentOn: d.sentOn, backOn: d.backOn, kg: d.kg, back: d.inKg, pcs: d.pcs, short: 0, limit: J.rule({ proc: 'dye', party: d.party, item: d.color, on: d.sentOn }).limit };
    return o && { code, party: o.party, sentOn: o.sentOn, due: o.due, late: o.late, kg: o.left, pcs: o.pcs, open: 1, limit: C.limit('dye') };
  };

  /* ---------- one stage. un = what is needed to close it ---------- */
  const S = (st, name, u, inq, o) => {
    const s = Object.assign({ st, name, u, in: inq, good: 0, loss: 0, left: [], other: [], how: [], det: [], std: 0, limit: 0, inSub: '', outSub: '', mix: '' }, o);
    s.here = sum(s.left, (x) => x.q); s.oth = sum(s.other, (x) => x.q); s.un = r2(s.in - s.good - s.loss - s.here - s.oth); if (Math.abs(s.un) < 0.05) s.un = 0;
    s.done = s.in - s.here - s.oth; s.pct = s.done > 0 ? (s.loss / s.done) * 100 : 0; s.stdQ = s.done > 0 ? (s.done * s.std) / 100 : 0;
    s.tone = !s.limit || s.done <= 0 ? '' : C.lossTone(s.pct, s.limit);
    const d = s.det.map((x) => day(x.d)).filter(Number.isFinite), from = s.from ? day(s.from) : Math.min(...d), to = s.here > 0.05 ? day(TODAY) : s.to ? day(s.to) : Math.max(...d);
    s.days = Number.isFinite(from) && Number.isFinite(to) ? Math.max(1, Math.round((to - from) / 864e5)) : 0;
    return s;
  };
  const L = (k, q, what, o) => Object.assign({ k, q, what, why: '', next: '', since: '', tone: '' }, o);

  /* ---------- why yarn is still in the store ---------- */
  const storeLeft = (l) => {
    if (!l || !(l.bal > 0)) return [];
    const all = P.lots({ all: true }).filter((x) => x.co === l.co && x.count === l.count && x.color === l.color && x.bal > 0 && !(x.co === 'c1' && P.onHold(x.code))), older = all.filter((x) => day(x.date) < day(l.date)).sort((a, b) => day(a.date) - day(b.date))[0];
    const hold = l.co === 'c1' && P.onHold(l.code), t = tfoOf(l.code).find((x) => x.late > 0), stop = t && J.PARTY[t.party].stop, use = l.out.some((x) => /weft|border/.test(x[1]));
    const w = hold ? { why: T('On hold: claim {c} on {p}', { c: P.link(hold.id), p: hold.party }), next: T('Do not use it. It goes back to the mill'), tone: 'bad', since: hold.date }
      : older ? { why: T('Waits its turn. The older lot {c} of this count is used first', { c: TB.tag(older.code) }), next: T('Used when the older lot is finished') }
        : stop ? { why: T('{p} is late with {c}, so no new lot goes there', { p: t.party, c: TB.tag(t.code) }), next: T('Decide after the test on 28 Dec'), tone: 'warn' }
          : use ? { why: T('In use on the looms'), next: T('Issued to the looms every day') }
            : l.age > 30 ? { why: '', next: '', tone: 'warn' }
              : l.tfo ? { why: T('Next in line for TFO. No delivery is saved yet'), next: T('Send it to TFO') } : { why: T('In use on the looms'), next: T('Issued to the looms every day') };
    const b = P.bagsOf(l.code, l.co), kg = (f) => sum(b.filter(f), (x) => x[0] * x[1]), n = (f) => sum(b.filter(f), (x) => x[0]), part = kg((x) => x[2]), base = Object.assign({ since: l.date }, w);
    if (hold) return [L('hold', l.bal, T('On hold in the store'), Object.assign({}, base, { bags: n(() => true) }))];
    const out = [L('store', l.bal - part, T('Full bags in the store'), Object.assign({}, base, { bags: n((x) => !x[2]) }))];
    if (part) out.push(L('open', part, T('Opened and light bags in the store'), Object.assign({}, base, { why: T('Opened bags and light bags'), next: T('Use them before a full bag is opened'), tone: '', bags: n((x) => x[2]) })));
    return out;
  };
  /* lent to another of our companies: what is still there, and what came back under another lot code */
  const lentOf = (l) => (TB.grp.LOANS || []).filter((x) => x.lot === l.code && x.from === l.co && x.on).map((x) => Object.assign({ x }, TB.grp.ln(x)));

  /* when the beam runs out at today's speed, the same sum as on Loom floor */
  const runsOut = (no, left) => {
    const l = DB.looms[no - 1], r = TB.ls.rec(no); if (l.status !== 'run' || !r) return '';
    const sh = C.shiftSet(l.unit).list, open = C.hm(sh[0].s), shut = open + C.dayHours(l.unit) * 60; let need = (left / (C.loomMetres(l.rpm, 1, l.eff, r.ppi) * r.ratio)) * 60, t = C.hm(TB.ls.NOW.t), d = 0;
    while (need > shut - t) { need -= shut - t; t = open; d++; }
    return 26 + d <= 31 ? `${26 + d} Dec` : `${26 + d - 31} Jan`;
  };

  /* ---------- weaving of one group of beams (or of weft), in kg of THIS yarn ---------- */
  const beamKg = (g, only) => sum(beamsOf(g.t).filter((b) => g.beams.includes(b.code) && (!only || b.code === only)), (b) => b.kg);
  const weave = (g, only) => {
    const rm = sum(g.rolls, (r) => r.m), loom = g.loom && DB.looms[g.loom - 1], y = g.y || TFROM[g.t];
    if (g.jw) {
      const d = TB.grp.doc(g.jw), j = TB.grp.jw(d), kg = g.y ? docMat(g.jw, g.y) : beamKg(g, only), left = (kg * j.left) / j.sent, loss = (kg * j.loss) / j.sent, m = Math.max(0, d.m - rm);
      return { g, kg, left, loss, cloth: 0, draw: kg - left, good: kg - left - loss, m, over: j.over, d };
    }
    if (!g.beams) { const kg = A.lot(y).kg - sum(G.filter((x) => x.y === g.y && x.jw), (x) => docMat(x.jw, x.y)), loss = (kg * g.w) / 100; return { g, kg, left: 0, cloth: 0, loss, draw: kg, good: kg - loss, m: 0 }; }
    const kg = beamKg(g, only), bm = beamsOf(g.t).find((b) => b.code === g.beams[0]).mtrs, lm = g.done ? 0 : g.loom === 27 ? 310 : Math.round((loom.beamLeft / 100) * 2300), k = kg / bm, draw = k * rm;
    const loss = sum(g.rolls, (r) => k * r.m * (r.yarn ? (r.yarn - r.kg) / r.yarn : g.w / 100));
    return { g, kg, bm, left: k * lm, m: lm, cloth: k * (bm - lm - rm), cm: bm - lm - rm, loss, draw, good: draw - loss };
  };
  const weaveLeft = (w) => {
    const g = w.g, out = [];
    if (g.jw && w.left > 0.05) { const to = TB.coName(w.d.to), beams = !!g.beams; out.push(L(beams ? 'jwbeam' : 'jwweft', w.left, beams ? T('On beams at {c}', { c: to }) : T('Weft yarn at {c}', { c: to }), { why: T('Weaving jobwork {n} is not finished, {m} m to weave', { n: `<a href="#/inter-company?doc=${g.jw}">${g.jw}</a>`, m: TB.n(w.m) }), next: T('Rolls due by {d}', { d: dt(w.d.due) }), since: w.d.date, codes: g.beams })); }
    if (g.loom && w.left > 0.05) { const l = DB.looms[g.loom - 1], at = TB.loom(g.loom, { long: true }), r = runsOut(g.loom, w.m); out.push(L('loom', w.left, T('On the beam on {l}', { l: at }), { why: l.status === 'run' ? T('Being woven, {m} m left on the beam', { m: TB.n(w.m) }) : T('The loom stands: {r}. {m} m left on the beam', { r: T(l.reason), m: TB.n(w.m) }), next: r ? T('Pile beam runs out about {d}', { d: r }) : T('Starts again when a weaver is on the loom'), tone: l.status === 'run' ? '' : 'warn', since: g.on, codes: g.beams })); }
    if (w.cloth > 0.05) out.push(L('cloth', w.cloth, T('Cloth on {l}, not cut off yet', { l: TB.loom(g.loom, { long: true }) }), { why: T('{m} m woven since the last roll', { m: TB.n(w.cm) }), next: T('Cut off when the roll is full'), since: g.rolls[g.rolls.length - 1].d }));
    return out;
  };
  const rollTxt = (r) => (r.c ? TB.tag(r.c) : `<b>${TB.n(r.n)}</b> ${T(r.n > 1 ? 'rolls' : 'roll')}`);
  const weaver = (r) => { const x = r.c && TB.ls.ROLLS[r.c], d = r.c && DB.rolls.find((q) => q.code === r.c); return x ? { who: [...new Set(x.e.map((q) => q.w))].join(', '), w: T('{n} shifts', { n: x.e.length }) } : { who: d ? d.weaver : '' }; };
  const weaveDet = (g, f = () => true) => g.rolls.filter(f).map((r) => Object.assign({ d: r.d, t: r.n > 1 ? T('Rolls taken off the loom') : T('Roll taken off the loom'), code: rollTxt(r), place: g.jw ? TB.coName(TB.grp.doc(g.jw).to) : g.loom ? TB.loom(g.loom, { long: true }) : g.place, q: `${TB.n(r.m)} m · ${A.nk(r.kg)} kg · ${TB.n(r.pcs)} pcs` }, weaver(r)));

  /* ---------- from the rolls to the buyer. list = [{ r roll, f share of it }] ---------- */
  const share = (tot, s) => Math.round((tot || 0) * s);
  const finish = (list, o = {}) => {
    const X = list.map(({ r, f = 1 }) => ({ r, m: r.m * f, kg: r.kg * f, pcs: Math.round(r.pcs * f), f })), kg = sum(X, (x) => x.kg), grey = X.filter((x) => x.r.grey), out = [], nR = (a) => sum(a, (x) => x.r.n);
    const by = {}; X.filter((x) => !x.r.grey).forEach((x) => { const k = x.r.dye || x.r.direct, b = (by[k] = by[k] || { k, dye: x.r.dye && A.dyeLot(x.r.dye), F: FIN[k] || {}, kg: 0, pcs: 0, n: 0, rolls: [] }); b.kg += x.kg; b.pcs += x.pcs; b.n += x.r.n; b.rolls.push(x); });
    const B = Object.values(by), D = B.filter((b) => b.dye), dir = B.filter((b) => !b.dye), rl = (n) => `${TB.n(n)} ${T(n > 1 ? 'rolls' : 'roll')}`;
    B.forEach((b) => { b.s = b.dye ? b.pcs / b.dye.pcs : 1; b.back = b.dye ? (b.dye.open ? 0 : (b.kg * b.dye.back) / b.dye.kg) : b.kg; b.pIn = b.dye ? (b.dye.open ? 0 : b.pcs - share(b.dye.short, b.s)) : b.pcs; });
    out.push(S('roll', T('Fabric rolls'), 'kg', kg, { good: sum(B, (b) => b.kg), inSub: `${rl(nR(X))} · ${TB.n(sum(X, (x) => x.pcs))} pcs`, outSub: B.length ? `${rl(sum(B, (b) => b.n))}${dir.length && D.length ? ` · ${A.nk(sum(dir, (b) => b.kg))} kg ${T('straight to cutting')}` : ''}` : '',
      left: grey.map((x) => L('grey', x.kg, `${rollTxt(x.r)} ${T('in the grey store')}`, { why: T('Checked, waits for the next dyeing memo'), next: T('Send it to dyeing'), since: x.r.grey })), from: X.map((x) => x.r.d).sort((a, b) => day(a) - day(b))[0],
      det: X.map((x) => ({ d: x.r.d, t: T('Into the grey store'), code: rollTxt(x.r), place: T('Unit 1 grey store'), who: 'Prakash Yemul', q: `${A.nk(x.kg)} kg · ${TB.n(x.pcs)} pcs` })).concat(D.map((b) => ({ d: b.dye.sentOn, t: T('Sent to dyeing'), code: b.dye.code ? TB.tag(b.dye.code) : '', place: b.dye.party, q: `${A.nk(b.kg)} kg` }))),
      how: o.r ? [[15, `${TB.n(sum(X, (x) => x.m))} m ÷ ${TB.n(C.recipe(B45).pieceM, 3)} m = ${TB.n(sum(X, (x) => x.pcs))} pcs`]] : [[15, T('Pieces as counted on the roll cards')]] }));
    if (D.length) out.push(S('dye', TB.STAGES.dye, 'kg', sum(D, (b) => b.kg), { good: sum(D, (b) => b.back), loss: sum(D.filter((b) => !b.dye.open), (b) => b.kg - b.back), std: C.std('dye'), limit: Math.max(...D.filter((b) => !b.dye.open).map((b) => b.dye.limit), 0) || C.limit('dye'),
      inSub: `${T('Dye lots: {n}', { n: sum(D, (b) => b.dye.many || 1) })} · ${TB.n(sum(D, (b) => b.pcs))} pcs`, outSub: `${TB.n(sum(D, (b) => b.pIn))} pcs`, short: sum(D, (b) => (b.dye.open ? 0 : b.pcs - b.pIn)), claim: (D.find((b) => b.dye.claim) || { dye: {} }).dye.claim,
      left: D.filter((b) => b.dye.open).map((b) => L('dye', b.kg, T('At {p}', { p: b.dye.party }), { why: b.dye.late ? T('Late by {n} days', { n: b.dye.late }) : T('Being dyed, sent {d}', { d: dt(b.dye.sentOn) }), next: T('Due back {d}', { d: dt(b.dye.due) }), since: b.dye.sentOn, tone: b.dye.late ? 'bad' : '', codes: [b.dye.code] })),
      det: D.flatMap((b) => [{ d: b.dye.sentOn, t: T('Sent to dyeing'), code: b.dye.code ? TB.tag(b.dye.code) : '', place: b.dye.party, who: 'Sunita Jadhav', q: `${A.nk(b.kg)} kg · ${TB.n(b.pcs)} pcs` }].concat(b.dye.open ? [] : [{ d: b.dye.backOn, t: T('Came back from dyeing'), code: b.dye.code ? TB.tag(b.dye.code) : '', place: 'Unit 3', who: 'Sunita Jadhav', q: `${A.nk(b.back)} kg · ${TB.n(b.pIn)} pcs` }])),
      mix: D.filter((b) => b.dye.code && b.s < 0.995).map((b) => T('Dye lot {c} also held other rolls: {q} of its {t} kg ({p}) are from here', { c: TB.tag(b.dye.code), q: A.nk(b.kg), t: A.nk(b.dye.kg), p: TB.pct((b.kg / b.dye.kg) * 100, 0) })).join('<br>'),
      how: [[16, `${A.nk(sum(D.filter((b) => !b.dye.open), (b) => b.kg))} × (1 − ${C.std('dye')}%) = ${A.nk(C.weightBack(sum(D.filter((b) => !b.dye.open), (b) => b.kg), C.std('dye')))} kg`]] }));
    const F = B.filter((b) => b.back > 0); if (!F.length) return out;
    const det = (k, t, f, b0 = F) => b0.filter((b) => b.F[k]).map((b) => ({ d: b.F[k].d, t, code: b.dye && b.dye.code ? TB.tag(b.dye.code) : '', place: b.F[k].place, who: b.F[k].who, q: f(b) })), pc = (n) => `${TB.n(n)} pcs`, start = (a, f) => a.map(f).filter(Boolean).sort((x, y) => day(x) - day(y))[0];
    /* cutting, in kg, because the waste is weighed. Then pieces */
    const kgIn = (b) => b.back, wait = F.filter((b) => b.F.cutWait), cut = F.filter((b) => !b.F.cutWait);
    cut.forEach((b) => { b.waste = b.dye ? (b.F.cutW * b.kg) / b.dye.kg : b.F.cutW; });
    out.push(S('cut', TB.STAGES.cut, 'kg', sum(F, kgIn), { good: sum(cut, (b) => b.back - b.waste), loss: sum(cut, (b) => b.waste), std: C.std('cut'), limit: C.limit('cut'), inSub: pc(sum(F, (b) => b.pIn)), outSub: cut.length ? pc(sum(cut, (b) => b.pIn)) : '', from: start(F, (b) => (b.dye ? b.dye.backOn : b.F.cutWait || b.rolls[0].r.d)),
      left: wait.map((b) => L('cut', b.back, T('On the rack before cutting'), { why: T('Jacquard rolls wait for a free cutting table'), next: T('Cut after the dyed lots'), since: b.F.cutWait })), det: det('cut', T('Cut into pieces'), (b) => pc(b.pIn)), how: [[15, T('The rolls become pieces here: {k} kg = {p} pieces, counted', { k: A.nk(sum(cut, (b) => b.back - b.waste)), p: TB.n(sum(cut, (b) => b.pIn)) })]] }));
    if (!cut.length) return out;
    /* stitching, checking, packing, dispatch: pieces */
    cut.forEach((b) => {
      const f = b.F, s = b.dye ? b.pIn / (b.dye.pcs - b.dye.short) : 1; b.dn = f.stDone != null ? share(f.stDone, s) : b.pIn; b.sr = share(f.stRej, s); b.g1 = b.dn - b.sr;
      b.cd = f.ckDone === 0 ? 0 : b.g1; b.sec = b.cd ? share(f.sec, s) : 0; b.cr = b.cd ? share(f.ckRej, s) : 0; b.g2 = b.cd - b.sec - b.cr; b.pk = f.pack != null ? Math.round((b.g2 * f.pack) / f.packOf) : b.g2; b.go = f.sent === 0 ? 0 : b.pk; b.gpc = ((b.back - b.waste) * 1000) / b.pIn;
    });
    const gpc = (sum(cut, (b) => b.back - b.waste) * 1000) / sum(cut, (b) => b.pIn), N = (k, a = cut) => sum(a, (b) => b[k]);
    out.push(S('stitch', TB.STAGES.stitch, 'pcs', N('pIn'), { gpc, good: N('g1'), loss: N('sr'), std: C.std('stitch'), limit: C.limit('stitch'), lossT: T('rejected'), from: start(cut, (b) => b.F.cut.d), det: det('st', T('Stitched and cleaned'), (b) => pc(b.dn), cut), how: [[17, `${TB.n(N('dn'))} × (1 − ${C.std('stitch')}%) = ${TB.n(C.goodPieces(N('dn'), C.std('stitch')))} pcs`]],
      left: cut.filter((b) => b.pIn > b.dn).map((b) => L('stitch', b.pIn - b.dn, T('Cut pieces before stitching'), { why: T('Stitching goes on, {a} of {b} pieces of the lot are done', { a: TB.n(b.F.stDone), b: TB.n(b.dye.pcs) }), next: T('Stitched next, for order {o}', { o: b.F.order }), since: b.F.cut.d, codes: [b.dye.code] })) }));
    if (N('g1')) out.push(S('check', TB.STAGES.check, 'pcs', N('g1'), { gpc, good: N('g2'), loss: N('sec') + N('cr'), std: C.std('check'), limit: C.limit('check'), lossT: N('cr') ? T('{a} seconds, {b} rejected', { a: N('sec'), b: N('cr') }) : T('seconds'), from: start(cut, (b) => b.F.st.d), det: det('ck', T('Checked and folded'), (b) => pc(b.cd), cut), how: [[17, `${TB.n(N('cd'))} × (1 − ${C.std('check')}%) = ${TB.n(C.goodPieces(N('cd'), C.std('check')))} pcs`]],
      left: cut.filter((b) => b.g1 > b.cd).map((b) => L('check', b.g1 - b.cd, T('Stitched, before checking'), { why: T('Checking starts when more of the lot is stitched'), next: T('Checked next'), since: b.F.st.d, codes: [b.dye.code] })) }));
    if (N('g2')) out.push(S('pack', TB.STAGES.pack, 'pcs', N('g2'), { gpc, good: N('pk'), outSub: T('Bales of 200: about {n}', { n: Math.max(1, Math.round(N('pk') / 200)) }), from: start(cut, (b) => b.F.ck && b.F.ck.d), det: det('pk', T('Packed in bales'), (b) => pc(b.pk), cut), mix: o.packMix || '',
      left: cut.filter((b) => b.g2 > b.pk).map((b) => L('pack', b.g2 - b.pk, T('Checked, before packing'), { why: T('Packing goes on, {a} of {b} bales of the lot are done', { a: b.F.pack / 200, b: b.F.packOf / 200 }), next: T('Packed next, for order {o}', { o: b.F.order }), since: b.F.ck.d, codes: [b.dye.code] })) }));
    if (N('pk')) out.push(S('sale', TB.STAGES.sale, 'pcs', N('pk'), { gpc, good: N('go'), outSub: [...new Set(cut.filter((b) => b.go).map((b) => b.F.sl.place))].join(', '), from: start(cut, (b) => b.F.pk && b.F.pk.d), det: det('sl', T('Dispatched'), (b) => pc(b.go) + (b.F.inv ? ` · ${b.F.inv}` : ''), cut), mix: o.saleMix || '',
      left: cut.filter((b) => b.pk > b.go).map((b) => L('godown', b.pk - b.go, T('Packed, in the godown'), { why: T('Kept for order {o}', { o: b.F.order }), next: T('Goes out by {d}', { d: dt((DB.orders.find((q) => q.no === b.F.order) || {}).due) }), since: b.F.pk.d, codes: [b.dye.code] })) }));
    return out;
  };

  /* ---------- stages of the yarn, before the loom ---------- */
  const NEXT = { 'T-DEC26-01': () => T('9 bags go on beam {b} today', { b: 'B-DEC26-119' }) }; // the beam in the form on Warping
  const twistLeft = (t) => waiting(t.code).map((w) => {
    const ply = /2\/\d+s/.exec(J.lot(t.code).item)[0], newer = Object.keys(TFROM).map(A.tfoLot).find((x) => x.back && x.code !== t.code && J.lot(x.code).item.includes(ply) && day(x.backOn) > day(t.backOn) && beamsOf(x.code).length), few = w.q < 100;
    const o = few ? { why: T('Too little for a beam (under 100 kg)'), next: T('Keep it for repairs, or sell it') }
      : w.co !== 'c1' ? { why: T('Belongs to {c}. It has no warping machine and gave no warping order', { c: TB.coName(w.co) }), next: T('{c} must order a beam or sell it', { c: TB.coName(w.co) }), tone: 'warn' }
        : t.left ? { why: T('Part of the lot. {q} kg is still at {p}', { q: A.nk(t.left), p: t.party }), next: T('Warp it when the rest is back') }
          : newer ? { why: T('Twisted, waits for a warping slot. The newer lot {c} was warped first', { c: TB.tag(newer.code) }), next: T('Put it on the next beam'), tone: 'warn' } : { why: T('Twisted, waits for a warping slot'), next: NEXT[t.code] ? NEXT[t.code]() : T('Put it on the next beam') };
    return L('twist' + w.co, w.q, T('Twisted yarn before warping'), Object.assign({ since: t.backOn, codes: [t.code], co: w.co, bags: sum(P.bagsOf(t.code, w.co), (b) => b[0]) }, o));
  });
  const tfoStage = (ts, k = 1, o = {}) => S('tfo', TB.STAGES.tfo, 'kg', sum(ts, (t) => t.sent) * k, Object.assign({ good: sum(ts, (t) => t.back) * k, loss: sum(ts, (t) => t.loss) * k, std: C.std('tfo'), limit: Math.max(...ts.map((t) => t.rule.limit)), inSub: T('Deliveries: {n}', { n: ts.length }),
    left: k < 1 ? [] : ts.filter((t) => t.left).map((t) => L('tfo', t.left, T('At {p}', { p: t.party }), { why: t.late ? T('Late by {n} days. It was due {d}', { n: t.late, d: dt(t.due) }) : T('Waits to come back from TFO, due {d}', { d: dt(t.due) }), next: t.late ? T('Call the party and ask for a date') : T('Weigh it when it comes back'), since: t.sentOn, tone: t.late ? 'bad' : '', codes: [t.code] })),
    det: ts.flatMap((t) => [{ d: t.sentOn, t: T('Sent for twisting'), code: TB.tag(t.code), place: t.party, who: 'Balu Shinde', q: `${A.nk(t.sent)} kg`, w: t.dc }].concat(t.back ? [{ d: t.backOn, t: T('Came back from twisting'), code: TB.tag(t.code), place: 'Unit 1', who: 'Balu Shinde', q: `${A.nk(t.back)} kg` }] : [])),
    how: ts.some((t) => t.got) ? [[3, `${A.nk(sum(ts, (t) => t.got) * k)} × (1 − ${C.std('tfo')}%) = ${A.nk(C.weightBack(sum(ts, (t) => t.got) * k, C.std('tfo')))} kg`], [4, `${A.nk(sum(ts, (t) => t.loss) * k)} ÷ ${A.nk(sum(ts, (t) => t.got) * k)} × 100 = ${TB.pct((sum(ts, (t) => t.loss) / sum(ts, (t) => t.got)) * 100, 2)}`]] : [] }, o));

  /* everything made from a yarn lot, or from one twisted lot (o.t), or from one beam (o.b) */
  const forward = (l, o = {}) => {
    const y = l.code, ts = tfoOf(y).filter((t) => !o.t || t.code === o.t), out = [], tKg = sum(ts, (t) => t.sent), whole = !o.t;
    /* yarn store */
    if (whole) {
      const lent = lentOf(l), loose = l.out.filter((x) => /weft|border|warping/.test(x[1])), toLoom = sum(loose, (x) => x[0]), left = storeLeft(l), other = [];
      lent.forEach((x) => { if (x.bal) left.push(L('lent', x.bal, T('Lent to {c}', { c: TB.coName(x.x.to) }), { why: `<a href="#/loans?loan=${x.x.no}">${x.x.no}</a> ${x.late ? T('Late by {n} days. It was due {d}', { n: x.late, d: dt(x.due) }) : T('Lent until {d}', { d: dt(x.due) })}`, next: x.late ? T('Ask for a date, or settle it by invoice') : T('Comes back in the same quality'), since: x.x.on, tone: x.late ? 'bad' : '' })); if (x.back) other.push({ k: 'lentback', q: x.back, t: T('Given back in another lot, {c}', { c: x.x.rets.map((q) => TB.tag(q.lot)).join(' ') }) }); });
      l.out.filter((x) => !loose.includes(x) && !/^lent/.test(x[1])).forEach(([q, w, h]) => other.push({ k: /sold/.test(w) ? 'sold' : /given back/.test(w) ? 'loan' : 'other', q, t: h ? `<a href="#/${h}">${T(w.charAt(0).toUpperCase() + w.slice(1))}</a>` : T(w.charAt(0).toUpperCase() + w.slice(1)) }));
      out.push(S('yarn', T('Yarn store'), 'kg', l.kg, { good: l.tfoKg + toLoom, left, other, inSub: `${TB.n(l.bags)} ${T('bags')} · ${dt(l.date)}`, outSub: [l.tfoKg ? T('to TFO') : '', toLoom ? T('to the looms') : ''].filter(Boolean).join(', '), from: l.date, to: ts.length ? ts.map((t) => t.sentOn).sort((a, b) => day(b) - day(a))[0] : y === W11 ? '27 Nov 2026' : TODAY,
        det: [{ d: l.date, t: T('Received from {p}', { p: l.mill }), code: TB.tag(y), place: l.at, who: l.receiver, q: `${TB.n(l.bags)} × ${A.nk(l.kgBag)} kg`, w: l.bill }].concat(ts.map((t) => ({ d: t.sentOn, t: T('Issued to TFO'), code: TB.tag(t.code), place: t.party, who: 'Balu Shinde', q: `${A.nk(t.sent)} kg` })), loose.map((x) => ({ d: '', t: T('Issued as {w}', { w: T(x[1]) }), place: T('Loom shed'), q: `${A.nk(x[0])} kg` }))),
        how: [[1, `${A.nk(l.kg)} kg × 1,693.6 × ${C.countNe(l.count)} = ${TB.n(C.yarnLength(l.kg, C.countNe(l.count)) / 1000)} km`]] }));
    }
    const groups = G.filter((g) => (g.t ? ts.some((t) => t.code === g.t) : g.y === y && whole) && l.co === 'c1' && (!o.b || g.beams.includes(o.b)));
    if (tKg && !o.b) {
      out.push(tfoStage(ts));
      const bk = ts.filter((t) => t.back), back = sum(bk, (t) => t.back), w = bk.flatMap(twistLeft), warped = back - sum(w, (x) => x.q);
      if (back) out.push(S('tfo', T('Twisted yarn'), 'kg', back, { good: warped, left: w, from: bk.map((t) => t.backOn).sort((a, b) => day(a) - day(b))[0], outSub: warped ? T('to warping') : '', det: bk.map((t) => ({ d: t.backOn, t: T('Into the twisted yarn store'), code: TB.tag(t.code), place: 'Unit 1', who: 'Balu Shinde', q: `${A.nk(t.back)} kg` })), to: warped ? bk.flatMap((t) => beamsOf(t.code)).map((b) => b.date).sort((a, b) => day(b) - day(a))[0] : '' }));
      if (warped > 0.05) {
        const bm = bk.flatMap((t) => beamsOf(t.code)), own = bm.filter((b) => !b.sale && !b.soldTo), n = (a) => sum(a, (b) => b.n);
        out.push(S('warp', TB.STAGES.warp, 'kg', warped, { good: sum(own, (b) => b.kg), loss: sum(bk, (t) => WASTE[t.code] || 0), std: C.std('warp'), limit: C.limit('warp'), outSub: `${T('Beams: {n}', { n: n(own) })} · ${TB.n(sum(own, (b) => b.mtrs))} m`,
          other: (bm.some((b) => b.sale) ? [{ k: 'soldbeam', q: sum(bm.filter((b) => b.sale), (b) => b.kg), t: T('{n} beams sold to {p}', { n: n(bm.filter((b) => b.sale)), p: 'Sahyadri Weaves' }), codes: bm.filter((b) => b.sale).map((b) => b.code) }] : []).concat(bm.filter((b) => b.soldTo).map((b) => ({ k: 'soldbeam', q: b.kg, t: `<a href="#/inter-company?doc=${b.doc}">${T('{n} beams sold to {p}', { n: b.n, p: TB.coName(b.soldTo) })}</a>`, codes: [b.code, b.also] }))),
          unWhy: T('The bags issued to warping weigh more than the beams and the waste'), det: bm.map((b) => ({ d: b.date, t: b.n > 1 ? T('{n} beams warped', { n: b.n }) : T('Beam warped'), code: TB.tag(b.code) + (b.also ? ' ' + TB.tag(b.also) : ''), place: `Unit 2 · ${MC[b.emp]}`, who: b.emp, q: `${A.nk(b.kg)} kg · ${TB.n(b.mtrs)} m`, w: T(b.kind) })), how: [[6, T('Metres are read from the counter of the warping machine')]] }));
      }
    }
    if (!groups.length) {
      const k = whole ? sum(l.out.filter((x) => /weft|border|warping/.test(x[1])), (x) => x[0]) : 0;
      if (k) { const std = C.std('weave'), loss = (k * std) / 100; out.push(S('weave', TB.STAGES.weave, 'kg', k, { est: 1, good: k - loss, loss, std, limit: C.limit('weave'), from: l.date, det: [{ d: '', t: T('Issued to the looms'), place: T('Loom shed'), q: `${A.nk(k)} kg` }], mix: T('The loss is the standard, because it is not weighed for one lot. The rolls of this lot are not linked in this mock.'), how: [[11, `${A.nk(k)} × (1 − ${std}%) = ${A.nk(k - loss)} kg`]] })); }
      return out;
    }
    const W = groups.map((g) => weave(g, o.b)), rolls = groups.flatMap((g) => g.rolls), rkg = sum(rolls, (r) => r.kg), good = sum(W, (w) => w.good), rm = sum(rolls, (r) => r.m);
    out.push(S('weave', TB.STAGES.weave, 'kg', sum(W, (w) => w.kg), { W, good, loss: sum(W, (w) => w.loss), std: C.std('weave'), limit: C.limit('weave'), left: W.flatMap(weaveLeft), inSub: o.b ? TB.esc(o.b) : groups[0].beams ? T('Beams: {n}', { n: sum(ts.flatMap((t) => beamsOf(t.code)).filter((b) => groups.some((g) => g.beams.includes(b.code))), (b) => b.n) }) : T('weft yarn'), outSub: `${TB.n(rm)} m · ${TB.n(sum(rolls, (r) => r.n))} ${T('rolls')}`, metres: rm, from: groups.map((g) => g.on).sort((a, b) => day(a) - day(b))[0], det: groups.flatMap((g) => weaveDet(g)),
      how: [[11, T('{a} kg of this yarn is in {b} kg of rolls. The other {c} kg is yarn of other lots', { a: A.nk(good), b: A.nk(rkg), c: A.nk(rkg - good) })]] }));
    return out.concat(finish(rolls.map((r) => ({ r }))));
  };

  /* one roll, dye lot or bale: its share at every earlier stage, then what happened after it */
  const back = (list, o = {}) => {
    const X = list.map(({ r, f = 1 }) => { const g = G.find((x) => x.t && x.rolls.includes(r)), w = weave(g), warp = (w.draw * r.m * f) / sum(g.rolls, (q) => q.m), all = ((r.yarn || r.kg / (1 - (g.jw ? w.loss / w.draw : g.w / 100))) * f); return { r, f, g, warp, all, rest: all - warp, kg: r.kg * f }; });
    const ts = [...new Set(X.map((x) => x.g.t))].map((t) => { const a = A.tfoLot(t), bk = sum(beamsOf(t), (b) => b.kg), put = a.back - sum(waiting(t), (x) => x.q), q = sum(X.filter((x) => x.g.t === t), (x) => x.warp), inW = (q * put) / bk; return { a, q, inW, waste: ((WASTE[t] || 0) * q) / bk, un: 0, k: inW / a.back, y: a.y }; });
    const sent = sum(ts, (t) => t.a.got * t.k), wl = X.filter((x) => x.r.wl), weft = sum(X, (x) => x.rest), known = wl.length === X.length, ys = [...new Set(ts.map((t) => t.y))], tot = sum(X, (x) => x.all), out = [], lots = ys.concat(known ? [...new Set(wl.map((x) => x.r.wl))] : []);
    const pc = (a, b) => TB.pct((a / b) * 100, 1);
    out.push(S('yarn', T('Yarn store'), 'kg', sent + weft, { good: sent + weft, inSub: lots.map((c) => TB.tag(c)).join(' '), outSub: T('{a} kg to TFO, {b} kg to the loom', { a: A.nk(sent), b: A.nk(weft) }), from: A.lot(ys[0]).date, to: ts[0].a.sentOn, mix: ts.map((t) => T('{a} of the {b} kg of {c} are in this item ({p})', { a: A.nk(t.a.got * t.k), b: TB.n(A.lot(t.y).kg), c: TB.tag(t.y), p: pc(t.a.got * t.k, A.lot(t.y).kg) })).join('<br>') + (known ? '' : `<br>${T('The weft lot is not linked in this mock.')}`),
      det: lots.map((c) => { const l = A.lot(c); return { d: l.date, t: T('Received from {p}', { p: l.mill }), code: TB.tag(c), place: l.at, who: l.receiver, q: `${TB.n(l.kg)} kg`, w: l.bill }; }) }));
    out.push(S('tfo', TB.STAGES.tfo, 'kg', sent, { good: sum(ts, (t) => t.inW), loss: sum(ts, (t) => t.a.loss * t.k), std: C.std('tfo'), limit: Math.max(...ts.map((t) => t.a.rule.limit)), inSub: ts.map((t) => TB.tag(t.a.code)).join(' '), det: tfoStage(ts.map((t) => t.a)).det, from: ts[0].a.sentOn, to: ts[0].a.backOn, how: [[3, `${A.nk(sent)} × (1 − ${C.std('tfo')}%) = ${A.nk(C.weightBack(sent, C.std('tfo')))} kg`]], mix: ts.map((t) => T('The TFO lot {c} was {b} kg. This item has {p} of it', { c: TB.tag(t.a.code), b: TB.n(t.a.sent), p: pc(t.a.got * t.k, t.a.sent) })).join('<br>') }));
    const bs = ts.flatMap((t) => beamsOf(t.a.code)).filter((b) => X.some((x) => x.g.beams.includes(b.code))), first = bs.map((b) => b.date).sort((a, b) => day(a) - day(b))[0];
    out.push(S('tfo', T('Twisted yarn'), 'kg', sum(ts, (t) => t.inW), { good: sum(ts, (t) => t.inW), outSub: T('to warping'), from: ts[0].a.backOn, to: first, det: ts.map((t) => ({ d: t.a.backOn, t: T('Into the twisted yarn store'), code: TB.tag(t.a.code), place: 'Unit 1', who: 'Balu Shinde', q: `${A.nk(t.a.back)} kg` })) }));
    out.push(S('warp', TB.STAGES.warp, 'kg', sum(ts, (t) => t.inW), { good: sum(ts, (t) => t.q), loss: sum(ts, (t) => t.waste), std: C.std('warp'), limit: C.limit('warp'), outSub: bs.map((b) => TB.tag(b.code)).join(' '), det: bs.map((b) => ({ d: b.date, t: b.n > 1 ? T('{n} beams warped', { n: b.n }) : T('Beam warped'), code: TB.tag(b.code), place: `Unit 2 · ${MC[b.emp]}`, who: b.emp, q: `${A.nk(b.kg)} kg · ${TB.n(b.mtrs)} m`, w: T(b.kind) })), unWhy: T('The bags issued to warping weigh more than the beams and the waste'),
      mix: [...new Set(X.map((x) => x.g))].map((g) => { const m = sum(X.filter((x) => x.g === g), (x) => x.r.m * x.f), all = beamsOf(g.t).find((b) => b.code === g.beams[0]).mtrs; return T('{a} of the {b} m on the beams of {l} are in this item', { a: TB.n(m), b: TB.n(all), l: g.loom ? TB.loom(g.loom, { long: true }) : TB.coName('c2') }); }).join('<br>') }));
    const m = sum(X, (x) => x.r.m * x.f), rk = C.recipe(X[0].g.sku).kgm.total;
    out.push(S('weave', TB.STAGES.weave, 'kg', tot, { joins: weft, good: sum(X, (x) => x.kg), loss: tot - sum(X, (x) => x.kg), std: C.std('weave'), limit: C.limit('weave'), inSub: T('{a} kg beams + {b} kg weft', { a: A.nk(sum(ts, (t) => t.q)), b: A.nk(weft) }).replace(known ? /$^/ : / kg weft$/, ' kg'), outSub: `${TB.n(m)} m`, metres: m, det: [...new Set(X.map((x) => x.g))].flatMap((g) => weaveDet(g, (r) => X.some((x) => x.r === r))), from: X.length === 1 && X[0].r.c && TB.ls.ROLLS[X[0].r.c] ? X[0].g.on : '', how: [[11, `${A.nk(tot)} × (1 − ${C.std('weave')}%) ÷ ${TB.n(rk, 3)} = ${TB.n(C.yarnToFabric(tot, C.std('weave'), rk))} m`], [10, `${TB.n(m)} m × ${TB.n(rk, 3)} = ${A.nk(m * rk)} kg`]] }));
    return out.concat(finish(list, Object.assign({ r: 1 }, o)));
  };

  /* ---------- which rolls a code stands for ---------- */
  const R = (c) => G.filter((g) => g.t).flatMap((g) => g.rolls).find((r) => r.c === c), R142 = R('R-NOV26-142'), R139 = R('R-NOV26-139');
  const mix2 = () => T('Bale {b} holds 200 pieces: 180 from {r1} and 20 from {r2}', { b: TB.tag('P-DEC26-0231'), r1: TB.tag('R-NOV26-142'), r2: TB.tag('R-NOV26-139') });
  const inv = (n) => T('{i} was 15 bales, 3,000 pieces. {n} pieces of it are from here', { i: 'INV-1182', n });
  const listOf = (code) => {
    if (/^(P-DEC26-0231|INV-1182)$/.test(code)) { const s = finish([{ r: R139 }]), g = s[s.length - 1].good; return { list: [{ r: R142 }, { r: R139, f: 20 / g }], o: { packMix: mix2(), saleMix: inv(200) } }; }
    if (/^R-/.test(code)) { const r = R(code); return r && { list: [{ r }], o: r === R142 ? { packMix: mix2(), saleMix: inv(180) } : {} }; }
    if (/^D-/.test(code)) { const l = G.filter((g) => g.t).flatMap((g) => g.rolls).filter((r) => r.dye === code).map((r) => ({ r })); return l.length && { list: l, o: code === 'D-NOV26-019' ? { packMix: mix2(), saleMix: inv(180) } : {} }; }
    return null;
  };
  const beamAt = (code) => { for (const t of Object.keys(TFROM)) { const b = beamsOf(t).find((x) => x.code === code || x.also === code); if (b) return Object.assign({ t }, b); } return null; };

  /* any code. Returns { kind, stages } or null when the mock does not hold the chain */
  const calc = (code) => {
    if (/^Y-/.test(code)) { const l = A.lot(code); return l && { kind: 'Y', lots: [{ y: code }], stages: forward(l) }; }
    if (TFROM[code]) return { kind: 'T', lots: [{ y: TFROM[code], part: 'Yarn' }], stages: forward(Object.assign({}, A.lot(TFROM[code]), { co: 'c1' }), { t: code }) };
    const b = /^B-/.test(code) && beamAt(code);
    if (b) {
      const a = A.tfoLot(b.t), put = a.back - sum(waiting(b.t), (x) => x.q), bk = sum(beamsOf(b.t), (x) => x.kg), inW = (b.kg * put) / bk, k = inW / a.back, y = A.lot(a.y), sold = b.sale || b.soldTo, det = [{ d: b.date, t: T('Beam warped'), code: TB.tag(b.code), place: `Unit 2 · ${MC[b.emp]}`, who: b.emp, q: `${A.nk(b.kg)} kg · ${TB.n(b.mtrs)} m`, w: T(b.kind) }];
      const up = [S('yarn', T('Yarn store'), 'kg', a.got * k, { good: a.got * k, inSub: TB.tag(a.y), outSub: T('to TFO'), from: y.date, to: a.sentOn, det: [{ d: y.date, t: T('Received from {p}', { p: y.mill }), code: TB.tag(a.y), place: y.at, who: y.receiver, q: `${TB.n(y.kg)} kg`, w: y.bill }], mix: T('{a} of the {b} kg of {c} are in this item ({p})', { a: A.nk(a.got * k), b: TB.n(y.kg), c: TB.tag(a.y), p: TB.pct((a.got * k * 100) / y.kg) }) }), tfoStage([a], k, { inSub: TB.tag(b.t), left: [], in: a.got * k, mix: T('The TFO lot {c} was {b} kg. This item has {p} of it', { c: TB.tag(b.t), b: TB.n(a.sent), p: TB.pct((a.got * k * 100) / a.sent) }) }),
        S('tfo', T('Twisted yarn'), 'kg', inW, { good: inW, outSub: T('to warping'), from: a.backOn, to: b.date, det: [{ d: a.backOn, t: T('Into the twisted yarn store'), code: TB.tag(b.t), place: 'Unit 1', who: 'Balu Shinde', q: `${A.nk(a.back)} kg` }] }),
        S('warp', TB.STAGES.warp, 'kg', inW, { good: sold ? 0 : b.kg, loss: ((WASTE[b.t] || 0) * b.kg) / bk, other: sold ? [{ k: 'soldbeam', q: b.kg, t: T('Sold to {p}', { p: b.soldTo ? TB.coName(b.soldTo) : 'Sahyadri Weaves' }) }] : [], std: C.std('warp'), limit: C.limit('warp'), outSub: `${TB.n(b.mtrs)} m`, det, unWhy: T('The bags issued to warping weigh more than the beams and the waste') })];
      return { kind: 'B', lots: [{ y: a.y, part: b.kind }], stages: sold ? up : up.concat(forward(Object.assign({}, y, { co: 'c1' }), { t: b.t, b: b.code })) };
    }
    const x = listOf(code); if (!x) return null;
    const ys = [...new Set(x.list.map(({ r }) => TFROM[G.find((g) => g.t && g.rolls.includes(r)).t]))].map((y) => ({ y, part: 'Pile and ground' })), wl = [...new Set(x.list.map(({ r }) => r.wl).filter(Boolean))].map((y) => ({ y, part: 'Weft' }));
    return { kind: code[0], lots: ys.concat(wl), stages: back(x.list, x.o) };
  };
  TB.stageAcct = (code) => calc(String(code || '').toUpperCase());

  /* the summary of a stage account. Pieces become kg by the weight of one cut piece of this batch */
  A.total = (a) => {
    const s = a.stages, get = (k) => s.find((x) => x.st === k), kg = (x, q) => (x.u === 'kg' ? q : (q * x.gpc) / 1000), wv = get('weave'), left = s.flatMap((x) => x.left.map((l) => Object.assign({ s: x, kg: kg(x, l.q) }, l))), loss = sum(s, (x) => kg(x, x.loss)), std = sum(s, (x) => kg(x, x.stdQ)), un = sum(s, (x) => kg(x, x.un));
    /* % lost over all steps so far: each step's own %, one after the other (formula 18). TFO and warping only touch the beam yarn */
    const base = wv && wv.joins ? (wv.in - wv.joins) / wv.in : 1, keep = (f) => s.reduce((t, x) => t * (1 - (f(x) * (/tfo|warp/.test(x.st) ? base : 1)) / 100), 1), done = s.filter((x) => x.done > 0.05);
    return { yarn: s[0].in, metres: wv ? wv.metres || 0 : 0, cut: get('stitch') ? get('stitch').in : 0, packed: get('pack') ? get('pack').good : 0, sent: get('sale') ? get('sale').good : 0, left, leftKg: sum(left.filter((x) => x.s.u === 'kg'), (x) => x.q), leftPcs: sum(left.filter((x) => x.s.u === 'pcs'), (x) => x.q), loss, std, un, pct: (1 - keep((x) => (done.includes(x) ? x.pct : 0))) * 100, pctStd: (1 - keep((x) => (done.includes(x) ? x.std : 0))) * 100, pctLim: (1 - keep((x) => (done.includes(x) ? x.limit : 0))) * 100 };
  };

  /* reasons written by the store keeper or an admin on the screen, kept for this visit */
  A.WROTE = {};
  A.REASONS = ['Order finished, no plan for this count and colour', 'Too little for a beam', 'Kept for an order', 'Waits for a quality test', 'Bought too much', 'Other reason'];
  A.canWrite = () => ['super', 'admin', 'sup'].includes(TB.state.role); // the supervisor of the store stands for the store keeper, who has no screen of his own here

  /* ---------- the account of ONE yarn lot, all in kg ---------- */
  TB.yarnAcct = (code) => {
    const l = A.lot(code); if (!l) return null;
    const st = forward(l), yarn = st.filter((s) => /yarn|tfo|warp|weave/.test(s.st)), wv = st.find((s) => s.st === 'weave'), warp = st.find((s) => s.st === 'warp'), tf = st.find((s) => s.st === 'tfo'), all = yarn.flatMap((s) => s.left), cloth = sum(all.filter((x) => x.k === 'cloth'), (x) => x.q);
    const left = all.filter((x) => x.k !== 'cloth').map((x) => { const w = A.WROTE[`${code}|${x.k}`], d = x.since ? days(x.since) : 0; return Object.assign({}, x, { days: d }, w ? { why: `${T(w.r)}${w.t ? `. <span translate="no">${TB.esc(w.t)}</span>` : ''}`, wrote: w.by } : {}); });
    const gone = [], add = (k, q, t, o) => { if (q > 0.05) gone.push(Object.assign({ k, q, t }, o)); };
    if (wv) add('woven', wv.good + cloth, T('Woven into fabric'), { sub: cloth > 0.05 ? T('{a} kg in rolls, {b} kg in cloth still on the looms', { a: A.nk(wv.good), b: A.nk(cloth) }) : '' });
    [[tf, 'tfo', 'Loss at TFO'], [warp, 'warp', 'Waste at warping'], [wv, 'weave', 'Waste at weaving']].forEach(([s, k, t]) => { if (s) add(k, s.loss, T(t), { pct: s.pct, std: s.std, limit: s.limit, tone: s.tone, loss: 1, over: s.loss - s.stdQ, est: s.est }); });
    yarn.flatMap((s) => s.other).forEach((x) => add(x.k, x.q, x.t, { codes: x.codes }));
    const un = r2(sum(yarn, (s) => s.un)), unAt = yarn.filter((s) => s.un).map((s) => s), L0 = sum(left, (x) => x.q), G0 = sum(gone, (x) => x.q), res = { code, lot: l, recv: l.kg, left, leftKg: L0, gone, goneKg: G0, un, tol: A.TOL(l.kg), unWhy: unAt.length ? unAt[0].unWhy || '' : '', unAt: unAt.length ? unAt[0].name : '', bad: Math.abs(un) > A.TOL(l.kg), stages: st, diff: r2(l.kg - L0 - G0 - un) };
    /* used more or less than it should: rolls made x yarn of this lot in one piece (formula 19, with the losses up to the loom) */
    if (wv && wv.W) {
      let should = 0, act = 0, pcs = 0; const k0 = (k) => (1 - C.std(k) / 100), through = sum(wv.W, (w) => w.draw), warpIn = warp ? warp.done : 0;
      wv.W.forEach((w) => w.g.rolls.forEach((r) => { const sku = r.sku || w.g.sku, m = C.recipe(sku).kgm, p = w.g.part || ['pile', 'ground']; pcs += r.pcs; should += (r.m * sum(p, (k) => m[k])) / (k0('weave') * (w.g.t ? k0('warp') * k0('tfo') : 1)); }));
      const wl = warp ? (warp.loss * through) / (warp.done - warp.loss - warp.un) : 0, fl = tf ? (tf.loss * (through + wl)) / tf.good : 0; act = through + wl + fl;
      const steps = [[T('TFO'), tf ? fl - (act * C.std('tfo')) / 100 : null], [T('Warping'), warp ? wl - ((through + wl) * C.std('warp')) / 100 : null], [T('Weaving'), wv.loss - wv.stdQ * (through / wv.done)]].filter((x) => x[1] != null).map(([t, q]) => ({ t, q }));
      steps.push({ t: T('Yarn in the cloth against the recipe'), q: act - should - sum(steps, (x) => x.q) }); void warpIn;
      res.should = { pcs, g: (should * 1000) / pcs, should, act, diff: act - should, pct: C.variance(act, should), steps, main: steps.slice().sort((a, b) => Math.abs(b.q) - Math.abs(a.q))[0] };
    }
    /* what to do with it */
    const big = left.slice().sort((a, b) => b.q - a.q)[0], free = left.filter((x) => /^(store|open|twist)/.test(x.k)), fq = sum(free, (x) => x.q), tw = free.length && free.every((x) => /^twist/.test(x.k)), sku = { '20s': B45, '30s': 'JT-3060-500', '10s': B45 }[(/^\d+s/.exec(l.count) || [''])[0]], prod = sku && DB.products.find((p) => p.sku === sku), pc = sku ? C.lotTowels(sku, l.count, fq, tw) : NaN;
    const name = prod ? `${TB.esc(T(prod.name))} ${prod.size.replace(' in', '')} · ${TB.wtText(prod)}` : '', can = pc > 0 ? T('It can make about {n} towels: {p}', { n: TB.n(pc), p: name }) + '. ' + (/OE/.test(l.count) ? T('Only its weft part is counted.') : T('Only its pile and ground part is counted.')) : '';
    const older = P.lots({ all: true }).concat(OLD).some((x) => x.co === l.co && x.count === l.count && day(x.date) < day(l.date) && x.code !== code && (x.bal > 0 || tfoOf(x.code).some((t) => t.left || waiting(t.code).length)) && !P.onHold(x.code));
    res.advice = [].concat(res.bad ? [['bad', T('Count first'), T('Weigh the bags and the beams of this lot again. {q} kg has no paper.', { q: A.nk(un) })]] : [],
      left.some((x) => x.k === 'hold') ? [['bad', T('Return'), T('Do not issue it. Send it back to the mill with the claim papers.')]] : [],
      left.some((x) => x.tone === 'bad' && x.k === 'tfo') ? [['warn', T('Get it back'), T('Ask the TFO party for the rest before you send new yarn.')]] : [],
      fq > 0.05 ? [[older ? '' : 'ok', older ? T('Use later') : T('Use first'), (older ? T('An older lot of this count is still here.') : T('It is the oldest lot of this count that is left.')) + (can ? ' ' + can : ' ' + T('No towel recipe uses this count. Use it on jobwork, lend it or sell it.'))]] : [],
      left.some((x) => !x.why) ? [['warn', T('Sell or lend'), T('It has not moved for more than 30 days. Plan it, or offer it to a buyer or to our other companies.')]] : [],
      !fq && big && !left.some((x) => /hold|tfo/.test(x.k)) ? [['ok', T('Nothing to do'), T('What is left is on the looms or at an own company and is used up by itself.')]] : [], !left.length ? [['ok', T('Finished'), T('Nothing is left of this lot.')]] : []);
    return res;
  };
  A.src = (code) => { /* for the journey: the mill lot behind a code that is not in the list of the trace screen */
    const a = !/^Y-/.test(code) && calc(code); if (!a) return null;
    const y = a.lots[0].y, t = TFROM[code] ? A.tfoLot(code) : null, b = /^B-/.test(code) && beamAt(code), r = /^R-/.test(code) && R(code), d = /^D-/.test(code) && A.dyeLot(code), g = r && G.find((x) => x.t && x.rolls.includes(r));
    return t ? { lot: y, via: [], by: 'c1', t: T('Sent for twisting to {p}', { p: t.party }), st: 'tfo', when: t.sentOn } : b ? { lot: y, via: [b.t], by: 'c1', t: T('Beam warped'), st: 'warp', when: b.date } : r ? { lot: y, via: [g.t].concat(g.beams), by: 'c1', t: T('Roll taken off the loom'), st: 'roll', when: r.d } : { lot: y, via: [], by: 'c1', t: T('Sent to dyeing at {p}', { p: d.party }), st: 'dye', when: d.sentOn };
  };
  A.lots = OLD;
})(typeof window !== 'undefined' ? window : globalThis);
