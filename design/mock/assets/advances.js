/* Advances: an interest free advance to an employee, paid back in chunks from the monthly wage.
   Data, sums, shared parts and styles for screens/advances.js. Other screens can use:
     TB.adv.forEmp('E-104')   { open, given, paid, balance, behind, thisMonth, kharchi, next: { month, amt }, ends, status }
     TB.adv.chip('E-104')     small pill for a name or a profile. A supervisor sees the state only, never rupees
     TB.adv.runRow('Imran Shaikh')  one line of the monthly run: wage, def (defect deduction), take (advance), kh, oth, net, left
     TB.adv.totals({ co, unit })   money out, due, can take, recovered, behind, kharchi for the company or unit
     TB.adv.phone('E-104')    the employee's own card for the floor phone. o.view = 'ask' shows the request form
     TB.adv.summary()         plain text lines for the WhatsApp summary
   Every balance is worked out from the entries below. No balance is typed in. Nothing is saved: a reload brings the sample back.
   Months are numbers: 0 = July 2026, 5 = December 2026, 6 = January 2027. CSS prefix: ad-. Names are samples. */
(function () {
  const A = (TB.adv = {}), esc = TB.esc, inr = (x) => TB.inr(Math.round(x));
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  A.NOW = 5;
  A.mon = (i, long) => { const k = i + 6, y = 2026 + Math.floor(k / 12); return MN[k % 12] + (long ? ' ' + y : ' ' + String(y).slice(2)); };
  A.today = () => (window.DB || {}).today || '26 Dec 2026';
  A.money = () => ['super', 'admin'].includes(TB.state.role);
  A.me = () => (TB.state.role === 'super' ? 'Shrikant' : TB.state.role === 'admin' ? 'Meera Kulkarni' : 'Supervisor');

  /* ---------- rules the owner can change ---------- */
  A.R = { months: 2, service: 6, one: true, admin: 15000, floor: 9000, cap: 25, kWeek: 1000, kPct: 25 };
  A.S = { confirmed: false, over: {} }; /* this month's run */
  A.last = () => (A.S.confirmed ? 5 : 4); /* last month whose deductions are final */

  /* ---------- people: w = wage earned July to December. December piece wages are up to the 26th, as on the Employees screen ---------- */
  const W = {
    'Imran Shaikh': { j: 'Jun 2019', w: [20200, 20410, 20620, 21040, 21250, 21251] }, 'Ramesh Pawar': { j: 'Mar 2018', w: [19190, 19390, 19390, 7900, 16200, 20007], why: { 3: 'Ill for 15 days' } },
    'Lakshmi Bolli': { j: 'Aug 2020', w: [19580, 19370, 19780, 19370, 19780, 19578] }, 'Sidram Gajul': { j: 'Feb 2021', w: [18530, 18930, 18730, 19130, 19330, 19331] },
    'Shankar Mhetre': { j: 'Nov 2016', w: [23700, 24100, 23900, 24600, 24800, 24444] }, 'Nagesh Konda': { j: 'Jul 2022', w: [11000, 10780, 11440, 11220, 11660, 10120] },
    'Rekha Bhosale': { j: 'May 2023', w: [11900, 12200, 12000, 12600, 11700, 12360] }, 'Savita More': { j: 'Jan 2020', w: [22300, 23000, 22100, 23400, 24000, 24639] },
    'Jyoti Kshirsagar': { j: 'Apr 2022', w: [20400, 21000, 20600, 21300, 20800, 21638] }, 'Farida Mulla': { j: 'Sep 2021', w: [10600, 10800, 11200, 10400, 11100, 9720] },
    'Yusuf Patel': { j: 'Jun 2024', w: [13500, 14040, 13500, 14040, 12960, 13500] }, 'Prakash Yemul': { j: 'Apr 2015', w: [32000, 32000, 32000, 32000, 32000, 30968] },
    'Sunita Jadhav': { j: 'Jul 2017', w: [28000, 28000, 28000, 28000, 28000, 28000] }, 'Balu Shinde': { j: 'Oct 2019', w: [18000, 18000, 18000, 18000, 18000, 17419] },
    'Dattatray Gaikwad': { j: 'Dec 2018', w: [24000, 24000, 24000, 24000, 24000, 24000] }, 'Narsing Bet': { j: 'Oct 2026', w: [0, 0, 0, 18890, 18470, 18465] },
    'Asha Dornal': { j: 'Sep 2019', w: [24950, 25210, 25210, 25480, 25740, 25739] }, 'Tukaram Chavan': { j: 'May 2017', w: [26840, 26570, 26570, 26290, 26020, 26294] },
    'Arjun Sutar': { j: 'Oct 2021', w: [27270, 27550, 27840, 28120, 28400, 28679] }, 'Vishal Takle': { j: 'Mar 2023', w: [17380, 17560, 17560, 17740, 17740, 17920] },
    'Meera Kulkarni': { j: 'Jun 2016', w: [38000, 38000, 38000, 38000, 38000, 38000] }, 'Ganesh Kamble': { j: 'Aug 2018', w: [30000, 30000, 30000, 30000, 30000, 30000] },
    'Anil Dasari': { j: 'Jan 2017', w: [30000, 30000, 30000, 30000, 30000, 28548] }, 'Ramdas Phadke': { j: 'Apr 2019', w: [27000, 27000, 27000, 27000, 27000, 27000] }, 'Shailesh Nandal': { j: 'Feb 2020', w: [26000, 26000, 26000, 26000, 26000, 26000] },
    'Namdev Kale': { id: 'E-413', job: 'Helper', pay: 'Daily wage', unit: 'Unit 4', j: 'Feb 2024', w: [12480, 12000, 12480, 12000, 9600, 2880], why: { 4: 'Came 20 days' }, abs: 20, absT: 'Absent since 7 December' },
    'Kalavati Rathod': { id: 'E-431', job: 'Helper', pay: 'Daily wage', unit: 'Unit 5', j: 'Aug 2023', w: [11960, 11960, 11500, 11960, 11500, 0], abs: 26, absT: 'On leave all of December' },
    'Ravi Sutar': { id: 'E-227', job: 'Helper', pay: 'Daily wage', unit: 'Unit 2', j: 'Jan 2025', w: [10920, 10920, 10500, 10920, 10500, 4620], left: '12 Dec 2026' },
  };
  A.emps = () => Object.keys(W).map(A.emp);
  A.emp = (k) => {
    const list = (window.DB || {}).employees || [], name = W[k] ? k : (list.find((e) => e.id === k) || {}).name || Object.keys(W).find((n) => W[n].id === k);
    const x = W[name]; if (!x) return null;
    const d = list.find((e) => e.name === name) || {}, u = d.unit || x.unit || '';
    const uo = ((window.DB || {}).units || []).find((z) => z.name.split(' · ')[0] === u), co = d.co || (uo && uo.co) || { 'Unit 4': 'c2', 'Unit 5': 'c3' }[u] || 'c1', c = ((window.DB || {}).companies || []).find((z) => z.id === co);
    const lw = TB.ls && TB.ls.wv && TB.ls.wv(name), w = lw && lw.earn ? x.w.slice(0, 5).concat(lw.earn) : x.w; /* a weaver's December comes from his metres and rate in loomspec.js */
    const f3 = w.slice(2, 5).filter(Boolean);
    return { name, id: d.id || x.id, job: d.job || x.job, pay: d.pay || x.pay, unit: u, co, coName: (c && c.name) || { c1: 'Yemul Industries', c2: 'Yemul Udyog', c3: 'Madhavi Udyog' }[co], joined: x.j, w, why: x.why || {}, abs: x.abs || 0, absT: x.absT, left: x.left, avg: Math.round(sum(f3, (v) => v) / f3.length) };
  };
  A.months = (e) => { const [m, y] = e.joined.split(' '); return (2026 - y) * 12 + 11 - MN.indexOf(m); };

  /* ---------- the advances. ded = taken from wages, by month number. plan k: equal | fixed | pct | own ---------- */
  const L = A.LIST = [
    { id: 'AD-JUL26-01', emp: 'Yusuf Patel', amt: 10000, d: '2 Jul 2026', g: 0, why: 'Other', mode: 'Cash', by: 'Meera Kulkarni', st: 'given', plan: { k: 'equal', n: 10, start: 0 }, ded: { 0: 1000, 1: 1000, 2: 1000, 3: 1000, 4: 1000 }, sign: 'Signed' },
    { id: 'AD-JUL26-02', emp: 'Ramesh Pawar', amt: 20000, d: '9 Jul 2026', g: 0, why: 'Medical', mode: 'Bank', by: 'Shrikant', st: 'given', plan: { k: 'fixed', per: 2000, start: 1 }, ded: { 1: 2000, 2: 2000, 3: 0, 4: 1000 }, note: { 3: 'Wage was below the minimum', 4: 'He asked to pay less' }, sign: 'Signed' },
    { id: 'AD-JUL26-03', emp: 'Lakshmi Bolli', amt: 12000, d: '15 Jul 2026', g: 0, why: 'House repair', mode: 'UPI', by: 'Meera Kulkarni', st: 'given', plan: { k: 'fixed', per: 2000, start: 1 }, ded: { 1: 2000, 2: 2000, 3: 2000 }, cash: [{ i: 4, d: '18 Nov 2026', amt: 6000 }], sign: 'Signed' },
    { id: 'AD-JUL26-04', emp: 'Prakash Yemul', amt: 25000, d: '20 Jul 2026', g: 0, why: 'School fees', mode: 'Bank', by: 'Shrikant', st: 'given', plan: { k: 'equal', n: 5, start: 1 }, ded: { 1: 5000, 2: 5000, 3: 5000, 4: 5000 }, sign: 'Signed' },
    { id: 'AD-JUL26-05', emp: 'Sunita Jadhav', amt: 16000, d: '28 Jul 2026', g: 0, why: 'School fees', mode: 'Bank', by: 'Shrikant', st: 'given', plan: { k: 'equal', n: 8, start: 1, skip: [4] }, ded: { 1: 2000, 2: 2000, 3: 2000, 4: 0 }, note: { 4: 'Diwali month, skipped in the plan' }, sign: 'Signed' },
    { id: 'AD-AUG26-01', emp: 'Imran Shaikh', amt: 24000, d: '4 Aug 2026', g: 1, why: 'School fees', mode: 'Bank', by: 'Shrikant', st: 'given', plan: { k: 'equal', n: 8, start: 2 }, ded: { 2: 3000, 3: 3000, 4: 3000 }, sign: 'Signed' },
    { id: 'AD-AUG26-02', emp: 'Farida Mulla', amt: 6000, d: '20 Aug 2026', g: 1, why: 'Festival', mode: 'Cash', by: 'Meera Kulkarni', st: 'given', plan: { k: 'equal', n: 6, start: 2 }, ded: { 2: 1000, 3: 1000, 4: 1000 }, pause: [5, 6], pauseWhy: 'Hospital bill at home', sign: 'Thumb mark' },
    { id: 'AD-SEP26-01', emp: 'Namdev Kale', amt: 8000, d: '2 Sep 2026', g: 2, why: 'Medical', mode: 'Cash', by: 'Meera Kulkarni', st: 'given', plan: { k: 'fixed', per: 1000, start: 2 }, ded: { 2: 1000, 3: 1000, 4: 600 }, note: { 4: 'Low month, took what was possible' }, sign: 'Thumb mark' },
    { id: 'AD-SEP26-02', emp: 'Savita More', amt: 18000, d: '8 Sep 2026', g: 2, why: 'Medical', mode: 'UPI', by: 'Shrikant', st: 'given', plan: { k: 'pct', pct: 8, start: 2 }, ded: { 2: 1800, 3: 1900, 4: 1900 }, sign: 'Signed' },
    { id: 'AD-SEP26-03', emp: 'Ravi Sutar', amt: 12000, d: '10 Sep 2026', g: 2, why: 'House repair', mode: 'Cash', by: 'Meera Kulkarni', st: 'left', plan: { k: 'equal', n: 8, start: 3 }, ded: { 3: 1500, 4: 1500 }, guar: 'Balu Shinde', sign: 'Signed' },
    { id: 'AD-OCT26-01', emp: 'Kalavati Rathod', amt: 8000, d: '1 Oct 2026', g: 3, why: 'Festival', mode: 'Cash', by: 'Meera Kulkarni', st: 'given', plan: { k: 'equal', n: 8, start: 3 }, ded: { 3: 1000, 4: 1000 }, sign: 'Thumb mark' },
    { id: 'AD-NOV26-01', emp: 'Shankar Mhetre', amt: 30000, d: '3 Nov 2026', g: 4, why: 'Marriage', mode: 'Bank', by: 'Shrikant', st: 'given', plan: { k: 'own', own: [2500, 2500, 2500, 5000, 5500, 6000, 6000], start: 4 }, ded: { 4: 2500 }, sign: 'Signed' },
    { id: 'AD-DEC26-01', emp: 'Nagesh Konda', amt: 10000, d: '22 Dec 2026', g: 5, why: 'Medical', mode: 'UPI', by: 'Meera Kulkarni', st: 'given', plan: { k: 'equal', n: 5, start: 6 }, ded: {}, sign: '' },
    { id: 'AD-DEC26-02', emp: 'Jyoti Kshirsagar', amt: 12000, need: '30 Dec 2026', asked: '21 Dec 2026', from: 'her phone', why: 'House repair', mode: 'Bank', by: 'Meera Kulkarni', rec: 'Sunita Jadhav', st: 'approved', plan: { k: 'equal', n: 6, start: 6 }, ded: {}, sign: '' },
    { id: 'AD-DEC26-03', emp: 'Balu Shinde', amt: 20000, need: '5 Jan 2027', asked: '23 Dec 2026', from: 'the office', why: 'Marriage', mode: 'Bank', rec: 'Anil Dasari', st: 'asked', plan: { k: 'fixed', per: 2000, start: 6, skip: [10] }, ded: {}, sign: '' },
    { id: 'AD-DEC26-04', emp: 'Sidram Gajul', amt: 50000, need: '10 Jan 2027', asked: '24 Dec 2026', from: 'his phone', why: 'Marriage', mode: 'Bank', rec: 'Prakash Yemul', st: 'asked', plan: { k: 'equal', n: 10, start: 6 }, ded: {}, sign: '' },
  ];
  /* kharchi: small money taken in the month and settled in the same month's pay */
  A.KHARCHI = [
    { d: '5 Dec', emp: 'Lakshmi Bolli', amt: 500, mode: 'Cash', by: 'Meera Kulkarni' }, { d: '5 Dec', emp: 'Balu Shinde', amt: 500, mode: 'Cash', by: 'Meera Kulkarni' },
    { d: '12 Dec', emp: 'Lakshmi Bolli', amt: 500, mode: 'Cash', by: 'Meera Kulkarni' }, { d: '12 Dec', emp: 'Rekha Bhosale', amt: 1000, mode: 'UPI', by: 'Meera Kulkarni' },
    { d: '19 Dec', emp: 'Balu Shinde', amt: 500, mode: 'Cash', by: 'Meera Kulkarni' }, { d: '19 Dec', emp: 'Lakshmi Bolli', amt: 500, mode: 'Cash', by: 'Meera Kulkarni' }, { d: '19 Dec', emp: 'Farida Mulla', amt: 500, mode: 'Cash', by: 'Meera Kulkarni' },
  ];
  /* defect deduction: stitching faults cut from the wage. Real rows come from TB.jw.wageCuts, these are the sample when it is not there */
  const CUTS = [{ emp: 'E-308', name: 'Savita More', pcs: 6, amount: 240, reason: 'Skipped stitches on the hem' }, { emp: 'E-314', name: 'Jyoti Kshirsagar', pcs: 4, amount: 160, reason: 'Label stitched wrong' }];
  A.cuts = () => { if (TB.jw && typeof TB.jw.wageCuts === 'function') { try { const x = TB.jw.wageCuts('Dec 2026'); if (Array.isArray(x)) return x; } catch (e) { console.error(e); } } return CUTS; };
  A.cutOf = (name) => { const e = A.emp(name), l = A.cuts().filter((c) => c.name === name || (e && c.emp === e.id) || c.emp === name); return { amt: sum(l, (c) => Number(c.amount) || 0), pcs: sum(l, (c) => Number(c.pcs) || 0), why: [...new Set(l.map((c) => c.reason).filter(Boolean))].join(', ') }; };
  A.OTHER = { 'Namdev Kale': [180, 'Canteen'] };
  /* newest first: when, who, which advance, what changed, why */
  A.LOG = [
    ['24 Dec 2026, 18:10', 'Prakash Yemul', 'AD-DEC26-04', 'Recommended the request', 'Good worker, 5 years here'], ['23 Dec 2026, 12:25', 'Anil Dasari', 'AD-DEC26-03', 'Recommended the request', 'Sister\'s marriage in January'],
    ['22 Dec 2026, 16:40', 'Meera Kulkarni', 'AD-DEC26-01', 'Paid ₹10,000 by UPI', 'Slip is not signed yet'], ['22 Dec 2026, 11:05', 'Meera Kulkarni', 'AD-DEC26-02', 'Approved ₹12,000', 'Inside the limit'],
    ['18 Dec 2026, 10:30', 'Meera Kulkarni', 'AD-AUG26-02', 'Paused for December and January', 'Hospital bill at home'], ['12 Dec 2026, 17:50', 'Anil Dasari', 'AD-SEP26-03', 'Marked as left', 'Went back to his village'],
    ['30 Nov 2026, 19:15', 'Meera Kulkarni', 'AD-JUL26-02', 'November deduction changed from ₹2,000 to ₹1,000', 'He asked to pay less'], ['30 Nov 2026, 19:10', 'Meera Kulkarni', 'AD-SEP26-01', 'November deduction changed from ₹1,000 to ₹600', 'Low month, came 20 days'],
    ['18 Nov 2026, 13:00', 'Meera Kulkarni', 'AD-JUL26-03', 'Got ₹6,000 in cash. Advance closed', 'Paid the rest early'], ['3 Nov 2026, 12:20', 'Shrikant', 'AD-NOV26-01', 'Approved and paid ₹30,000', 'Above the admin limit'],
    ['31 Oct 2026, 19:00', 'Meera Kulkarni', 'AD-JUL26-02', 'October deduction changed from ₹2,000 to ₹0', 'Wage was below the minimum'],
  ];
  A.log = (id, what, why) => A.LOG.unshift([`${A.today()}, now`, A.me(), id, what, why || '']);
  A.get = (id) => L.find((a) => a.id === id);

  /* ---------- sums ---------- */
  const given = (a) => ['given', 'left', 'writeoff'].includes(a.st);
  A.given = given;
  A.paid = (a) => sum(Object.values(a.ded), (x) => x) + sum(a.cash || [], (c) => c.amt);
  A.bal = (a) => (given(a) ? a.amt - A.paid(a) - (a.wo || 0) : 0);
  /* the most that may be taken from one wage: keep the minimum take-home and stay under the share limit */
  A.allow = (wage, used = 0) => Math.max(0, Math.floor(Math.min(wage - A.R.floor, (wage * A.R.cap) / 100) / 100) * 100 - used);
  const avgOf = (a) => A.emp(a.emp).avg;
  const per = (a, i, wage) => {
    const p = a.plan; if (a.re && i >= a.re.from) return a.re.per;
    return p.k === 'equal' ? Math.ceil(a.amt / p.n / 10) * 10 : p.k === 'fixed' ? p.per : p.k === 'pct' ? Math.round((wage * p.pct) / 10000) * 100 : p.own[Math.min(i - p.start, p.own.length - 1)] || 0;
  };
  A.per = per;
  const skips = (a, i) => (a.plan.skip || []).includes(i) || (a.pause || []).includes(i);
  /* walk month by month until the balance is nil. wage(i) = earnings used for the check; null = no check */
  const walk = (a, bal, from, wage, check) => {
    const out = [];
    for (let i = Math.max(from, a.plan.start); bal > 0 && out.length < 90; i++) {
      const w = wage(i), want = skips(a, i) ? 0 : Math.min(bal, per(a, i, w)), amt = check ? Math.min(want, A.allow(w)) : want;
      bal -= amt; out.push({ i, want, amt, bal, skip: skips(a, i), low: amt < want });
    }
    return out;
  };
  A.walk = walk;
  A.ideal = (a) => { const w = A.emp(a.emp).w; return walk(a, a.amt, a.plan.start, (i) => (i <= 4 ? w[i] : avgOf(a)), false); };
  /* what is still to come: December uses the run, later months use the average wage */
  A.ahead = (a) => {
    let bal = A.bal(a), out = [];
    if (a.st !== 'given' || bal <= 0) return a.st === 'given' || a.st === 'left' || a.st === 'writeoff' ? [] : walk(a, a.amt, a.plan.start, () => avgOf(a), true);
    if (!A.S.confirmed) { const r = A.runRow(a.emp); if (a.plan.start <= 5) { bal -= r.take; out.push({ i: 5, want: r.want, amt: r.take, bal, skip: skips(a, 5), low: r.low }); } }
    return out.concat(walk(a, bal, 6, () => avgOf(a), true));
  };
  A.ends = (a) => { const f = A.ahead(a); return f.length ? f[f.length - 1].i : null; };
  A.behind = (a) => {
    if (a.st !== 'given' || a.re) return 0; /* a new plan starts clean */
    return Math.max(0, sum(A.ideal(a).filter((r) => r.i <= A.last()), (r) => r.amt) - A.paid(a));
  };
  A.status = (a) => {
    const s = { asked: ['Waiting for approval', 'warn'], approved: ['Approved, to be paid', 'info'], rejected: ['Not approved', ''], left: ['Left with balance', 'bad'], writeoff: ['Written off', ''] }[a.st];
    if (s) return { k: a.st, t: s[0], c: s[1] };
    if (A.bal(a) <= 0) return { k: 'closed', t: 'Closed', c: '' };
    if ((a.pause || []).some((i) => i > A.last())) return { k: 'paused', t: 'Paused', c: 'warn' };
    if (A.behind(a) > 0) return { k: 'behind', t: 'Behind plan', c: 'bad' };
    if (!A.paid(a)) return { k: 'paid', t: 'Paid out, starts ' + A.mon(a.plan.start), c: 'info' };
    return { k: 'running', t: 'On track', c: 'ok' };
  };
  A.pill = (a) => { const s = A.status(a); return TB.pill(s.t, s.c); };
  A.planText = (a) => { const p = a.plan, s = p.skip && p.skip.length ? `, not in ${p.skip.map((i) => A.mon(i)).join(', ')}` : ''; if (a.re) return `${inr(a.re.per)} a month from ${A.mon(a.re.from)}`; return (p.k === 'equal' ? `${inr(per(a, p.start, 0))} a month, ${p.n} months` : p.k === 'fixed' ? `${inr(p.per)} a month` : p.k === 'pct' ? `${p.pct}% of each month's wage` : 'Own chunks: ' + p.own.map((x) => TB.n(x)).join(', ')) + s; };
  A.openOf = (name) => L.find((a) => a.emp === name && a.st === 'given' && (A.bal(a) > 0 || (A.S.confirmed && a.ded[5]))) || null;

  /* ---------- this month's run ---------- */
  A.kh = (name) => sum(A.KHARCHI.filter((k) => k.emp === name), (k) => k.amt);
  A.runRow = (name) => {
    const e = A.emp(name), a = A.openOf(name), wage = e.w[5], kh = A.kh(name), oth = (A.OTHER[name] || [0])[0], cut = A.cutOf(name), def = Math.min(cut.amt, A.allow(wage, kh + oth)), done = A.S.confirmed && a && a.ded[5] != null;
    const start = a ? A.bal(a) + (done ? a.ded[5] : 0) : 0, on = a && a.plan.start <= 5;
    const base = on ? Math.min(start, a.plan.skip && a.plan.skip.includes(5) ? 0 : per(a, 5, wage)) : 0, paused = on && (a.pause || []).includes(5), want = paused ? 0 : base;
    const can = A.allow(wage, kh + oth + def), auto = Math.min(want, can), ov = A.S.over[name];
    const take = done ? a.ded[5] : ov ? Math.min(ov.amt, start) : auto;
    const why = ov ? ov.why : paused ? 'Paused: ' + (a.pauseWhy || 'asked to stop') : !wage ? 'No wage this month' : auto < want ? (def && A.allow(wage, kh + oth) >= want ? 'Less advance taken, because of the defect deduction' : `Wage is too low. Keeps ${inr(A.R.floor)} for home`) : on ? '' : a ? 'Starts in ' + A.mon(a.plan.start) : '';
    return { e, a, name, wage, kh, oth, def, cut, drop: cut.amt - def, base, want, can, take, why, low: take < want, ov, net: wage - take - kh - oth - def, left: start - take };
  };
  A.runRows = (f) => A.emps().filter((e) => !e.left && (A.kh(e.name) || A.cutOf(e.name).amt || (A.openOf(e.name) && A.openOf(e.name).plan.start <= 5))).filter((e) => A.inScope(e, f)).map((e) => A.runRow(e.name));
  A.confirm = () => { if (A.S.confirmed) return; const rows = A.runRows(); rows.forEach((r) => { if (r.a && r.a.plan.start <= 5) { r.a.ded[5] = r.take; if (r.why) (r.a.note = r.a.note || {})[5] = r.why; } }); A.S.confirmed = true; A.log('Run DEC26', `December run confirmed, ${inr(sum(rows, (r) => r.take))} taken for advances`, ''); };
  A.reopen = () => { if (!A.S.confirmed) return; L.forEach((a) => { delete a.ded[5]; if (a.note) delete a.note[5]; }); A.S.confirmed = false; A.log('Run DEC26', 'December run opened again', 'Correction'); };

  /* ---------- filters and totals ---------- */
  A.inScope = (e, f) => { if (!f) return true; const un = String(f.unit || 'all'), u = ((window.DB || {}).units || []).find((x) => x.id === un), t = u ? u.name.split(' · ')[0] : un; const al = typeof TB.coAllowed === 'function' ? TB.coAllowed() : []; return (f.co && f.co !== 'all' ? e.co === f.co : !al.length || al.includes(e.co)) && (un === 'all' || e.unit === t || e.unit === (u || {}).name); };
  A.list = (f) => L.filter((a) => A.inScope(A.emp(a.emp), f));
  A.totals = (f) => {
    const l = A.list(f), rows = A.runRows(f), out = l.filter((a) => A.bal(a) > 0);
    const cash = sum(l, (a) => sum((a.cash || []).filter((c) => c.i === 5), (c) => c.amt));
    return { out: sum(out, A.bal), people: out.length, due: sum(rows, (r) => r.want), defect: sum(rows, (r) => r.def), can: sum(rows, (r) => r.take), recovered: cash + (A.S.confirmed ? sum(rows, (r) => r.take) : 0), cash, behind: sum(l, A.behind), behindN: l.filter((a) => A.behind(a) > 0).length, kharchi: sum(rows, (r) => r.kh), waiting: l.filter((a) => a.st === 'asked').length, givenAll: sum(l.filter(given), (a) => a.amt), paidAll: sum(l, A.paid) };
  };
  A.byMonth = (f) => { const l = A.list(f), r = [0, 1, 2, 3, 4, 5]; return { labels: r.map((i) => A.mon(i).slice(0, 3) + (i === 5 ? '*' : '')), given: r.map((i) => sum(l.filter((a) => given(a) && a.g === i), (a) => a.amt)), back: r.map((i) => sum(l, (a) => (a.ded[i] || 0) + sum((a.cash || []).filter((c) => c.i === i), (c) => c.amt))) }; };

  /* ---------- hooks for other screens ---------- */
  A.forEmp = (id) => {
    const e = A.emp(id); if (!e) return null;
    const mine = L.filter((a) => a.emp === e.name && given(a)), a = mine.find((x) => A.bal(x) > 0), r = A.runRow(e.name), ah = a ? A.ahead(a).find((x) => x.amt > 0) : null;
    return { open: !!a, id: a ? a.id : '', given: a ? a.amt : 0, paid: a ? A.paid(a) : 0, balance: a ? A.bal(a) : 0, behind: a ? A.behind(a) : 0, thisMonth: r.take, defect: r.def, kharchi: r.kh, next: ah ? { month: A.mon(ah.i, 1), amt: ah.amt } : null, ends: a && A.ends(a) != null ? A.mon(A.ends(a), 1) : '', status: a ? A.status(a).t : '' };
  };
  A.chip = (id) => { const x = A.forEmp(id); if (!x || !x.open) return ''; const a = A.get(x.id), s = A.status(a); return A.money() ? `<a href="#/advances?adv=${a.id}" title="Advance: ${esc(s.t)}">${TB.pill('Advance ' + inr(x.balance), s.c)}</a>` : TB.pill('Has an advance', ''); };
  A.summary = (f) => { const t = A.totals(f); return [`Advances out: ${inr(t.out)} with ${t.people} people`, `To take from December wages: ${inr(t.can)}`, `Behind plan: ${inr(t.behind)}, ${t.behindN} people`, `Requests waiting: ${t.waiting}`]; };

  /* checks for a request. amount and plan may come from the form */
  A.checks = (a) => {
    const e = A.emp(a.emp), R = A.R, lim = R.months * e.avg, ms = A.months(e), other = L.find((x) => x !== a && x.emp === a.emp && given(x) && A.bal(x) > 0), rows = walk(a, a.amt, a.plan.start, () => e.avg, true), done = rows.length && rows[rows.length - 1].bal <= 0, big = Math.max(0, ...rows.map((r) => r.want)), g = L.find((x) => x.guar === a.emp && x.st === 'left');
    const c = [
      { ok: a.amt > 0 && a.amt <= lim, t: 'Inside the limit', d: `${R.months} months of average wage = ${inr(lim)}` },
      { ok: ms >= R.service, t: 'Worked long enough', d: `${ms >= 24 ? Math.floor(ms / 12) + ' years' : ms + ' months'} here, needs ${R.service} months` },
      { ok: !R.one || !other, t: 'No other open advance', d: other ? `${other.id} has ${inr(A.bal(other))} left` : 'None open' },
      { ok: done && !rows.some((r) => r.low), t: 'Pay stays above the minimum', d: !done ? 'This plan does not finish' : big > e.avg * R.cap / 100 ? `${inr(big)} is more than ${R.cap}% of the average wage, ${inr(e.avg)}` : big ? `Average ${inr(e.avg)} less ${inr(big)} = ${inr(e.avg - big)}` : 'Set a monthly amount' },
    ];
    if (g) c.push({ ok: false, t: 'Guarantor for another person', d: `${g.emp} left with ${inr(A.bal(g))} to pay` });
    return { c, over: !(c[0].ok && c[1].ok && c[2].ok), owner: a.amt > R.admin || !(c[0].ok && c[1].ok && c[2].ok), rows, done, lim, e };
  };

  /* ---------- amount in words, for the slip ---------- */
  const ONE = ' one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TEN = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  A.words = (n) => { const two = (x) => (x < 20 ? ONE[x] : TEN[Math.floor(x / 10)] + (x % 10 ? ' ' + ONE[x % 10] : '')), p = []; [[1e7, 'crore'], [1e5, 'lakh'], [1e3, 'thousand'], [100, 'hundred']].forEach(([v, w]) => { const q = Math.floor(n / v); if (q) { p.push(two(q) + ' ' + w); n %= v; } }); if (n) p.push(two(n)); const s = p.join(' '); return s.charAt(0).toUpperCase() + s.slice(1) + ' rupees only'; };

  /* ---------- papers ---------- */
  const paper = (e, title, no, body, signs, date) => `<article class="ad-paper paper-light"><header><div><b class="co">${esc(e.coName)}</b><small>Yemul Textiles group</small></div><div class="r"><h2>${title}</h2><small>No. ${esc(no)} · ${date || A.today()}</small></div></header>${body}<footer>${signs.map((s) => `<span>${s}</span>`).join('')}</footer></article>`;
  const kv = (p) => `<div class="kv">${p.map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div>`;
  A.slip = (a) => { const e = A.emp(a.emp), f = A.ideal(a), end = f[f.length - 1]; return paper(e, 'Advance slip', a.id, kv([['Employee', `${esc(e.name)}, ${e.id}`], ['Work', `${esc(e.job)}, ${esc(e.unit)}`], ['Amount', `<span class="big">${inr(a.amt)}</span>`], ['In words', A.words(a.amt)], ['Paid by', `${esc(a.mode)}${a.d ? ', ' + a.d : ''}`], ['Approved by', esc(a.by || 'Not approved yet')], ['Interest', 'None'], ['Pay back', esc(A.planText(a))], ['From and to', `${A.mon(f[0].i, 1)} to ${A.mon(end.i, 1)}`]])
    + `<p class="say">I have taken this money as an advance for my own use. There is no interest on it. It may be taken from my monthly wage as written above. If I leave, the balance is settled with my final wages.</p><div class="thumb"><div><i></i><small>Left thumb mark, if he or she does not sign</small></div></div>`, ['Employee\'s signature', 'Witness', 'For ' + esc(e.coName)], a.d); };
  A.ledger = (a) => {
    const rows = [{ m: a.g, d: a.d, t: 'Advance given', inn: a.amt, note: a.mode }], seen = {}, id = A.ideal(a); let bal = a.amt; rows[0].bal = bal;
    for (let i = a.plan.start; i <= A.last(); i++) { if (a.ded[i] == null && !(a.cash || []).some((c) => c.i === i)) continue; const p = (id.find((r) => r.i === i) || { want: 0 }).want; if (a.ded[i] != null) { bal -= a.ded[i]; rows.push({ m: i, d: A.mon(i, 1), t: 'From wages', plan: p, out: a.ded[i], bal, note: (a.note || {})[i] || '' }); } (a.cash || []).filter((c) => c.i === i).forEach((c) => { seen[c.d] = 1; bal -= c.amt; rows.push({ m: i, d: c.d, t: c.t || 'Paid back in cash', out: c.amt, bal, note: c.note || '' }); }); }
    (a.cash || []).filter((c) => !seen[c.d]).forEach((c) => { bal -= c.amt; rows.push({ m: c.i, d: c.d, t: c.t || 'Paid back in cash', out: c.amt, bal, note: c.note || '' }); });
    if (a.wo) { bal -= a.wo; rows.push({ m: 5, d: A.today(), t: 'Written off by the owner', out: a.wo, bal, note: a.woWhy || '' }); }
    return rows;
  };
  A.statement = (a) => { const e = A.emp(a.emp), l = A.ledger(a); return paper(e, 'Advance statement', a.id, kv([['Employee', `${esc(e.name)}, ${e.id}`], ['Pay back', esc(A.planText(a))], ['Interest', 'None']])
    + `<table class="pt"><thead><tr><th>Date</th><th>Entry</th><th class="n">Given</th><th class="n">Paid back</th><th class="n">Balance</th></tr></thead><tbody>${l.map((r) => `<tr><td>${r.d}</td><td>${esc(r.t)}</td><td class="n">${r.inn ? inr(r.inn) : ''}</td><td class="n">${r.out != null ? inr(r.out) : ''}</td><td class="n">${inr(r.bal)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="2">Total</td><td class="n">${inr(a.amt)}</td><td class="n">${inr(A.paid(a) + (a.wo || 0))}</td><td class="n">${inr(A.bal(a))}</td></tr></tfoot></table>`, ['Employee\'s signature or thumb', 'Accounts', 'For ' + esc(e.coName)]); };

  /* ---------- the employee's own card. Only his or her own money. For a 390 px phone ---------- */
  A.phone = (id, o = {}) => {
    const e = A.emp(id); if (!e) return '';
    const x = A.forEmp(id), a = x.open ? A.get(x.id) : L.find((z) => z.emp === e.name && ['asked', 'approved'].includes(z.st)), top = (t) => `<div class="ad-ph-top"><b>${t}</b><small>${esc(e.name)} · ${e.id}</small></div>`;
    if (o.view === 'ask') return `${top('Ask for an advance')}<div class="ad-ph-b"><label class="ad-big">How much do you need?<input type="text" inputmode="numeric" value="₹10,000" aria-label="Amount"></label>
      <div class="ad-lab">What is it for?</div><div class="ad-rs">${['Medical', 'School fees', 'Festival', 'Marriage', 'House repair', 'Other'].map((r, i) => `<button type="button" data-ad-pick aria-pressed="${i === 1}">${r}</button>`).join('')}</div><small class="muted">Only the owner and the office can see this.</small>
      <div class="ad-lab">How much each month?</div><div class="ad-rs">${['₹1,000', '₹2,000', '₹3,000'].map((r, i) => `<button type="button" data-ad-pick aria-pressed="${i === 1}">${r}</button>`).join('')}</div>
      <div class="ad-ph-c"><span>₹2,000 a month</span><b>5 months, no interest</b></div><button type="button" class="ad-go" data-ad-sent>Send request</button></div>`;
    if (!a) return `${top('My advance')}<div class="ad-ph-b"><div class="ad-ph-c"><b>You have no advance</b></div><button type="button" class="ad-go">Ask for an advance</button></div>`;
    if (!x.open) { const step = a.st === 'approved' ? 2 : 1; return `${top('My advance')}<div class="ad-ph-b"><div class="ad-ph-hero"><small>You asked for</small><b>${inr(a.amt)}</b><small>Needed by ${a.need}</small></div><ol class="ad-steps">${['Request sent', 'Supervisor said yes', 'Office approved', 'Money paid'].map((t, i) => `<li class="${i <= step ? 'on' : ''}">${t}${i === step + 1 ? '<small>Waiting</small>' : ''}</li>`).join('')}</ol></div>`; }
    const pc = (x.paid / x.given) * 100;
    return `${top('My advance')}<div class="ad-ph-b"><div class="ad-ph-hero"><small>Still to pay</small><b>${inr(x.balance)}</b>${TB.meter(pc, { bare: true, tone: 'ok' })}<small>${inr(x.paid)} paid of ${inr(x.given)}. No interest.</small></div>
      <div class="ad-ph-c"><span>Next, from ${x.next ? x.next.month : '-'} wages</span><b>${x.next ? inr(x.next.amt) : '-'}</b></div><div class="ad-ph-c"><span>Last payment</span><b>${x.ends}</b></div>${A.runRow(e.name).def ? `<div class="ad-ph-c"><span>Defect deduction this month</span><b>${inr(A.runRow(e.name).def)}</b></div>` : ''}${x.kharchi ? `<div class="ad-ph-c"><span>Kharchi this month</span><b>${inr(x.kharchi)}</b></div>` : ''}
      <div class="ad-lab">Paid so far</div><div class="ad-ph-l">${A.ledger(a).slice(1).reverse().map((r) => `<span>${r.d}</span><b>${inr(r.out)}</b>`).join('') || '<span>Nothing yet</span><b></b>'}</div>
      <button type="button" class="ad-go two" data-ad-sent>Pay less this month</button><button type="button" class="ad-go two" data-ad-sent>Pay extra</button></div>`;
  };

  /* ---------- shared dialog. o: { title, body, ok, tone, live(form), done(form) }. done returns a text to stop and show it ---------- */
  A.dialog = (o) => {
    document.querySelectorAll('dialog.ad-dlg').forEach((x) => x.remove());
    const d = document.createElement('dialog'); d.className = 'ad-dlg'; d.setAttribute('aria-label', o.title);
    d.innerHTML = `<form method="dialog"><h3>${esc(o.title)}</h3><div class="ad-dlg-b">${o.body}</div><p class="ad-err badc b" role="alert"></p><div class="ad-act"><button type="button" class="btn" data-x>Cancel</button><button type="submit" class="btn primary">${esc(o.ok || 'Save')}</button></div></form>`;
    document.body.appendChild(d);
    const f = d.querySelector('form'), end = () => { window.removeEventListener('hashchange', end); d.remove(); };
    d.querySelector('[data-x]').onclick = end; d.addEventListener('cancel', end); window.addEventListener('hashchange', end);
    f.addEventListener('submit', (ev) => { ev.preventDefault(); const bad = o.done && o.done(f); if (typeof bad === 'string') f.querySelector('.ad-err').textContent = bad; else end(); });
    if (o.live) { f.addEventListener('input', () => o.live(f)); o.live(f); }
    d.showModal(); return d;
  };
  A.num = (s) => Number(String(s).replace(/[^\d.]/g, '')) || 0;
  A.val = (root, k) => { const x = root.querySelector(`[id^="f-ad-${k}-"]`); return x ? x.value : ''; };

  /* ---------- styles ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .ad-k { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .ad-said { color: var(--ok); font-weight: 600; font-size: 13px; }
  .ad-al { flex: none; } .ad-hb .hb { grid-template-columns: minmax(100px, 42%) minmax(0, 1fr) max-content; }
  .ad-act { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
  .ad-rq { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 20px; }
  .ad-chk { list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; font-size: 13px; } .ad-chk li { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 8px; font-weight: 600; } .ad-chk small { display: block; font-weight: 400; color: var(--muted); font-size: 12px; }
  .ad-chk i { width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 12px; font-weight: 700; background: var(--ok-soft); color: var(--ok); } .ad-chk .no i { background: var(--bad-soft); color: var(--bad); }
  .ad-who { margin: 14px 0 0; padding-top: 10px; border-top: 1px solid var(--line-2); font-size: 13px; }
  .ad-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 20px; margin-bottom: 14px; } .ad-4 span { display: block; font-size: 12px; color: var(--muted); } .ad-4 b { font-size: 21px; color: var(--head); font-variant-numeric: tabular-nums; }
  .ad-next td { color: var(--muted); } .ad-next td b { color: var(--text); }
  .ad-sum { display: grid; grid-template-columns: minmax(0, 1fr) max-content; gap: 8px 14px; font-size: 13.5px; } .ad-sum b { text-align: right; font-variant-numeric: tabular-nums; } .ad-sum span { color: var(--muted); } .ad-sum .t { border-top: 1px solid var(--line); padding-top: 8px; color: var(--head); font-weight: 700; }
  .ad-ms { display: flex; flex-wrap: wrap; gap: 6px; } .ad-ms button, .ad-rs button { height: 32px; padding: 0 10px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); font-size: 12.5px; cursor: pointer; } .ad-ms button[aria-pressed="true"], .ad-rs button[aria-pressed="true"] { background: var(--inv); color: var(--on-inv); border-color: var(--inv); }
  .ad-pick { display: grid; gap: 8px; } .ad-pick label { display: flex; gap: 10px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 9px; cursor: pointer; font-size: 13px; font-weight: 600; } .ad-pick label:has(:checked) { border-color: var(--brand); background: var(--brand-soft); } .ad-pick label:has(:disabled) { opacity: .6; cursor: not-allowed; } .ad-pick small { display: block; font-weight: 400; color: var(--muted); } .ad-pick input { width: 17px; height: 17px; accent-color: var(--brand); flex: none; }
  .ad-dlg { border: 1px solid var(--line); border-radius: 12px; background: var(--surface); color: var(--text); padding: 18px 20px; width: 460px; max-width: calc(100vw - 24px); max-height: calc(100vh - 24px); overflow: auto; box-shadow: var(--shadow); } .ad-dlg::backdrop { background: var(--scrim); } .ad-dlg h3 { font-size: 16px; color: var(--head); margin-bottom: 12px; } .ad-dlg-b { display: grid; gap: 12px; } .ad-err { min-height: 20px; margin: 8px 0; font-size: 13px; }
  .ad-ph { width: 390px; max-width: 100%; border: 1px solid var(--line-strong); border-radius: 22px; overflow: hidden; background: var(--paper); flex: none; } .ad-phs { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
  .ad-ph-top { background: var(--rail); color: var(--on-rail); padding: 14px 16px; } .ad-ph-top b { display: block; font-size: 17px; } .ad-ph-top small { color: var(--rail-muted); } .ad-ph-b { padding: 14px; display: grid; gap: 10px; font-size: 14.5px; }
  .ad-ph-hero { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 16px; display: grid; gap: 8px; } .ad-ph-hero b { font-size: 34px; line-height: 1.1; color: var(--head); font-variant-numeric: tabular-nums; } .ad-ph-hero small { color: var(--muted); font-size: 13.5px; }
  .ad-ph-c { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 12px 14px; display: flex; justify-content: space-between; gap: 10px; } .ad-ph-c span { color: var(--muted); } .ad-ph-l { display: grid; grid-template-columns: 1fr max-content; gap: 8px; padding: 0 14px; } .ad-ph-l b { font-variant-numeric: tabular-nums; } .ad-lab { font-weight: 650; margin-top: 4px; }
  .ad-go { height: 48px; border-radius: 10px; border: 0; background: var(--brand); color: var(--on-brand); font-weight: 700; font-size: 15px; cursor: pointer; } .ad-go.two { background: var(--surface); color: var(--brand); border: 1px solid var(--line-strong); } .ad-rs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } .ad-rs button { height: 46px; font-size: 14px; padding: 0 4px; }
  .ad-big { display: grid; gap: 6px; font-weight: 650; } .ad-big input { height: 56px; border: 1px solid var(--field-line); border-radius: 10px; background: var(--field); font-size: 26px; font-weight: 700; padding: 0 14px; width: 100%; }
  .ad-steps { list-style: none; margin: 0; padding: 4px 14px; display: grid; gap: 14px; } .ad-steps li { display: flex; align-items: center; gap: 10px; color: var(--muted); } .ad-steps li::before { content: ""; width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--line-strong); flex: none; } .ad-steps li.on { color: var(--text); font-weight: 600; } .ad-steps li.on::before { background: var(--ok); border-color: var(--ok); } .ad-steps small { margin-left: auto; color: var(--warn); font-weight: 600; }
  .ad-paper { background: var(--surface); border: 1px solid var(--line-strong); border-radius: 4px; padding: 28px 32px; max-width: 760px; font-size: 13.5px; display: grid; gap: 18px; } .ad-paper header { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; border-bottom: 2px solid var(--head); padding-bottom: 10px; } .ad-paper .co, .ad-paper h2 { font-size: 18px; color: var(--head); } .ad-paper .r { text-align: right; } .ad-paper small { display: block; color: var(--muted); font-size: 12px; }
  .ad-paper .kv { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 7px 20px; } .ad-paper .kv > span { color: var(--muted); } .ad-paper .big { font-size: 20px; } .ad-paper .say { line-height: 1.6; max-width: 65ch; } .ad-paper .thumb { display: flex; justify-content: flex-start; } .ad-paper .thumb i { display: block; width: 84px; height: 96px; border: 1px dashed var(--line-strong); border-radius: 6px; margin-bottom: 4px; }
  .ad-paper footer { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin-top: 44px; } .ad-paper footer span { border-top: 1px solid var(--line-strong); padding-top: 4px; font-size: 12px; color: var(--muted); } .ad-paper .pt { width: 100%; border-collapse: collapse; } .ad-paper .pt th, .ad-paper .pt td { padding: 6px 8px; border-bottom: 1px solid var(--line); text-align: left; } .ad-paper .pt .n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; } .ad-paper .pt tfoot td { font-weight: 700; }
  @media (max-width: 1100px) { .ad-k { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 760px) { .ad-rq { grid-template-columns: minmax(0, 1fr); } .ad-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 600px) { .ad-paper { padding: 18px 14px; } .ad-paper .r { text-align: left; } .ad-ms button { height: 38px; } .ad-act .btn { flex: 1 1 auto; justify-content: center; } }
  @media print { .ad-pbar, .ph { display: none !important; } .ad-paper { border: 0; padding: 0; max-width: none; } }`;
  document.head.appendChild(st);
})();
