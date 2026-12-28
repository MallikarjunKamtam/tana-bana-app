/* Home: the owner's morning view across all units. Today's figures come from TB.day (assets/notify.js), so the WhatsApp summary says the same.
   The page follows the Company and Unit filter of the top bar (TB.day.scope). A supervisor sees the own unit only, without rupees, and links only to screens in the own menu. */
TB.screen({
  id: 'home',
  get title() { const p = TB.waSummary.me(); return 'Good morning, ' + (p ? p.name.split(' ')[0] : 'Shrikant'); },
  get sub() { const s = TB.day.scope(); return 'Saturday 26 December 2026 · ' + TB.esc(s.name) + (s.none ? ' · nothing entered yet' : ' · December so far (26 working days)'); },
  actions: () => '<button type="button" class="btn hm-wa" data-wa-open>WhatsApp me today\'s summary</button>' + TB.btn('Download today\'s summary', '') + TB.btn('New entry', 'primary', '#/' + (['inward', 'jw-in', 'weaving', 'finishing'].find(TB.day.scr) || 'machines')),
  /* a new company, or a supervisor whose unit is not in this set-up: no entry yet, so no figure and no chart */
  blank(sc) {
    const D = TB.day, a = TB.state.setup.answers, boss = ['super', 'admin'].includes(TB.state.role), co = typeof TB.co === 'function' ? TB.co() : 'all', mine = TB.coList().filter((c) => co === 'all' ? TB.coAllowed().includes(c.id) : c.id === co);
    const looms = (l) => Object.values(l || {}).reduce((t, x) => t + (Number(x) || 0), 0), rows = !boss ? [] : mine.length ? mine.map((c) => ({ n: c.name, l: looms(c.looms) })) : a.units.map((u) => ({ n: u.name, l: Object.values(a.looms).reduce((t, x) => t + (Number(x[u.id]) || 0), 0) }));
    const zero = (label, unit, sub) => TB.kpi({ label, value: 0, unit, sub, tone: 'brand' });
    const tiles = [D.scr('looms') && zero('Fabric woven', 'kg', 'no shift entry yet'), D.scr('finishing') && zero('Pieces packed', 'pcs', 'no packing yet'), D.scr('sales') && zero(boss ? 'Sales, December' : 'Dispatched', '', 'no sales yet'), D.scr('yarn-stock') && zero('Yarn in store', 'kg', 'no inward yet'), D.scr('jw-in') && zero('Work for other parties', 'kg', 'no material yet'), D.scr('employees') && zero('Present today', '', 'no attendance yet')].filter(Boolean).slice(0, 4);
    const steps = [['machines', 'Check your units and machines', 'Name each unit and godown.'], ['parties', 'Add buyers and suppliers', 'One list for everyone you buy from, sell to or work with.'], ['products', 'Add products', 'Size, quality and colour.'], ['employees', 'Add employees', 'Name, work and shift.'], [['inward', 'jw-in'].find(D.scr), 'Make the first entry', 'Material at the gate starts the lot codes.']].filter((x) => x[0] && D.scr(x[0]));
    return `<div class="stack">${tiles.length ? `<div class="grid g4">${tiles.join('')}</div>` : ''}
      ${boss ? TB.card({ title: 'Start here', sub: 'Figures and charts come by themselves with the first entries', flush: true, body: `<div class="list">${steps.map((x) => `<div class="li info"><span class="bar"></span><div><div class="t">${x[1]}</div><div class="d">${x[2]}</div></div><a class="btn sm a" href="#/${x[0]}">Open</a></div>`).join('')}</div>` }) : TB.card({ title: 'Nothing here yet', body: '<p>No entry is made for your unit yet.</p>' })}
      ${rows.length ? TB.card({ title: mine.length ? 'Companies' : 'Units', flush: true, body: TB.table({ cols: [{ k: 'n', t: 'Name', f: (v) => `<b>${TB.esc(v)}</b>` }, { k: 'l', t: 'Looms', num: true, f: (v) => (v ? TB.n(v) : '<span class="muted">No looms</span>') }, { k: 's', t: 'Status', f: () => TB.pill('No entry yet') }], rows }) }) : ''}</div>`;
  },
  render({ db }) {
    if (TB.day.scope().none) return this.blank(TB.day.scope());
    const e = db.effSplit, D = TB.day, money = ['super', 'admin'].includes(TB.state.role), S = TB.stock, A = TB.purchase.alerts(), G = TB.grp, sc = D.scope(), has = sc.has, n = TB.n, one = !sc.unit && sc.cos.length === 1 ? sc.cos[0] : null;
    const LM = D.looms(sc.ids), PM = D.people(sc.ids), weaves = LM.all > 0, whole = !sc.unit && sc.cos.includes('c1'); // whole = the company that buys, finishes and sells is in view
    const scr = D.scr, fin = sc.ids.includes('u3');
    const B = S.view(S.build(), sc.cos, !!sc.unit && weaves), MO = D.month(sc.ids), DY = weaves ? D.daily(sc.ids) : [], NW = D.now(sc.ids), FN = D.finish(), WP = D.warp(), sumKg = (row) => sc.cos.reduce((t, c) => t + (row.kg[c] || 0), 0), SR = G.STOCKROWS, sales = D.sales(sc.cos);
    const css = `<style>
      .hm-pipe { display: grid; grid-template-columns: repeat(9, minmax(104px, 1fr)); gap: 0; overflow-x: auto; padding: 4px 0 2px; }
      .hm-st { position: relative; padding: 10px 16px 10px 14px; border-top: 4px solid var(--c); background: var(--bg); color: var(--fg); min-width: 0; text-decoration: none; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%, 10px 50%); margin-left: -6px; }
      .hm-st:first-child { clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%); margin-left: 0; border-radius: 8px 0 0 8px; }
      .hm-st:hover { filter: brightness(.97); text-decoration: none; }
      .hm-st b { display: block; font-size: 11px; letter-spacing: .05em; text-transform: uppercase; }
      .hm-st strong { display: block; font-size: 19px; font-variant-numeric: tabular-nums; color: var(--head); line-height: 1.25; }
      .hm-st span { font-size: 11.5px; opacity: .9; }
      .hm-yl { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; padding: 10px 14px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); color: var(--text); font-size: 13px; }
      .hm-yl:hover { border-color: var(--line-strong); text-decoration: none; } .hm-yl > .sm { color: var(--brand); font-weight: 600; margin-left: auto; }
      .hm-ul { display: flex; gap: 7px; align-items: center; white-space: nowrap; margin-bottom: 1px; }
      .hm-band { font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin: 6px 0 -6px; }
      .hm-side { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
      .hm-tile { display: block; background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); box-shadow: var(--shadow); padding: 12px 14px; color: var(--text); font-size: 13px; } .hm-tile:hover { border-color: var(--line-strong); text-decoration: none; }
      .hm-th { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; margin-bottom: 7px; } .hm-th b { color: var(--head); font-size: 14px; } .hm-th span { color: var(--brand); font-weight: 600; font-size: 12.5px; white-space: nowrap; }
      .hm-cnt { display: flex; gap: 16px; margin-bottom: 6px; } .hm-cnt span { color: var(--muted); font-size: 12.5px; } .hm-cnt strong { font-size: 20px; line-height: 1.1; color: var(--c); margin-right: 5px; font-variant-numeric: tabular-nums; }
      .hm-row { display: flex; justify-content: space-between; gap: 12px; padding: 4px 0; border-top: 1px solid var(--line-2); } .hm-row > :first-child { min-width: 0; } .hm-row > :last-child { white-space: nowrap; color: var(--muted); font-variant-numeric: tabular-nums; } .hm-row .late { color: var(--bad); font-weight: 600; }
      .hm-more > summary { padding: 11px 16px; cursor: pointer; font-weight: 600; color: var(--brand); font-size: 13px; border-top: 1px solid var(--line-2); }
      .hm-st.out { background: repeating-linear-gradient(135deg, var(--bg) 0 8px, var(--surface) 8px 12px); }
    </style>`;

    const eff = MO.eff, spark = DY.map((x) => x.kg), pk = D.packDaily().slice(-7), pkM = D.packedMonth(), pkN = D.packedMonth('nov'), vs = (v) => (Math.abs(v) < 0.05 ? undefined : v), effNov = D.month(sc.ids, 'nov').eff, yarnKg = sumKg(SR[0]), jwIn = G.DOCS.filter((d) => d.kind === 'jw' && sc.cos.includes(d.to)).reduce((t, d) => t + G.jw(d).left, 0);
    const K = {
      woven: () => TB.kpi({ label: 'Fabric woven', value: n(MO.kg), unit: 'kg', delta: sc.all ? vs(D.vsNov((x) => x.kg)) : undefined, sub: sc.all ? 'a day, vs Nov' : 'this month', tone: 'ok', spark: spark.length ? spark : undefined }),
      eff: () => TB.kpi({ label: 'Loom efficiency', value: n(eff, 1), unit: '%', delta: eff ? vs(Math.round((eff - effNov) * 10) / 10) : undefined, sub: 'target 85%', tone: eff >= 85 ? 'ok' : 'warn', spark: DY.slice(-7).map((x) => Math.round(x.eff * 10) / 10) }),
      packed: () => TB.kpi({ label: 'Towels packed', value: n(pkM), unit: 'pcs', delta: vs(Math.round((pkM / pkN - 1) * 1000) / 10), sub: 'our own towels', tone: 'ok', spark: pk }),
      sales: () => { const v = TB.cr(sales.val), sp = sales.whole ? db.mSales.slice(0, -1).concat(sales.out).map((x) => Math.round(x / 1e5)) : undefined; return TB.kpi({ label: whole ? 'Dispatched' : 'Sales, December', value: v.replace(/ (Cr|L)$/, ''), unit: (/ (Cr|L)$/.exec(v) || [])[1], delta: sales.whole ? vs(sales.vsNov) : undefined, sub: sales.whole ? `${n(sales.pcs)} pcs, ${sales.invoices} invoices` : `${TB.cr(sales.own)} of it to own companies`, tone: 'ok', spark: sp }); },
      yarn: () => TB.kpi({ label: whole ? 'Yarn in store' : 'Own yarn', value: n(yarnKg), unit: 'kg', sub: sc.all ? `about ${n(yarnKg / S.yarnDay())} days of weaving` : whole ? 'own yarn, one store for all' : 'kept in the common store', tone: 'brand' }),
      jw: () => TB.kpi({ label: 'At jobworkers', value: n(sumKg(SR[1]) + sumKg(SR[5])), unit: 'kg', sub: `<a href="#/${money ? 'jw-ledger' : 'jw-control'}">3 lots late</a>`, tone: 'bad' }),
      todo: () => TB.kpi({ label: 'Waiting for you', value: items.length, unit: items.length === 1 ? 'item' : 'items', sub: 'see the list below', tone: items.length ? 'warn' : 'ok' }),
      jwIn: () => TB.kpi({ label: 'Jobwork here', value: n(jwIn), unit: 'kg', sub: 'material of our own companies', tone: 'brand' }),
      looms: () => TB.kpi({ label: 'Looms running now', value: LM.run, unit: `of ${LM.all}`, sub: LM.stop.length ? `stopped: ${LM.stop.slice(0, 7).map((l) => l.no).join(', ')}` : 'all running', tone: LM.stop.length ? 'warn' : 'ok' }),
      ppl: () => TB.kpi({ label: 'Present today', value: PM.in, unit: `of ${PM.all}`, sub: PM.all - PM.in ? `${PM.all - PM.in} not here` : 'everybody is here', tone: 'brand' }),
      beams: () => TB.kpi({ label: 'Beams made today', value: WP.beams, sub: '3 of 3 machines running', tone: 'ok' }), warped: () => TB.kpi({ label: 'Warped today', value: n(WP.m), unit: 'm', sub: `all machines, by ${TB.ls.NOW.t}`, tone: 'ok' }),
      packDay: () => TB.kpi({ label: 'Packed today', value: n(FN.packed), unit: 'pcs', sub: `by ${TB.ls.NOW.t} · stitched ${n(FN.stitched)}, checked ${n(FN.checked)}`, tone: 'ok' }), sec: () => TB.kpi({ label: 'Seconds today', value: n(D.seconds, 1), unit: '%', sub: 'limit 2%', tone: 'warn' }),
    };
    const pick = whole ? ['woven', 'eff', 'packed', 'sales', 'yarn', 'jw'] : !sc.unit ? ['woven', 'eff', 'looms', 'sales', 'yarn', 'jwIn'] : weaves ? ['woven', 'eff', 'looms', 'ppl'] : sc.unit === 'u2' ? ['beams', 'warped', 'yarn', 'ppl'] : ['packed', 'packDay', 'sec', 'ppl'];
    /* a tile stays only when the set-up has that work. A small set-up gets people and open items instead */
    const NEED = { woven: weaves, eff: weaves && eff, looms: weaves, packed: fin, packDay: fin, sec: fin, sales: scr('sales'), yarn: scr('yarn-stock'), jw: scr('jw-ledger'), jwIn: sc.grp, ppl: scr('employees') && PM.all, beams: has('u2'), warped: has('u2') };
    const shown = pick.filter((k) => NEED[k]); ['packDay', 'beams', 'ppl', 'todo'].forEach((k) => { if (shown.length < 4 && !shown.includes(k) && (k === 'todo' || NEED[k])) shown.push(k); });
    const kpis = () => `<div class="grid ${shown.length > 4 ? 'g6' : 'g4'}">${shown.map((k) => K[k]()).join('')}</div>`;

    /* one line about the group: what is taken out, and the way to the Group view (owner only) */
    const owner = TB.state.role === 'super', gl = (t) => (owner ? `<a class="hm-yl" href="#/group">${t}<span class="sm">Group view</span></a>` : `<div class="hm-yl">${t}</div>`);
    const grpLine = !sc.grp || !money || sc.unit ? '' : sc.all ? gl(`<span>All companies. Sales between our own companies are taken out: <b>${TB.inr(sales.own)}</b> this month.</span>`) : gl(`<span>${sc.cos.map((c) => TB.coTag(c, { full: true })).join(' ')} <span class="muted">${sc.cos.length > 1 ? 'The two added' : 'This company only'}. Sales to our own companies are inside.</span></span>`);

    /* stages. Rows of assets/group.js add to the pipeline. Each unit shows the stages it works on */
    const st = (k, name, big, small, href, out) => `<a class="hm-st${out ? ' out' : ''}" href="#/${href}" style="--c:var(--st-${k});--bg:var(--st-${k}-bg);--fg:var(--st-${k}-fg)"><b>${name}</b><strong>${big}</strong><span>${small}</span></a>`;
    const lotN = TB.purchase.lots().filter((l) => l.bal > 0).length, bales = db.towelStock.reduce((t, x) => t + x.pcs, 0); // lots() follows the picked company
    const cnt = (t) => (sc.all ? ' · ' + t : ''), cutAll = sumKg(SR[6]), stitch = Math.round((cutAll * 3100) / 8500), Q = (i) => sumKg(SR[i]);
    const stages = [['yarn', 'Yarn store', Q(0), sc.unit ? '' : ` · ${lotN} lot${lotN === 1 ? '' : 's'}`, 'yarn-stock', 0, 'u1'], ['tfo', 'At TFO', Q(1), cnt('2 parties'), 'jw-tfo', 1, 'u2'], ['tfo', 'Twisted yarn', Q(2), ' · ready to warp', 'yarn-stock', 0, 'u2'], ['warp', 'On beams', Q(3), cnt('31 beams'), 'warping', 0, 'u1 u4 u5'], ['roll', 'Grey rolls', Q(4), cnt('124 rolls'), 'rolls', 0, 'u1 u4 u5'], ['dye', 'At dyeing', Q(5), cnt('2 parties'), 'jw-dye', 1, 'u3'], ['cut', 'To cut', cutAll - stitch, ' · dyed rolls', 'finishing', 0, 'u3'], ['stitch', 'Stitch and check', stitch, ' · 14,900 pcs', 'finishing', 0, 'u3'], ['pack', 'Packed stock', Q(7), ` · ${n(bales)} pcs in bales`, 'towel-stock', 0, 'u3']].filter((x) => x[2] > 0 && scr(x[4]) && (!sc.unit || x[6].includes(sc.unit)));
    const pipe = TB.card({
      title: 'Where the material is right now',
      sub: sc.unit ? 'Kilograms at the stages of this unit.' : 'Kilograms at each stage, by the company that owns it. Striped blocks are outside our units, at jobworkers.',
      right: `<span class="muted sm">Total</span> <b>${n(stages.reduce((t, x) => t + x[2], 0))} kg</b>`,
      body: !stages.length ? '<div class="empty">No material in this set-up yet.</div>' : `<div class="hm-pipe" style="grid-template-columns:repeat(${stages.length}, minmax(104px, ${stages.length > 5 ? '1fr' : '190px'}))">${stages.map((x) => st(x[0], x[1], n(x[2]), 'kg' + x[3], x[4], x[5])).join('')}</div>`,
    });

    const best = Math.max(...spark), tgt = NW.plan.kg, low = Math.round(tgt * 0.93); // low = 7% under the plan of a full day, about 1,150 kg for the group
    const daily = !weaves ? '' : TB.card({
      title: 'Fabric woven per day',
      sub: `December, ${LM.all} looms, both shifts. The last day is today at the plan`,
      right: `<div class="seg" data-single="1"><button class="on">kg</button><button>metres</button><button>pieces</button></div>`,
      body: TB.bar({ labels: DY.map((x) => x.date.split(' ')[0]), series: [{ name: 'kg', data: spark, colors: spark.map((v) => (v < low ? '#e07b2e' : '#1f97a6')) }], target: tgt, targetLabel: `Plan for a day ${n(tgt)} kg`, h: 300, label: 'Fabric woven per day in December' })
        + `<div class="row between" style="margin-top:6px">${TB.legend([{ c: '#1f97a6', t: 'Normal day' }, { c: '#e07b2e', t: 'Low day (Sunday or power cut)' }])}<span class="sm muted">Best day ${(DY[spark.indexOf(best)] || {}).date} · ${n(best)} kg</span></div>`,
    });

    const alert = (tone, t, d, href, a) => !scr(href.split('?')[0]) ? '' : `<div class="li ${tone}"><span class="bar"></span><div><div class="t">${t}</div><div class="d">${d}</div></div><a class="btn sm a" href="#/${href}">${a}</a></div>`;
    /* one list, most urgent first. The first 7 are open, the rest is one click away. Each item names the units it belongs to */
    const lots = ['D-NOV26-011', 'T-DEC26-03'], jwU = { tfo: 'u2', dye: 'u3', stitch: 'u3' }, jw = TB.jw && TB.jw.openFlags ? TB.jw.openFlags().filter((f) => !lots.includes(f.lot) && has(jwU[f.proc] || 'u3')).slice(0, 2) : [];
    const first = LM.stop.find((l) => l.no === 17) || LM.stop[0], stopped = LM.stop.filter((l) => l.stopMin >= 240 && l !== first), adv = money && TB.adv && TB.adv.totals ? TB.adv.totals(sc.unit ? { unit: sc.unit } : one ? { co: one } : {}) : { waiting: 0 };
    const on = (u, x) => u.split(' ').some(has) && x, flag = (f) => f && alert(f.tone, f.t, `${f.lot ? TB.tag(f.lot) + ' · ' : ''}${f.party}. ${f.d}`, f.go, 'Open');
    const ents = [['2 weaving shift entries', 2, 'u1', 'weaving'], ['1 yarn inward', 1, 'u1', 'inward'], ['1 dyeing inward with shortage', 1, 'u3', 'jw-dye']].filter((x) => has(x[2]) && scr(x[3])), entN = ents.reduce((t, x) => t + x[1], 0);
    /* between our own companies: one line for the whole group, each entry for one company */
    const mine = (l) => (sc.unit ? weaves && l.to === sc.cos[0] : sc.cos.includes(l.from) || sc.cos.includes(l.to)), loans = sc.grp ? G.LOANS.filter((l) => mine(l) && (G.ln(l).late || ['check', 'req'].includes(l.st))) : [], docs = sc.grp && money && !sc.unit ? G.DOCS.filter((d) => (sc.cos.includes(d.from) || sc.cos.includes(d.to)) && ['Loss over limit', 'Price to approve'].includes(G.state(d)[0])) : [];
    const nm = (id) => TB.esc(TB.coName(id)), between = !(loans.length + docs.length) ? [] : sc.all ? [alert('bad', `${loans.length + docs.length} things wait between our own companies`, `${loans.length} material loans and ${docs.length} bills or prices.`, owner ? 'group' : 'loans', owner ? 'Group view' : 'Open')]
      : loans.map((l) => { const x = G.ln(l); return alert(x.late || l.st === 'check' ? 'bad' : 'warn', x.late ? `Material loan is ${x.late} days late` : l.st === 'check' ? 'Different yarn came back for a loan' : 'A material loan waits for a yes', `${n(x.bal || l.qty)} ${l.u} ${TB.esc(l.item)}, ${nm(l.from)} to ${nm(l.to)}.`, 'loans?loan=' + l.no, 'Open'); })
        .concat(docs.map((d) => alert(G.state(d)[1], G.state(d)[0] === 'Loss over limit' ? `Jobwork loss ${TB.pct(G.jw(d).pct)}, limit ${TB.pct(G.jw(d).limit)}` : 'A price between our companies waits for a yes', `${d.no}: ${TB.esc(d.item)}, ${nm(d.from)} and ${nm(d.to)}.`, 'inter-company?doc=' + d.no, 'Open')));
    const rank = (h) => ['bad', 'warn', 'info'].findIndex((t) => h.startsWith(`<div class="li ${t}"`));
    const weft = B.mats.find((m) => m.id === 'w10');
    const items = [
      on('u1', A.holdKg && alert('bad', `${n(A.holdKg)} kg maroon border yarn is on hold`, `Lot ${A.holdLots.map((x) => TB.tag(x)).join(' ')}. None of it can be used. ${money ? 'Order new yarn today.' : 'Do not start new maroon borders.'}`, 'returns', 'Open')),
      on('u3', alert('bad', `Dye lot ${TB.tag('D-NOV26-011')} is 31 days at Rangoli Dye House`, '310 kg, 2,760 hand towels. 24 days late.', money ? 'jw-ledger' : 'jw-control', 'Open')),
      first && alert(first.stopMin >= 240 ? 'bad' : 'warn', `${TB.loom(first.no, { long: true })} stopped for ${first.stopMin >= 60 ? D.hm(first.stopMin) : first.stopMin + ' min'}`, `${TB.esc(first.reason)}.${first.no === 17 ? ' Jobber Dattatray Gaikwad assigned.' : ''}${stopped.length ? ` ${stopped.length} more stopped over 4 hours: looms ${stopped.map((l) => l.no).join(', ')}.` : ''}`, 'looms?loom=' + first.no, 'Loom floor'),
      flag(jw[0]),
      ...(sc.all ? [] : between),
      on('u3', alert('warn', 'Order SO-0418 is due in 2 days, 62% packed', 'Deccan Hotel Supplies · 6,000 bath towels · 2,280 still to pack.', money ? 'sales' : 'finishing', money ? 'Order' : 'Packing')),
      whole && money && A.toApprove && alert('warn', `${A.toApprove} credit notes to buyers wait for your approval`, `Together ${TB.inr(A.toApproveValue)}.`, 'buyer-returns', 'Approve'),
      ...(sc.all ? between : []),
      !sc.unit && A.lateCredit && alert('warn', `Supplier credit note is ${D.returns(sc.cos).lateDays} days late`, `${A.lateCreditParty}.`, 'returns', 'Remind'),
      on('u1', weft && weft.cover < weft.leadD + S.R.safety + 7 && alert(weft.orderIn <= 7 ? 'warn' : 'info', `10s OE weft yarn will last ${S.days(weft.cover)}`, `${n(weft.ok)} kg left. Daily use about ${n(weft.day)} kg. A new truck with ${n(weft.coming)} kg is at the gate.`, 'yarn-stock', 'Stock')),
      on('u2', alert('warn', `TFO weight loss 1.8% on ${TB.tag('T-DEC26-03')}`, `Limit is 1.5%. 22 kg short${money ? ', worth ₹6,292' : ''}.`, 'jw-tfo', 'Check')),
      flag(jw[1]),
      !sc.unit && A.missingPapers && alert('warn', `${A.missingPapers} paper${A.missingPapers === 1 ? ' is' : 's are'} missing`, 'Bills, test reports and credit notes for returns.', 'documents', 'Documents'),
      adv.waiting && alert('info', `${adv.waiting === 1 ? '1 employee' : adv.waiting + ' employees'} asked for an advance`, `Advances out now: ${TB.inr(adv.out)} with ${adv.people} people.`, 'advances', 'Decide'),
      entN && alert('info', `${entN === 1 ? '1 entry is' : entN + ' entries are'} waiting for approval`, ents.map((x) => x[0]).join(', ') + '.', ents[0] ? ents[0][3] : 'inward', money ? 'Review' : 'See'),
    ].filter(Boolean).sort((a, b) => rank(a) - rank(b));
    const attention = TB.card({
      title: 'Needs your attention', sub: `${items.length} item${items.length === 1 ? '' : 's'}, most urgent first`, flush: true,
      body: !items.length ? '<div class="empty">Nothing waits for you.</div>' : `<div class="list">${items.slice(0, 7).join('')}</div>${items.length > 7 ? `<details class="hm-more"><summary>${items.length - 7} more</summary><div class="list">${items.slice(7).join('')}</div></details>` : ''}`,
    });

    /* three tiles from the stock plan (assets/stock.js) */
    const tile = (title, a, href, body) => `<a class="hm-tile" href="#/${href}"><span class="hm-th"><b>${title}</b><span>${a}</span></span>${body}</a>`, row = (a, b, late) => `<span class="hm-row"><span>${a}</span><span${late ? ' class="late"' : ''}>${b}</span></span>`;
    const num = (k, t, c) => `<span><strong style="--c:var(--${c})">${B.by(k).length}</strong>${t}</span>`, lowS = B.by('low').slice().sort((a, b) => a.cover - b.cover), days = (v) => n(Math.floor(v)) + ' days left';
    /* a weaving unit follows yarn, finishing follows packing and labels, warping follows the twisted yarn */
    const mats = B.mats.filter((m) => !m.cap && (whole || (sc.unit === 'u3' ? /Pack|Label/.test(m.kind) : sc.unit === 'u2' ? ['y20', 'y30'].includes(m.id) : /yarn/i.test(m.kind)))).sort((a, b) => a.orderIn - b.orderIn), today = mats.filter((m) => m.orderIn <= 0).length;
    /* a company without the finished goods module has no stock screens in its menu: go to the next one it has */
    const to = (...l) => l.find((x) => x && (typeof TB.navAllowedByModules !== 'function' || TB.navAllowedByModules(x.split('?')[0]))) || 'looms', stockTo = to(money && 'stock-plan', 'towel-stock', 'looms'), stockT = { 'stock-plan': 'Stock planning', 'towel-stock': 'Towel stock', looms: 'Loom floor' }[stockTo];
    const none = '<span class="muted">No sale and no stock yet</span>', tiles = `<div class="hm-side">
      ${sc.unit === 'u2' || !(weaves || scr('towel-stock')) ? '' : tile(sc.unit && weaves || B.part ? 'Stock of what we weave' : 'Stock alerts', stockT, stockTo, `<span class="hm-cnt">${num('low', 'low', 'bad')}${num('high', 'too much', 'warn')}${num('dead', 'no sale', 'muted')}</span>${lowS.slice(0, 3).map((x) => row(x.full, x.cover < 1 ? (x.stock > 0 ? 'All promised' : 'Nothing left') : days(x.cover), x.cover < 1)).join('')}${B.rows.length ? '' : none}`)}
      ${(sc.unit && sc.unit !== 'u3') || !scr('towel-stock') ? '' : tile('Top sellers', 'Pieces a day', to(money && 'stock-plan?tab=top', 'towel-stock', 'looms'), B.top('pcs').slice(0, 3).map((x) => row(x.full, `${n(x.d30)} · ${days(x.cover)}`, x.st === 'low')).join('') || none)}
      ${!mats.length || !(scr('yarn-stock') || scr('stores')) ? '' : tile('Material watch', today ? today + ' to order today' : 'Nothing to order today', to(money && 'stock-plan?tab=mat', sc.unit === 'u3' ? 'stores' : 'yarn-stock', 'stores', 'products'), mats.slice(0, 3).map((m) => row(m.t, m.ok ? days(m.cover) : 'None to use', m.orderIn <= 0)).join(''))}
    </div>`;

    /* one company: its own running time. The stops are shared as in the group, so the companies add up to the group figure */
    const f1 = (x) => Math.round(x * 10) / 10, run = f1(eff || 0), k = (100 - run) / (100 - e.run), lossV = db.lossReasons.map((r) => (sc.all ? e[r.k] : f1(e[r.k] * k))); lossV[0] = f1(100 - run - lossV.slice(1).reduce((a, b) => a + b, 0));
    const lossItems = [{ t: 'Running', v: run, c: '#17845a' }].concat(db.lossReasons.map((r, i) => ({ t: r.t, v: lossV[i], c: r.c })));
    const loss = !weaves ? '' : TB.card({
      title: 'Loom time this month: where the 100% went',
      sub: sc.all ? 'Running time plus the six stoppage reasons from the weaving register always add to 100%' : 'Running time is their own. The stops are split as in the whole group',
      body: TB.stack100(lossItems) + `<div style="margin-top:12px">${TB.hbars(lossItems.slice(1).map((i) => ({ t: i.t, v: i.v, c: i.c })), { fmt: (v) => TB.pct(v), max: 6 })}</div>`
        + `<p class="sm muted" style="margin-top:10px">MSEB power cuts cost the most, ${TB.pct(lossV[0])} of the loom time. Knotting is next.</p>`,
    });

    /* units today: the weaving units add up to the company figures above */
    const effs = G.EFF, uCell = (u, name, lines) => `<div class="hm-ul">${TB.unitTag(u)}<b>${name}</b></div>${lines.map((l) => `<span class="sub">${l}</span>`).join('')}`;
    const uRow = (u) => {
      const L = D.looms([u.id]), P = D.people([u.id]), base = { ppl: `${P.in} / ${P.all}` };
      if (L.all) return Object.assign(base, { u: uCell(u.id, 'Weaving', [`${L.run} of ${L.all} looms running`, effs[u.co] ? `${TB.pct(effs[u.co])} efficiency this month` : ''].filter(Boolean)), out: `${TB.n(D.kg([u.id]))} kg woven<span class="sub">by ${TB.ls.NOW.t}, plan ${TB.n(D.now([u.id]).plan.kg)} kg</span>`, run: (L.run / L.all) * 100, s: L.stop.length ? [`${L.stop.length} loom${L.stop.length > 1 ? 's' : ''} stopped`, L.stop.length > 3 ? 'bad' : 'warn'] : ['All running', 'ok'] });
      if (u.id === 'u2') return Object.assign(base, { u: uCell('u2', 'Warping', ['3 of 3 warping machines running']), out: `${TB.n(WP.m)} m warped<span class="sub">${WP.beams} beam${WP.beams === 1 ? '' : 's'} full</span>`, run: 100, s: ['On track', 'ok'] });
      return Object.assign(base, { u: uCell('u3', 'Finishing', [`${D.stitchOn} of ${D.stitchAll} sewing machines running`]), out: `${TB.n(FN.packed)} pcs packed<span class="sub">by ${TB.ls.NOW.t}</span>`, run: (D.stitchOn / D.stitchAll) * 100, s: ['On track', 'ok'] });
    };
    const units = !sc.ids.length ? '' : TB.card({
      title: 'Units today', sub: sc.all ? 'Looms are in Units 1, 4 and 5. They add up to the group figures.' : sc.ids.length > 1 ? `The units of ${TB.esc(sc.name)}` : TB.esc(sc.name), flush: true,
      body: TB.table({
        cols: [{ k: 'u', t: 'Unit' }, { k: 'out', t: 'Output today', nowrap: true }, { k: 'run', t: 'Machines running', f: (v) => TB.meter(v, { mark: 85, good: 85, warn: 60 }) }, { k: 'ppl', t: 'Present', num: true }, { k: 's', t: 'Status', f: (v) => TB.pill(v[0], v[1]) }],
        rows: db.units.filter((u) => has(u.id)).map(uRow),
        ...(sc.ids.length > 1 ? { foot: { u: `All looms<span class="sub" style="font-weight:400">${LM.run} of ${LM.all} running · ${TB.pct(eff)} this month</span>`, out: `${n(NW.kg)} kg woven<span class="sub" style="font-weight:400">plan ${n(NW.plan.kg)} kg</span>`, ppl: `${PM.in} / ${PM.all}` } } : {}),
      }),
    });

    /* weavers come from assets/loomspec.js, the others are the same as on Performance */
    const PPL = TB.ls.WV.map((w) => ({ n: w.n, u: w.unit, j: 'Weaver · ' + TB.loom(w.nos.length > 1 ? [w.nos[0], w.nos[w.nos.length - 1]] : w.nos, { long: true, text: true }), o: n(w.m) + ' m', p: w.tm })).concat([{ n: 'Savita More', u: 'u3', j: 'Stitcher · S-07', o: '5,681 pcs', p: 104 }, { n: 'Rekha Bhosale', u: 'u3', j: 'Cutter', o: '30,900 pcs', p: 103 }, { n: 'Shankar Mhetre', u: 'u2', j: 'Warper · W-2', o: '43,650 m', p: 101 }, { n: 'Farida Mulla', u: 'u3', j: 'Checker and folder', o: '24,300 pcs', p: 99 }]).filter((x) => has(x.u)).sort((a, b) => b.p - a.p).slice(0, 5);
    const people = !PPL.length || !scr('employees') ? '' : TB.card({
      title: 'Top performers this month', right: money && scr('performance') ? '<a href="#/performance" class="sm">All employees</a>' : '', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'n', t: 'Employee', f: (v, r) => TB.emp(v, r.j) }, { k: 'o', t: 'Output', num: true, nowrap: true }, { k: 'p', t: 'Target met', f: (v) => TB.meter(v, { good: 100, warn: 85 }) }],
        rows: PPL,
      }),
    });

    /* the selling company has buyers' orders. A company that only weaves has work for our own companies */
    const inJw = sc.grp && weaves && !whole ? G.DOCS.filter((d) => d.kind === 'jw' && d.to === sc.cos[0] && d.m && (!d.closed || G.jw(d).left > 0) && d.to !== 'c1') : [];
    const orders = (whole || sc.unit === 'u3') && scr('sales') && fin ? TB.card({
      title: 'Orders due soon', right: money ? '<a href="#/sales" class="sm">All orders</a>' : '', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'no', t: 'Order', f: (v, r) => `<b>${v}</b><span class="sub">${r.customer}</span>` }, { k: 'item', t: 'Item' }, { k: 'due', t: 'Due', nowrap: true }, { k: 'done', t: 'Ready', f: (v, r) => TB.meter((v / r.qty) * 100, { tone: r.status === 'warn' ? 'warn' : 'ok', label: TB.n(v) + ' / ' + TB.n(r.qty) }) }],
        rows: db.orders.filter((o) => !sc.unit || o.unit !== 'beams'),
      }),
    }) : inJw.length ? TB.card({
      title: 'Work for our own companies', right: money ? '<a href="#/inter-company" class="sm">All entries</a>' : '', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'no', t: 'Entry', f: (v, d) => `<b>${v}</b><span class="sub">for ${TB.esc(TB.coName(d.from))}</span>` }, { k: 'item', t: 'Work', f: (v) => TB.esc(v) }, { k: 'due', t: 'Due', nowrap: true }, { k: 'x', t: 'Given back', f: (v, d) => TB.meter((G.jw(d).did / d.m) * 100, { good: 95, warn: 0, label: `${n(G.jw(d).did)} / ${n(d.m)} m` }) }, { k: 'l', t: 'Material still here', num: true, f: (v, d) => `${n(G.jw(d).left)} kg` }],
        rows: inJw,
      }),
    }) : '';

    /* yarn-to-towel yield: the last closed month from the monthly report, against the standard of the 30 x 60 bath towel */
    const C = TB.calc, kStd = C.perTowel('BT-3060-450').yield;
    const yieldLine = !whole || !weaves || !fin ? '' : `<a class="hm-yl" href="#/calc"><span><b>Yarn to good towels, November</b> <span class="muted">last closed month, all products</span></span>${C.chip(kStd, C.KEPT_NOV, '%', 1, { d: 1, side: 'low', e: 'Standard' })}<span class="sm">Yield calculator</span></a>`;

    /* two cards side by side, or one over the full width when the other has nothing to show */
    const two = (a, b) => (a && b ? `<div class="grid s21">${a}${b}</div>` : a || b || ''), side = /hm-tile/.test(tiles) ? tiles : '';
    const solo = sc.ids.length === 1, band = (t) => `<h2 class="hm-band">${t}</h2>`;
    const html = css + `<div class="stack">
      ${kpis()}
      ${grpLine}
      ${band('Act on this first')}
      ${two(attention, side)}
      ${units || people ? band('Today on the floor') : ''}
      ${solo ? `<div class="${loss ? 'grid s21' : 'stack'}"><div class="stack">${units}${people}</div>${loss}</div>` : two(units, loss)}
      ${band(yieldLine ? 'Material, stock and yield' : 'Material')}
      ${yieldLine}
      ${pipe}
      ${TB.note('The page follows Company and Unit in the top bar. The tiles answer the first questions of the day, the list and the tiles beside it say what to do. Metres, kilograms and pieces are added up loom by loom. Packed = woven less cutting, stitching and seconds, party designs not counted. Click any block to open that register.')}
      ${daily || orders || (!solo && people) ? band('This month') : ''}
      ${solo ? daily : two(daily, people)}
      ${orders}
    </div>`;
    return TB.purchase.mask(html); // no rupees for a role that may not see them
  },
  mount() { TB.waSummary.sync(); },
});
