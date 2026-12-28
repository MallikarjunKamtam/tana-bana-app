/* Group view: the owner sees all sub-companies in one place, with nothing counted twice.
   Figures come from assets/group.js. Links: ?tab=cards|compare|between|tree|more, ?co=c2 picks a company. */
(function () {
  const G = TB.grp, C = TB.calc, esc = TB.esc, inr = TB.inr, cr = TB.cr, nk = G.nk;
  const TYPES = window.DB.loomTypes || {}, LT = { JP: 'jacquard powerlooms', DR: 'dobby rapier looms', JR: 'jacquard rapier looms' };
  const S = { tab: 'cards' };
  const loomText = (id) => Object.entries(G.dbco(id).looms).map(([k, n]) => `${n} ${LT[k] || TYPES[k] || 'looms'}`).join(', ');
  const facts = (id) => { const L = G.looms(id), f = G.fin(id), p = G.prod(id), s = G.stock(id), run = G.running(id), out = G.DOCS.filter((d) => d.kind === 'jw' && d.from === id).map(G.jw); return { id, L, n: L.length, run, idle: L.length - run, f, p, s, eff: p.eff, jwKg: G.sum(out, (j) => j.left), outKg: G.OUT.jwKg[id], recv: f.recvOut + f.icR, pay: f.payOut + f.icP }; };

  /* what a company sells and buys comes from its settings, never typed here */
  const outText = (id, f) => { const c = G.set1(id); return f.out ? `outside ${cr(f.out)}${G.OUT.who[id] ? ', ' + esc(G.OUT.who[id]) : ''}${c.sellsOut ? '' : ', now off'}` : c.sellsOut ? 'nothing sold outside this month' : 'only to our own companies'; };
  const at = (id, key) => { const h = G.setHead(TB.coList(), id, key); return h === id ? 'own' : `at ${esc(TB.coName(h))}`; };
  const yarnLine = () => { const ids = G.all(), by = {}; ids.forEach((id) => { const h = G.setHead(TB.coList(), id, 'yarnAt'); (by[h] = by[h] || []).push(id); }); return Object.keys(by).length === 1 && ids.length > 1 ? `All yarn sits in one store at ${esc(TB.coName(Object.keys(by)[0]))}.` : 'Yarn stores: ' + Object.entries(by).map(([h, a]) => `${esc(TB.coName(h))} keeps for ${a.length > 1 ? a.length + ' companies' : a[0] === h ? 'itself' : esc(TB.coName(a[0]))}`).join(', ') + '.'; };
  const ALERTS = [
    ['c3', 'bad', 'Jobwork loss is over the limit', () => `${TB.pct(G.jw(G.doc('JI-DEC26-02')).pct)} against ${TB.pct(G.jw(G.doc('JI-DEC26-02')).limit)} on JI-DEC26-02.`, 'inter-company?doc=JI-DEC26-02', () => G.open(G.doc('JI-DEC26-02')) > 0],
    ['c3', 'bad', 'Weft yarn from January is still there', () => `${nk(G.jw(G.doc('JI-JAN26-02')).left)} kg, ${G.jw(G.doc('JI-JAN26-02')).legal} days left before the one year limit.`, 'inter-company?tab=left', () => true],
    ['c3', 'bad', 'Material loan is late', () => { const x = G.ln(G.loan('ML-NOV26-02')); return `${nk(x.bal)} kg of 16s yarn owed to Yemul Udyog, ${x.late} days late.`; }, 'loans?loan=ML-NOV26-02', () => G.ln(G.loan('ML-NOV26-02')).bal > 0],
    ['c2', 'warn', 'Different yarn came back for a loan', () => '300 kg combed in place of carded. You decide.', 'loans?loan=ML-NOV26-04', () => G.loan('ML-NOV26-04').st === 'check'],
    ['c2', 'warn', 'Weft yarn loan waits for a yes', () => '400 kg of 10s OE. Looms 41 to 48 need it tomorrow.', 'loans?loan=ML-DEC26-06', () => G.loan('ML-DEC26-06').st === 'req'],
    ['c2', 'warn', 'Price to approve', () => '4 rapier tapes for Madhavi Udyog at market rate.', 'inter-company?doc=IS-DEC26-07', () => G.state(G.doc('IS-DEC26-07'))[2] === 'price'],
    ['c1', 'bad', '3 lots are late at outside jobworkers', () => 'One dye lot is 31 days at Rangoli Dye House.', 'jw-ledger', () => true],
    ['c1', 'warn', () => 'Buyers owe ' + cr(G.OUT.recv.c1), () => `${inr(G.OUT.over.c1)} of it is overdue.`, 'buyers', () => G.OUT.recv.c1 > 0],
  ];

  function cards(F) {
    return `<div class="gv-cards">${F.map((x) => { const f = x.f; return `<article class="gv-c co-${x.id.slice(1)}"><header><div><b>${esc(TB.coName(x.id))}</b><span>${loomText(x.id)}</span></div>${TB.co() === 'all' ? `<button type="button" class="btn sm" data-goco="${x.id}">Open</button>` : ''}</header>
      <div class="gv-l"><div><b>${x.run}</b><span>running of ${x.n}</span></div><div><b>${x.idle}</b><span>stopped or idle</span></div><div><b>${TB.pct(x.eff)}</b><span>efficiency</span></div></div>
      ${TB.meter(x.eff, { bare: true, tone: C.tone(C.variance(x.eff, 85), 4, 'low'), mark: 85 })}
      <dl><dt>Woven this month</dt><dd>${TB.n(x.p.m)} m<small>${nk(x.p.kg)} kg · ${TB.n(x.p.pcs)} pcs</small></dd>
        <dt>Sales, December</dt><dd>${cr(f.sales)}<small>${outText(x.id, f)}</small></dd>
        <dt>Stock it owns</dt><dd>${cr(x.s.val)}<small>${nk(x.s.kg)} kg</small></dd>
        <dt>To receive</dt><dd>${cr(x.recv)}<small>from own companies ${cr(f.icR)}</small></dd>
        <dt>To pay</dt><dd>${cr(x.pay)}<small>to own companies ${cr(f.icP)}</small></dd>
        <dt>Jobwork out</dt><dd>${nk(x.jwKg + x.outKg)} kg<small>${x.outKg ? `outside ${nk(x.outKg)}, ` : ''}own companies ${nk(x.jwKg)}</small></dd>
        <dt>Set up as</dt><dd class="gv-set">${G.set1(x.id).sellsOut ? 'Sells outside' : 'No outside sales'}<small>${G.set1(x.id).buysOut ? 'buys outside' : 'buys only inside'} · yarn store ${at(x.id, 'yarnAt')} · finished stock ${at(x.id, 'finAt')}</small></dd></dl></article>`; }).join('')}</div>
      <p class="sm muted">Woven is December so far, added loom by loom and shift by shift with formula 12. Pieces are the towels each loom really weaves. 26 December counts as a full day at the expected output.</p>`;
  }
  function totals(F) {
    const one = F.length < G.all().length, t = (f) => G.sum(F, f);
    if (one) return TB.card({ title: 'Totals for the companies you picked', sub: 'Sales to our own companies stay in, because this is not the whole group', body: G.live([['Sales', inr(t((x) => x.f.sales)), 't'], ['Of this, to our own companies', inr(t((x) => x.f.icSale + x.f.icJw))], ['Bought from our own companies', inr(t((x) => x.f.buy))]]) });
    const sal = t((x) => x.f.sales), rem = t((x) => x.f.icSale + x.f.icJw), rc = t((x) => x.recv), pay = t((x) => x.pay), ic = t((x) => x.f.icR);
    const row = (a, b, c, d) => ({ a, b, c, d });
    return TB.card({ title: 'Group total, nothing counted twice', sub: `Inter-company sales removed: <b>${inr(rem)}</b>`, flush: true, body: TB.table({ cols: [{ k: 'a', t: 'December', f: (v) => `<b>${v}</b>` }, { k: 'b', t: 'All companies added', num: true }, { k: 'c', t: 'Between us, removed', num: true, f: (v) => `<span class="badc">− ${v}</span>` }, { k: 'd', t: 'Group', num: true, f: (v) => `<b>${v}</b>` }],
      rows: [row('Sales, before GST', inr(sal), inr(rem), inr(sal - rem)), row('To receive', inr(rc), inr(ic), inr(rc - ic)), row('To pay', inr(pay), inr(ic), inr(pay - ic))] }) + `<div style="padding:12px 16px" class="sm muted">Stock is ${inr(t((x) => x.s.val))}. Material sent for jobwork or lent inside the group is counted once, with its owner or its holder.</div>` });
  }
  function alerts(ids) {
    const a = ALERTS.filter((x) => ids.includes(x[0]) && x[5]());
    return TB.card({ title: 'Needs you', sub: `${a.length} items`, flush: true, body: a.map((x) => `<div class="li ${x[1]}"><span class="bar"></span><div><div class="t">${TB.coTag(x[0])} ${typeof x[2] === 'function' ? x[2]() : x[2]}</div><div class="d">${x[3]()}</div></div><a class="btn sm a" href="#/${x[4]}">Open</a></div>`).join('') || '<div class="empty">Nothing waits for you.</div>' });
  }

  function compare(F) {
    const sm = (f) => G.sum(F, f), R = (t, f, tot) => Object.assign({ t }, Object.fromEntries(F.map((x) => [x.id, f(x)])), { tot });
    const n = sm((x) => x.n), rows = [
      R('Looms', (x) => x.n, n), R('Running now', (x) => x.run, sm((x) => x.run)), R('Efficiency, month', (x) => TB.pct(x.eff), TB.pct(G.effAll(F.map((x) => x.p)))), R('Woven, m', (x) => TB.n(x.p.m), TB.n(sm((x) => x.p.m))), R('Woven, kg', (x) => TB.n(x.p.kg), TB.n(sm((x) => x.p.kg))), R('Woven, pcs', (x) => TB.n(x.p.pcs), TB.n(sm((x) => x.p.pcs))), R('Metres a loom', (x) => TB.n(x.p.m / x.n), TB.n(sm((x) => x.p.m) / n)),
      R('Sales outside', (x) => inr(x.f.out), inr(sm((x) => x.f.out))), R('Sales to own companies', (x) => inr(x.f.icSale), inr(sm((x) => x.f.icSale))), R('Jobwork earned inside', (x) => inr(x.f.icJw), inr(sm((x) => x.f.icJw))), R('Stock value', (x) => inr(x.s.val), inr(sm((x) => x.s.val)))];
    const names = F.map((x) => TB.coName(x.id)), cols = F.map((x) => TB.coColor(x.id)), day = F.map((x) => Object.fromEntries(TB.ls.daily('dec', { co: x.id }).map((d) => [d.iso, d.kg]))), isos = [...new Set(day.flatMap((d) => Object.keys(d)))].sort();
    const stk = G.STOCKROWS.map((r) => Object.assign({ row: r }, r.kg, { tot: G.sum(F, (x) => r.kg[x.id]) })).filter((r) => r.tot);
    return `<div class="stack">${TB.card({ title: 'Side by side', sub: 'Month so far. The total column adds the companies as they are.', flush: true, body: TB.table({ cols: [{ k: 't', t: 'Figure', nowrap: true, f: (v) => `<b>${v}</b>` }].concat(F.map((x) => ({ k: x.id, t: TB.coName(x.id), num: true }))).concat(F.length > 1 ? [{ k: 'tot', t: 'Added', num: true, f: (v) => `<b>${v}</b>` }] : []), rows }) })}
      <div class="grid g2">${TB.card({ title: 'Loom efficiency', sub: 'Month so far, target 85%', body: TB.bar({ labels: names.map((x) => x.replace('Yemul ', 'Y. ').replace('Madhavi ', 'M. ')), series: [{ name: 'Efficiency', data: F.map((x) => x.eff), colors: cols }], target: 85, targetLabel: 'Target 85%', unit: '%', max: 100, h: 220, label: 'Efficiency per company' }) })}
      ${TB.card({ title: 'Kg woven per day, December', sub: 'The bars add up to the kg above. 26 December is the expected full day', right: TB.legend(F.map((x, i) => ({ t: names[i], c: cols[i] }))), body: TB.bar({ labels: isos.map((d) => String(Number(d.slice(8)))), stacked: true, series: F.map((x, i) => ({ name: names[i], color: cols[i], data: isos.map((d) => day[i][d] || 0) })), h: 220, label: 'Kg woven per company' }) })}</div>
      ${TB.card({ title: 'Stock by owner, kg', sub: yarnLine() + ' Each kg still has one owner.', flush: true, body: TB.table({ dense: true, cols: [{ k: 's', t: 'Stage', f: (v, r) => TB.stage(r.row.st, r.row.t) }].concat(F.map((x) => ({ k: x.id, t: TB.coName(x.id), num: true, f: (v) => (v ? TB.n(v) : '-') }))).concat([{ k: 'tot', t: 'Total', num: true, f: (v) => `<b>${TB.n(v)}</b>` }]), rows: stk, foot: Object.assign({ s: 'Total', tot: TB.n(G.sum(stk, (r) => r.tot)) }, Object.fromEntries(F.map((x) => [x.id, TB.n(x.s.kg)]))) }) })}</div>`;
  }

  function between() {
    const ids = G.all(), see = (a, b) => TB.coShow(a) || TB.coShow(b), loansOf = (a, b) => G.LOANS.filter((l) => l.to === a && l.from === b && G.ln(l).bal > 0);
    const rows = ids.map((a) => Object.assign({ a, tot: G.sum(ids.filter((b) => b !== a && see(a, b)), (b) => G.owes(a, b)) }, Object.fromEntries(ids.map((b) => [b, b]))));
    const col = (b) => G.sum(ids.filter((a) => a !== b && see(a, b)), (a) => G.owes(a, b));
    const mx = `<div class="gp-mx">${TB.table({ cols: [{ k: 'a', t: 'Owes, down · To, across', f: (v) => TB.coTag(v, { full: true }) }].concat(ids.map((b) => ({ k: b, t: TB.coName(b), num: true, f: (v, r) => { if (r.a === b) return '<span class="muted">same company</span>'; if (!see(r.a, b)) return '<span class="muted">-</span>'; const o = G.owes(r.a, b), l = loansOf(r.a, b); return `<b>${o ? inr(o) : '-'}</b>${l.map((y) => `<span class="sub">+ ${nk(G.ln(y).bal)} ${y.u} ${esc(y.item.split(',')[0])}</span>`).join('')}`; } }))).concat([{ k: 'tot', t: 'Owes in all', num: true, f: (v) => `<b>${inr(v)}</b>` }]), rows, foot: Object.assign({ a: 'Gets in all', tot: inr(G.sum(rows, (r) => r.tot)) }, Object.fromEntries(ids.map((b) => [b, inr(col(b))]))) })}</div>`;
    const net = ids.flatMap((a, i) => ids.slice(i + 1).filter((b) => see(a, b)).map((b) => { const v = G.owes(a, b) - G.owes(b, a); return v ? `<li>${v > 0 ? G.arrow(a, b, { full: true }) : G.arrow(b, a, { full: true })} <b>${inr(Math.abs(v))}</b></li>` : ''; })).join('');
    const ln = G.LOANS.filter((l) => G.see(l) && G.ln(l).bal > 0);
    return `<div class="stack">${TB.card({ title: 'Who owes whom', sub: 'Open bills with GST, then material to give back in kind', right: TB.btn('Open the entries', 'sm', '#/inter-company'), flush: true, body: mx })}
      <div class="grid g2">${TB.card({ title: 'After setting off both ways', sub: 'One payment for each pair closes everything', body: `<ul class="gv-net">${net || '<li>Nothing open.</li>'}</ul>` })}
      ${TB.card({ title: 'Open loans in kind', sub: 'Not in any rupee total', right: TB.btn('All loans', 'sm', '#/loans'), flush: true, body: TB.table({ dense: true, cols: [{ k: 'no', t: 'Loan', nowrap: true, f: (v) => `<a href="#/loans?loan=${v}">${v}</a>` }, { k: 'w', t: 'Lender, borrower', f: (v, l) => G.arrow(l.from, l.to) }, { k: 'item', t: 'Material', f: esc }, { k: 'b', t: 'Open', num: true, f: (v, l) => `${nk(G.ln(l).bal)} ${l.u}` }, { k: 's', t: 'State', f: (v, l) => TB.pill(G.ln(l).s[0], G.ln(l).s[1]) }], rows: ln }) })}</div></div>`;
  }

  function tree(ids) {
    const D = window.DB, unitsOf = (id) => { const m = {}; G.looms(id).forEach((l) => { (m[l.unit] = m[l.unit] || []).push(l.no); }); D.units.forEach((u) => { if (u.co === id && !m[u.id]) m[u.id] = []; }); return m; };
    const runs = (a) => { const o = []; a.forEach((n) => { const p = o[o.length - 1]; if (p && p[1] === n - 1) p[1] = n; else o.push([n, n]); }); return o.map((r) => TB.loom(r[0] === r[1] ? r[0] : r)).join(' '); };
    return `<div class="stack">${TB.card({ title: 'Parent, company, unit, looms', right: ids.length === G.all().length ? TB.btn('Add a sub-company', 'sm', '#/modules?tab=cos') : '', body: `<div class="gv-tree"><div class="gv-p"><b>${esc((TB.state.setup.answers.group || {}).name || D.group.name)}</b><span>Parent · owner Shrikant · ${D.looms.length} looms</span></div><ul>${ids.map((id) => { const c = G.dbco(id), m = unitsOf(id); return `<li class="co-${id.slice(1)}"><div class="gv-n"><b>${esc(TB.coName(id))}</b><span>${loomText(id)}</span><span class="mono">GSTIN ${G.gstin(id)} (dummy)</span><span>${esc(c.addr)}</span></div><ul>${Object.keys(m).map((u) => { const x = D.units.find((y) => y.id === u) || { name: 'Unit', does: '' }; return `<li><div class="gv-u">${TB.unitTag(u)}<span>${esc(x.name.split(' · ').slice(1).join(' · ') || x.does)}</span>${m[u].length ? runs(m[u]) : '<span class="muted">no looms</span>'}</div></li>`; }).join('')}</ul></li>`; }).join('')}</ul></div>` })}
      ${TB.note('A unit belongs to one sub-company, a loom to one unit. The parent does not make bills. ' + (G.all().some((a) => G.all().some((b) => a !== b && G.sameGst(a, b))) ? 'Some of these companies share a GSTIN: goods between them go on a delivery challan.' : 'Each sub-company bills with its own GSTIN.'))}</div>`;
  }

  function more() {
    const kg = [['c1', 2400], ['c2', 1000], ['c3', 600]], fr = 5200, tot = G.sum(kg, (k) => k[1]), buy = [['c1', 6000], ['c2', 2500], ['c3', 1500]], bt = G.sum(buy, (k) => k[1]), disc = 2;
    const split = (rows, unit, cost, dec) => TB.table({ dense: true, cols: [{ k: 0, t: 'Company', f: (v) => TB.coTag(v, { full: true }) }, { k: 1, t: 'Kg', num: true, f: (v) => TB.n(v) }, { k: 2, t: unit, num: true, f: (v, r) => inr(cost(r[1]), dec) }], rows, foot: { 0: 'Total', 1: TB.n(G.sum(rows, (r) => r[1])), 2: inr(G.sum(rows, (r) => cost(r[1])), dec) } });
    const cs = (t, ex, does) => `<div class="gv-case"><b>${t}</b><p>${ex}</p><p class="muted">${does}</p></div>`;
    return `<div class="stack"><div class="grid g2">${TB.card({ title: 'One truck for three companies', sub: 'Bhima Cargo, ₹5,200, split by kg', body: split(kg, 'Freight', (k) => (fr * k) / tot) })}${TB.card({ title: 'One purchase for the whole group', sub: `10s OE, ${TB.n(bt)} kg. A bigger order gets ₹${disc} a kg less`, body: split(buy, 'Saved', (k) => k * disc) })}</div>
      ${TB.card({ title: 'Other things that happen in a group', body: `<div class="gv-cases">
        ${cs('One person works for two companies', 'Nagesh Konda ties beams at Yemul Industries and Madhavi Udyog.', 'Attendance is marked once with the company. Wages split by beams done, each company pays its part.')}
        ${cs('One order filled by two companies', 'SO-0423: Peacock from Yemul Industries, Paisley rolls from Madhavi Udyog.', 'The buyer gets one invoice from the company that sells. The other company bills it through an inter-company sale.')}
        ${cs('A loom moves to another company', 'For example loom 48 from Yemul Udyog to Madhavi Udyog.', 'This is a sale of an asset with its own invoice. The loom keeps its number and history. Ask the accountant.')}
        ${cs('The group buys together', 'One company places the order and the mill bills it.', 'Or the mill makes one bill per company. If one company takes all, the others get theirs through a sale at cost.')}
      </div>` })}</div>`;
  }

  TB.screen({
    id: 'group', title: 'Group view',
    sub: 'All your companies in one place. Pick one company in the top bar to see only that one.',
    actions: () => TB.btn('Sale and jobwork', '', '#/inter-company') + TB.btn('Material loans', '', '#/loans'),
    render({ params }) {
      const ids = G.ids(); if (params.tab) S.tab = params.tab;
      if (!ids.length) return G.empty();
      const F = ids.map(facts), all = ids.length === G.all().length, t = (f) => G.sum(F, f), n = t((x) => x.n), sal = t((x) => x.f.sales), ic = t((x) => x.f.icSale + x.f.icJw), rem = all ? ic : 0;
      const kpis = `<div class="grid gp-k">${TB.kpi({ label: 'Looms running', value: t((x) => x.run), unit: 'of ' + n, sub: `${ids.length} ${ids.length > 1 ? 'companies' : 'company'}`, tone: 'brand' })}${TB.kpi({ label: 'Efficiency, month', value: TB.n(G.effAll(F.map((x) => x.p)), 1), unit: '%', sub: 'target 85%', tone: 'warn' })}${TB.kpi({ label: 'Woven, December', value: TB.n(t((x) => x.p.kg)), unit: 'kg', sub: `${TB.n(t((x) => x.p.m))} m`, tone: 'ok' })}
        ${TB.kpi({ label: 'Sales, December', value: cr(sal - rem), sub: all ? `${cr(ic)} between us removed` : `${cr(ic)} to own companies`, tone: 'ok' })}${TB.kpi({ label: 'Stock value', value: cr(t((x) => x.s.val)), sub: `${TB.n(t((x) => x.s.kg))} kg` })}</div>`;
      const css = `<style>
        .gv-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(290px, 100%), 1fr)); gap: 14px; }
        .gv-c { background: var(--surface); border: 1px solid var(--line); border-top: 4px solid var(--cf); border-radius: var(--r); box-shadow: var(--shadow); padding: 13px 15px; min-width: 0; display: flex; flex-direction: column; gap: 10px; max-width: 620px; }
        .gv-c header { display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; } .gv-c header b { display: block; font-size: 16px; color: var(--head); } .gv-c header span { font-size: 12.5px; color: var(--muted); }
        .gv-l { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } .gv-l b { display: block; font-size: 20px; color: var(--head); font-variant-numeric: tabular-nums; } .gv-l span { font-size: 11.5px; color: var(--muted); }
        .gv-c dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); margin: 0; font-size: 13px; } .gv-c dt, .gv-c dd { padding: 6px 0; border-top: 1px solid var(--line-2); } .gv-c dt { color: var(--muted); } .gv-c dd { margin: 0; text-align: right; font-weight: 650; font-variant-numeric: tabular-nums; } .gv-c dd small { display: block; font-weight: 400; color: var(--muted); font-size: 11.5px; }
        .gv-net { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; font-size: 13.5px; } .gv-net li { display: flex; flex-wrap: wrap; gap: 6px 12px; justify-content: space-between; align-items: center; }
        .gv-tree ul { list-style: none; margin: 0; padding: 0 0 0 18px; } .gv-tree li { position: relative; padding: 10px 0 0 18px; } .gv-tree li::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; border-left: 2px solid var(--line-strong); } .gv-tree li:last-child::before { height: 28px; bottom: auto; } .gv-tree li::after { content: ""; position: absolute; left: 0; top: 27px; width: 14px; border-top: 2px solid var(--line-strong); }
        .gv-p, .gv-n, .gv-u { border: 1px solid var(--line); border-radius: 9px; padding: 9px 12px; display: flex; flex-wrap: wrap; gap: 3px 14px; align-items: center; font-size: 12.5px; color: var(--muted); min-width: 0; } .gv-p { background: var(--rail); color: var(--rail-fg); border-color: var(--rail); } .gv-p b { color: var(--on-rail); font-size: 15px; } .gv-n { border-left: 4px solid var(--cf); } .gv-n b { color: var(--head); font-size: 14px; }
        .gv-cases { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 24px; font-size: 13px; } .gv-case b { color: var(--head); } .gv-case p { margin-top: 3px; }
        @media (max-width: 600px) { .gv-cases { grid-template-columns: minmax(0, 1fr); } .gv-tree ul { padding-left: 4px; } .gv-tree li { padding-left: 14px; } .gv-tree li::after { width: 10px; } }
      </style>`;
      return css + G.mask(`<div class="stack gp">${kpis}${TB.tabs([
        { k: 'cards', t: 'Companies', cnt: ids.length, html: `<div class="stack">${cards(F)}<div class="grid s32">${totals(F)}${alerts(ids)}</div></div>` }, { k: 'compare', t: 'Compare', html: compare(F) }, { k: 'between', t: 'Who owes whom', html: between() }, { k: 'tree', t: 'Structure', html: tree(ids) }, { k: 'more', t: 'Shared work', html: more() }], S.tab)}
        ${TB.note('Every bill between two of our companies is taken out of the group total, so the group sales are only what outside buyers were billed. This is a management view. The accountant makes the legal accounts per GSTIN.')}</div>`);
    },
    mount(el) { el.addEventListener('click', G._gv || (G._gv = (e) => { const t = e.target.closest('[data-tab]'); if (t && e.target.closest('.gp')) S.tab = t.dataset.tab; const g = e.target.closest('[data-goco]'); if (g) TB.setCompany(g.dataset.goco); })); },
  });
})();
