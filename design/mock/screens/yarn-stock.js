/* Yarn stock: grey yarn lots in the store, twisted yarn back from TFO, and what runs short.
   Lots, owners, bags, loans and jobwork between our companies come from assets/purchase.js and assets/group.js. */
TB.screen({
  id: 'yarn-stock',
  title: 'Yarn stock',
  sub: 'Balance of every lot after TFO, issues, sales and loans · the main store is at Yemul Industries, Unit 1 · 26 Dec 2026, 10:30',
  actions: () => TB.btn('Stock count sheet') + TB.btn('New yarn inward', 'primary', '#/inward'),
  render({ db, params = {} }) {
    const P = TB.purchase, money = P.money();
    const css = `<style>
      .ys-led td.in { color: var(--ok); font-weight: 650; }
      .ys-led td.out { color: var(--bad); font-weight: 650; }
      .ys-led tr.exp td { color: var(--muted); font-style: italic; background: repeating-linear-gradient(135deg, var(--surface) 0 8px, var(--surface-2) 8px 12px); }
      .ys-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 6px; vertical-align: 0; }
      .ys-cover { display: grid; grid-template-columns: max-content minmax(0, 1fr) max-content; gap: 7px 10px; align-items: center; font-size: 12.5px; margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--line); }
    </style>`;

    /* use a day by material and in all: worked out in assets/stock.js from the towels woven in December */
    const use = {}; try { TB.stock.build().mats.forEach((m) => { use[m.id] = m.use || 0; }); } catch (e) { /* stock plan not loaded */ }
    const day = (k, d) => Math.round(use[k] || d), W10 = day('w10', 319), Y20 = day('y20', 528), B40 = day('b40', 13), ALL = TB.stock && TB.stock.yarnDay ? TB.stock.yarnDay() : 1188, lasts = (kg, d) => { const n = Math.round(kg / d); return `${n} ${n === 1 ? 'day' : 'days'}`; };
    const daily = { '20s carded': 0, '10s OE': W10, '16s combed': 0, '2/40s dyed': B40, '30s combed': 0 };
    const main = P.show('c1'), co = P.co();
    const lots = P.lots(), open = lots.filter((l) => l.bal > 0);
    if (!lots.length) return css + `<div class="stack">${P.none('yarn in store')}</div>`;
    const kgStore = open.reduce((s, l) => s + l.bal, 0); // 38,600 for the group
    const isHeld = (l) => l.co === 'c1' && P.onHold(l.code), held = open.filter(isHeld), holdKg = held.reduce((s, l) => s + l.bal, 0); // 410, still ours, not for use
    const value = open.reduce((s, l) => s + l.bal * l.rate, 0);

    /* twisted yarn back from TFO. The mill sends one lot, two companies can own a part of it */
    const tw = [
      { code: 'T-DEC26-03', from: 'Y-DEC26-02', party: 'Om Sai Doubling', count: '2/16s', back: '20 Dec 2026', net: 1178, warped: 0, beams: '-', bal: 1178, wait: 6, note: 'Part lot, 600 kg still at TFO' },
      { code: 'T-DEC26-02', from: 'Y-NOV26-15', party: 'Om Sai Doubling', count: '2/30s', back: '16 Dec 2026', net: 4590, warped: 0, beams: '-', bal: 4590, wait: 10, note: 'For 500 GSM jacquard' },
      { code: 'T-DEC26-01', from: 'Y-NOV26-12', party: 'Balaji Twisters', count: '2/20s', back: '9 Dec 2026', net: 3960, warped: 1620, beams: 'B-DEC26-121, B-DEC26-122, B-DEC26-091', bal: 2340, wait: 17, note: '' },
      { code: 'T-NOV26-12', from: 'Y-NOV26-14', party: 'Balaji Twisters', count: '2/20s', back: '27 Nov 2026', net: 1387, warped: 795, beams: 'B-DEC26-118, B-DEC26-112', bal: 592, wait: 29, note: '' },
      { co: 'c2', code: 'T-NOV26-12', from: 'Y-NOV26-14', party: 'Balaji Twisters', count: '2/20s', back: '27 Nov 2026', net: 600, warped: 0, beams: '-', bal: 600, wait: 29, note: '' },
      { code: 'T-NOV26-09', from: 'Y-NOV26-14', party: 'Balaji Twisters', count: '2/20s', back: '21 Nov 2026', net: 2979, warped: 2979, beams: 'B-NOV26-028, B-NOV26-031', more: 8, bal: 0, wait: 0, note: '' },
    ].filter((t) => P.show(t.co));
    const TM = P.twist(co === 'all' ? '' : co), TI = { '2/20s': 'Plain towels, pile and ground', '2/30s': 'Jacquard pile', '2/16s': 'Bath towels on loom 38' }; // the month of twisted yarn, by count
    const twBal = tw.reduce((s, t) => s + t.bal, 0), twOpen = tw.filter((t) => t.bal).length; // 9,300 for the group
    const away = P.away(['yarn', 'beam']), aw = P.awaySum(away), nLoan = (f) => { const n = away.filter((x) => x.t === 'loan' && x.k === 'yarn' && f(x)).length; return `${n} ${n === 1 ? 'loan' : 'loans'}`; };

    const kpis = `<div class="grid ${main ? 'g6' : 'g4'}">
      ${TB.kpi({ label: 'Kg in store', value: TB.n(kgStore), unit: 'kg', sub: open.length + ' lots with stock', tone: 'brand', spark: main ? [19300, 20500, 22000, 22200, 21600, 45900, kgStore] : null })}
      ${!money ? TB.kpi({ label: 'Lots in store', value: open.length, sub: `${lots.length - open.length} lots fully used` }) : TB.kpi({ label: 'Stock value', value: TB.cr(value), sub: 'at bill rate, before freight' })}
      ${main ? TB.kpi({ label: 'On hold, not for use', value: TB.n(holdKg), unit: 'kg', sub: 'maroon, 14 bags · <a href="#/returns?case=RC-DEC26-08">going back 28 Dec</a>', tone: 'bad' })
        + TB.kpi({ label: 'Days of cover', value: String(Math.round(kgStore / ALL)), unit: 'days', sub: `all counts together, at about ${TB.n(Math.round(ALL))} kg a day`, tone: 'ok' }) : ''}
      ${TB.kpi({ label: 'At TFO', value: TB.n(main ? 6420 : 0), unit: 'kg', sub: main ? '<a href="#/jw-tfo">3 lots · 2 parties</a>' : 'Yemul Industries sends yarn to TFO', tone: main ? 'warn' : '' })}
      ${TB.kpi({ label: 'Twisted yarn ready', value: TB.n(twBal), unit: 'kg', sub: twOpen ? `${twOpen} ${twOpen > 1 ? 'lots' : 'lot'} waiting for warping${main ? ` · ${TB.n(TM.open)} kg on 1 Dec` : ''}` : 'nothing waiting' })}
    </div>${P.firms().length > 1 ? `<div class="grid g3">
      ${TB.kpi({ label: 'Lent', value: TB.n(aw.lent), unit: 'kg', sub: `<a href="#/loans">${nLoan((x) => x.dir !== 'bor')} open</a> · not in the store figure` })}
      ${TB.kpi({ label: 'Borrowed', value: TB.n(co === 'all' ? aw.lent : aw.bor), unit: 'kg', sub: co === 'all' ? 'the same yarn, seen from the borrower' : `<a href="#/loans">${nLoan((x) => x.dir === 'bor')} to give back</a>`, tone: aw.bor ? 'warn' : '' })}
      ${TB.kpi({ label: 'With own company for jobwork', value: TB.n(aw.jw), unit: 'kg', sub: `<a href="#/inter-company">yarn and beams</a>${aw.jwIn ? ` · ${TB.n(aw.jwIn)} kg of theirs is with us` : ''}`, tone: aw.jw ? 'warn' : '' })}
    </div>` : ''}${P.storeOf('yarnAt')}`;

    /* 10s OE of Yemul Industries, 2/20s twisted and 20s carded: what is there for the days of cover */
    const oe = open.filter((l) => l.co === 'c1' && l.count === '10s OE').reduce((s, l) => s + l.bal, 0), tw20 = tw.filter((t) => t.count === '2/20s').reduce((s, t) => s + t.bal, 0), g20 = open.filter((l) => l.count === '20s carded').reduce((s, l) => s + l.bal, 0);

    /* stock by count */
    const byCount = {};
    open.forEach((l) => { byCount[l.count] = (byCount[l.count] || 0) + l.bal; });
    const cols = { '20s carded': '#b88a2a', '30s combed': '#7a5fd0', '10s OE': '#c2362c', '16s combed': '#3f78d8', '20s combed': '#1f97a6', '2/40s dyed': '#d04a78' };
    const countItems = Object.keys(byCount).sort((a, b) => byCount[b] - byCount[a]).map((k) => ({ t: `<span class="ys-dot" style="background:${TB.tc(cols[k])}"></span>${k}`, v: byCount[k], c: cols[k], sub: TB.pct((byCount[k] / kgStore) * 100, 0) }));
    const stockCard = TB.card({
      title: 'Stock by count', sub: `Yarn in the store, kg · ${P.whose()}`, right: `<b>${TB.n(kgStore)} kg</b>`,
      body: TB.hbars(countItems, { fmt: (v) => TB.n(v) + ' kg' })
        + (!main ? '' : `<div class="ys-cover">
            <span class="b">Days of cover</span><span class="muted sm">use per day</span><span></span>
            <span>10s OE weft</span>${TB.meter((oe / W10 / 30) * 100, { tone: oe / W10 < 7 ? 'bad' : 'warn', label: lasts(oe, W10) })}<span class="sm muted">${TB.n(W10)} kg</span>
            <span>2/40s dyed border</span>${TB.meter(1, { tone: 'bad', label: '0 days' })}<span class="sm muted">${TB.n(B40)} kg</span>
            <span>2/20s twisted pile</span>${TB.meter((tw20 / Y20 / 30) * 100, { tone: 'warn', label: lasts(tw20, Y20) })}<span class="sm muted">${TB.n(Y20)} kg</span>
            <span>20s carded for TFO</span>${TB.meter(100, { tone: 'ok', label: lasts(g20, Y20) })}<span class="sm muted">${TB.n(Y20)} kg</span>
          </div>`),
    });

    const alert = (tone, t, d, href, a) => `<div class="li ${tone}"><span class="bar"></span><div><div class="t">${t}</div><div class="d">${d}</div></div>${href ? `<a class="btn sm a" href="#/${href}">${a}</a>` : ''}</div>`;
    const combed = (open.find((l) => l.code === 'Y-NOV26-16') || { bal: 0 }).bal;
    const warns = [
      ['c1', 'warn', `10s OE weft lasts ${lasts(oe, W10)}`, `${TB.n(oe)} kg left in ${TB.tag('Y-DEC26-04')}. Looms use about ${TB.n(W10)} kg a day. 120 bags from Krishna Valley Yarns are at the gate now.`, 'inward', 'Goods inward'],
      ['c1', 'bad', '2/40s maroon border yarn: nothing to use', `All 410 kg of ${TB.tag('Y-DEC26-01')} is on hold, the colour bleeds. A new lot takes about 6 days, so order now.`, 'returns?case=RC-DEC26-08', 'See the case'],
      ['c2', 'bad', 'Yemul Udyog has only 130 kg of 10s OE weft in store', `400 kg asked from Yemul Industries, loan ML-DEC26-06 waits for a yes.`, 'loans?loan=ML-DEC26-06', 'See the loan'],
      ['c3', 'bad', '180 kg borrowed yarn is late to give back', `16s combed ${TB.tag('Y-OCT26-09')} of Yemul Udyog. Give the same quality back or settle by invoice.`, 'loans?loan=ML-NOV26-02', 'See the loan'],
      ['c1', 'warn', `Twisted 2/20s lasts about ${lasts(tw20, Y20)}`, `${TB.n(tw20)} kg ready. ${TB.tag('T-DEC26-04')} (3,000 kg) is due back from Balaji Twisters on 28 Dec.`, 'jw-tfo', 'TFO'],
      ['c2', 'warn', 'Yarn given back to Yemul Industries is not accepted yet', `300 kg ${TB.tag('Y-DEC26-09')} is combed, the loan was carded.`, 'loans?loan=ML-NOV26-04', 'See the loan'],
      ['c3', 'info', '200 kg to give back by 5 Jan', `20s carded ${TB.tag('Y-NOV26-18')} of Yemul Industries. The second truck is due about 30 Dec.`, 'loans?loan=ML-DEC26-04', 'See the loan'],
      ['c1', 'info', '30s combed has not moved much for 32 days', `${TB.tag('Y-NOV26-16')} holds ${TB.n(combed)} kg, ${money ? `about ${TB.cr(combed * 268)} of stock` : '180 bags'}. Plan it for TFO or sell it.`, 'sales', 'Sell yarn'],
    ].filter((w) => P.show(w[0]));
    const lowCard = TB.card({ title: 'Running short', sub: `${warns.length} warnings`, flush: true, body: `<div class="list">${warns.map((w) => alert(w[1], w[2], w[3], w[4], w[5])).join('')}</div>` });

    /* lot table */
    const statusPill = (l) => (isHeld(l) ? TB.pill('On hold', 'bad') : l.bal === 0 ? TB.pill('Fully used') : l.age > 30 ? TB.pill('Slow moving', 'warn') : l.tfoKg && l.bal < l.kg ? TB.pill('Part at TFO', 'info') : l.issued ? TB.pill('In use', 'ok') : TB.pill('In store', 'ok'));
    const lotTable = TB.table({
      cols: [
        { k: 'code', t: 'Lot, status', nowrap: true, f: (v, r) => `${TB.tag(v)} ${P.tag(r.co)}<span class="sub">${statusPill(r)}</span><span class="sub"><a href="#/trace?code=${v}&of=${r.co}&show=left">Why is this left?</a></span>` + (r.co !== 'c1' && r.own ? [] : P.casesOf(r.code)).filter((c) => c.co === r.co).map((c) => `<span class="sub">${P.link(c.id)}</span>`).join('') },
        { k: 'date', t: 'Received, age', nowrap: true, f: (v, r) => `${v} <span class="muted sm">· ${r.age} d</span><span class="sub">${r.mill}${r.own || TB.THROUGH[r.code] ? '' : ' · direct'}</span>${r.own ? `<span class="sub" style="white-space:normal;max-width:190px"><a href="#/${r.link}">${r.own}</a></span>` : ''}${TB.THROUGH[r.code] ? `<span class="sub">${P.via(r.code)}</span>` : ''}` },
        { k: 'count', t: 'Count', nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.color}${money ? ` · ₹${r.rate} per kg` : ''}</span>` },
        { k: 'kg', t: 'Received kg', num: true, nowrap: true, f: (v, r) => TB.n(v) + (r.billKg ? `<span class="sub">bill ${TB.n(r.billKg)}, 3 short</span>` : '') },
        { k: 'out', t: 'Went out', w: '170px', f: (v, r) => (v.length || r.tfoKg ? (r.tfoKg ? [[r.tfoKg, 'to TFO', 'jw-tfo']] : []).concat(v).map(([k, w, h]) => `<span class="sub" style="color:inherit;min-width:104px"><b>${TB.n(k)}</b> ${h ? `<a href="#/${h}">${w}</a>` : w}</span>`).join('') : '<span class="muted">-</span>') },
        { k: 'bal', t: 'Balance kg', w: '150px', f: (v, r) => TB.meter((v / r.kg) * 100, { tone: v === 0 ? 'ok' : isHeld(r) || (r.co === 'c1' && daily[r.count] && v / daily[r.count] < 7) ? 'bad' : 'ok', label: TB.n(v) }) },
        { k: 'bags', t: 'Bags left', nowrap: true, f: (v, r) => (r.bal ? `<span class="sm">${P.bagText(r.code, r.co)}</span>` : '<span class="muted">-</span>') },
        { k: 'make', t: 'Can make', num: true, nowrap: true, f: (v, r) => (isHeld(r) ? '<span class="badc b">not for use</span>' : r.bal ? `<span data-ys="${r.count}|${r.bal}"></span>` : '<span class="muted">-</span>') },
      ],
      rows: lots,
      foot: { code: 'Total', bal: TB.n(kgStore) + ' kg' },
    });

    const twTable = TB.table({
      cols: [
        { k: 'code', t: 'Twisted lot', f: (v, r) => `${TB.tag(v)} ${P.tag(r.co)}` + `<span class="sub">from ${TB.tag(r.from)}</span>` },
        { k: 'party', t: 'TFO party', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.count}</span>` },
        { k: 'back', t: 'Back on', nowrap: true },
        { k: 'net', t: 'Net received', num: true, f: (v) => TB.n(v) },
        { k: 'warped', t: 'Warped', num: true, f: (v) => (v ? TB.n(v) : '<span class="muted">-</span>') },
        { k: 'beams', t: 'Beams made', f: (v, r) => (v === '-' ? '<span class="muted">-</span>' : v.split(', ').map((b) => (b.startsWith('B-') ? TB.tag(b) : `<span class="sm muted">${b}</span>`)).join(' ') + (r.more ? ` <span class="sm muted">and ${r.more} more</span>` : '')) },
        { k: 'bal', t: 'Waiting kg', w: '170px', f: (v, r) => (v ? TB.meter((v / r.net) * 100, { tone: 'ok', label: TB.n(v) }) : TB.pill('Fully warped')) },
        { k: 'make', t: 'Can make', num: true, nowrap: true, f: (v, r) => (r.bal ? `<span data-ys="${r.count}|${r.bal}|t"></span>` : '<span class="muted">-</span>') },
        { k: 'bags', t: 'Bags left', nowrap: true, f: (v, r) => (r.bal ? `<span class="sm">${P.bagText(r.code, r.co)}</span>` : '<span class="muted">-</span>') },
        { k: 'wait', t: 'Waiting', num: true, f: (v) => (v ? `${v} d` : '-') },
        { k: 'note', t: 'Note', f: (v, r) => (r.wait > 25 ? TB.pill('Use first', 'warn') : v ? `<span class="sm muted">${v}</span>` : '') },
      ],
      rows: tw,
      foot: { code: 'Total waiting', bal: TB.n(twBal) + ' kg' },
    });

    const bySize = {};
    open.forEach((l) => P.bagsOf(l.code, l.co).forEach(([b, k, w]) => { const key = w ? (w === 'opened' ? 'Opened bags' : 'Light bags') : `${P.nk(k)} kg`, x = (bySize[key] = bySize[key] || { k: key, b: 0, kg: 0, l: [] }); x.b += b; x.kg += b * k; if (!x.l.includes(l.code)) x.l.push(l.code); }));
    const sizes = Object.values(bySize).sort((a, b) => b.kg - a.kg);
    const lotsTabs = TB.tabs([
      { k: 'grey', t: 'Grey yarn lots', cnt: lots.length, html: TB.card({ title: 'Yarn lots in the store', sub: 'Received − sent to TFO − used, sold or lent = balance. Fully used lots stay for tracing.', flush: true, right: '<div class="seg" data-single="1"><button class="on">All lots</button><button>With stock</button><button>Fit for TFO</button></div>', body: lotTable + `<div style="padding:12px 16px">${TB.calc.box('"Can make" is for this towel', `<select id="ys-sku" aria-label="Product to work out">${TB.calc.skuOpts('BT-3060-450')}</select>
        <div class="cl-f" id="ys-how"></div>${TB.calc.line(18, 'Towels = balance kg × 1,000 ÷ g of this yarn in one good towel, standard losses included')}${TB.calc.line(1, 'Length = kg × 1,693.6 × count, shown in km under the towels')}`)}</div>` }) },
      { k: 'twist', t: 'Twisted yarn (back from TFO)', cnt: twOpen, html: !tw.length ? P.none('twisted yarn', 'It buys ready beams, or takes yarn already twisted.') : TB.card({ title: 'Twisted yarn waiting for warping', sub: 'T lots that came back from TFO. Net received − warped = waiting.', flush: true, right: `<b>${TB.n(twBal)} kg</b>`, body: twTable }) },
      ...(!tw.length ? [] : [{ k: 'twm', t: 'Twisted yarn in December', html: TB.card({ title: 'Twisted yarn in December, by count', sub: 'In the store on 1 Dec + back from TFO − put on beams = waiting now', flush: true, right: `<b>${TB.n(TM.now)} kg</b>`, body: TB.table({ cols: [
        { k: 'c', t: 'Count', nowrap: true, f: (v) => `<b>${v}</b><span class="sub">${TI[v]}</span>` }, { k: 'open', t: 'On 1 Dec, kg', num: true, f: (v) => TB.n(v) }, { k: 'back', t: 'Back from TFO', num: true, f: (v) => (v ? `<span class="good b">+${TB.n(v)}</span>` : '-') }, { k: 'out', t: 'Put on beams', num: true, f: (v) => (v ? `<span class="badc b">−${TB.n(v)}</span>` : '-') }, { k: 'now', t: 'Waiting now', num: true, f: (v) => `<b>${TB.n(v)}</b>` }, { k: 'd', t: 'Change', num: true, f: (v, r) => (r.now === r.open ? '-' : `${r.now > r.open ? '+' : '−'}${TB.n(Math.abs(r.open - r.now))}`) },
      ], rows: TM.rows, foot: { c: 'Total', open: TB.n(TM.open), back: TB.n(TM.back), out: TB.n(TM.out), now: TB.n(TM.now), d: TM.now === TM.open ? '-' : `−${TB.n(TM.open - TM.now)}` } }) + (main ? `<p class="sm muted" style="padding:12px 16px">The looms used more twisted yarn than came back from TFO. The rest came from lots twisted in November and before, so this stock fell by ${TB.n(TM.open - TM.now)} kg. 7,000 kg of 20s went for twisting to 2/20s in December: 3,960 kg is back, 40 kg was lost and 3,000 kg is still at Balaji Twisters. The old stock is nearly finished, so the next lots must go to TFO now.</p>` : '') }) }]),
      { k: 'bags', t: 'Bags by size', html: TB.card({ title: 'Bags in the store, by bag size', sub: 'Mills pack in different sizes. Opened and light bags are counted alone.', flush: true, body: TB.table({ cols: [
        { k: 'k', t: 'Bag size', nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 'b', t: 'Bags', num: true, f: (v) => TB.n(v) }, { k: 'kg', t: 'Kg', num: true, f: (v) => TB.n(v) }, { k: 'l', t: 'Lots', f: (v) => v.map((c) => TB.tag(c)).join(' ') },
      ], rows: sizes, foot: { k: 'Total', b: TB.n(sizes.reduce((s, x) => s + x.b, 0)), kg: TB.n(sizes.reduce((s, x) => s + x.kg, 0)) } }) }) },
    ], ['bags'].concat(tw.length ? ['twist', 'twm'] : []).includes(params.tab) ? params.tab : 'grey');

    /* movement ledger for one lot */
    const LED = { c1: ['Y-DEC26-03', '20s carded · Sri Lakshmi Spinners', [
      { d: '12 Dec 2026', t: '10:10', what: 'Received from Sri Lakshmi Spinners', ref: 'Bill SLS/4502 · truck MH 13 CU 4127', by: 'Balu Shinde', inq: 5000, out: 0, bal: 5000 },
      { d: '14 Dec 2026', t: '09:30', what: `Sent to TFO, Balaji Twisters · ${TB.tag('T-DEC26-04')}`, ref: 'DC-338 · 60 bags · own tempo', by: 'Balu Shinde', inq: 0, out: 3000, bal: 2000 },
      { d: '24 Dec 2026', t: '17:20', what: 'Stock count: 40 bags found', ref: 'Difference 0 kg', by: 'Anil Dasari', inq: 0, out: 0, bal: 2000 },
      { d: 'about 28 Dec', t: '', what: `Expected back from TFO as ${TB.tag('T-DEC26-04')}`, ref: 'About 2,960 kg twisted 2/20s. Goes to twisted stock, not here.', by: '', inq: null, out: null, bal: null, exp: true },
    ]], c2: ['Y-DEC26-04', '10s OE · Krishna Valley Yarns', [
      { d: '22 Dec 2026', t: '15:30', what: 'Bought from Yemul Industries', ref: 'Bill YI/IC/041 · <a href="#/inter-company?doc=IS-DEC26-06">IS-DEC26-06</a> · own tempo', by: 'Anil Dasari', inq: 400, out: 0, bal: 400 },
      { d: '25 Dec 2026', t: '19:00', what: 'Issued to the loom shed as weft, 22 to 25 Dec', ref: TB.loom([41, 48], { long: true }), by: 'Anil Dasari', inq: 0, out: 270, bal: 130 },
    ]], c3: ['Y-DEC26-08', '20s carded · Godavari Cotspin', [
      { d: '24 Dec 2026', t: '10:50', what: 'Received from Godavari Cotspin', ref: 'Bill GC/2239 · truck MH 13 DX 2290', by: 'Arjun Sutar', inq: 400, out: 0, bal: 400 },
      { d: '24 Dec 2026', t: '15:30', what: 'Given back to Yemul Industries', ref: 'Loan <a href="#/loans?loan=ML-DEC26-04">ML-DEC26-04</a> · own tempo', by: 'Arjun Sutar', inq: 0, out: 300, bal: 100 },
    ]] }, ld = LED[co] || LED.c1, led = ld[2];
    const ledger = TB.card({
      title: 'Movement ledger', sub: `Every in and out for ${TB.tag(ld[0])} · ${ld[1]}`, flush: true, cls: 'ys-led',
      right: '<select aria-label="Pick a lot" style="height:30px;border:1px solid var(--line);border-radius:7px;padding:0 6px;background:var(--field)">' + [ld[0]].concat(lots.map((l) => l.code).filter((c) => c !== ld[0])).map((c) => `<option>${c}</option>`).join('') + '</select>',
      body: TB.table({
        cols: [
          { k: 'd', t: 'Date', nowrap: true, f: (v, r) => `${v}${r.t ? `<span class="sub">${r.t}</span>` : ''}` },
          { k: 'what', t: 'What happened', f: (v, r) => `${v}<span class="sub">${r.ref}${r.by ? ' · ' + r.by : ''}</span>` },
          { k: 'inq', t: 'In kg', num: true, f: (v) => (v ? `<span class="good b">+${TB.n(v)}</span>` : '') },
          { k: 'out', t: 'Out kg', num: true, f: (v) => (v ? `<span class="badc b">−${TB.n(v)}</span>` : '') },
          { k: 'bal', t: 'Balance', num: true, f: (v) => (v == null ? '' : `<b>${TB.n(v)}</b>`) },
        ],
        rows: led,
      }).replace(/<tr>(?=<td[^>]*>about 28 Dec)/, '<tr class="exp">'),
    });

    const flow = TB.card({
      title: 'Received and used, last 6 months', sub: 'Yarn from outside mills, and yarn woven into our towels, kg',
      body: TB.bar({ labels: db.months, series: [{ name: 'Received', data: [29400, 30800, 27600, 29900, P.month('nov').yarnBoughtKg, P.month('dec').yarnBoughtKg], color: '#b88a2a' }, { name: 'Used in towels', data: [28200, 29300, 27400, 30500, P.month('nov').yarnUsedKg, P.month('dec').yarnUsedKg], color: '#5a657f' }], h: 230, w: 520, label: 'Yarn received and used per month' })
        + `<div style="margin-top:6px">${TB.legend([{ c: '#b88a2a', t: 'Received' }, { c: '#5a657f', t: 'Used in towels' }])}</div><p class="sm muted" style="margin-top:6px">All companies. Two large lots came at the end of November, so less was bought in December. 5,900 kg more is at the gate today.</p>`,
    });

    return P.mask(css + `<div class="stack">
      ${kpis}
      <div class="grid s12">${stockCard}${lowCard}</div>
      ${lotsTabs}
      ${P.awayCard(['yarn', 'beam'])}
      ${TB.note('Twisted yarn is kept apart from grey yarn because it is a different material: it has its own T code, its own count (2/20s) and it waits for warping, not for TFO. Yarn at TFO is not counted in the store; it shows on the TFO screen and in the tile above.')}
      ${main ? `<div class="grid s32">${ledger}${flow}</div>` : ledger}
      ${TB.note('Days of cover use the yarn in the towels woven in December, the same figure as on Stock planning. Should the warning start at 7 days for every count, or does each count need its own reorder level (for example 10 days for dyed border yarn, which takes longer to come)?')}
    </div>`);
  },
  /* formulas 1 and 18 per lot, for the towel picked under the table */
  mount(el) {
    const C = TB.calc, sku = el.querySelector('#ys-sku'); if (!sku) return;
    const upd = () => {
      el.querySelectorAll('[data-ys]').forEach((s) => {
        const [count, bal, t] = s.dataset.ys.split('|'), kg = Number(bal), g = C.lotGrams(sku.value, count, !!t);
        s.innerHTML = (g ? `<b>${TB.n(C.lotTowels(sku.value, count, kg, !!t))}</b> pcs` : '<span class="muted">not used in it</span>') + `<span class="sub">${TB.n(C.yarnLength(kg, C.countNe(count)) / 1000)} km</span>`;
      });
      const p = C.perTowel(sku.value), r = C.recipe(sku.value);
      el.querySelector('#ys-how').innerHTML = `<span>One good towel needs ${TB.n(p.pile)} g pile (${r.pileT}), ${TB.n(p.ground)} g ground (${r.groundT}) and ${TB.n(p.weft)} g weft (${r.weftT}). Each lot is counted alone, so the lots of one towel must be planned together.</span>`;
    };
    sku.addEventListener('change', upd); upd();
  },
});
