/* Monthly report: one printable sheet for the owner, made on the 1st for the month before. */
TB.screen({
  id: 'monthly',
  title: 'Monthly report',
  sub: 'Every process, the KPIs, employee performance and product efficiency for one month. Made on the 1st, ready to print.',
  actions: () => `<select aria-label="Month" class="btn" id="mo-month"><option>November 2026</option><option>October 2026</option><option>September 2026</option></select>
    <select aria-label="Unit" class="btn"><option>All units</option>${((window.DB || {}).units || []).filter((u) => TB.purchase.show(u.co)).map((u) => `<option>${TB.esc(u.name)}</option>`).join('')}</select>
    ${TB.btn('Download Excel')}<button type="button" class="btn primary" id="mo-print">Print or save PDF</button>`,
  render({ db }) {
    const P = TB.purchase, co = P.co(), all = co === 'all', main = P.show('c1');
    const see = P.firms().length ? P.firms().map((c) => c.id).filter(P.show) : ['c1'], add = (o) => see.reduce((s, c) => s + (o[c] || 0), 0), whole = see.length === Math.max(1, P.firms().length);
    /* November by company. Metres, kg and efficiency come from TB.ls (assets/loomspec.js), sales from TB.purchase.month, packed pieces from the packing rule in assets/notify.js.
       Rolls = kg ÷ 96, the usual roll. Wages: 21.2 L for 124 people */
    const NL = { c1: TB.ls.month('nov', { co: 'c1' }), c2: TB.ls.month('nov', { co: 'c2' }), c3: TB.ls.month('nov', { co: 'c3' }) }, NS = P.monthNow('nov'), MD = P.monthNow('dec'), per = (f) => ({ c1: f('c1'), c2: f('c2'), c3: f('c3') });
    const N = { kg: per((c) => NL[c].kg), m: per((c) => NL[c].m), rolls: per((c) => Math.round(NL[c].kg / 96)), eff: per((c) => NL[c].eff), sales: per((c) => P.month('nov', { co: c }).salesOutside), wages: { c1: 1730000, c2: 240000, c3: 150000 } };
    /* our own towels from loom to bale in November: 0.5% lost in cutting, 0.5% in stitching, 2.3% seconds. Packed is what the rest of the app shows, the difference to good pieces was on the shelf before */
    const MADE = TB.stock.made('nov'), wovenP = Object.values(MADE).reduce((s, x) => s + x, 0), cutP = Math.round(wovenP * 0.995), stP = Math.round(cutP * 0.995), secP = Math.round(stP * 0.023), PACKED = TB.day.packedMonth('nov'), good = TB.stock.good(), partyC = TB.ls.cells('nov').filter((x) => /^KHT/.test(TB.ls.loom(x.no).sku)), partyP = partyC.reduce((s, x) => s + x.pcs, 0), partyKg = partyC.reduce((s, x) => s + x.kg, 0);
    const loomsOf = (c) => db.looms.filter((l) => l.co === c), nL = see.reduce((s, c) => s + loomsOf(c).length, 0), effN = see.reduce((s, c) => s + N.eff[c] * NL[c].hours, 0) / (see.reduce((s, c) => s + NL[c].hours, 0) || 1), kgN = add(N.kg);
    const span = (c) => { const L = loomsOf(c).map((l) => l.no); return TB.loom([Math.min(...L), Math.max(...L)]); };
    /* bills between our own companies in one month, net of GST. Read from the Group data */
    const G = TB.grp || {}, between = (m, f) => (!G.DOCS || !P.firms().length ? 0 : G.DOCS.filter(f || ((x) => P.show(x.from) || P.show(x.to))).reduce((s, x) => s + x.bills.filter((b) => b.date.includes(m)).reduce((t, b) => t + G.net(x, b), 0), 0));
    const sold = (m) => between(m, (x) => see.includes(G.biller(x))), bought = (m) => between(m, (x) => see.includes(G.payer(x))), outDec = MD.salesOutside || 0;
    const css = `<style>
      .mo-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; border-bottom: 3px solid var(--head); padding-bottom: 12px; }
      .mo-head h2 { border: 0; margin: 0; padding: 0; font-size: 26px; }
      .mo-head .r { text-align: right; font-size: 12.5px; color: var(--muted); }
      .mo-k { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0; border: 1px solid var(--line); border-radius: 8px; margin-top: 14px; overflow: hidden; }
      .mo-k div { padding: 10px 14px; border-right: 1px solid var(--line-2); border-bottom: 1px solid var(--line-2); }
      .mo-k span { font-size: 11.5px; color: var(--muted); display: block; }
      .mo-k b { font-size: 21px; color: var(--head); font-variant-numeric: tabular-nums; }
      .mo-k em { font-style: normal; font-size: 12px; font-weight: 650; margin-left: 6px; }
      .mo-pr .tbl th, .mo-pr .tbl td { padding-left: 5px; padding-right: 5px; }
      .mo-find { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin-top: 14px; }
      .mo-find div { border-left: 4px solid var(--c); background: var(--bg); padding: 9px 12px; border-radius: 0 7px 7px 0; font-size: 13px; }
      .mo-find b { display: block; }
      .mo-yl { gap: 14px; } .mo-yl .tbl th, .mo-yl .tbl td { padding-left: 6px; padding-right: 6px; }
      .mo-2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 22px; align-items: start; }
      .mo-cap { font-size: 12px; color: var(--muted); margin: 0 0 6px; font-weight: 650; letter-spacing: .04em; text-transform: uppercase; }
      .mo-us { margin-bottom: 16px; }
      .mo-us .tbl td, .mo-us .tbl th { white-space: nowrap; }
      .mo-sign { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; margin-top: 34px; font-size: 12px; color: var(--muted); }
      .mo-sign div { border-top: 1px solid var(--text); padding-top: 5px; }
      @media (max-width: 1024px) { .mo-k { grid-template-columns: repeat(2, minmax(0, 1fr)); } .mo-2, .mo-find { grid-template-columns: minmax(0, 1fr); } }
      @media (max-width: 600px) {
        .mo-head h2 { font-size: 20px; }
        .mo-head .r { text-align: left; }
        .mo-k div { padding: 8px 10px; }
        .mo-k b { font-size: 17px; }
        .mo-k em { margin-left: 4px; }
        .mo-sign { gap: 14px; }
      }
      @media print { .sheet h2 { break-after: avoid; } .mo-2, .tbl tr { break-inside: avoid; } }
    </style>`;
    const d = (v, good) => `<em class="${good ? 'good' : 'badc'}">${v}</em>`;
    const ok = (t) => TB.pill(t, 'ok'), bad = (t) => TB.pill(t, 'bad'), warn = (t) => TB.pill(t, 'warn');

    const kp = `<div class="mo-k">
      <div><span>Fabric woven</span><b>${TB.n(kgN)} kg</b>${whole ? d('+2.2%', true) : ''}</div>
      <div><span>Loom efficiency (target 85%)</span><b>${TB.pct(effN)}</b>${whole ? d('+1.3 pts', true) : ''}</div>
      ${main ? `<div><span>Towels packed</span><b>${TB.n(PACKED)} pcs</b>${d('+2.2%', true)}</div>` : `<div><span>Metres woven</span><b>${TB.n(add(N.m))} m</b></div>`}
      <div><span>Sales to outside buyers</span><b>${add(N.sales) ? TB.cr(add(N.sales)) : 'None'}</b>${whole ? d('+' + TB.pct((db.mSales[4] / db.mSales[3] - 1) * 100), true) : ''}</div>
      ${main ? `<div><span>Yarn to good towels kept</span><b>92.6%</b>${d('-0.4 pts', false)}</div>
      <div><span>Seconds (limit 2%)</span><b>2.3%</b>${d('+0.3 pts', false)}</div>
      <div><span>Material at jobworkers, month end</span><b>8,700 kg</b>${d('same as October', true)}</div>` : `<div><span>Rolls</span><b>${TB.n(add(N.rolls))}</b></div>
      <div><span>Looms</span><b>${nL}</b></div>
      <div><span>Sales and jobwork to own companies</span><b>${sold('Nov 2026') ? TB.inr(Math.round(sold('Nov 2026'))) : 'None'}</b></div>`}
      <div><span>Wages paid</span><b>${TB.cr(add(N.wages))}</b>${whole ? d(`₹${(add(N.wages) / PACKED).toFixed(2)} per piece`, true) : ''}</div>
    </div>`;

    const find = `<div class="mo-find">
      ${main ? `<div style="--c:var(--bad);--bg:var(--bad-soft)"><b>Seconds went over the limit</b>2.3% against 2%. 61% of them trace back to Unit 1 looms 14, 17 and 22.</div>` : ''}
      <div style="--c:var(--warn);--bg:var(--warn-soft)"><b>Power cuts cost 4.6% of loom time</b>${whole ? `About ${TB.n(Math.round(see.reduce((s, c) => s + NL[c].hours, 0) * 0.046 / 10) * 10)} loom hours. ` : ''}${P.show('c2') ? 'A generator for Unit 4 would cover its 8 dobby rapier looms.' : 'Knotting is the next largest loss, 3.6%.'}</div>
      ${P.show('c2') ? '<div style="--c:var(--ok);--bg:var(--ok-soft)"><b>Dobby rapier looms reached target</b>' + TB.pct(N.eff.c2) + ' efficiency, the only type above 85%.</div>' : ''}
      ${main ? '<div style="--c:var(--ok);--bg:var(--ok-soft)"><b>Best weaver: Imran Shaikh</b>101% of target on looms 27 and 28, jacquard powerlooms.</div>' : ''}
      ${co === 'c3' ? '<div style="--c:var(--warn);--bg:var(--warn-soft)"><b>Jacquard rapier looms are under target</b>' + TB.pct(N.eff.c3) + ' efficiency against 85%.</div>' : ''}
    </div>`;

    const proc = TB.table({
      dense: true,
      cols: [
        { k: 'p', t: 'Process', f: (v, r) => TB.stage(r.st, v) }, { k: 'w', t: 'Where', nowrap: true }, { k: 'i', t: 'In', num: true }, { k: 'o', t: 'Out', num: true },
        { k: 'l', t: 'Loss', num: true }, { k: 'lp', t: 'Loss %', num: true }, { k: 'lim', t: 'Limit', num: true }, { k: 'c', t: 'Cost', num: true }, { k: 'u', t: 'Per unit', num: true }, { k: 's', t: 'Result', f: (v) => v },
      ],
      rows: [
        { st: 'yarn', p: 'Yarn inward', w: 'Unit 1', i: '8 lots', o: '55,997 kg', l: '-', lp: '-', lim: '-', c: '₹1.40 Cr', u: '₹249 / kg', s: ok('As planned') },
        { st: 'tfo', p: 'TFO twisting', w: 'Jobwork · 2 parties', i: '21,400 kg', o: '21,190 kg', l: '210 kg', lp: '1.0%', lim: '1.5%', c: '₹2.54 L', u: '₹12.00 / kg', s: ok('Within limit') },
        { st: 'warp', p: 'Warping', w: 'Unit 2 · 3 machines', i: '22,700 kg', o: '85 beams · 1,99,800 m', l: '90 kg', lp: '0.4%', lim: '0.5%', c: '₹1.12 L', u: '₹0.56 / m', s: ok('Within limit') },
        { st: 'weave', p: 'Weaving', w: `${[...new Set(db.looms.filter((l) => P.show(l.co)).map((l) => (TB.uName ? TB.uName(l.unit) : db.units.find((u) => u.id === l.unit).name).replace(/ · .*/, '')))].join(', ').replace(/, Unit /g, ', ').replace(/^Unit (.*,)/, 'Units $1')} · ${nL} looms`, i: `${TB.n(Math.round(kgN / 0.979))} kg`, o: `${TB.n(kgN)} kg · ${TB.n(add(N.rolls))} rolls`, l: `${TB.n(Math.round(kgN / 0.979) - kgN)} kg`, lp: '2.1%', lim: '2.5%', c: TB.cr(kgN * 31.7), u: '₹31.70 / kg', s: effN >= 85 ? ok('On target') : warn('Under 85%') },
        { st: 'dye', p: 'Dyeing', w: 'Jobwork · 2 parties', i: '15,400 kg', o: '15,140 kg', l: '260 kg', lp: '1.7%', lim: '2.0%', c: '₹7.81 L', u: '₹51.58 / kg', s: ok('Within limit') },
        { st: 'cut', p: 'Cutting', w: 'Unit 3', i: `${TB.n(wovenP)} pcs`, o: `${TB.n(cutP)} pcs`, l: `${TB.n(wovenP - cutP)} pcs`, lp: '0.5%', lim: '0.6%', c: TB.cr(cutP * 0.3), u: '₹0.30 / pc', s: ok('Within limit') },
        { st: 'stitch', p: 'Stitching and cleaning', w: 'Unit 3 · 28 machines', i: `${TB.n(cutP)} pcs`, o: `${TB.n(stP)} pcs`, l: `${TB.n(cutP - stP)} pcs`, lp: '0.5%', lim: '0.7%', c: TB.cr(stP * 1.24), u: '₹1.24 / pc', s: ok('Within limit') },
        { st: 'check', p: 'Checking and folding', w: 'Unit 3', i: `${TB.n(stP)} pcs`, o: `${TB.n(stP - secP)} good`, l: `${TB.n(secP)} seconds`, lp: '2.3%', lim: '2.0%', c: TB.cr(stP * 0.4), u: '₹0.40 / pc', s: bad('Over limit') },
        { st: 'pack', p: 'Packing', w: 'Unit 3', i: `${TB.n(PACKED)} pcs`, o: 'about 340 bales', l: '-', lp: '-', lim: '-', c: TB.cr(PACKED * 0.6), u: '₹0.60 / pc', s: ok('As planned') },
      ].filter((x) => main || x.st === 'weave'),
    });

    const split = [{ t: 'Running', v: 82.1, c: '#17845a' }, { t: 'MSEB power cut', v: 4.6, c: '#c2362c' }, { t: 'Breakdown', v: 3.3, c: '#e07b2e' }, { t: 'Beam change', v: 2.7, c: '#e9ac1c' }, { t: 'Employee absent', v: 1.8, c: '#7a5fd0' }, { t: 'Knotting', v: 3.6, c: '#3f78d8' }, { t: 'Waiting for jobber', v: 1.9, c: '#5a657f' }];
    /* per-unit split: adds up to the November totals (32,480 kg, 99,900 m, 82.1% over 52 looms) */
    const byUnit = `<div class="mo-us"><p class="mo-cap">Weaving by unit</p>${TB.table({
      dense: true,
      cols: [{ k: 'u', t: 'Unit', f: (v, r) => `${TB.unitTag(v)} <b>${r.n}</b>` }, { k: 'l', t: 'Looms', num: true }, { k: 'ty', t: 'Loom types', f: (v) => `<span class="sm">${v}</span>` }, { k: 'kg', t: 'kg woven', num: true }, { k: 'm', t: 'Metres', num: true }, { k: 'r', t: 'Rolls', num: true }, { k: 'e', t: 'Efficiency', num: true }],
      rows: see.map((c) => { const L = loomsOf(c); return { u: L[0].unit, n: P.multi() ? P.tag(c) : '', l: L.length, ty: `${L.length} ${db.loomTypes[L[0].type].toLowerCase()} · ${span(c)}`, kg: TB.n(N.kg[c]), m: TB.n(N.m[c]), r: TB.n(N.rolls[c]), e: TB.pct(N.eff[c]) }; }),
      foot: { u: whole ? 'All looms' : P.whose(), l: nL, kg: TB.n(kgN), m: TB.n(add(N.m)), r: TB.n(add(N.rolls)), e: TB.pct(effN) },
    })}${main ? '<p class="sm muted" style="margin-top:6px">Looms 39 and 40 count in Unit 1 for the whole month. They moved from Unit 2 on 1 Oct 2026, when Unit 2 became the warping shed.</p>' : ''}</div>`;
    const weaving = byUnit + `<div class="mo-2">
      <div>
        <p class="mo-cap">Efficiency by loom type</p>
        ${TB.bar({ labels: see.map((c) => `${db.loomTypes[loomsOf(c)[0].type]} (${loomsOf(c).length})`), series: [{ name: 'Efficiency', data: see.map((c) => N.eff[c]), colors: see.map((c) => ({ c1: '#e07b2e', c2: '#17845a', c3: '#e9ac1c' })[c]) }], target: 85, targetLabel: 'Target 85%', unit: '%', max: 100, h: 200, w: 440 })}
        <p class="mo-cap" style="margin-top:14px">Six months, all looms of the group</p>
        ${TB.line({ labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], series: [{ name: 'Efficiency', data: [77.4, 78.2, 79.6, 77.9, 80.8, 82.1], color: '#1f97a6', fill: true }], min: 70, max: 90, target: 85, unit: '%', h: 170, w: 440 })}
      </div>
      <div>
        <p class="mo-cap">Where loom time went, all looms of the group (adds to 100%)</p>
        ${TB.stack100(split)}
        <div style="margin:10px 0 16px">${TB.hbars(split.slice(1).map((s) => ({ t: s.t, v: s.v, c: s.c })), { max: 6, fmt: (v) => TB.pct(v) })}</div>
        <p class="mo-cap">Best and weakest looms</p>
        ${TB.table({ dense: true, cols: [{ k: 'l', t: 'Loom' }, { k: 't', t: 'Type' }, { k: 'w', t: 'Main weaver' }, { k: 'e', t: 'Efficiency', num: true }, { k: 'r', t: 'Main loss' }],
          rows: [
            { l: TB.loom(27), t: 'Jacquard powerloom', w: 'Imran Shaikh', e: '<b class="good">91.3%</b>', r: 'Knotting 3.1%' }, { l: TB.loom(31), t: 'Jacquard powerloom', w: 'Tukaram Chavan', e: '<b class="good">90.6%</b>', r: 'Beam change 2.9%' },
            { l: TB.loom(36), t: 'Jacquard powerloom', w: 'Srinivas Madur', e: '<b class="good">89.8%</b>', r: 'Power cut 4.4%' }, { l: TB.loom(14), t: 'Jacquard powerloom', w: 'Sidram Gajul', e: '<b class="badc">70.2%</b>', r: 'Breakdown 11.6%' },
            { l: TB.loom(17), t: 'Jacquard powerloom', w: 'Irfan Pathan', e: '<b class="badc">68.9%</b>', r: 'Breakdown 13.2%' }, { l: TB.loom(6), t: 'Jacquard powerloom', w: 'Ramesh Pawar', e: '<b class="badc">66.4%</b>', r: 'Waiting for jobber 9.0%' },
          ].filter(() => main).concat(all ? [] : [
            { c: 'c2', l: TB.loom(41), t: 'Dobby rapier', w: 'Narsing Bet', e: '<b class="good">88.1%</b>', r: 'Power cut 4.2%' }, { c: 'c2', l: TB.loom(45), t: 'Dobby rapier', w: 'Sunil Ghodke', e: '<b class="badc">80.4%</b>', r: 'Waiting for a beam 5.1%' },
            { c: 'c3', l: TB.loom(49), t: 'Jacquard rapier', w: 'Arjun Sutar', e: '<b class="good">86.0%</b>', r: 'Power cut 4.5%' }, { c: 'c3', l: TB.loom(51), t: 'Jacquard rapier', w: 'Vishal Takle', e: '<b class="badc">79.2%</b>', r: 'Breakdown 7.4%' },
          ].filter((x) => P.show(x.c))) })}
      </div>
    </div>`;

    /* pieces packed and their weight, per product: woven pieces less cutting, stitching and seconds */
    const wt = (s) => (db.products.find((x) => x.sku === s) || { wt: 0 }).wt, qkN = (l) => [l.reduce((s, k) => s + Math.round((MADE[k] || 0) * good), 0), l.reduce((s, k) => s + Math.round(((MADE[k] || 0) * good * wt(k)) / 1000), 0)], qk = (l) => { const [p, k] = qkN(l); return { pcs: TB.n(p), kg: TB.n(k) }; }, packKg = qkN(Object.keys(MADE))[1];
    const prod = TB.table({
      dense: true,
      cols: [{ k: 'n', t: 'Product', nowrap: true }, { k: 'pcs', t: 'Pieces', num: true }, { k: 'kg', t: 'kg', num: true }, { k: 'y', t: 'Yarn / pc', num: true }, { k: 'std', t: 'Standard', num: true }, { k: 'over', t: 'Over std', num: true },
        { k: 'sec', t: 'Seconds', num: true }, { k: 'cost', t: 'Cost / pc', num: true }, { k: 'sale', t: 'Sale / pc', num: true }, { k: 'm', t: 'Margin', num: true, f: (v) => `<b class="${v >= 15 ? 'good' : v >= 10 ? 'warnc' : 'badc'}">${v.toFixed(1)}%</b>` }],
      rows: [
        { n: '<b>Bath towel 30 × 60</b><span class="sub">450 GSM plain dobby</span>', ...qk(['BT-3060-450']), y: '561 g', std: '552 g', over: '<span class="warnc">+1.6%</span>', sec: '1.8%', cost: '₹131.40', sale: '₹155.00', m: 15.2 },
        { n: '<b>Bath towel 27 × 54</b><span class="sub">400 GSM plain dobby</span>', ...qk(['BT-2754-400']), y: '401 g', std: '398 g', over: '<span class="good">+0.8%</span>', sec: '1.6%', cost: '₹94.10', sale: '₹112.00', m: 16.0 },
        { n: '<b>Jacquard bath towel</b><span class="sub">500 GSM Peacock, Paisley</span>', ...qk(['JT-3060-500', 'JT-3060-500P']), y: '634 g', std: '615 g', over: '<span class="badc">+3.1%</span>', sec: '4.9%', cost: '₹228.60', sale: '₹260.00', m: 12.1 },
        { n: '<b>Hand towel 16 × 24</b><span class="sub">450 GSM dobby border</span>', ...qk(['HT-1624-450']), y: '120 g', std: '119 g', over: '<span class="good">+0.8%</span>', sec: '2.0%', cost: '₹42.70', sale: '₹51.00', m: 16.3 },
        { n: '<b>Face towel 12 × 12</b><span class="sub">400 GSM plain dobby</span>', ...qk(['FT-1212-400']), y: '40 g', std: '39 g', over: '<span class="warnc">+2.6%</span>', sec: '2.2%', cost: '₹14.90', sale: '₹17.50', m: 14.9 },
        { n: '<b>Napkin 14 × 21</b><span class="sub">300 GSM checks</span>', ...qk(['NP-1421-300']), y: '61 g', std: '60 g', over: '<span class="good">+1.7%</span>', sec: '2.6%', cost: '₹21.80', sale: '₹24.00', m: 9.2 },
        { n: '<b>Party design towel</b><span class="sub">Lotus, for Kaveri Home Textiles (jobwork)</span>', pcs: TB.n(partyP), kg: TB.n(Math.round(partyKg)), y: 'party yarn', std: '-', over: '-', sec: '1.4%', cost: '₹31.20', sale: '₹42.00', m: 25.7 },
      ],
      foot: { n: 'All products', pcs: TB.n(PACKED + partyP), kg: TB.n(packKg + Math.round(partyKg)), sec: '2.3%', m: '' },
    });

    /* yield: formulas 18, 19 and 20 on the numbers of the tables above */
    const C = TB.calc, name = (s) => { const p = db.products.find((x) => x.sku === s); return `${p.name} ${p.size.replace(' in', '')}`; };
    const act = { tfo: 1.0, warp: 0.4, weave: 2.1, dye: 1.7, cut: 0.5, stitch: 0.5, check: 2.3 };
    const yieldBlock = `<div class="mo-2 mo-yl">
      <div><p class="mo-cap">Yarn kept in good towels, by product</p>${TB.table({ dense: true, cols: [
        { k: 'sku', t: 'Product', nowrap: true, f: name }, { k: 'keptStd', t: 'Standard', num: true, f: (v) => TB.pct(v) }, { k: 'kept', t: 'Kept', num: true, f: (v) => `<b>${TB.pct(v)}</b>` }, { k: 'v', t: 'Yarn over std', f: (v) => TB.pill(C.signed(v), C.tone(v, 1.5, 'high')) },
      ], rows: C.novRows(), foot: { sku: 'All products', keptStd: TB.pct(C.perTowel('BT-3060-450').yield), kept: TB.pct(C.KEPT_NOV) } })}
        ${C.line(19, 'Kept = g per piece ÷ g of yarn used per good piece. Standard uses the standard losses')}${C.line(20, 'Bath towel 30 × 60: (561 − 552) ÷ 552 × 100 = +1.6%')}</div>
      <div><p class="mo-cap">Loss against the limit, by process</p>${TB.table({ dense: true, cols: [
        { k: 't', t: 'Process', f: (v, r) => TB.stage(r.stage, v) }, { k: 'std', t: 'Standard', num: true, f: (v) => TB.pct(v) }, { k: 'a', t: 'November', num: true, f: (v) => `<b>${TB.pct(v)}</b>` }, { k: 'limit', t: 'Limit', num: true, f: (v) => TB.pct(v) }, { k: 's', t: 'Result', f: (v, r) => (r.a > r.limit ? TB.pill('Over limit', 'bad') : r.a > r.std ? TB.pill('Above std', 'warn') : TB.pill('Good', 'ok')) },
      ], rows: Object.keys(act).map((k) => Object.assign({ a: act[k] }, TB.STANDARDS.loss[k])) })}
        ${C.line(18, 'Good towels = yarn kg × what each step keeps ÷ g per piece. Seconds and dyeing are above standard')}</div>
    </div>`;

    /* weavers: looms, metres and pay are worked out in Loom allocation (assets/loomspec.js), not typed here */
    const sc = (t, q, a, e) => Math.round((40 * Math.min(t, 110)) / 110 + 30 * Math.max(0, 1 - q / 4) + 0.2 * a + (e ? e / 10 : (10 * Math.min(t, 110)) / 110)); /* same weights as Performance */
    const W = (n) => { const w = TB.ls && TB.ls.wv && TB.ls.wv(n), score = w && sc(w.tm, w.q, w.att, w.eff); if (!w || !P.show((db.looms.find((l) => l.no === w.nos[0]) || {}).co)) return null; return { n, j: `Weaver · looms ${w.nos.join(', ').replace(/, (\d+)$/, ' and $1')}`, o: `${TB.n(w.m)} m`, t: w.tm, q: `${w.q}% seconds`, a: `${w.days} / 26`, e: TB.inr(w.earn), s: `<b${score >= 85 ? ' class="good"' : ''}>${score}</b>` }; };
    const emp = TB.table({
      dense: true,
      cols: [{ k: 'n', t: 'Employee', f: (v, r) => TB.emp(v, r.j) }, { k: 'o', t: 'Output', num: true }, { k: 't', t: 'Target met', f: (v) => TB.meter(v, { good: 100, warn: 85 }) }, { k: 'q', t: 'Quality', num: true }, { k: 'a', t: 'Present', num: true }, { k: 'e', t: 'Earned', num: true }, { k: 's', t: 'Score', num: true }],
      rows: [
        W('Imran Shaikh'), !main ? null : { n: 'Savita More', j: 'Stitcher · S-07', o: '5,681 pcs', t: 104, q: '0.5% rejects', a: '25.5 / 26', e: '₹24,639', s: '<b class="good">93</b>' },
        !main ? null : { n: 'Shankar Mhetre', j: 'Warper · W-2', o: '43,650 m', t: 101, q: '2 beam complaints', a: '25.5 / 26', e: '₹24,444', s: '<b class="good">93</b>' },
        !main ? null : { n: 'Farida Mulla', j: 'Checker and folder', o: '24,300 pcs', t: 99, q: '0.3% missed defects', a: '25 / 26', e: '₹9,720', s: '<b class="good">92</b>' },
        W('Lakshmi Bolli'), W('Ramesh Pawar'), W('Sidram Gajul'), all ? null : W('Narsing Bet'), all ? null : W('Arjun Sutar'), all ? null : W('Vishal Takle'),
      ].filter(Boolean),
    });

    const jw = TB.table({
      dense: true,
      cols: [{ k: 'p', t: 'Jobworker' }, { k: 'w', t: 'Work', f: (v, r) => TB.stage(r.st, v) }, { k: 's', t: 'Sent', num: true }, { k: 'r', t: 'Received', num: true }, { k: 'b', t: 'Balance at month end', num: true }, { k: 'l', t: 'Loss %', num: true }, { k: 'd', t: 'Average days', num: true }, { k: 'c', t: 'Charges', num: true }],
      rows: [
        { p: 'Balaji Twisters', st: 'tfo', w: 'TFO', s: '14,000 kg', r: '13,880 kg', b: '0 kg', l: '0.9%', d: '8', c: '₹1,66,560' },
        { p: 'Om Sai Doubling', st: 'tfo', w: 'TFO', s: '7,400 kg', r: '7,310 kg', b: '0 kg', l: '1.2%', d: '11', c: '₹87,720' },
        { p: 'Rangoli Dye House', st: 'dye', w: 'Dyeing', s: '9,200 kg', r: '9,025 kg', b: '5,400 kg', l: '1.9%', d: '9', c: '₹4,87,350' },
        { p: 'Indigo Process Works', st: 'dye', w: 'Dyeing', s: '6,200 kg', r: '6,115 kg', b: '3,300 kg', l: '1.4%', d: '6', c: '₹2,93,520' },
      ],
      foot: { p: 'Total', s: '36,800 kg', r: '36,330 kg', b: '8,700 kg', c: '₹10,35,150' },
    });

    const stock = TB.table({
      dense: true,
      cols: [{ k: 's', t: 'Stage', f: (v, r) => TB.stage(r.st, v) }, { k: 'o', t: 'Opening', num: true }, { k: 'i', t: 'In', num: true }, { k: 'u', t: 'Out', num: true }, { k: 'c', t: 'Closing', num: true }, { k: 'v', t: 'Value', num: true }],
      rows: [
        { st: 'yarn', s: 'Yarn store', o: '21,613 kg', i: '55,997', u: '31,710', c: '45,900 kg', v: '₹1.14 Cr' },
        { st: 'tfo', s: 'Twisted yarn', o: TB.n(P.twist().open + 22700 - 21190) + ' kg', i: '21,190', u: '22,700', c: TB.n(P.twist().open) + ' kg', v: '₹59.5 L' },
        { st: 'warp', s: 'Beams', o: '6,300 kg', i: '22,610', u: '22,700', c: '6,210 kg', v: '₹16.8 L' },
        { st: 'roll', s: 'Grey rolls', o: '10,840 kg', i: '32,480', u: '32,220', c: '11,100 kg', v: '₹32.2 L' },
        { st: 'pack', s: 'Packed towels', o: TB.n(154976 - PACKED + 91400) + ' pcs', i: TB.n(PACKED), u: '91,400', c: '1,54,976 pcs', v: '₹1.35 Cr' },
      ],
      foot: { s: 'Stock value, month end', v: '₹3.58 Cr' },
    });

    /* group view: a sale from one of our companies to another is not income of the group, so it is taken out */
    const novO = add(N.sales), r0 = Math.round, sNov = r0(sold('Nov 2026')), sDec = r0(sold('Dec 2026')), bNov = r0(bought('Nov 2026')), bDec = r0(bought('Dec 2026')), buyOut = { dec: { c1: 5023662, c2: 269250, c3: 120550 } }; // 54,13,462 on Suppliers
    const row3 = (w, n, x, l, b) => ({ w: b ? `<b>${w}</b>` : w, n: n == null ? '-' : b ? `<b>${TB.inr(n)}</b>` : TB.inr(n), d: b ? `<b>${TB.inr(x)}</b>` : TB.inr(x), l }), minus = (v) => (v ? '- ' + TB.inr(v) : 'None');
    const link = '<a href="#/inter-company">Sale and jobwork</a>';
    const betweenT = P.firms().length < 2 ? '' : `<p class="mo-cap" style="margin-top:16px">Sales and purchases ${whole ? 'of the group' : 'of ' + TB.esc(P.whose())}</p>${TB.table({ dense: true, cols: [{ k: 'w', t: 'Before GST' }, { k: 'n', t: 'November', num: true, nowrap: true }, { k: 'd', t: 'December so far', num: true, nowrap: true }, { k: 'l', t: 'Note', f: (x) => `<span class="sm">${x || ''}</span>` }], rows: whole ? [
      row3('Sales of the three companies added up', novO + sNov, outDec + sDec, 'Outside and own companies'),
      { w: 'Between own companies, removed', n: minus(sNov), d: minus(sDec), l: link },
      row3('Sales of the group', novO, outDec, 'Outside buyers only', 1),
      row3('Purchases and jobwork added up', null, add(buyOut.dec) + bDec, 'December, as on Suppliers'),
      { w: 'Between own companies, removed', n: '-', d: minus(bDec), l: 'The same bills, seen by the buyer' },
      row3('Purchases of the group', null, add(buyOut.dec), 'Outside suppliers only', 1),
    ] : [
      row3('To outside buyers', novO, outDec, add(N.sales) ? '' : 'Sells only to our own companies'), row3('To own companies', sNov, sDec, link), row3('Sales in all', novO + sNov, outDec + sDec, 'Goes to its own GST return', 1),
      row3('From outside suppliers', null, add(buyOut.dec), 'December, as on Suppliers'), row3('From own companies', bNov, bDec, link), row3('Purchases in all', null, add(buyOut.dec) + bDec, '', 1),
    ] })}`;
    const sales = !main ? betweenT.replace('margin-top:16px', 'margin-top:0') : `<div class="mo-2">
      <div><p class="mo-cap">Sales by kind</p>${TB.donut([{ t: 'Towels in bulk', v: NS.salesTowels / 1e5, c: '#2c3fa8' }, { t: 'Warp beams to manufacturers', v: NS.beams / 1e5, c: '#3f78d8' }, { t: 'Yarn', v: NS.yarn / 1e5, c: '#b88a2a' }, { t: 'Jobwork charges earned', v: NS.jobwork / 1e5, c: '#1f97a6' }], { center: TB.cr(add(N.sales)), centerSub: 'November', fmt: (v) => '₹' + TB.n(v, 1) + ' L' })}</div>
      <div><p class="mo-cap">Top customers</p>${TB.hbars([{ t: 'Northstar Exports', v: 31.5 }, { t: 'Coastal Linen Traders', v: 30.2 }, { t: 'Deccan Hotel Supplies', v: 22.4 }, { t: 'Sahyadri Weaves', v: 12.9 }, { t: whole ? 'Others (9)' : 'Others (8)', v: NS.salesOutside / 1e5 - 97, c: '#5a657f' }], { fmt: (v) => '₹' + v.toFixed(1) + ' L' })}</div>
    </div>${betweenT}`;

    /* returns, notes and agents. Note values come from the notes, before GST */
    const inM = (m, kinds, st) => TB.NOTES.filter((n) => P.show(n.co) && n.date.includes(m) && kinds.includes(n.kind) && (!st || st.includes(n.state))).reduce((s, n) => s + P.val(n), 0), v = (x) => (x ? P.rs(x) : 'None');
    const paid = (m) => -TB.AGENT_LINES.filter((l) => l.k === 'paid' && l.d.includes(m)).reduce((s, l) => s + l.amt, 0);
    /* direct yarn: Yemul Industries plus what the other companies bought at their own gate */
    const extra = (m) => P.lots().filter((l) => l.co !== 'c1' && !l.own && l.date.includes(m)).reduce((s, l) => [s[0] + l.kg, s[1] + l.kg * l.rate], [0, 0]), direct = (m, kg, amt) => { const e = extra(m), k = e[0] + (main ? kg : 0), v2 = e[1] + (main ? amt : 0); return k ? `${TB.n(k)} kg · ₹${(v2 / 1e5).toFixed(2)} L` : 'None'; };
    const came = (main ? 3860.8 / 0.136 : 0) + extra('Dec 2026')[0], only = (t) => (main ? t : 'None');
    const claims = TB.table({ dense: true, cols: [{ k: 'w', t: 'What', f: (x) => `<b>${x}</b>` }, { k: 'n', t: 'November', num: true }, { k: 'd', t: 'December so far', num: true }, { k: 'l', t: 'Note', f: (x) => `<span class="sm">${x || ''}</span>` }], rows: [
      { w: 'Yarn rejected at the gate', n: 'None', d: only(`3,860.8 kg · ${TB.pct((3860.8 / came) * 100)}`), l: main ? 'Godavari 3,760.8 kg, Krishna 100 kg' : '' },
      { w: 'Yarn short on the bill', n: only('3 kg'), d: 'None', l: main ? P.link('RC-NOV26-04') : '' },
      { w: 'Returned to suppliers later', n: 'None', d: P.show('c2') ? '5 worn tapes' : 'None', l: main ? '410 kg of maroon yarn leaves on 28 Dec' : '' },
      { w: 'Buyer returns', n: only('2 beams'), d: only('450 pcs'), l: main ? '240 pcs more on the way' : '' },
      { w: 'Our debit notes', n: v(inM('Nov 2026', ['dn'])), d: v(inM('Dec 2026', ['dn'])), l: 'To suppliers and jobworkers' },
      { w: 'Credit notes received', n: v(inM('Nov 2026', ['cn'])), d: v(inM('Dec 2026', ['cn'])), l: `${TB.NOTES.filter((n) => P.show(n.co) && n.kind === 'dn' && ['raised', 'accepted'].includes(n.state)).length} waiting for one` },
      { w: 'Our credit notes to buyers', n: v(inM('Nov 2026', ['scn'])), d: v(inM('Dec 2026', ['scn'], ['issued'])), l: `${v(inM('Dec 2026', ['scn'], ['draft']))} waits for approval` },
      { w: 'Yarn bought direct', n: direct('Nov 2026', 40997, 9930250), d: direct('Dec 2026', 18000, 4095000), l: 'Accepted yarn, before freight' },
      { w: 'Yarn bought through agents', n: only('15,000 kg · ₹40.2 L'), d: only('6,500 kg · ₹12.2 L'), l: main ? 'December with today\'s truck' : 'It buys direct' },
      { w: 'Agent commission paid by us', n: only(v(paid('Nov 2026'))), d: only(v(paid('Dec 2026'))), l: main ? `${P.rs(P.agentBal('AG-01').off)} taken off for returned yarn` : '' },
    ] });

    return P.mask(css + `<div class="stack">
      ${TB.note('This is the monthly sheet the owner asked for. It reads top to bottom: the month in eight numbers, three findings in words, then one table per subject. Every figure comes from the daily registers, so nobody prepares it by hand. The same sheet can be cut by unit, loom type, product, employee or party from the report library.')}
      <article class="sheet">
        <div class="mo-head"><div><div class="sm muted">${whole ? TB.esc(db.company) + (P.firms().length > 1 ? ' · all companies' : '') : `${TB.esc(P.whose())}${all ? '' : ` · GSTIN ${P.firm(co).gstin} (dummy)`}`}</div><h2>Monthly report · November 2026</h2></div><div class="r">${whole ? 'All units' : `${db.units.filter((u) => P.show(u.co)).map((u) => u.name.replace(/ · .*/, '')).join(', ')}`} · 26 working days<br>Made on 1 Dec 2026, 06:00 · compared with October 2026</div></div>
        ${kp}
        ${find}
        <h2>1. Process by process</h2>
        <div class="mo-pr">${proc}</div>
        <h2>2. Weaving</h2>
        ${weaving}
        ${main ? `<h2>3. Product efficiency</h2>
        ${prod}
        <h2>Yield: yarn to good towels</h2>
        ${yieldBlock}` : ''}
        <h2>${main ? 4 : 3}. Employee performance</h2>
        <p class="sm muted" style="margin:-4px 0 8px">${main ? 'Four people from four kinds of work, and three weavers under target.' : 'Weavers of ' + TB.esc(P.whose()) + '.'} Output and pay are the running month, 1 to 26 December, the same as on <a href="#/performance">Performance</a>, where the full list is.</p>
        ${emp}
        ${main ? `<h2>5. Jobwork with outside parties</h2>
        ${jw}
        <h2>6. Stock</h2>
        ${stock}${whole ? '' : '<p class="sm muted" style="margin-top:6px">Stock kept in the stores of Yemul Industries.</p>'}` : ''}
        <h2>${main ? 7 : 4}. Sales${main ? '' : ' and purchases'}</h2>
        ${sales}
        <h2>${main ? 8 : 5}. Returns, notes and agents</h2>
        ${claims}
        ${main ? '' : `<p class="sm muted" style="margin-top:10px">Warping, dyeing, cutting, stitching and packing are done by Yemul Industries, so they are on its own sheet.</p>`}
        <div class="mo-sign"><div>Prepared by the system</div><div>Checked by: admin</div><div>Seen by: owner</div></div>
      </article>
    </div>`);
  },
  mount(el) { const b = document.getElementById('mo-print'); if (b) b.addEventListener('click', () => window.print()); },
});
