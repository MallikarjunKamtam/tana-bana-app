/* WhatsApp summary: who may get it, today's figures, the message text, the shared "send now" dialog, schedules and the send log.
   Used by Home, the WhatsApp button in the top bar (assets/app.js), screens/wa-summary.js and screens/users.js.
     TB.day                       today's figures, one place for Home and the message
     TB.waSummary.can(key, who)   key = 'demand' (get one now) or 'plan' (manage schedules)
     TB.waSummary.text(o)         message text. o = { role, scope, secs, len, about, unit }
     TB.waSummary.open()          the dialog
   Design mock: nothing is sent and nothing leaves this Mac. CSS prefix: wa-. */
(function () {
  const W = (TB.waSummary = {}), esc = TB.esc, n = TB.n, sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

  /* ---------- today's figures ---------- */
  const D = (TB.day = {
    date: '26 Dec 2026', effTarget: 85, seconds: 2.0, stitchOn: 26, stitchAll: 28,
    present: { u1: 46, u2: 7, u3: 45, u4: 9, u5: 5 }, absent: 9, half: 3,
    dispatch: { no: 'INV-1212', party: 'Deccan Hotel Supplies', pcs: 1200, val: 223200 },
    payBy: 1395347, payOn: '2 Jan', payHold: 181895, late: 3,
  });
  D.unit = (id) => (DB.units || []).find((u) => u.id === id);
  D.coUnits = (co) => (DB.units || []).filter((u) => (u.co || 'c1') === co).map((u) => u.id);
  D.looms = (ids) => { const a = DB.looms.filter((l) => !ids || ids.includes(l.unit)); return { all: a.length, run: a.filter((l) => l.status === 'run').length, stop: a.filter((l) => l.status !== 'run').sort((x, y) => y.stopMin - x.stopMin) }; };
  /* ---------- production: every figure comes from TB.ls (assets/loomspec.js), none is typed here ----------
     ids = units, nothing = the whole group. D.now = woven so far today by the loom board at TB.ls.NOW, with plan = what the full day should give */
  const SUMS = ['m', 'kg', 'pcs'], join = (a) => SUMS.reduce((o, k) => Object.assign(o, { [k]: sum(a, (x) => x[k]) }), {});
  const wUnits = (ids) => TB.ls.WEAVE.filter((u) => !ids || ids.includes(u)), each = (ids, f) => { const us = wUnits(ids); return us.length === TB.ls.WEAVE.length ? [f({})] : us.map((u) => f({ unit: u })); };
  D.now = (ids) => { const a = each(ids, (o) => TB.ls.day(TB.ls.NOW.date, o)); return Object.assign(join(a), { plan: join(a.map((x) => x.plan)) }); };
  D.kg = (ids) => D.now(ids).kg;
  D.month = (ids, period) => { const a = each(ids, (o) => TB.ls.month(period || 'dec', o)), h = sum(a, (x) => x.hours); return Object.assign(join(a), { hours: h, eff: h ? sum(a, (x) => x.eff * x.hours) / h : null, days: Math.max(0, ...a.map((x) => x.days)) }); };
  D.daily = (ids) => { const a = each(ids, (o) => TB.ls.daily('dec', o)); return !a.length ? [] : a[0].map((d, i) => { const x = a.map((l) => l[i]), h = sum(x, (y) => y.hours); return Object.assign(join(x), { date: d.date, eff: sum(x, (y) => y.eff * y.hours) / h }); }); };
  /* change of an average day against November, in % */
  D.vsNov = (f) => { const a = D.month(null), b = D.month(null, 'nov'); return Math.round(((f(a) / a.days) / (f(b) / b.days) - 1) * 1000) / 10; };
  /* Packing rule: what is woven gets packed, less cutting, stitching and seconds. So the goods between loom and bale stay the same over the month.
     Party designs are not our towels and are not counted. Today = the part of the shift of Unit 3 that has passed */
  const own = (period) => sum(Object.values(TB.stock.made(period)), (x) => x), part = (u) => { const C = TB.calc, x = C.shiftOf(u, 'G'), len = C.shiftMin(x); return Math.max(0, Math.min(1, (C.hm(TB.ls.NOW.t) - C.hm(x.s)) / len)); }, r10 = (x) => Math.round(x / 10) * 10;
  D.packedMonth = (period) => Math.round(own(period || 'dec') * TB.stock.good());
  D.packDaily = () => { const o = {}; TB.stock.cells('dec').forEach((x) => { o[x.iso] = (o[x.iso] || 0) + x.pcs; }); return Object.keys(o).sort().map((k) => Math.round(o[k] * TB.stock.good())); };
  D.finish = () => { const C = TB.calc, k = (s) => C.losses([s]).reduce((x, l) => x * (1 - l / 100), 1), cut = (own('dec') / D.month().days) * part('u3') * k('cut'); return { cut: r10(cut), stitched: r10(cut * k('stitch') * 0.985), checked: r10(cut * k('stitch') * 0.97), packed: r10(cut * k('stitch') * 0.97 * (1 - D.seconds / 100)) }; }; // each step is a little behind the one before
  /* every metre of cloth needs one metre of pile beam and one of ground beam. TB.stock.SETM = metres on one beam */
  D.warp = () => { const m = r10((D.month().m / D.month().days) * 2 * part('u2')); return { m, beams: Math.floor(m / TB.stock.SETM) }; };
  D.people = (ids) => { const us = (DB.units || []).filter((u) => !ids || ids.includes(u.id)); return { in: sum(us, (u) => D.present[u.id] || 0), all: sum(us, (u) => u.staff) }; };
  D.hm = (min) => min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
  /* what the page may show now: company and unit from the top bar. A supervisor always gets the own unit.
     unit = set when one unit is picked (or for a supervisor), all = the whole group */
  /* a trial set-up (Register your company) may have no looms, no finishing or other companies than the sample ones.
     D.scr = is this screen part of the set-up. D.open = sample units that fit the set-up. D.cos = sample companies that belong to it */
  D.scr = (id) => typeof TB.navAllowedByModules !== 'function' || !TB.state.setup || TB.navAllowedByModules(id, TB.state.setup);
  const list = () => (typeof TB.coList === 'function' ? TB.coList() : []), NEEDS = { u1: 'looms', u2: 'warping', u3: 'finishing', u4: 'looms', u5: 'looms' };
  D.cos = () => { const l = list(); return (DB.companies || []).map((c) => c.id).filter((id) => !l.length || l.some((c) => c.id === id)); };
  D.open = () => { const cs = D.cos(); return (DB.units || []).filter((u) => cs.includes(u.co || 'c1') && D.scr(NEEDS[u.id])).map((u) => u.id); };
  D.owner = () => { const a = (TB.state.setup || {}).answers || {}; return (a.group ? a.group.name : a.company) || (DB.group || {}).name || DB.company; };
  /* none = nothing is entered for what is picked, so a screen shows its empty state */
  D.scope = () => {
    const us = DB.units || [], sup = TB.state.role === 'sup', show = (c) => typeof TB.coShow !== 'function' || TB.coShow(c), fit = D.open(), open = fit.filter((id) => show(D.unit(id).co || 'c1'));
    const mine = W.me(), unit = sup ? (mine && fit.includes(mine.scope) ? mine.scope : null) : open.includes(TB.state.unit) ? TB.state.unit : null, ids = unit ? [unit] : sup ? [] : open, cos = unit ? [D.unit(unit).co || 'c1'] : sup ? [] : D.cos().filter(show);
    const all = ids.length === us.length, grp = list().length > 1, co = typeof TB.co === 'function' ? TB.co() : 'all';
    return { unit, ids, cos, all, grp, none: !cos.length, has: (u) => ids.includes(u), name: unit ? D.unit(unit).name : !list().length || !cos.length ? (co === 'all' ? D.owner() : TB.coName(co)) : all ? (grp ? 'whole group' : 'all units') : cos.map((c) => TB.coName(c)).join(' and ') };
  };
  D.monthKg = (ids) => D.month(ids).kg;
  D.effOf = (ids) => D.month(ids).eff;
  /* money of these companies from the one source, TB.purchase.month (assets/purchase.js), added up */
  D.money = (cos, period) => { const o = {}; cos.forEach((co) => Object.entries(TB.purchase.month(period || 'dec', { co })).forEach(([k, v]) => { o[k] = (o[k] || 0) + v; })); return o; };
  /* December sales before GST. Whole group: sales between our own companies are out. Fewer companies: they stay in, as on Group view */
  D.sales = (cos) => { const F = cos.map(TB.grp.fin), M = D.money(cos), out = M.salesOutside, nov = D.money(cos, 'nov').salesOutside, own = sum(F, (f) => f.icSale + f.icJw), whole = cos.length === (DB.companies || []).length; return { out, own, whole, val: whole ? out : out + own, pcs: M.pcsDispatched, invoices: M.invoices, vsNov: out && nov ? Math.round((out / nov - 1) * 1000) / 10 : 0 }; };
  /* returns and papers of these companies (nothing = all companies the user may see), counted from the returns data */
  D.returns = (cos) => {
    const P = TB.purchase, T = TB.docs, mine = (x) => { const c = x.co || 'c1'; return cos ? cos.includes(c) : typeof TB.coShow !== 'function' || TB.coShow(c); };
    const gaps = T.gaps(T.RECORDS.filter(mine)).map((g) => ({ id: g.r.id, t: g.c.t, st: g.c.st }));
    const wait = TB.NOTES.filter((x) => x.kind === 'scn' && x.state === 'draft' && mine(x)), late = gaps.filter((g) => g.st === 'late').map((g) => P.get(g.id)).filter(Boolean), open = TB.CASES.filter((c) => c.open && mine(c));
    return { wait, waitVal: sum(wait, P.val), late, lateDays: 12, hold: sum(open, (c) => c.hold || 0), gaps, open: open.length };
  };

  /* ---------- people and permission ---------- */
  W.LIMIT = 6; // summaries on demand per user and day
  W.PERM = { super: { demand: true, plan: true }, admin: { demand: true, plan: true }, sup: { demand: true, plan: false }, emp: { demand: false, plan: false } };
  W.PEOPLE = [
    { id: 'E-001', role: 'super', scope: 'all', ok: true, opt: true, demand: true }, { id: 'E-004', role: 'admin', scope: 'all', ok: true, opt: true, demand: true },
    { id: 'E-011', role: 'sup', scope: 'u1', ok: true, opt: true, demand: true }, { id: 'E-012', role: 'sup', scope: 'u1', ok: true, opt: false, demand: false },
    { id: 'E-021', role: 'sup', scope: 'u2', ok: false, opt: false, demand: false }, { id: 'E-031', role: 'sup', scope: 'u3', ok: true, opt: true, demand: true },
    { id: 'E-024', role: 'sup', scope: 'u4', ok: true, opt: true, demand: true }, { id: 'E-026', role: 'sup', scope: 'u5', ok: true, opt: false, demand: false },
  ].map((p) => { const e = DB.employees.find((x) => x.id === p.id) || { name: p.id, job: '' }; return Object.assign(p, { name: e.name, job: e.job, phone: '+91 98xxx xx' + String((parseInt(p.id.slice(2), 10) * 389) % 9000 + 1000).slice(-3), used: 0 }); });
  W.PEOPLE[0].used = 1;
  W.me = () => W.PEOPLE.find((p) => p.role === TB.state.role) || null; // "View as Supervisor" looks at the mock as Prakash Yemul, Unit 1
  W.can = (key, who) => { const p = who || W.me(); if (!p || !W.PERM[p.role][key]) return false; return p.role === 'sup' && key === 'demand' ? p.demand : true; };
  W.ready = (p) => p.ok && p.opt;
  W.setPerm = (role, key, on) => {
    W.PERM[role][key] = on;
    if (key === 'plan') (TB.NAV || []).forEach((g) => g.items.forEach((it) => { if (it.id === 'wa-summary') it.r = ['super', 'admin', 'sup', 'emp'].filter((x) => W.PERM[x].plan).join(' '); })); // the menu entry follows the permission
    W.sync();
  };

  /* ---------- scope: whole group, one company or one unit ---------- */
  W.scopes = (p) => {
    p = p || W.me() || W.PEOPLE[0];
    if (p.role === 'sup') return [[p.scope, D.open().includes(p.scope) ? D.unit(p.scope).name : 'Your unit']];
    const cos = list(), okIds = p.role === 'admin' && TB.state.role === 'admin' && TB.coAllowed ? TB.coAllowed() : cos.map((c) => c.id), mine = cos.filter((c) => okIds.includes(c.id));
    const r = (mine.length === cos.length ? [['all', cos.length ? 'Whole group' : D.owner()]] : []).concat(mine.map((c) => [c.id, c.name]), D.open().map(D.unit).filter((u) => !cos.length || okIds.includes(u.co || 'c1')).map((u) => [u.id, u.name]));
    return r.length ? r : [['none', 'No company is open for you']];
  };
  W.scopeName = (s) => (s === 'all' || s === 'none' ? D.owner() : (list().concat(DB.companies || []).find((c) => c.id === s) || D.unit(s) || {}).name || s);

  /* ---------- the message ---------- */
  W.SECS = [['top', 'Needs you', 'Top 3 things to decide'], ['prod', 'Production', 'Woven, warped, cut, stitched, packed'], ['loom', 'Looms', 'Running, efficiency, long stops'], ['stock', 'Stock alerts', 'Low, too much, dead, yarn to order'], ['sale', 'Dispatch and sales', 'Dispatch, orders due'], ['cash', 'Money', 'To collect and to pay, only with rupees', true], ['jw', 'Jobwork', 'Late lots and loss over the limit'], ['ret', 'Returns and claims', 'Notes, yarn on hold, papers'], ['adv', 'Employee advances', 'Given, to deduct, requests, only with rupees', true], ['ppl', 'Attendance', 'Present and absent']];
  W.ABOUT = { today: 'Today', yday: 'Yesterday', week: 'This week', month: 'This month' };
  W.allowedSecs = (role) => W.SECS.filter((s) => !s[3] || role === 'super' || role === 'admin');
  const cr = (v) => TB.cr(v), list3 = (a, k) => a.slice(0, k).join(', ') + (a.length > k ? ` +${a.length - k}` : '');
  W.text = (o) => {
    const role = o.role || 'super', scope = o.scope || 'all', long = o.len !== 'short', money = role === 'super' || role === 'admin', about = o.about || 'today', now = about === 'today';
    const isU = /^u/.test(scope), fit = D.open(), full = fit.length === (DB.units || []).length, ids = isU ? [scope] : scope === 'all' ? (full ? null : fit) : D.coUnits(scope).filter((u) => fit.includes(u)), has = (u) => !ids || ids.includes(u), main = !isU && (scope === 'all' ? D.cos().includes('c1') : scope === 'c1'); // main = the company that buys, finishes and sells
    const date = { today: '26 Dec 2026', yday: '25 Dec 2026', week: '21 to 26 Dec 2026', month: '1 to 26 Dec 2026' }[about], head = [`*${W.scopeName(scope)}*`, `${W.ABOUT[about]}, ${date}`];
    if (isU ? !fit.includes(scope) : scope === 'all' ? !D.cos().length : !D.cos().includes(scope)) return head.concat('', 'Nothing is entered yet. The figures come with the first entries.').join('\n');
    const L = D.looms(ids), S = TB.stock, B = S.build(), cos = isU ? [D.unit(scope).co || 'c1'] : scope === 'all' ? D.cos() : [scope], R = D.returns(cos), J = TB.jw, out = {}, add = (k, a) => { a = a.filter(Boolean); if (a.length) out[k] = a; };
    const sku = (r) => `${r.col} ${r.size}`, yarn = B.matBad.filter((m) => m.u === 'kg'), so = DB.orders.find((x) => x.no === 'SO-0418');
    const lname = (l) => `Loom ${l.no}, ${(l.reason.split(' · ')[1] || l.reason).toLowerCase()}, ${D.hm(l.stopMin)}`, bad = L.stop.filter((l) => l.stopMin >= 240);
    /* top 3, by who reads it */
    const top = [];
    if (main) { if (D.scr('yarn-stock')) yarn.forEach((m) => top.push(m.hold ? `Order ${m.t.replace('2/40s dyed, maroon', 'maroon border yarn')}. ${n(m.hold)} kg is on hold, none can be used` : `Order ${m.t}`)); if (money && R.wait.length && D.scr('returns')) top.push(`Approve ${R.wait.length} credit note${R.wait.length === 1 ? '' : 's'}, ${TB.inr(R.waitVal)}`); if (has('u3') && D.scr('sales')) top.push(`${so.no} is due in 2 days, ${n(so.qty - so.done)} pcs to pack`); }
    if (scope === 'u3') top.push(`${so.no} is due in 2 days, ${n(so.qty - so.done)} pcs to pack`, 'Seconds are at the limit of 2%', 'Return truck for 14 bags comes on 28 Dec');
    if (scope === 'u2') top.push('Loom 29 waits for a beam', '3,000 kg twisted yarn is due on 28 Dec', 'Move 14 bags on hold to the gate by 28 Dec');
    if (!main && scope !== 'u2' && scope !== 'u3') { bad.forEach((l) => top.push(`${lname(l)} stopped`)); if (!bad.length) L.stop.forEach((l) => top.push(`${lname(l)} stopped`)); }
    add('top', top.slice(0, long ? 3 : 2).map((t, i) => `${i + 1}. ${t}`));
    /* production */
    const dy = L.all ? D.daily(ids) : [], w = !L.all ? 0 : { today: D.kg(ids), yday: (dy[dy.length - 2] || { kg: 0 }).kg, week: sum(dy.slice(-6), (x) => x.kg), month: D.monthKg(ids) }[about], F = D.finish(), WP = D.warp();
    add('prod', [L.all && `Woven *${n(w)} kg*${now ? ` by ${TB.ls.NOW.t}, plan for the day ${n(D.now(ids).plan.kg)} kg` : ''}`, now && has('u2') && `Warped ${n(WP.m)} m, ${WP.beams} beam${WP.beams === 1 ? '' : 's'} full`, now && has('u3') && long && `Cut ${n(F.cut)}, stitched ${n(F.stitched)}`, now && has('u3') && `Packed *${n(F.packed)} pcs*, seconds ${TB.pct(D.seconds)}`, about === 'month' && has('u3') && `Packed *${n(D.packedMonth())} pcs*`]);
    const eff = D.effOf(ids);
    if (L.all) add('loom', [now && `*${L.run} of ${L.all}* running now`, eff && `Efficiency ${TB.pct(eff)} this month, target ${D.effTarget}%`].concat(!now ? [] : long ? bad.slice(0, 3).map((l) => `${lname(l)}`) : bad.length ? [`${bad.length} stopped over 4 hours`] : []));
    if (main || scope === 'u3') { const low = B.by('low').slice().sort((a, b) => a.cover - b.cover), hi = B.by('high'), dead = B.by('dead'); add('stock', [`Low: *${low.length}*${long ? ` (${list3(low.map(sku), 3)})` : ''}`, `Too much: *${hi.length}*${long ? ` (${list3(hi.map(sku), 2)})` : ''}`, dead.length && `No sale for ${S.R.dead} days: ${dead.length}`, main && `Order today: ${list3(B.matBad.map((m) => ({ b40: 'maroon border yarn', poly60: 'bath poly bags', care: 'care labels', brand: 'Coastal labels' }[m.id] || m.t)), long ? 4 : 1)}`]); }
    else if (scope === 'u1' || scope === 'u2') { const wf = B.mats.find((m) => m.id === 'w10'); add('stock', [`${scope === 'u1' ? 'Do not start new maroon borders' : 'Maroon border yarn: none to use'}, ${n(R.hold)} kg on hold`, `Weft yarn lasts ${S.days(wf.cover)}, new truck is at the gate`]); }
    const sales = money && !isU ? D.sales(cos) : null;
    if (sales && !main) add('sale', [`Sales this month: *${cr(sales.val)}*`, `To our own companies: ${cr(sales.own)}`]);
    if (main || scope === 'u3') add('sale', [now && has('u3') && `To load: ${D.dispatch.no}, ${n(D.dispatch.pcs)} pcs, ${D.dispatch.party}${money ? `, ${TB.inr(D.dispatch.val)}` : ''}`, money && main && `This month: *${cr(sales.val)}*, ${n(sales.pcs)} pcs, ${sales.invoices} invoices${sales.whole ? '' : ` and ${cr(sales.own)} inside the group`}`, long && has('u3') && `${so.no}: ${n(so.done)} of ${n(so.qty)} ready, due 28 Dec`]);
    const mo = money && !isU ? D.money(cos) : null;
    if (mo) add('cash', [mo.receivable > 0 && `To collect *${cr(mo.receivable)}*${mo.overdue ? `, overdue *${cr(mo.overdue)}*` : ''}`, main ? `To pay by ${D.payOn}: *${cr(D.payBy)}*` : mo.payable > 0 && `To pay suppliers: *${cr(mo.payable)}*`, main && long && `Hold ${TB.inr(D.payHold)} of it, Krishna Valley claim`]);
    if (J && (main || scope === 'u2' || scope === 'u3')) { const pr = scope === 'u2' ? ['tfo'] : scope === 'u3' ? ['dye'] : ['tfo', 'dye'], late = J.OPEN.filter((x) => x.late && pr.includes(x.proc)).sort((a, b) => b.late - a.late), over = J.LOTS.filter((l) => pr.includes(l.proc) && / Dec 2026$/.test(l.back) && J.balance(l).over); add('jw', [late.length ? `Late: *${late.length} lot${late.length === 1 ? '' : 's'}*` : 'Nothing late'].concat(long ? late.slice(0, 3).map((x) => `${x.code}, ${x.party}, ${x.late} days late`) : []).concat(over.length ? [`Loss over limit: ${over.map((l) => `${l.code} ${TB.pct(J.balance(l).pct)}`).join(', ')}`] : [])); }
    if (!isU || scope === 'u2' || scope === 'u3') add('ret', [money && R.wait.length && `${R.wait.length} credit note${R.wait.length === 1 ? '' : 's'} to approve`, scope !== 'u3' && R.hold && `${n(R.hold)} kg yarn on hold`, !isU && R.late.length && `${R.late.length} supplier credit note ${R.lateDays} days late, ${R.late[0].party}`, !isU && R.gaps.length && `${R.gaps.length} paper${R.gaps.length === 1 ? '' : 's'} missing`, scope === 'u3' && '1 wet bale is coming back on 29 Dec']);
    if (money && TB.adv && TB.adv.totals) { const f = isU ? { unit: scope } : scope === 'all' ? {} : { co: scope }, t = TB.adv.totals(f); if (t.people || t.waiting) add('adv', [`Out: *${TB.inr(t.out)}*, ${t.people} ${t.people === 1 ? 'person' : 'people'}`, long && `To take from December wages: ${TB.inr(t.can)}`, long && t.behind > 0 && `Behind plan: ${TB.inr(t.behind)}`, t.waiting && `${t.waiting} request${t.waiting === 1 ? '' : 's'} waiting for you`]); }
    const P = D.people(ids); if (now) add('ppl', [`*${P.in} of ${P.all}* present${!ids && long ? `, ${D.absent} absent, ${D.half} half day` : ''}`]);
    /* a part without its screens in this set-up stays out */
    const PART = { stock: ['towel-stock', 'looms'], sale: ['sales'], cash: ['sales', 'inward'], jw: ['jw-ledger'], ret: ['returns'], adv: ['advances'], ppl: ['employees'] };
    Object.keys(PART).forEach((k) => { if (!PART[k].some(D.scr) || (k === 'ppl' && !P.all)) delete out[k]; });
    const picked = (o.secs || []).length || !o.secs, order = (o.secs || W.SECS.map((s) => s[0])).filter((k) => out[k] && W.allowedSecs(role).some((s) => s[0] === k));
    return head.concat(order.flatMap((k) => ['', `*${W.SECS.find((s) => s[0] === k)[1]}*`].concat(out[k])), order.length ? [] : ['', picked ? 'Nothing to report in these parts.' : 'Nothing picked. Tick at least one part.'], long ? ['', 'Open the portal for the full view.'] : []).join('\n');
  };
  W.html = (t) => esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  W.bubble = (t, time) => `<div class="wa-chat"><div class="wa-hd"><span class="wa-logo">${TB.icon('wa-summary')}</span><span><b>${esc(D.owner())}</b><small>business account</small></span></div><div class="wa-b">${W.html(t)}<em>${time || '8:00 pm'}</em></div></div>`;
  W.secBoxes = (role, on, name) => `<div class="wa-secs">${W.allowedSecs(role).map((s) => `<label><input type="checkbox" data-wa-sec="${s[0]}"${on.includes(s[0]) ? ' checked' : ''}${name ? ` name="${name}"` : ''}><span>${s[1]}<small>${s[2].replace(', only with rupees', '')}</small></span></label>`).join('')}</div>`;

  /* ---------- schedules ----------
     every: day | week | month, days: 0 = Sunday. The mock clock stands at Saturday 26 Dec 2026, 12:10, the same as TB.ls.NOW */
  W.NOW = { day: 6, date: 26, min: 12 * 60 + 10 };
  const all = W.SECS.map((s) => s[0]);
  W.PLANS = [
    { id: 1, name: 'Evening summary', every: 'day', days: [0, 1, 2, 3, 4, 5, 6], at: '20:00', about: 'today', to: ['E-001', 'E-004'], scope: 'all', secs: all, len: 'long', lang: 'English', on: true },
    { id: 2, name: 'Morning, what happened yesterday', every: 'day', days: [1, 2, 3, 4, 5, 6], at: '07:30', about: 'yday', to: ['E-001'], scope: 'all', secs: ['top', 'prod', 'loom', 'cash'], len: 'short', lang: 'English', on: true },
    { id: 3, name: 'Unit 1, end of shift A', every: 'day', days: [1, 2, 3, 4, 5, 6], at: '15:15', about: 'today', to: ['E-011'], scope: 'u1', secs: ['top', 'prod', 'loom', 'stock', 'ppl'], len: 'long', lang: 'Marathi', on: true },
    { id: 4, name: 'Weekly review', every: 'week', days: [6], at: '19:00', about: 'week', to: ['E-001', 'E-004'], scope: 'all', secs: ['top', 'prod', 'stock', 'sale', 'cash', 'jw', 'ret'], len: 'long', lang: 'English', on: true },
    { id: 5, name: 'Month end', every: 'month', days: [], at: '20:30', about: 'month', to: ['E-001'], scope: 'all', secs: ['prod', 'stock', 'sale', 'cash', 'jw', 'ret'], len: 'long', lang: 'English', on: false },
  ];
  W.LANGS = ['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu'];
  W.DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  W.time = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  W.when = (p) => (p.every === 'month' ? 'Last day of the month' : p.every === 'week' ? 'Every ' + (p.days.map((d) => W.DAYS[d]).join(', ') || 'week') : p.days.length === 7 ? 'Every day' : p.days.length === 6 && !p.days.includes(0) ? 'Monday to Saturday' : p.days.map((d) => W.DAYS[d]).join(', '));
  W.next = (p) => {
    if (!p.on) return 'Switched off';
    const [h, m] = p.at.split(':').map(Number), at = h * 60 + m, N = W.NOW, label = (k) => { const x = new Date(Date.UTC(2026, 11, N.date + k)); return `${k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : W.DAYS[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + (x.getUTCMonth() ? 'Dec' : 'Jan')}, ${W.time(p.at)}`; };
    if (p.every === 'month') return label(5);
    for (let k = 0; k < 8; k++) if (p.days.includes((N.day + k) % 7) && (k > 0 || at > N.min)) return label(k);
    return 'Pick a day';
  };

  /* ---------- send log, newest first ---------- */
  W.LOG = (() => {
    const out = [], P = (id) => W.PEOPLE.find((p) => p.id === id).name, add = (d, t, id, plan, st, why) => out.push({ d: `${d} Dec`, t, who: P(id), pid: id, plan, kind: plan ? 'Scheduled' : 'On demand', st, why: why || '' });
    for (let d = 26; d > 16 && out.length < 30; d--) {
      const wd = (d - 26 + 6 + 70) % 7;
      if (d < 26) { add(d, '8:00 pm', 'E-001', 'Evening summary', 'read'); add(d, '8:00 pm', 'E-004', 'Evening summary', d === 22 ? 'failed' : 'read', d === 22 ? 'Phone was off for 24 hours' : ''); if (wd === 6) add(d, '7:00 pm', 'E-001', 'Weekly review', 'read'); }
      if (d === 24) add(d, '5:48 pm', 'E-031', '', 'read'); if (d === 21) add(d, '1:20 pm', 'E-001', '', 'read');
      if (wd && d < 26) add(d, '3:15 pm', 'E-011', 'Unit 1, end of shift A', d === 25 ? 'delivered' : d === 23 ? 'failed' : 'read', d === 23 ? 'WhatsApp service was down, sent as SMS' : '');
      if (d === 26) add(d, '9:12 am', 'E-001', '', 'read');
      if (wd) add(d, '7:30 am', 'E-001', 'Morning, what happened yesterday', 'read');
    }
    return out.slice(0, 30);
  })();
  W.ST = { sent: ['Sent', 'info'], delivered: ['Delivered', 'info'], read: ['Read', 'ok'], failed: ['Failed', 'bad'] };
  const clock = () => { const d = new Date(); return W.time(`${d.getHours()}:${d.getMinutes()}`); };
  W.send = (p, plan, kind) => { const t = clock(); W.LOG.unshift({ d: '26 Dec', t, who: p.name, pid: p.id, plan: plan || '', kind: kind || (plan ? 'Scheduled' : 'On demand'), st: 'sent', why: '' }); return t; };

  /* ---------- the dialog, used by Home and the top bar ---------- */
  let dlg;
  W.open = () => {
    const p = W.me(); if (!W.can('demand')) return;
    const sc = W.scopes(p), co = typeof TB.co === 'function' ? TB.co() : 'all', u = TB.state.unit;
    const st = { scope: (sc.find((s) => s[0] === u) || sc.find((s) => s[0] === co) || sc[0])[0], secs: W.allowedSecs(p.role).map((s) => s[0]), len: 'long', done: '' };
    if (dlg) dlg.remove();
    dlg = document.createElement('dialog'); dlg.className = 'wa-dlg'; dlg.setAttribute('aria-labelledby', 'wa-t'); document.body.appendChild(dlg);
    const T = () => W.text({ role: p.role, scope: st.scope, secs: st.secs, len: st.len }), left = () => W.LIMIT - p.used;
    const draw = () => {
      const ready = W.ready(p);
      dlg.innerHTML = `<div class="wa-top"><div><h2 id="wa-t">${st.done ? 'Sent to your WhatsApp' : 'WhatsApp me today\'s summary'}</h2><p>${esc(p.name)} · ${p.phone}${p.ok ? ' · verified' : ''}</p></div><button type="button" class="btn" data-wa="close" aria-label="Close">Close</button></div>
        <div class="wa-body"><div class="wa-opt">${st.done
          ? `<div class="wa-done" role="status"><i aria-hidden="true"></i><b>Sent at ${st.done}</b><span>to ${p.phone}</span></div><p class="sm muted">${left()} of ${W.LIMIT} left for today. It is also in the <a href="#/wa-summary?tab=log">send log</a>.</p>`
          : `<div class="f"><label for="wa-scope">What to cover</label>${sc.length > 1 ? `<select id="wa-scope">${sc.map(([v, t]) => `<option value="${v}"${v === st.scope ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>` : `<b id="wa-scope">${esc(sc[0][1])}</b>`}</div>
            <div class="f"><label>Length</label><div class="seg" style="align-self:flex-start"><button type="button" data-wa-len="long" class="${st.len === 'long' ? 'on' : ''}">Full</button><button type="button" data-wa-len="short" class="${st.len === 'short' ? 'on' : ''}">Short</button></div></div>
            <div class="f"><label>Parts in the message</label>${W.secBoxes(p.role, st.secs)}</div>${p.role === 'sup' ? '<p class="sm muted">You get your own unit, without rupee amounts.</p>' : ''}`}
          ${TB.note('Nothing is sent from this mock and nothing leaves this Mac. The real product needs the WhatsApp Business service of an approved provider.')}</div>
          <div class="wa-pv">${W.bubble(T(), st.done || clock())}</div></div>
        <div class="wa-ft">${st.done ? '<button type="button" class="btn" data-wa="again">Send another</button><button type="button" class="btn primary" data-wa="close">Done</button>' : `<span class="sm muted">${left() > 0 ? `${left()} of ${W.LIMIT} left for today` : `You have used all ${W.LIMIT} for today. The next one is free tomorrow.`}${ready ? '' : ' · Your number is not verified'}</span><button type="button" class="btn primary" data-wa="send"${left() > 0 && ready && st.secs.length ? '' : ' disabled'}>Send now</button>`}</div>`;
    };
    const pv = () => { dlg.querySelector('.wa-pv').innerHTML = W.bubble(T(), clock()); dlg.querySelector('[data-wa="send"]').disabled = !(left() > 0 && W.ready(p) && st.secs.length); };
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('a')) return dlg.close();
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.waLen) { st.len = b.dataset.waLen; pv(); }
      else if (b.dataset.wa === 'close') dlg.close();
      else if (b.dataset.wa === 'again') { st.done = ''; draw(); }
      else if (b.dataset.wa === 'send') { p.used++; st.done = W.send(p); draw(); dlg.querySelector('.wa-ft .primary').focus(); document.dispatchEvent(new CustomEvent('tb:wa')); }
    });
    dlg.addEventListener('change', (e) => { if (e.target.id === 'wa-scope') st.scope = e.target.value; const k = e.target.dataset.waSec; if (k) st.secs = W.SECS.map((s) => s[0]).filter((x) => (x === k ? e.target.checked : st.secs.includes(x))); pv(); });
    draw(); dlg.showModal();
  };
  /* show the top bar button only to a role that may use it */
  W.sync = () => { const b = document.getElementById('wa-btn'); if (b) b.hidden = !W.can('demand'); document.querySelectorAll('[data-wa-open]').forEach((x) => { x.hidden = !W.can('demand'); }); };
  if (typeof document !== 'undefined' && document.head && document.body !== undefined) {
    const start = TB.start; TB.start = function () { start(); W.sync(); };
    document.addEventListener('change', (e) => { if (e.target.id === 'sel-role') W.sync(); });
    document.addEventListener('click', (e) => { if (e.target.closest('#wa-btn, [data-wa-open]')) W.open(); });
    window.addEventListener('hashchange', () => { if (dlg && dlg.open) dlg.close(); });
    const s = document.createElement('style');
    s.textContent = `
      .wa-btn[hidden], .btn[data-wa-open][hidden] { display: none; }
      .wa-btn .ico { width: 17px; height: 17px; fill: none; stroke: var(--ok); stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; flex: none; }
      @media (max-width: 1240px) { .wa-btn .t { display: none; } }
      @media (max-width: 1024px) { .btn.wa-btn { order: 2; height: 40px; width: 40px; padding: 0; justify-content: center; } }
      .wa-chat { background: var(--surface-2); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; max-width: 370px; width: 100%; margin: 0 auto; }
      .wa-hd { display: flex; gap: 9px; align-items: center; background: var(--rail); color: var(--on-rail); padding: 9px 12px; } .wa-hd b { display: block; font-size: 13.5px; line-height: 1.2; } .wa-hd small { color: var(--rail-muted); font-size: 11px; }
      .wa-logo { width: 30px; height: 30px; border-radius: 50%; background: var(--rail-2); display: grid; place-items: center; flex: none; } .wa-logo .ico { width: 17px; height: 17px; fill: none; stroke: var(--on-rail); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
      .wa-b { background: var(--ok-soft); color: var(--text); border-radius: 4px 12px 12px 12px; margin: 12px 26px 14px 12px; padding: 9px 11px 7px; font-size: 13.5px; line-height: 1.45; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; } .wa-b b { color: var(--head); } .wa-b em { display: block; text-align: right; font-style: normal; font-size: 10.5px; color: var(--muted); margin-top: 3px; }
      .wa-secs { display: grid; gap: 4px; } .wa-secs label { display: flex; gap: 9px; align-items: flex-start; padding: 5px 9px; border: 1px solid var(--line); border-radius: 8px; font-size: 13px; cursor: pointer; background: var(--surface); } .wa-secs label:has(:checked) { border-color: var(--brand); background: var(--brand-soft); } .wa-secs input { width: 16px; height: 16px; margin: 2px 0 0; accent-color: var(--brand); flex: none; } .wa-secs small { display: block; color: var(--muted); font-size: 11.5px; line-height: 1.3; }
      .wa-dlg { width: min(860px, calc(100vw - 24px)); max-width: none; max-height: calc(100dvh - 32px); padding: 0; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); color: var(--text); box-shadow: var(--shadow); overflow: hidden; } .wa-dlg[open] { display: flex; flex-direction: column; } .wa-dlg::backdrop { background: rgba(8, 10, 25, .55); }
      .wa-top { display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; padding: 14px 18px; border-bottom: 1px solid var(--line); } .wa-top h2 { font-size: 17px; color: var(--head); } .wa-top p { font-size: 12.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
      .wa-body { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); gap: 18px; padding: 16px 18px; overflow-y: auto; min-height: 0; } .wa-opt { display: flex; flex-direction: column; gap: 12px; min-width: 0; } .wa-pv { min-width: 0; }
      .wa-ft { display: flex; justify-content: flex-end; align-items: center; gap: 10px; flex-wrap: wrap; padding: 12px 18px; border-top: 1px solid var(--line); background: var(--surface-2); } .wa-ft > span { margin-right: auto; } .btn:disabled { opacity: .5; cursor: not-allowed; }
      .wa-done { border: 1px solid var(--ok); background: var(--ok-soft); border-radius: 10px; padding: 16px; display: grid; justify-items: center; gap: 2px; text-align: center; } .wa-done b { color: var(--ok); font-size: 16px; } .wa-done span { font-size: 13px; } .wa-done i { width: 34px; height: 34px; border-radius: 50%; background: var(--ok); position: relative; margin-bottom: 4px; } .wa-done i::after { content: ""; position: absolute; left: 12px; top: 7px; width: 8px; height: 15px; border: solid var(--surface); border-width: 0 3px 3px 0; transform: rotate(42deg); }
      @media (max-width: 700px) { .wa-body { grid-template-columns: minmax(0, 1fr); padding: 14px 12px; } .wa-pv { order: -1; } .wa-top, .wa-ft { padding: 11px 12px; } .wa-b { margin-right: 16px; } }
      @media (max-width: 600px) { .wa-dlg { width: calc(100vw - 12px); max-height: calc(100dvh - 12px); } .wa-secs label { padding: 9px 10px; } .wa-ft .btn { flex: 1 1 auto; justify-content: center; } .wa-ft > span { flex: 1 1 100%; } }`;
    document.head.appendChild(s);
  }
})();
