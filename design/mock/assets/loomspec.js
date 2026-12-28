/* Loom allocation and running spec: data, helpers and styles shared by Loom allocation, Loom spec control, Loom floor,
   Weaving entry, Targets, Performance and Employees. Loads after data.js, app.js and calc.js.
   Metres, pieces, weight and GSM come from TB.calc. Nothing is saved: a change lives until the page is closed. */
(function () {
  const TB = window.TB, db = window.DB, C = TB.calc, S = TB.STANDARDS;
  const L = (TB.ls = {}), sum = (a, f) => a.reduce((s, x) => s + f(x), 0), r2 = (x) => Math.round(x * 100) / 100;
  L.sum = sum;

  /* ---------- companies, units, filters ---------- */
  L.co = (id) => (db.companies || []).find((c) => c.id === id) || { id, name: { c1: 'Yemul Industries', c2: 'Yemul Udyog', c3: 'Madhavi Udyog' }[id] || id };
  L.unit = (id) => db.units.find((u) => u.id === id) || {};
  L.uName = (id) => (L.unit(id).name || '').split(' · ')[1] || '';
  L.WEAVE = ['u1', 'u4', 'u5'];
  L.SUP = { u1: { A: ['Prakash Yemul', 'E-011'], B: ['Ganesh Kamble', 'E-012'] }, u4: { A: ['Ramdas Phadke', 'E-024'], B: ['Ramdas Phadke', 'E-024'] }, u5: { A: ['Shailesh Nandal', 'E-026'], B: ['Shailesh Nandal', 'E-026'] } };
  /* weaving units left after the company and unit filters of the top bar */
  L.units = (state) => L.WEAVE.filter((u) => (typeof TB.coShow !== 'function' || TB.coShow(L.unit(u).co)) && (!state || !state.unit || state.unit === 'all' || state.unit === u));
  L.loom = (no) => db.looms[Number(no) - 1];
  L.empty = (why) => `<section class="card"><div class="empty"><b>No looms here</b><br>${why || 'Looms are in Unit 1 (Yemul Industries), Unit 4 (Yemul Udyog) and Unit 5 (Madhavi Udyog). Pick one of these, or All units, in the top bar.'}</div></section>`;
  L.money = () => TB.state.role === 'super' || TB.state.role === 'admin';
  L.me = (u) => ({ super: 'Shrikant', admin: 'Meera Kulkarni' }[TB.state.role] || L.SUP[u || 'u1'].A[0]);
  L.type = (l) => db.loomTypes[l.type];
  /* loom types that can weave a product. A jacquard powerloom also weaves plain and dobby towels */
  L.CAN = { 'BT-3060-450': ['JP', 'DR'], 'BT-2754-400': ['JP', 'DR'], 'JT-3060-500': ['JP', 'JR'], 'JT-3060-500P': ['JP', 'JR'], 'HT-1624-450': ['JP', 'DR'], 'FT-1212-400': ['JP', 'DR'], 'NP-1421-300': ['JP'], 'KHT-LOTUS': ['JP', 'JR'] };
  L.product = (sku) => db.products.find((p) => p.sku === sku);
  L.pName = (l) => { const p = L.product(l.sku); return `${p.name.replace('Party design towel', 'Party towel')} ${p.size.replace(' in', '')} · ${l.design}`; };
  L.ppi = (sku) => (TB.RECIPES[sku] ? TB.RECIPES[sku].ppi : 40); /* napkin: no recipe yet, 40 picks taken from the loom */

  /* ---------- metres of one loom ---------- */
  L.metres = (no, eff, hours) => { const l = L.loom(no); return C.loomMetres(l.rpm, hours || C.shiftHours(l.unit), eff, L.ppi(l.sku)); };
  /* towels side by side on a running loom: the recipe standard of its loom type, unless an approved change order says otherwise */
  L.ACROSS = {};
  L.across = (no) => L.ACROSS[no] || C.acrossFor(L.loom(no).sku, L.loom(no).type);
  L.rec = (no, across) => C.recipe(L.loom(no).sku, { across: across || L.across(no) });
  L.pcs = (no, m) => { const l = L.loom(no), r = L.rec(no), p = r ? r.pieceM : 21 * C.M_IN + 0.01; return Math.floor(m / p + 1e-9) * (r ? r.across : 1); };
  L.kg = (no, m) => { const l = L.loom(no), r = L.rec(no); return r ? m * r.kgm.total : (L.pcs(no, m) * L.product(l.sku).wt) / 1000; };

  /* ---------- how many looms for one weaver ----------
     def = normal number, max = a warning comes above it, pts = efficiency points lost on every loom for each loom above the normal number */
  L.RULES = [
    { k: 'plain', t: 'Jacquard powerloom', d: 'Plain and dobby towels', type: 'JP', def: 2, max: 4, pts: 3, base: 'BT-3060-450' },
    { k: 'jac', t: 'Jacquard powerloom', d: 'Jacquard designs', type: 'JP', def: 2, max: 3, pts: 5, base: 'JT-3060-500' },
    { k: 'dr', t: 'Dobby rapier', d: 'All dobby towels', type: 'DR', def: 2, max: 4, pts: 2, base: 'BT-3060-450' },
    { k: 'jr', t: 'Jacquard rapier', d: 'Jacquard designs', type: 'JR', def: 2, max: 3, pts: 4, base: 'JT-3060-500P' },
    { k: 'hard', t: 'Any jacquard loom', d: 'Difficult design (Temple border)', type: 'JR', def: 1, max: 1, pts: 10, base: 'JT-3060-500P' },
    { k: 'pp', t: 'Plain powerloom', d: 'No jacquard. None in the group today', type: 'PP', def: 4, max: 6, pts: 2 },
  ];
  L.HARD = ['Temple border'];
  L.ruleOf = (no) => { const l = L.loom(no), k = L.HARD.includes(l.design) ? 'hard' : l.type === 'DR' ? 'dr' : l.type === 'JR' ? 'jr' : /^(JT|KHT)/.test(l.sku) ? 'jac' : 'plain'; return L.RULES.find((r) => r.k === k); };
  L.TRAINEES = { 'Akash Waghmare': 'Imran Shaikh' };
  /* set for one person, any shift: beats the rule of the loom type */
  L.over = { 'Imran Shaikh': { n: 3, why: 'Takes loom 26 when the trainee is away' } };
  /* load of one weaver: the hardest loom decides the limit, extra looms cost efficiency on all of them */
  L.load = (w, nos, hours) => {
    const n = nos.length, rs = nos.map(L.ruleOf), tr = !!L.TRAINEES[w], ov = L.over[w];
    const def = n ? Math.min(...rs.map((r) => r.def)) : 0, max = tr ? 1 : ov ? ov.n : n ? Math.min(...rs.map((r) => r.max)) : 0, pts = n ? Math.max(...rs.map((r) => r.pts)) : 0;
    const eff = !n ? 0 : tr ? 70 : S.loom.JP.eff - Math.max(0, n - def) * pts;
    return { n, def, max, eff, m: sum(nos, (no) => L.metres(no, eff, hours)), tone: n > max ? 'bad' : n > def ? 'warn' : 'ok', why: tr ? 'trainee' : ov ? 'set for him' : '' };
  };

  /* ---------- rosters. A = today's plan for shift A, B = plan for shift B ---------- */
  const seq = (a, b) => Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i);
  L.nos = seq;
  L.PLAN = {
    A: [['Shabbir Nadaf', seq(1, 2)], ['Basavraj Koli', seq(3, 4)], ['Ramesh Pawar', seq(5, 6)], ['Mallesh Guntuk', seq(7, 8)], ['Ambadas Yele', seq(9, 10)], ['Mahesh Vanga', seq(11, 12)], ['Sidram Gajul', seq(13, 14)], ['Nagnath Birajdar', seq(15, 16)], ['Irfan Pathan', seq(17, 18)], ['Raju Dhotre', seq(19, 20)],
      ['Laxman Mane', seq(21, 22)], ['Asha Dornal', seq(23, 25)], ['Akash Waghmare', [26]], ['Imran Shaikh', seq(27, 28)], ['Tukaram Chavan', seq(29, 32)], ['Kavita Sapar', seq(33, 34)], ['Srinivas Madur', seq(35, 36)], ['Yallappa Kasbe', seq(37, 38)], ['Nilesh Shinde', seq(39, 40)],
      ['Narsing Bet', seq(41, 42)], ['Devidas Kolhe', seq(43, 44)], ['Sunil Ghodke', seq(45, 46)], ['Pandurang Bhise', seq(47, 48)], ['Arjun Sutar', [49, 50, 52]], ['Vishal Takle', [51]]],
    B: [['Hanumant Jadhav', seq(1, 2)], ['Ravi Chilveri', seq(3, 4)], ['Siddharam Patil', seq(5, 6)], ['Mohsin Tamboli', seq(7, 8)], ['Lakshmi Bolli', seq(9, 10)], ['Yunus Bagali', seq(11, 12)], ['Vitthal Sarvade', seq(13, 14)], ['Amol Phule', seq(15, 16)], ['Satish Nimbal', seq(17, 18)], ['Revan Hiremath', seq(19, 20)],
      ['Bharat Londhe', seq(21, 23)], ['Kishor Ubale', seq(24, 25)], ['Rafiq Bagwan', seq(26, 28)], ['Anand Gaddam', seq(29, 32)], ['Chetan Survase', seq(33, 34)], ['Mahadev Thombre', seq(35, 37)], ['Ganpat Yemul', seq(38, 40)],
      ['Santosh Lokhande', seq(41, 42)], ['Kiran Zade', seq(43, 45)], ['Firoz Mujawar', seq(46, 48)], ['Umesh Tonpe', seq(49, 50)], ['Dilip Raut', seq(51, 52)]],
  };
  L.RELIEVERS = { u1: ['Gopal Rathod'], u4: [], u5: [] };
  L.ABSENT = {
    A: [{ w: 'Laxman Mane', u: 'u1', nos: [21, 22], why: 'Weekly off', done: 'Reliever Gopal Rathod has both looms' },
      { w: 'Kavita Sapar', u: 'u1', nos: [33, 34], why: 'Went home sick at 08:10', done: 'Loom 34 to Srinivas Madur. Loom 33 is waiting' },
      { w: 'Pandurang Bhise', u: 'u4', nos: [47, 48], why: 'Absent, no message', done: 'Spread: 47 to Devidas Kolhe, 48 to Sunil Ghodke' }],
    B: [], C: [],
  };
  L.PLAN.C = []; /* used only when the shift setup has a third shift */
  L.unitOf = (w) => { for (const s of ['A', 'B', 'C']) { const r = L.PLAN[s].find((x) => x[0] === w); if (r) return L.loom(r[1][0]).unit; } return Object.keys(L.RELIEVERS).find((u) => L.RELIEVERS[u].includes(w)) || 'u1'; };
  /* board of today: loom number -> weaver, '' = nobody. Shift A as it stands at 12:10, shift B as planned */
  L.fresh = (s) => { const o = {}; if (s !== 'A') L.PLAN[s].forEach(([w, nos]) => nos.forEach((n) => { o[n] = w; })); else db.looms.forEach((l) => { o[l.no] = l.status === 'emp' ? '' : l.weaver; }); return o; };
  L.board = { A: L.fresh('A'), B: L.fresh('B'), C: {} };
  /* shift letters the units shown have in the setup */
  L.keys = (units) => [...new Set((units || L.WEAVE).flatMap((u) => C.shiftSet(u).list.map((x) => x.k)))].filter((k) => L.board[k]);
  L.hasShift = (u, k) => C.shiftSet(u).list.some((x) => x.k === k);
  L.has = (s, w) => db.looms.filter((l) => L.board[s][l.no] === w).map((l) => l.no);
  L.weavers = (s, u) => { const abs = L.ABSENT[s].map((a) => a.w); return L.PLAN[s].map((x) => x[0]).concat(s === 'A' ? L.RELIEVERS[u] || [] : s === 'C' && u === 'u1' ? ['Salim Attar'] : []).filter((w) => !abs.includes(w) && L.unitOf(w) === u); };
  L.CREW = {
    u1: { A: [['Jobber', 'Dattatray Gaikwad', [1, 20]], ['Jobber', 'Suresh Adep', [21, 40]], ['Knotter', 'Nagesh Konda', [1, 40]], ['Helper', 'Ashok Pol', [1, 14]], ['Helper', 'Sanjay Kore', [15, 28]], ['Helper', 'Maruti Ganje', [29, 40]]],
      B: [['Jobber', 'Raghu Vadnal', [1, 20]], ['Jobber', 'Iqbal Sayyad', [21, 40]], ['Knotter', 'Prabhu Naik', [1, 40]], ['Helper', 'Dilawar Attar', [1, 20]], ['Helper', 'Nitin Salgar', [21, 40]]] },
    u4: { A: [['Jobber', 'Maruti Halle', [41, 48]], ['Helper', 'Suraj Kendre', [41, 48]]], B: [['On call', 'Maruti Halle', [41, 48]]] },
    u5: { A: [['Jobber', 'Stephen Dsouza', [49, 52]]], B: [['On call', 'Stephen Dsouza', [49, 52]]] },
  };

  L.WEAVE.forEach((u) => { L.CREW[u].C = []; L.SUP[u].C = L.SUP[u].B; });

  /* ---------- pay: a rate per metre worked out from the picks, and a factor for the number of looms ---------- */
  L.PAY = { pick: { JP: 0.26, DR: 0.17, JR: 0.2 }, by: { 1: 1.6, 2: 1, 3: 0.85, 4: 0.72, 5: 0.62, 6: 0.55 } };
  L.rate = (no, n) => { const l = L.loom(no); return r2(L.PAY.pick[l.type] * L.ppi(l.sku) * L.PAY.by[Math.min(6, Math.max(1, n))]); };

  /* ---------- the month of the weavers shown on Performance, Employees and Targets ----------
     metres = loom output at the efficiency he reached, on his own looms, for the shifts he came */
  L.WV = [
    { n: 'Imran Shaikh', id: 'E-104', s: 'A', nos: [27, 28], days: 25.5, eff: 86.2, q: 0.6, adv: 3000, tr: [96, 97, 98, 100, 101, 101] },
    { n: 'Ramesh Pawar', id: 'E-107', s: 'A', nos: [5, 6], days: 24.5, eff: 83.1, q: 1.1, adv: 2000, tr: [94, 95, 95, 97, 97, 98] },
    { n: 'Lakshmi Bolli', id: 'E-112', s: 'B', nos: [9, 10], days: 25, eff: 81.0, q: 0.9, adv: 1500, tr: [95, 94, 96, 94, 96, 95] },
    { n: 'Sidram Gajul', id: 'E-118', s: 'A', nos: [13, 14], days: 23.5, eff: 82.4, q: 1.4, adv: 0, tr: [93, 95, 94, 96, 97, 97] },
    { n: 'Asha Dornal', id: 'E-122', s: 'A', nos: [23, 24, 25], days: 25.5, eff: 80.6, q: 1.2, tr: [95, 96, 96, 97, 98, 98] },
    { n: 'Tukaram Chavan', id: 'E-126', s: 'A', nos: [29, 30, 31, 32], days: 24, eff: 76.8, q: 1.9, tr: [99, 98, 98, 97, 96, 97] },
    { n: 'Narsing Bet', id: 'E-141', s: 'A', nos: [41, 42], days: 24.5, eff: 74.2, q: 2.3, adv: 0, tr: [90, 91, 88, 89, 87, 87] },
    { n: 'Arjun Sutar', id: 'E-151', s: 'A', nos: [49, 50, 52], days: 25, eff: 82.6, q: 0.8, tr: [97, 98, 99, 100, 101, 102] },
    { n: 'Vishal Takle', id: 'E-153', s: 'A', nos: [51], days: 26, eff: 84.1, q: 0.7, adv: 0, tr: [96, 97, 97, 98, 98, 99] },
  ].map((w) => {
    const std = L.load(w.n === 'Imran Shaikh' ? '' : w.n, w.nos), m = Math.round(sum(w.nos, (no) => L.metres(no, w.eff)) * w.days), rate = L.rate(w.nos[0], w.nos.length);
    return Object.assign(w, { m, rate, earn: Math.round(m * rate), att: Math.round((w.days / 26) * 100), exp: std.eff, tm: Math.round((w.eff / std.eff) * 100), perLoom: m / (w.days * w.nos.length), tgLoom: std.m / w.nos.length, unit: L.loom(w.nos[0]).unit, type: L.loom(w.nos[0]).type });
  });
  L.wv = (n) => L.WV.find((w) => w.n === n);

  /* ---------- shift sheet, 26 Dec, shift A, as it stands at 12:10 ----------
     Same clock as the loom floor: 310 minutes have passed and the metres are the metres of the loom board.
     lost = the six reasons in notebook order. two = a loom shared by two weavers: [weaver, from, to, running minutes] */
  L.NOW = { date: '26 Dec', iso: C.TODAY, t: '12:10', min: 310, shift: 'A' };
  const LOST = { 6: [0, 310, 0, 0, 0, 0], 13: [22, 0, 48, 0, 0, 0], 17: [0, 310, 0, 0, 0, 0], 22: [22, 0, 0, 0, 35, 0], 29: [0, 0, 310, 0, 0, 0], 30: [22, 14, 0, 0, 0, 0], 33: [0, 0, 0, 240, 0, 0], 38: [22, 0, 20, 0, 0, 0], 41: [22, 0, 0, 0, 0, 55] };
  const REM = { 6: 'Shuttle box, spare part awaited', 13: 'New beam B-DEC26-111 going on', 17: 'Jacquard hook, jobber on it', 22: 'Broken ends, knotting now', 28: 'Roll R-DEC26-389 doffed 12:05', 29: 'No beam. B-DEC26-119 on warping', 30: 'Stopped again after tea?', 33: 'Nobody since 08:10', 34: 'Two weavers, see the split', 38: 'Beam change going on', 41: 'Take-up roller, waiting for jobber', 42: 'Roll R-DEC26-390 doffed 11:40', 44: 'Heavy pieces, spec checked' };
  const TWO = { 34: [['Kavita Sapar', '07:00', '08:10', 60], ['Srinivas Madur', '08:10', '12:10', 0]] };
  L.sheet = (no) => {
    const l = L.loom(no), T = L.NOW.min; let lost = LOST[no], run;
    if (lost) run = no === 30 ? 254 : T - sum(lost, (x) => x);
    else { run = Math.round((T * l.eff) / 100); const left = T - run - 22, a = no % 3 === 2 ? 0 : 2 * Math.floor(left / 4); lost = [22, no % 3 === 1 ? a : 0, 0, 0, left - a, no % 3 === 0 ? a : 0]; }
    const exp = C.loomMetres(l.rpm, run / 60, 100, L.ppi(l.sku)), m = l.mtrs, two = TWO[no];
    let split = null;
    if (two) { let rest = m, rr = run; split = two.map((t, i) => { const z = i === two.length - 1, x = z ? rest : Math.round((m * t[3]) / run), q = z ? rr : t[3]; rest -= x; rr -= q; return { w: t[0], from: t[1], to: t[2], run: q, m: x }; }); }
    return { no, l, run, lost, tot: run + sum(lost, (x) => x), exp, m, pcs: L.pcs(no, m), across: L.across(no), rem: REM[no] || '', split, w: two ? two[1][0] : l.weaver };
  };
  /* metres of one weaver in this shift, shared looms counted for his part only */
  L.today = (w) => sum(db.looms, (l) => { const s = L.sheet(l.no); return s.split ? sum(s.split.filter((x) => x.w === w), (x) => x.m) : l.weaver === w ? s.m : 0; });

  /* ---------- a roll is doffed after several shifts ----------
     hero roll: beam on the loom 23 Nov 16:20, three shifts a day for the Coastal Linen order, doffed 26 Nov shift A. 9 shifts, 284 m */
  const roll = (code, no, rows) => { const e = rows.map(([d, s, w, run]) => ({ d, s, w, run, m: Math.round(C.loomMetres(L.loom(no).rpm, run / 60, 100, 47)) })); return { code, no, e, m: sum(e, (x) => x.m), run: sum(e, (x) => x.run) }; };
  const IS = 'Imran Shaikh', RB = 'Rafiq Bagwan', SA = 'Salim Attar';
  L.ROLLS = {
    'R-NOV26-142': roll('R-NOV26-142', 27, [['23 Nov', 'B', RB, 333], ['23 Nov', 'C', SA, 395], ['24 Nov', 'A', IS, 407], ['24 Nov', 'B', RB, 382], ['24 Nov', 'C', SA, 395], ['25 Nov', 'A', IS, 407], ['25 Nov', 'B', RB, 395], ['25 Nov', 'C', SA, 382], ['26 Nov', 'A', IS, 403]]),
    'R-DEC26-389': roll('R-DEC26-389', 28, [['22 Dec', 'A', IS, 145], ['22 Dec', 'B', RB, 398], ['23 Dec', 'A', IS, 414], ['23 Dec', 'B', RB, 402], ['24 Dec', 'A', IS, 410], ['24 Dec', 'B', RB, 396], ['25 Dec', 'A', IS, 418], ['25 Dec', 'B', RB, 400], ['26 Dec', 'A', IS, L.sheet(28).run]]),
    'R-DEC26-390': roll('R-DEC26-390', 42, [['23 Dec', 'B', 'Santosh Lokhande', 150], ['24 Dec', 'A', 'Narsing Bet', 372], ['24 Dec', 'B', 'Santosh Lokhande', 405], ['25 Dec', 'A', 'Narsing Bet', 380], ['25 Dec', 'B', 'Santosh Lokhande', 410], ['26 Dec', 'A', 'Narsing Bet', L.sheet(42).run]]),
  };
  [['R-DEC26-389', 28], ['R-DEC26-390', 42]].forEach(([c, no]) => { const r = L.ROLLS[c]; r.e[r.e.length - 1].m = L.sheet(no).m; r.m = sum(r.e, (x) => x.m); });
  L.rollTable = (code) => { const R = L.ROLLS[code]; let acc = 0; return TB.table({ dense: true, cols: [{ k: 'd', t: 'Day and shift', nowrap: true, f: (v, r) => `<b>${v}</b> · ${r.s}` }, { k: 'w', t: 'Weaver', nowrap: true }, { k: 'run', t: 'Ran, min', num: true }, { k: 'm', t: 'Metres', num: true, f: (v) => `<b>${v}</b>` }, { k: 'acc', t: 'On the roll', num: true, f: (v, r) => { acc += r.m; return acc + ' m'; } }], rows: R.e, foot: { d: R.e.length + ' shifts', run: TB.n(R.run), m: R.m, acc: R.m + ' m' } }); };

  /* ======================= production totals: the one source =======================
     Built loom by loom, day by day, shift by shift, by formula 12: RPM × running minutes ÷ (picks × 39.37), then kg and pieces with the towels across.
     Every cell is a whole number, so companies, units, shifts and days always add up to the total.
     Efficiency: weavers of the list above keep their own, the other loom-shifts are set so that the unit reaches the efficiency below.
     26 December counts as a full day at the expected output. What is really woven today is in L.day(). */
  L.PER = {
    dec: { t: 'December so far', y: 2026, m: 12, to: 26, mt: 'Dec', eff: { u1: 80.4, u4: 85.2, u5: 83.8 } },
    nov: { t: 'November', y: 2026, m: 11, to: 30, mt: 'Nov', eff: { u1: 81.1, u4: 85.9, u5: 84.5 } },
  };
  /* a third shift run for one order only, on top of the shift setup */
  L.EXTRA = [{ nos: [27], from: '2026-11-23', to: '2026-11-25', why: 'Coastal Linen order' }, { nos: [35, 36, 37, 38], from: '2026-12-12', to: '2026-12-19', why: 'Kaveri Home Textiles jobwork' }];
  const perM = (no, now) => { const r = now ? L.rec(no) : C.recipe(L.loom(no).sku, { type: L.loom(no).type }), l = L.loom(no); if (r) return { kg: r.kgm.total, pcs: r.across / r.pieceM }; const p = 1 / (21 * C.M_IN + 0.01); return { kg: (p * L.product(l.sku).wt) / 1000, pcs: p }; };
  const rnd2 = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  const perKey = (p) => (/^nov|2026-11/i.test(p || '') ? 'nov' : 'dec');
  let cache = {}, cacheV = '';
  L.cells = (period) => {
    const key = perKey(period), v = C.ver + '|' + JSON.stringify(L.ACROSS); if (v !== cacheV) { cache = {}; cacheV = v; } if (cache[key]) return cache[key];
    const P = L.PER[key], out = [];
    L.WEAVE.forEach((u) => {
      const cs = [];
      for (let d = 1; d <= P.to; d++) {
        const iso = `${P.y}-${String(P.m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; if (!C.unitRuns(u, iso)) continue; const sun = new Date(iso + 'T12:00:00').getDay() === 0; /* more people off on a Sunday */
        db.looms.filter((l) => l.unit === u).forEach((l) => {
          const sh = C.shiftSet(u, iso).list.map((x) => ({ k: x.k, min: C.shiftMin(x) }));
          if (sh.length < 3 && L.EXTRA.some((x) => x.nos.includes(l.no) && iso >= x.from && iso <= x.to)) sh.push({ k: 'C', min: C.shiftHours(u, 'A', iso) * 60 });
          sh.forEach((x, i) => { const w = L.WV.find((z) => z.s === x.k && z.nos.includes(l.no)), own = w ? w.eff + (key === 'nov' ? 0.7 : 0) : 0; cs.push({ iso, d, u, co: l.co, no: l.no, k: x.k, avail: x.min, fix: own, dev: (sun ? -11 : rnd2(d, P.m) * 2.5) + rnd2(l.no, d * 3 + i) * 4 + (((l.no * 7) % 9) - 4) * 0.5 }); });
        });
      }
      const free = cs.filter((x) => !x.fix), all = sum(cs, (x) => x.avail), base = free.length ? (P.eff[u] * all - sum(cs, (x) => x.fix * x.avail) - sum(free, (x) => x.dev * x.avail)) / sum(free, (x) => x.avail) : 0;
      const acc = {};
      cs.forEach((x) => {
        const l = L.loom(x.no), e = x.fix || base + x.dev, f = perM(x.no, x.iso === C.TODAY), a = acc[x.no + x.k] || (acc[x.no + x.k] = { m: 0, k: 0, p: 0, M: 0, K: 0, P: 0 }), dm = C.loomMetres(l.rpm, x.avail / 60, e, L.ppi(l.sku));
        x.run = (x.avail * e) / 100; a.m += dm; a.k += dm * f.kg; a.p += dm * f.pcs; /* a change of towels across counts from today, old days keep theirs */
        const M = Math.round(a.m), K = Math.round(a.k), Q = Math.round(a.p); x.m = M - a.M; x.kg = K - a.K; x.pcs = Q - a.P; a.M = M; a.K = K; a.P = Q; out.push(x);
      });
    });
    return (cache[key] = out);
  };
  const pickC = (cs, o = {}) => cs.filter((x) => (!o.co || o.co === 'all' || x.co === o.co) && (!o.unit || o.unit === 'all' || x.u === o.unit) && (!o.shift || x.k === o.shift));
  const add = (cs) => { const av = sum(cs, (x) => x.avail); return { m: sum(cs, (x) => x.m), kg: sum(cs, (x) => x.kg), pcs: sum(cs, (x) => x.pcs), eff: av ? (sum(cs, (x) => x.run) / av) * 100 : 0, days: new Set(cs.map((x) => x.iso)).size, looms: new Set(cs.map((x) => x.no)).size, loomShifts: cs.length, hours: av / 60 }; };
  /* L.month('dec' or 'nov', { co, unit, shift }): m, kg, pcs, eff, days = working days, looms = looms that ran, loomShifts, hours = loom hours available */
  L.month = (period, o) => { const k = perKey(period); return Object.assign({ period: L.PER[k].t }, add(pickC(L.cells(k), o))); };
  /* one entry per working day, for charts. The last one of December is today at the expected output */
  L.daily = (period, o) => { const k = perKey(period), cs = pickC(L.cells(k), o); return [...new Set(cs.map((x) => x.iso))].sort().map((iso) => Object.assign({ iso, date: Number(iso.slice(8)) + ' ' + L.PER[k].mt, today: iso === C.TODAY }, add(cs.filter((x) => x.iso === iso)))); };
  /* L.day('26 Dec', { co, unit, shift }): today = the loom board at 12:10. plan = what the allocation expects for the full shifts. Another date comes from the month */
  L.day = (date, o = {}) => {
    const t = String(date || L.NOW.date), iso = /^\d{4}-/.test(t) ? t : `2026-${/nov/i.test(t) ? 11 : 12}-${String(parseInt(t, 10)).padStart(2, '0')}`;
    if (iso !== C.TODAY) return Object.assign({ date: iso, done: true }, add(pickC(L.cells(iso), o).filter((x) => x.iso === iso)));
    let kg = 0, KG = 0; const cs = db.looms.map((l) => { const s = L.sheet(l.no); kg += L.kg(l.no, s.m); const q = Math.round(kg) - KG; KG += q; return { iso, no: l.no, u: l.unit, co: l.co, k: L.NOW.shift, avail: L.NOW.min, run: s.run, m: s.m, kg: q, pcs: s.pcs, on: l.status === 'run' }; });
    const mine = pickC(cs, o), sh = (k) => !o.shift || o.shift === k, plan = { m: 0, kg: 0, pcs: 0 };
    L.keys().filter(sh).forEach((k) => pickC(cs, { co: o.co, unit: o.unit }).filter((x) => L.hasShift(x.u, k)).forEach((x) => { const w = L.board[k][x.no]; if (!w) return; const m = L.metres(x.no, L.load(w, L.has(k, w)).eff, C.shiftHours(x.u, k)); plan.m += m; plan.kg += L.kg(x.no, m); plan.pcs += L.pcs(x.no, m); }));
    return Object.assign({ date: iso, done: false, at: L.NOW.t }, add(mine), { running: mine.filter((x) => x.on).length, plan: { m: Math.round(plan.m), kg: Math.round(plan.kg), pcs: plan.pcs } });
  };
  /* December so far of one weaver: metres, efficiency, looms, days and earnings. Also for weavers outside the list above */
  L.weaverMonth = (name) => {
    const w = L.wv(name); if (w) return { n: name, m: w.m, eff: w.eff, looms: w.nos.length, nos: w.nos, days: w.days, rate: w.rate, earn: w.earn };
    const s = ['A', 'B'].find((k) => L.PLAN[k].some((x) => x[0] === name)); if (!s) return null;
    const nos = L.PLAN[s].find((x) => x[0] === name)[1], a = add(L.cells('dec').filter((x) => x.k === s && nos.includes(x.no))), days = 25, m = a.days ? Math.round((a.m / a.days) * days) : 0, rate = L.rate(nos[0], nos.length);
    return { n: name, m, eff: a.eff, looms: nos.length, nos, days, rate, earn: Math.round(m * rate) };
  };

  /* ======================= running spec ======================= */
  /* how far a loom may be from the standard: weight and GSM in %, sizes in cm, picks per inch */
  const T0 = { wt: 3, gsm: 3, len: 1, wid: 1, ppi: 1 };
  L.TOL = { 'HT-1624-450': Object.assign({}, T0, { len: 0.8, wid: 0.8 }), 'FT-1212-400': Object.assign({}, T0, { len: 0.5, wid: 0.5 }), 'NP-1421-300': Object.assign({}, T0, { len: 0.8, wid: 0.8 }), 'KHT-LOTUS': Object.assign({}, T0, { wt: 2.5, gsm: 2.5 }) };
  L.tol = (sku) => L.TOL[sku] || T0;
  L.NEAR = 0.66; /* above two thirds of the tolerance the loom turns amber */
  /* pile height in mm: pile yarn in one loop ÷ 2, for 3-pick terry. Check on a measured sample */
  L.pileMm = (ratio, ppi) => ((ratio / ((ppi * C.INCH) / 3)) * 1000) / 2;
  /* the standard of one product as it lies on the loom: grey length has the hem and cutting gap */
  L.std = (sku) => {
    const p = L.product(sku), r = C.recipe(sku), [w, h] = p.size.replace(' in', '').split(' × ').map(Number), hem = r ? r.hem : 1;
    return { sku, p, r, wt: p.wt, gsm: parseInt(p.quality, 10), hem, len: h * 2.54 + hem, wid: w * 2.54, finL: h * 2.54, ppi: r ? r.ppi : null, mm: r ? L.pileMm(r.ratio, r.ppi) : null };
  };
  /* formula 14 turned round: GSM = grams ÷ (finished length × width) */
  L.gsmOf = (wt, len, wid, hem) => wt / (((len - hem) / 100) * (wid / 100));
  const DEV = { 12: [4.6], 44: [3.5], 21: [-3.8], 19: [1.1, -1.3], 5: [2.4], 8: [2.2], 18: [-2.3], 23: [0.6, 0.7], 30: [0.4, 0.1, 0, -1], 36: [2.0], 45: [-2.6], 50: [2.5], 43: [-1.4, 0, 0, -1] };
  const DRIFT = { 12: 1, 44: 1, 21: 1 }, NOSAMPLE = [4, 16, 25, 40, 48];
  L.SHIFTS = Array.from({ length: 12 }, (_, i) => { const k = 11 - i; return `${26 - Math.floor((k + 1) / 2)} ${k % 2 ? 'B' : 'A'}`; });
  const wob = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  L.SAMPLES = {};
  db.looms.forEach((l) => {
    const st = L.std(l.sku), d = DEV[l.no] || [(((l.no * 13) % 9) - 4) * 0.3], sup = L.SUP[l.unit];
    L.SAMPLES[l.no] = L.SHIFTS.map((t, i) => {
      const k = 11 - i, off = l.status !== 'run' && l.status !== 'beam' && l.status !== 'knot' && l.status !== 'jobber';
      if (k === 0 && (NOSAMPLE.includes(l.no) || off)) return null;
      if (l.no === 29 && k === 1) return null;
      const w = k === 0 ? d[0] : (DRIFT[l.no] ? d[0] * (1 - k / 12) : d[0] * 0.8) + wob(l.no, k) * 0.7;
      const len = r1(st.len + (d[1] || 0) * (k ? 0.7 : 1) + wob(k, l.no) * 0.2), wid = r1(st.wid + (d[2] || 0) + wob(l.no + 3, k) * 0.2), ppi = st.ppi ? st.ppi + (d[3] || 0) : 40;
      const min = 440 + ((l.no * 17) % 270), hm = (x) => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
      return { t, wt5: Math.round(st.wt * 5 * (1 + w / 100)), len, wid, ppi, by: sup[k % 2 ? 'B' : 'A'][0], at: `${t.split(' ')[0]} Dec ${hm(k % 2 ? min + 480 : min)}` };
    });
  });
  function r1(x) { return Math.round(x * 10) / 10; }
  /* one sample against the standard. d = distance from standard, s = share of the tolerance used */
  L.judge = (sku, x) => {
    const s = L.std(sku), t = L.tol(sku), wt = x.wt5 / 5, gsm = L.gsmOf(wt, x.len, x.wid, s.hem);
    const p = [{ k: 'wt', t: 'Piece weight', std: s.wt, act: wt, d: C.variance(wt, s.wt), tol: t.wt, u: 'g', pc: 1 }, { k: 'gsm', t: 'GSM', std: s.gsm, act: gsm, d: C.variance(gsm, s.gsm), tol: t.gsm, u: 'GSM', pc: 1, f: 0 },
      { k: 'len', t: 'Length on the loom', std: s.len, act: x.len, d: x.len - s.len, tol: t.len, u: 'cm', f: 1 }, { k: 'wid', t: 'Width', std: s.wid, act: x.wid, d: x.wid - s.wid, tol: t.wid, u: 'cm', f: 1 }];
    if (s.ppi) p.push({ k: 'ppi', t: 'Picks per inch', std: s.ppi, act: x.ppi, d: x.ppi - s.ppi, tol: t.ppi, u: '', f: x.ppi % 1 ? 1 : 0 });
    p.forEach((q) => { q.s = Math.abs(q.d) / q.tol; q.st = q.s > 1.0001 ? 'out' : q.s > L.NEAR ? 'near' : 'in'; });
    /* GSM follows from weight and size, so it is shown but it does not set the colour of the loom */
    const w = p.filter((q) => q.k !== 'gsm').sort((a, b) => b.s - a.s)[0];
    return { p, by: Object.fromEntries(p.map((q) => [q.k, q])), st: w.st, worst: w, wt, gsm };
  };
  L.dev = (q) => (q.pc ? C.signed(q.d) : (Math.abs(q.d) < 0.05 ? '' : q.d > 0 ? '+' : '−') + Math.abs(q.d).toFixed(q.f || 0) + (q.u ? ' ' + q.u : ''));
  L.last = (no) => { const a = L.SAMPLES[no]; for (let i = a.length - 1; i >= 0; i--) if (a[i]) return Object.assign({ now: i === a.length - 1 }, a[i]); return null; };
  L.ST = { in: ['In tolerance', 'ok', 'var(--ok)'], near: ['Near the limit', 'warn', 'var(--warn)'], out: ['Out of tolerance', 'bad', 'var(--bad)'], none: ['No sample this shift', 'info', 'var(--info)'], stop: ['Loom stopped', '', '#9aa1b5'] };
  L.spec = (no) => { const x = L.last(no), l = L.loom(no), j = x && L.judge(l.sku, x); return { no, l, x, j, st: x && x.now ? j.st : l.status === 'run' ? 'none' : 'stop', plan: L.PLANNED[no], pend: L.ORDERS.find((o) => o.no === no && (o.st === 'wait' || o.st === 'pend')) }; };
  /* product the plan asks for, only where it differs from what runs */
  L.PLANNED = { 20: ['JT-3060-500', 'Peacock', 'from 26 Dec shift A'], 46: ['HT-1624-450', 'Dobby border', 'from 25 Dec shift B'] };
  L.pill = (st) => TB.pill(L.ST[st][0], L.ST[st][1]);

  /* change orders. wait = asked, pend = approved but no good sample yet, done, no = refused */
  L.NUDGE = [['Increase pile height', 0.1, 0], ['Reduce pile height', -0.1, 0], ['Add picks', 0, 1], ['Reduce picks', 0, -1]];
  L.ORDERS = [
    { id: 'SC-DEC26-07', no: 12, t: 'Reduce pile height', chg: 'Let-off back to pile ratio 5.73', why: 'Pieces 4.6% heavy, pile too high', from: 'From now', by: 'Prakash Yemul', at: '26 Dec 11:40', st: 'wait' },
    { id: 'SC-DEC26-06', no: 43, t: 'Add picks', chg: 'Picks 46 back to 47 an inch', why: 'Wrong pick gear after the repair', from: 'From now', by: 'Ramdas Phadke', at: '26 Dec 08:50', st: 'pend', ap: 'Meera Kulkarni, 26 Dec 09:10', to: 'Maruti Halle' },
    { id: 'SC-DEC26-05', no: 15, t: 'Change product', chg: 'Paisley to Peacock, 500 GSM', why: 'Order SO-0423 needs 2,800 more', from: 'From the next beam', by: 'Prakash Yemul', at: '25 Dec 16:30', st: 'pend', ap: 'Shrikant, 25 Dec 18:05', to: 'Dattatray Gaikwad' },
    { id: 'SC-DEC26-04', no: 34, t: 'Reduce pile height', chg: 'Let-off back to pile ratio 3.25', why: 'Pieces 3.4% heavy', from: 'From now', by: 'Ganesh Kamble', at: '22 Dec 17:20', st: 'done', ap: 'Meera Kulkarni, 22 Dec 17:40', to: 'Iqbal Sayyad', good: '22 Dec 19:10, 521 g' },
    { id: 'SC-DEC26-03', no: 45, t: 'New target weight', chg: '375 g to 360 g', why: 'Save yarn', from: 'From the next beam', by: 'Ramdas Phadke', at: '19 Dec 10:15', st: 'no', ap: 'Shrikant, 19 Dec 12:00: the label says 400 GSM' },
  ];
  L.OST = { wait: ['Waiting for approval', 'warn'], pend: ['Change pending', 'info'], done: ['Done, sample good', 'ok'], no: ['Refused', 'bad'] };

  /* yarn given away or saved in a month: average weight difference × pieces of the month (26 days, shifts of the unit, standard efficiency) */
  L.YARN = 262; /* 20s carded at 248 a kg and 14 for twisting */
  L.give = (no) => {
    const l = L.loom(no), a = L.SAMPLES[no].filter(Boolean), v = sum(a, (x) => C.variance(x.wt5 / 5, L.std(l.sku).wt)) / a.length, g = (L.std(l.sku).wt * v) / 100, pcs = L.pcs(no, L.metres(no, S.loom[l.type].eff) * 26 * C.shiftSet(l.unit).list.length), kg = (g * pcs) / 1000;
    return { no, l, v, g, pcs, kg, rs: kg * L.YARN, party: l.sku === 'KHT-LOTUS' };
  };

  /* line over the shifts with the tolerance band behind it. vals may hold null for a shift without a sample */
  L.trend = (vals, labels, std, tolPct, o = {}) => {
    const W = TB.isPhone() ? 340 : o.w || 440, H = 170, pl = 40, pr = 10, pt = 12, pb = 24, d = (std * tolPct) / 100, all = vals.filter((v) => v != null), lo = Math.min(std - d * 1.7, ...all.map((v) => v - d * 0.2)), hi = Math.max(std + d * 1.7, ...all.map((v) => v + d * 0.2));
    const y = (v) => pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo)), iw = (W - pl - pr) / vals.length, x = (i) => pl + iw * (i + 0.5), n = (v) => TB.n(v, o.d || 0), step = TB.isPhone() ? 3 : 2;
    let s = `<rect x="${pl}" y="${y(std + d)}" width="${W - pl - pr}" height="${y(std - d) - y(std + d)}" style="fill:var(--ok)" opacity=".13"/>`;
    [std + d, std, std - d].forEach((v, i) => { s += `<line class="${i === 1 ? 'c-target' : 'c-grid'}" x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"${i === 1 ? ' stroke-dasharray="5 4"' : ''}/><text class="ct" x="${pl - 5}" y="${y(v) + 3.5}" text-anchor="end">${n(v)}</text>`; });
    s += `<polyline fill="none" style="stroke:${TB.tc('#2c3fa8')}" stroke-width="2" points="${vals.map((v, i) => (v == null ? '' : x(i).toFixed(1) + ',' + y(v).toFixed(1))).join(' ')}"/>`;
    vals.forEach((v, i) => { if (v == null) return; const k = Math.abs(v - std) / d, c = k > 1.0001 ? 'var(--bad)' : k > L.NEAR ? 'var(--warn)' : 'var(--ok)'; s += `<circle cx="${x(i)}" cy="${y(v)}" r="3.6" style="fill:${c}"><title>${labels[i]}: ${n(v)} ${o.u || ''}</title></circle>`; });
    labels.forEach((t, i) => { if ((labels.length - 1 - i) % step === 0) s += `<text class="ct" x="${x(i)}" y="${H - 7}" text-anchor="middle">${t}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:640px" role="img" aria-label="${o.label || 'Trend with tolerance band'}">${s}</svg>`;
  };

  const st = document.createElement('style');
  st.textContent = `
    .ls-f { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; font-size: 13px; }
    .ls-f label { display: inline-flex; gap: 7px; align-items: center; color: var(--muted); }
    .ls-f select, .ls-sel { height: 34px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 8px; font-size: 13px; max-width: 100%; }
    .ls-co { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; margin: 0 0 10px; } .ls-co h3 { margin: 0; font-size: 15px; color: var(--head); } .ls-co span { font-size: 12.5px; color: var(--muted); }
    .ls-st { display: inline-flex; align-items: center; border: 1px solid var(--field-line); border-radius: 8px; overflow: hidden; background: var(--field); }
    .ls-st button { width: 30px; height: 30px; border: 0; background: var(--surface-2); color: var(--head); font-size: 16px; font-weight: 700; cursor: pointer; } .ls-st b { min-width: 30px; text-align: center; font-variant-numeric: tabular-nums; }
    .ls-go { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; }
    @media (max-width: 1100px) { .ls-page .scroll-x > table { width: max-content; min-width: 100%; } }
    @media (max-width: 600px) { .ls-f { display: grid; grid-template-columns: minmax(0, 1fr); } .ls-f label { display: grid; grid-template-columns: 92px minmax(0, 1fr); } .ls-f select, .ls-sel { height: 42px; width: 100%; } .ls-st button { width: 40px; height: 40px; } .ls-go .btn { flex: 1 1 auto; justify-content: center; } }`;
  document.head.appendChild(st);
})();
