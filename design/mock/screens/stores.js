/* Packing and spares: packing material for Unit 3 and loom spare parts, with the issue log against breakdowns. */
TB.screen({
  id: 'stores',
  title: 'Packing and spares',
  sub: 'Packing material and machine spare parts of each company · what is below the minimum · which loom took which spare · 26 Dec 2026',
  actions: () => TB.btn('Make purchase list') + TB.btn('Issue a spare', 'primary'),
  render({ db, params }) {
    const P = TB.purchase, money = P.money(), co = P.co(), main = P.show('c1');
    const css = `<style>
      .sr-lvl { display: grid; grid-template-columns: minmax(70px, 1fr) max-content; gap: 8px; align-items: center; }
      .sr-lvl .num { font-size: 12.5px; }
      .sr-where { font-size: 12px; color: var(--muted); }
      .sr-strip { display: flex; gap: 8px; flex-wrap: wrap; }
      .sr-strip span { display: inline-flex; gap: 6px; align-items: center; padding: 4px 10px; border-radius: 7px; background: var(--paper); font-size: 12.5px; }
      .sr-strip b { font-variant-numeric: tabular-nums; }
    </style>`;

    /* stock vs minimum: bar shows stock against twice the minimum, mark at the minimum */
    const lvl = (r) => {
      const pct = Math.min(100, (r.stock / (r.min * 2)) * 100), low = r.stock < r.min, near = r.stock < r.min * 1.25;
      return `<div class="sr-lvl">${TB.meter(pct, { bare: true, tone: low ? 'bad' : near ? 'warn' : 'ok', mark: 50 })}<span class="num b">${TB.n(r.stock)} ${r.u}</span></div>`;
    };
    const flag = (r) => (r.stock < r.min ? TB.pill('Reorder now', 'bad') : r.stock < r.min * 1.25 ? TB.pill('Near minimum', 'warn') : TB.pill('OK', 'ok'));
    const cols = (whereT) => [
      { k: 'item', t: 'Item', w: '170px', f: (v, r) => `<b>${v}</b> ${P.tag(r.co)}<span class="sub">${r.spec}</span>` },
      { k: 'stock', t: 'Stock against minimum', w: '210px', f: (v, r) => lvl(r) },
      { k: 'min', t: 'Minimum', num: true, nowrap: true, f: (v, r) => `${TB.n(v)} ${r.u}` },
      { k: 'flag', t: 'Reorder', f: (v, r) => flag(r) },
      { k: 'rate', t: 'Last rate', num: true, nowrap: true, f: (v, r) => `${TB.inr(v, v < 10 ? 2 : 0)}<span class="sub">per ${r.per}</span>${r.fr ? `<span class="sub">+ ₹${r.fr} freight</span>` : ''}` },
      { k: 'last', t: 'Last bought', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.sup}</span>${r.cs ? `<span class="sub">${P.link(r.cs)} ${TB.pill('Claim, late', 'bad')}</span>` : ''}` },
      { k: 'where', t: whereT, f: (v) => `<span class="sr-where">${v}</span>` },
      { k: 'use', t: 'Use per month', num: true, nowrap: true, f: (v, r) => `${v}${r.useS ? `<span class="sub">${r.useS}</span>` : ''}` },
    ].filter((c) => money || c.k !== 'rate');

    /* use of packing material: the same figure as on Stock planning, last month or the sale plan, whichever is higher */
    const mats = {}; try { TB.stock.build().mats.forEach((m) => { mats[m.id] = m; }); } catch (e) { /* stock plan not loaded: the figures of last month stay */ }
    const plan = (r) => { const m = mats[r.id]; if (!m || !m.need) return r; const last = Math.round((m.use || 0) * 30), need = Math.round(m.need); return Object.assign(r, { use: TB.n(need) + (r.u === 'm' ? ' m' : ''), useS: need > last + 1 && last ? `sale plan, ${TB.n(last)} last month` : '' }); };
    const pack = !main ? [] : [
      { id: 'poly60', item: 'Poly bags 30 × 60 in', spec: 'printed, 40 micron', u: 'pcs', stock: 6800, min: 15000, per: 'pc', rate: 2.4, last: '12 Nov 2026', sup: 'Shree Ganesh Packaging', where: 'Bath towels 30 × 60 and 27 × 54, one per piece', use: '57,100' },
      { id: 'poly24', item: 'Poly bags 16 × 24 in', spec: 'plain, 30 micron', u: 'pcs', stock: 34500, min: 20000, per: 'pc', rate: 0.85, last: '12 Dec 2026', sup: 'Shree Ganesh Packaging', where: 'Hand towels, 10 pcs to a bag', use: '2,200' },
      { id: 'carton', item: 'Cartons 5-ply', spec: '24 × 18 × 18 in', u: 'pcs', stock: 1120, min: 600, per: 'pc', rate: 38, fr: '0.75', last: '25 Dec 2026', sup: 'Mahalaxmi Corrugators', where: 'Export orders, Northstar Exports. Freight of ₹1,200 on the last bill was shared half and half', use: '540' },
      { id: 'cloth', item: 'Bale cloth', spec: '60 in wide, grey', u: 'm', stock: 2100, min: 1200, per: 'm', rate: 21, last: '19 Dec 2026', sup: 'Siddheshwar Bale Cloth', where: 'Every bale for domestic buyers, about 2.2 m a bale', use: '640 m' },
      { id: 'care', item: 'Care labels', spec: 'woven, wash care', u: 'pcs', stock: 61000, min: 40000, per: 'pc', rate: 0.28, last: '16 Dec 2026', sup: 'Shree Ganesh Packaging', where: 'Stitching, every piece', use: '1,07,000' },
      { id: 'brand', item: 'Brand labels', spec: 'Coastal Linen Traders', u: 'pcs', stock: 4200, min: 5000, per: 'pc', rate: 0.42, last: '28 Nov 2026', sup: 'Shree Ganesh Packaging', where: 'Only for Coastal Linen Traders orders', use: '7,400' },
      { item: 'Strapping roll', spec: '12 mm, polypropylene', u: 'kg', stock: 260, min: 150, per: 'kg', rate: 118, last: '22 Dec 2026', sup: 'Shree Ganesh Packaging', where: 'Bales and cartons', use: '60 kg' },
      { item: 'Barcode stickers', spec: 'for bale tags', u: 'pcs', stock: 14800, min: 8000, per: 'pc', rate: 0.35, last: '5 Dec 2026', sup: 'Shree Ganesh Packaging', where: 'Bale tag with P code, one per bale', use: '360' },
    ].map(plan);
    const spares = [
      { item: 'Shuttle', spec: 'cornel wood, 15 in', u: 'pcs', stock: 9, min: 12, per: 'pc', rate: 980, last: '6 Dec 2026', sup: 'Sangam Loom Spares', where: 'Jacquard powerloom, ' + TB.loom([1, 40], { long: true }), use: '7' },
      { item: 'Picker', spec: 'buffalo hide', u: 'pcs', stock: 31, min: 24, per: 'pc', rate: 160, last: '18 Dec 2026', sup: 'Sangam Loom Spares', where: 'Jacquard powerloom, ' + TB.loom([1, 40], { long: true }), use: '22' },
      { item: 'Heald wire', spec: '300 mm', u: 'pcs', stock: 2600, min: 1500, per: 'pc', rate: 3.1, last: '15 Dec 2026', sup: 'Sangam Loom Spares', where: 'Powerlooms, at beam change', use: '1,400' },
      { co: 'c2', item: 'Reed', spec: '64 count, 72 in', u: 'pcs', stock: 3, min: 2, per: 'pc', rate: 6400, last: '2 Oct 2026', sup: 'Sangam Loom Spares', where: 'Dobby rapier, ' + TB.loom([41, 48], { long: true }), use: '0.5' },
      { item: 'Jacquard hooks', spec: 'pack of 100', u: 'packs', stock: 2, min: 4, per: 'pack', rate: 1450, last: '24 Dec 2026', sup: 'Sangam Loom Spares', where: 'Jacquard powerloom', use: '5 packs' },
      { co: 'c2', item: 'Rapier tape', spec: '2.5 m, left hand', u: 'pcs', stock: 6, min: 4, per: 'pc', rate: 2850, last: '3 Dec 2026', sup: 'Precision Rapier Parts', cs: 'RC-DEC26-03', where: 'Dobby rapier, ' + TB.loom([41, 48], { long: true }) + '. 5 worn tapes went back, 2 new ones or a credit note awaited. 4 are to go to Madhavi Udyog, <a href="#/inter-company?doc=IS-DEC26-07">IS-DEC26-07</a>', use: '3' },
      { co: 'c2', item: 'Weft cutter blade', spec: 'steel, for rapier looms', u: 'pcs', stock: 10, min: 6, per: 'pc', rate: 505, last: '2 Dec 2026', sup: 'Precision Rapier Parts', where: 'Dobby rapier, ' + TB.loom([41, 48], { long: true }), use: '4' },
      { co: 'c3', item: 'Rapier tape', spec: '2.5 m, left hand', u: 'pcs', stock: 0, min: 2, per: 'pc', rate: 2850, last: '5 Dec 2026', sup: 'Precision Rapier Parts', where: 'Jacquard rapier, ' + TB.loom([49, 52], { long: true }) + '. 4 come from Yemul Udyog, <a href="#/inter-company?doc=IS-DEC26-07">IS-DEC26-07</a>', use: '5' },
      { co: 'c3', item: 'Rapier gripper set', spec: 'giver and taker', u: 'sets', stock: 3, min: 2, per: 'set', rate: 4750, last: '18 Nov 2026', sup: 'Precision Rapier Parts', where: 'Jacquard rapier, ' + TB.loom([49, 52], { long: true }), use: '1' },
      { item: 'Loom oil', spec: 'white oil, 50 L drum', u: 'L', stock: 160, min: 100, per: 'L', rate: 210, last: '8 Dec 2026', sup: 'Shakti Lubricants', where: 'Powerlooms, every shift', use: '140 L' },
      { co: 'c2', item: 'Loom oil', spec: 'white oil, 50 L drum', u: 'L', stock: 30, min: 20, per: 'L', rate: 210, last: '28 Nov 2026', sup: 'Yemul Industries, <a href="#/inter-company?doc=IS-NOV26-06">IS-NOV26-06</a>', where: 'Dobby rapier, ' + TB.loom([41, 48], { long: true }), use: '25 L' },
      { item: 'V-belt', spec: 'B-48', u: 'pcs', stock: 14, min: 10, per: 'pc', rate: 290, last: '11 Dec 2026', sup: 'Jai Bearing House', where: 'Powerlooms and warping machines', use: '6' },
      { item: 'Bearing', spec: '6205 ZZ', u: 'pcs', stock: 26, min: 20, per: 'pc', rate: 185, last: '21 Dec 2026', sup: 'Jai Bearing House', where: 'Powerlooms, crank shaft and take-up', use: '9' },
      { item: 'Sewing needles', spec: 'DB × 1, size 18', u: 'pcs', stock: 180, min: 300, per: 'pc', rate: 9, last: '20 Nov 2026', sup: 'Jai Bearing House', where: 'Sewing machines S-01 to S-28', use: '260' },
    ].filter((r) => P.show(r.co));
    const PK = TB.day && TB.day.packedMonth ? TB.day.packedMonth('dec') : 92520; // towels packed in December
    const lowPack = pack.filter((r) => r.stock < r.min).length, lowSp = spares.filter((r) => r.stock < r.min).length;

    /* bought in December and issues, per company. Same figures as on Goods inward */
    const sumCo = (o) => ['c1', 'c2', 'c3'].filter((c) => P.show(c)).reduce((t, c) => t + (o[c] || 0), 0);
    const bought = sumCo({ c1: 105600, c2: 22150, c3: 14250 }), nIss = sumCo({ c1: 47, c2: 11, c3: 6 }), nBrk = sumCo({ c1: 31, c2: 7, c3: 3 });
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Items below minimum', value: lowPack + lowSp, sub: `${lowPack} packing, ${lowSp} spares`, tone: lowPack + lowSp ? 'bad' : 'ok' })}
      ${TB.kpi(Object.assign({ label: 'Spares bought this month', value: TB.cr(bought), sub: co === 'all' && main ? 'vs November' : P.whose(), tone: 'warn' }, P.multi() && bought === 142000 ? { delta: 12, good: false, spark: [1.08, 1.21, 0.96, 1.27, 1.31, 1.42] } : {}))}
      ${main ? TB.kpi({ label: 'Packing material bought', value: '₹2.36', unit: 'L', sub: `about ₹${(236000 / PK).toFixed(2)} per towel packed` }) : TB.kpi({ label: 'Packing material bought', value: 'None', sub: 'Yemul Industries packs for all' })}
      ${TB.kpi({ label: 'Spares issued this month', value: nIss, unit: 'issues', sub: nBrk + ' against a breakdown entry', tone: 'brand' })}
    </div>`;

    const lowStrip = (rows) => !rows.some((r) => r.stock < r.min) ? '' : `<div class="sr-strip" style="padding:10px 16px;border-bottom:1px solid var(--line-2)">${rows.filter((r) => r.stock < r.min).map((r) => `<span>${TB.pill('Below', 'bad')} ${r.item} ${P.tag(r.co)} <b>${TB.n(r.stock)} / ${TB.n(r.min)} ${r.u}</b></span>`).join('')}</div>`;
    const away = P.awayCard(['spare', 'oil', 'pack'], 'Spare parts, oil and packing goods. Not part of the stock in the other tabs.'), nAway = P.away(['spare', 'oil', 'pack']).length;
    const awayNone = P.none('spare part, oil or packing goods lent, borrowed or with an own company', 'Two entries wait: loan <a href="#/loans?loan=ML-DEC26-05">ML-DEC26-05</a> is approved but not moved, and sale <a href="#/inter-company?doc=IS-DEC26-07">IS-DEC26-07</a> waits for its price.');
    const tabs = TB.tabs([
      { k: 'pack', t: 'Packing material', cnt: pack.length, html: !pack.length ? P.none('packing material', 'Cutting, stitching and packing are done by Yemul Industries in Unit 3.') : TB.card({ title: 'Packing material in store', sub: 'Unit 3 packing room · bar mark = minimum level', flush: true, right: TB.btn('Packing inward', 'sm', '#/inward'), body: lowStrip(pack) + TB.table({ cols: cols('Where used'), rows: pack }) }) },
      { k: 'spare', t: 'Spare parts', cnt: spares.length, html: TB.card({ title: 'Spare parts in store', sub: co === 'all' ? 'Each company keeps its own cupboard · bar mark = minimum level' : `${{ c1: 'Unit 1', c2: 'Unit 4', c3: 'Unit 5' }[co] || 'Its'} spares cupboard · bar mark = minimum level`, flush: true, right: TB.btn('Spares inward', 'sm', '#/inward'), body: lowStrip(spares) + TB.table({ cols: cols('Fits'), rows: spares }) }) },
    ].concat(P.firms().length > 1 ? [{ k: 'own', t: 'Lent, borrowed, jobwork', cnt: nAway, html: away || awayNone }] : []), ['pack', 'own'].includes((params || {}).tab) ? params.tab : 'spare');

    /* issue log: today's stopped looms 6 and 17 come from DB.looms */
    const l6 = db.looms[5], l17 = db.looms[16];
    const issues = [
      { d: '26 Dec 2026', t: '09:05', item: 'Jacquard hooks', q: '40 pcs', to: TB.loom(l17.no), type: db.loomTypes[l17.type], why: l17.reason, by: 'Dattatray Gaikwad', v: 580, tone: 'bad' },
      { d: '26 Dec 2026', t: '07:40', item: 'Shuttle', q: '1 pc', to: TB.loom(l6.no), type: db.loomTypes[l6.type], why: l6.reason, by: 'Dattatray Gaikwad', v: 980, tone: 'bad' },
      { co: 'c2', d: '25 Dec 2026', t: '15:20', item: 'Rapier tape, left', q: '1 pc', to: TB.loom(43), type: 'Dobby rapier', why: 'Breakdown · tape worn, weft missing', by: 'Anil Dasari', v: 2850, tone: 'bad' },
      { d: '25 Dec 2026', t: '11:10', item: 'Heald wire', q: '120 pcs', to: TB.loom(13), type: 'Jacquard powerloom', why: 'Beam change · broken healds replaced', by: 'Nagesh Konda', v: 372, tone: 'warn' },
      { d: '24 Dec 2026', t: '16:45', item: 'Bearing 6205 ZZ', q: '2 pcs', to: TB.loom(31), type: 'Jacquard powerloom', why: 'Breakdown · take-up roller noise', by: 'Dattatray Gaikwad', v: 370, tone: 'bad' },
      { d: '24 Dec 2026', t: '10:00', item: 'Sewing needles', q: '20 pcs', to: 'Sewing S-07', type: 'Sewing machine', why: 'Routine · weekly needle change', by: 'Sunita Jadhav', v: 180, tone: '' },
      { d: '23 Dec 2026', t: '14:30', item: 'Picker', q: '2 pcs', to: TB.loom(9), type: 'Jacquard powerloom', why: 'Breakdown · picker broken', by: 'Dattatray Gaikwad', v: 320, tone: 'bad' },
      { d: '22 Dec 2026', t: '08:15', item: 'V-belt B-48', q: '1 pc', to: 'Warping W-2', type: 'Warping machine', why: 'Breakdown · belt slipping', by: 'Dattatray Gaikwad', v: 290, tone: 'bad' },
      { d: '21 Dec 2026', t: '12:50', item: 'Jacquard hooks', q: '60 pcs', to: TB.loom(38), type: 'Jacquard powerloom', why: 'Beam change · hooks checked', by: 'Nagesh Konda', v: 870, tone: 'warn' },
      { co: 'c3', d: '21 Dec 2026', t: '09:30', item: 'Rapier gripper set', q: '1 set', to: TB.loom(50), type: 'Jacquard rapier', why: 'Breakdown · weft dropped at the centre', by: 'Arjun Sutar', v: 4750, tone: 'bad' },
    ].filter((r) => P.show(r.co));
    const issueLog = TB.card({
      title: 'Issue log', sub: 'Which loom or machine took a spare, and for which breakdown', flush: true,
      right: '<div class="seg" data-single="1"><button class="on">This week</button><button>December</button></div>',
      body: TB.table({ dense: true,
        cols: [
          { k: 'd', t: 'When', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.t}</span>` },
          { k: 'item', t: 'Spare', f: (v, r) => `<b>${v}</b> ${P.tag(r.co)}<span class="sub">${r.q}</span>` },
          { k: 'to', t: 'Went to', nowrap: true, f: (v, r) => `${/^</.test(v) ? v : `<b>${v}</b>`}<span class="sub">${r.type}</span>` },
          { k: 'why', t: 'For', f: (v, r) => (r.tone === 'bad' ? TB.pill(v.split(' · ')[0], 'bad') : r.tone === 'warn' ? TB.pill(v.split(' · ')[0], 'warn') : TB.pill(v.split(' · ')[0])) + `<span class="sub">${v.split(' · ')[1] || ''}</span>` },
          { k: 'by', t: 'Taken by', f: (v) => TB.emp(v) },
          { k: 'v', t: 'Value', num: true, f: (v) => TB.inr(v) },
        ].filter((c) => money || c.k !== 'v'),
        rows: issues }),
    });

    /* loom types and looms come from the loom list, so a new loom changes the share by itself */
    const nOf = (t) => db.looms.filter((l) => l.type === t).length;
    const used = [{ co: 'c1', k: 'JP', v: 98400, c: '#2c3fa8' }, { co: 'c2', k: 'DR', v: 22800, c: '#1f97a6' }, { co: 'c3', k: 'JR', v: 15300, c: '#7a5fd0' }, { co: 'c1', t: 'Warping and sewing', v: 5700, c: '#5a657f' }].filter((x) => P.show(x.co));
    const topL = [[17, 9840, '#c2362c', 6, 'c1'], [6, 7310, '#e07b2e', 5, 'c1'], [43, 5700, '#e9ac1c', 2, 'c2'], [50, 4750, '#7a5fd0', 1, 'c3'], [9, 3960, '#5a657f', 4, 'c1']].filter((x) => P.show(x[4]));
    const spend = TB.card({
      title: 'Spares used by loom type', sub: `December so far · ${TB.inr(used.reduce((t, x) => t + x.v, 0))} · ${P.whose()}`,
      body: TB.hbars(used.map((x) => ({ t: x.t || `${db.loomTypes[x.k]}<span class="sub muted sm" style="display:block">${nOf(x.k)} looms</span>`, v: x.v, c: x.c, sub: x.k ? `${TB.inr(Math.round(x.v / nOf(x.k)))} a loom` : '' })), { fmt: (v) => TB.inr(v) })
        + `<div style="margin-top:16px"><div class="sm b" style="margin-bottom:6px">Looms that took the most spares this month</div>${TB.hbars(topL.map((x) => ({ t: TB.loom(x[0]), v: x[1], c: x[2], sub: `${x[3]} ${x[3] > 1 ? 'issues' : 'issue'}` })), { fmt: (v) => TB.inr(v) })}</div>`,
    });

    return P.mask(css + `<div class="stack">
      ${kpis}
      ${tabs}
      ${TB.note('A spare leaves the cupboard only against a loom, written with its unit and number (U1·L17). If the loom is stopped, the issue links to that breakdown entry from the loom floor, so the spend per loom and per breakdown adds up by itself. Should routine changes (needles, heald wire at beam change) also need a supervisor\'s OK?')}
      ${money ? `<div class="grid s21">${issueLog}${spend}</div>` : issueLog}
    </div>`);
  },
});
