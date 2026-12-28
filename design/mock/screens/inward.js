/* Goods inward: yarn, packing material and spare parts arriving at the gate. The main gate and the yarn store belong to Yemul Industries.
   Bag lines, freight deal, agent commission and documents come from assets/purchase.js. Links: ?tab=yarn|pack|spare. */
TB.screen({
  id: 'inward',
  title: 'Goods inward',
  sub: 'Yarn store and main gate are in Unit 1, Yemul Industries · every bag, carton and spare part that comes in gets one entry and a lot code · Saturday 26 Dec 2026',
  actions: () => TB.btn('Print inward register') + TB.btn('Reject bags', '', '#/returns?tab=reject') + TB.btn('Save and print tags', 'primary'),
  render({ db, params }) {
    const P = TB.purchase, D = TB.docs, money = P.money();
    /* notebook number and "added" badges in table headers (TB.table escapes titles, so they are added after) */
    const main = P.show('c1'), co = P.co(), badge = (c) => [].concat(c.nb == null ? [] : c.nb).map((n) => ` <span class="nb" title="Item ${n} in the notebook">${n}</span>`).join('') + (c.add ? ' <span class="add" title="Not in the notebook. Proposed.">added</span>' : '');
    const tbl = (o) => o.cols.reduce((h, c) => (c.nb == null && !c.add ? h : h.replace(`>${TB.esc(c.t)}</th>`, `>${TB.esc(c.t)}${badge(c)}</th>`)), TB.table(o));
    const nbTab = (h, map) => Object.keys(map).reduce((s, k) => s.replace(new RegExp(`(data-tab="${k}"[^>]*>[^<]*)`), `$1 <span class="nb" title="Item ${map[k]} in the notebook">${map[k]}</span>`), h);

    const css = `<style>
      .iw-side { display: flex; flex-direction: column; gap: 16px; }
      @media (max-width: 1100px) and (min-width: 601px) { .iw-side { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } }
      @media (max-width: 1100px) { .iw-reg .tbl td:nth-child(5) { min-width: 130px; } }
      .iw-sum { display: grid; grid-template-columns: 1fr max-content; gap: 6px 12px; font-size: 13px; }
      .iw-sum span:nth-child(odd) { color: var(--muted); }
      .iw-sum b { font-variant-numeric: tabular-nums; text-align: right; }
      .iw-sum .tot { border-top: 1px solid var(--line); padding-top: 6px; font-size: 15px; color: var(--head); }
      .iw-after { margin-top: 12px; padding: 10px 12px; border-radius: 8px; background: var(--ok-soft); font-size: 12.5px; color: color-mix(in srgb, var(--ok) 72%, var(--text)); }
      .iw-after b { color: color-mix(in srgb, var(--ok) 50%, var(--text)); }
      .iw-tw { --iw-hole: var(--paper); }
      .iw-tag { position: relative; border: 1.5px solid var(--tag-hole); background: var(--haldi-soft); border-radius: 6px 22px 22px 6px; padding: 14px 18px 12px 40px; font-size: 12px; color: var(--tag-fg); }
      .iw-tag::before { content: ""; position: absolute; left: 13px; top: 50%; width: 14px; height: 14px; margin-top: -7px; border-radius: 50%; background: var(--iw-hole, var(--paper)); border: 1.5px solid var(--tag-hole); }
      .iw-tag .co { font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase; color: #7a6220; }
      .iw-tag .code { font: 700 22px var(--f-mono); color: var(--on-haldi); margin: 2px 0 6px; letter-spacing: .02em; }
      .iw-tag .bc { height: 30px; margin: 4px 0 8px; background: repeating-linear-gradient(90deg, var(--on-haldi) 0 2px, transparent 2px 4px, var(--on-haldi) 4px 5px, transparent 5px 8px, var(--on-haldi) 8px 11px, transparent 11px 12px, var(--on-haldi) 12px 13px, transparent 13px 16px); opacity: .85; }
      .iw-tag .facts { display: grid; grid-template-columns: max-content 1fr; gap: 1px 10px; }
      .iw-tag .facts span:nth-child(odd) { color: #8a7230; }
      .iw-tag .facts span:nth-child(even) { font-weight: 650; }
      .iw-go { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; margin-top: 14px; }
      .iw-sum .badc { color: var(--bad); }
    </style>`;

    /* ---------- KPIs ---------- */
    const allLots = P.lots(), dec = allLots.filter((l) => l.date.includes(' Dec ') && !l.own), ownIn = allLots.filter((l) => l.date.includes(' Dec ') && l.own);
    const decKg = dec.reduce((s, l) => s + l.kg, 0), decAmt = dec.reduce((s, l) => s + l.kg * l.rate, 0), decFr = dec.reduce((s, l) => s + l.freight, 0), ownKg = ownIn.reduce((s, l) => s + l.kg, 0);
    /* packing and spares bills of December: [packing, spares, entries] */
    const PS = { c1: [236000, 105600, 20], c2: [0, 22150, 2], c3: [0, 14250, 1] }, ps = [0, 1, 2].map((k) => Object.keys(PS).filter(P.show).reduce((s, c) => s + PS[c][k], 0));
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Yarn received in December', value: TB.n(decKg), unit: 'kg', sub: `${dec.length} ${dec.length === 1 ? 'lot' : 'lots'} from outside mills${ownKg ? ` · ${TB.n(ownKg)} kg more from own companies` : ''}`, tone: 'brand' })}
      ${TB.kpi({ label: 'Yarn bills in December', value: TB.cr(decAmt), sub: 'freight ' + TB.inr(decFr) + ' more' })}
      ${TB.kpi({ label: 'Packing and spares bills', value: TB.cr(ps[0] + ps[1]), sub: `${ps[2]} ${ps[2] === 1 ? 'entry' : 'entries'} · packing ${TB.cr(ps[0])}, spares ${TB.cr(ps[1])}` })}
      ${main ? TB.kpi({ label: 'Waiting at the gate', value: '1', unit: 'truck', sub: '120 bags 10s OE · <a href="#/returns?case=RC-DEC26-09">2 rejected</a> · being entered now', tone: 'warn' }) : TB.kpi({ label: 'Waiting at the gate', value: '0', unit: 'trucks', sub: co === 'c3' ? 'second truck of 20s carded about 30 Dec' : 'next truck 2 Jan, 10s OE' })}
    </div>`;

    /* ---------- yarn: new entry ---------- */
    const yarnForm = TB.card({
      title: 'New yarn inward',
      sub: 'Filled from the bill and the truck. Grey boxes fill themselves.',
      right: TB.pill('Draft · not saved', 'warn'),
      body: TB.form([
        'Entry',
        { l: 'Sr. no. of inward', v: '187', nb: 1, auto: true },
        { l: 'Lot code', v: 'Y-DEC26-06', add: true, auto: true, hint: 'Made when you save' },
        { l: 'Date', v: '26 Dec 2026', nb: 2, req: true },
        { l: 'Firm on the bill', type: 'select', v: P.firm('c1').name, opts: P.buyers().filter((c) => c.id !== 'c1').map((c) => c.name), add: true, req: true, hint: `GSTIN ${P.firm('c1').gstin}, dummy` },
        'Yarn',
        { l: 'Count', type: 'select', v: '10s OE', opts: ['20s carded', '16s combed', '30s combed', '2/40s dyed'], nb: 3, req: true },
        { l: 'Colour', v: 'Grey', nb: 4 },
        { l: 'Mill', type: 'select', v: 'Krishna Valley Yarns', opts: ['Sri Lakshmi Spinners', 'Godavari Cotspin'], nb: 5, req: true },
        { l: 'Eligible for TFO', type: 'check', v: false, text: 'Yes, can go for twisting', nb: 13, hint: 'Open-end weft yarn is not twisted' },
        'Quantity and bill',
        'BAGS',
        { l: 'Bags', id: 'iw-bags', v: '120', unit: 'bags', nb: 6, auto: true, hint: 'From the bag lines' },
        { l: 'Kgs and total', id: 'iw-kg', v: '6,000', unit: 'kg', nb: 7, auto: true, hint: 'Nett on our scale' },
        { l: 'Bags rejected', id: 'iw-rb', v: '2', unit: 'bags', add: true, hint: 'Bags 37 and 88, torn' },
        { l: 'Kgs rejected', id: 'iw-rk', v: '100', unit: 'kg', add: true, hint: '<a href="#/returns?case=RC-DEC26-09">RC-DEC26-09</a>' },
        { l: 'Rate', id: 'iw-rate', v: '165', unit: '₹ per kg', nb: 6, req: true },
        { l: 'Amount', id: 'iw-amt', v: '9,90,000', unit: '₹', add: true, auto: true, hint: 'As on the bill' },
        { l: 'Bill no.', v: 'KV-10042', nb: 8, req: true },
        { l: 'Freight', id: 'iw-fr', v: '7,800', unit: '₹', nb: 14 },
        'FREIGHT',
        'Direct or through an agent',
        'AGENT',
        'Transport',
        { l: 'Delivery taken at', type: 'select', v: 'Unit 1 gate', opts: ['Mill godown', 'Transport office'], nb: 9 },
        { l: 'Transport', type: 'select', v: 'Shivneri Roadlines', opts: ['Bhima Cargo', 'Own tempo'], nb: 10 },
        { l: 'L.R. no.', v: '88533', nb: 11 },
        { l: 'Truck no.', v: 'MH 13 CU 7781', nb: 12 },
        { l: 'Remarks', type: 'area', v: '2 bags with torn cover rejected and sent back on the same truck. Weight on our scale matches the bill.', add: true, span: 4 },
        'Bottom of the notebook page',
        { l: 'Date / Time', v: '26 Dec 2026 · 10:15', nb: 'end', auto: true, hint: 'Time of saving' },
        { l: 'Receiver', type: 'select', v: 'Balu Shinde', opts: ['Anil Dasari'], nb: 'end', req: true },
      ]).replace('<div class="form-sec">BAGS</div>', P.bagEditor('in', 'Bag lines', [[120, 50, 20, 1.1]]))
        .replace('<div class="form-sec">FREIGHT</div>', P.freightField('we', { l: 'Who pays the freight', span: 2 }))
        .replace('<div class="form-sec">AGENT</div>', P.boughtFields('AG-01'))
        + `<div class="iw-go">${TB.btn('Clear')}${TB.btn('Save as draft')}${TB.btn('Reject bags', '', '#/returns?tab=reject')}${TB.btn('Save and print 118 tags', 'primary iw-save')}</div>`,
    });

    const totals = TB.card({
      title: 'Live totals', sub: 'Changes as you type',
      body: `<div class="iw-sum" id="iw-sum" aria-live="polite"></div>
        <div class="iw-after" id="iw-after"></div>
        <div style="margin-top:12px">${TB.calc.box('What this lot can make', `<select id="iw-sku" aria-label="Product to work out">${TB.calc.skuOpts('BT-3060-450')}</select><div id="iw-yield" aria-live="polite"></div>`)}</div>`,
    });

    const tag = TB.card({
      title: 'Bag tag preview', sub: '118 tags, one tied to each bag we keep',
      body: `<div class="iw-tw"><div class="iw-tag paper-light">
          <div class="co">${TB.esc(P.firm('c1').name)} · ${P.store()} yarn store</div>
          <div class="code">Y-DEC26-06</div>
          <div class="bc" aria-hidden="true"></div>
          <div class="facts">
            <span>Count</span><span>10s OE · Grey</span>
            <span>Mill</span><span>Krishna Valley Yarns</span>
            <span>Bag</span><span>1 of 118 · 50 kg</span>
            <span>Bill</span><span>KV-10042</span>
            <span>In</span><span>26 Dec 2026 · 10:15 · Balu Shinde</span>
          </div>
        </div></div>
        <p class="sm muted" style="margin-top:8px">Scan any bag later to see where this lot went.</p>`,
    });

    /* ---------- yarn: register ---------- */
    /* serial numbers run inside each company. The import lot shows the export bag size and the indenting agent */
    const SR = { 'Y-DEC26-05': 186, 'Y-DEC26-04': 184, 'Y-DEC26-03': 183, 'Y-DEC26-02': 182, 'Y-DEC26-01': 181, 'Y-NOV26-18': 180, 'Y-NOV26-16': 179, 'Y-NOV26-14': 177, 'Y-NOV26-11': 174, 'Y-DEC26-08': 185, 'Y-OCT26-07': 158, 'Y-DEC26-09@c2': 42, 'Y-DEC26-04@c2': 41, 'Y-OCT26-09@c2': 33, 'Y-DEC26-08@c3': 19, 'Y-NOV26-19@c3': 17 };
    const lots = allLots.concat(main ? P.IMPORT : []).map((l) => Object.assign({ sr: SR[`${l.code}@${l.co}`] || SR[l.code] }, l)).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
    const regCols = [
      { k: 'sr', t: 'Sr.', nb: 1, num: true },
      { k: 'code', t: 'Lot', add: true, nowrap: true, f: (v, r) => `${TB.tag(v)} ${P.tag(r.co)}` + P.casesOf(v).filter((c) => c.co === r.co).map((c) => `<span class="sub">${P.link(c.id)}</span>`).join('') },
      { k: 'date', t: 'Date', nb: [2, 'end'], nowrap: true, f: (v, r) => `${v}<span class="sub">${r.time} · ${r.receiver}</span>` },
      { k: 'count', t: 'Count', nb: [3, 4], nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.color}</span>` },
      { k: 'mill', t: 'Mill', nb: 5, w: '170px', f: (v, r) => `${v}<span class="sub">${r.imp ? 'import, ' : ''}${r.own ? `<a href="#/${r.link}">${r.own}</a>` : P.via(r.code)}</span>` },
      { k: 'bags', t: 'Bags', nb: 6, num: true, nowrap: true, f: (v, r) => `${v} × ${P.nk(r.kgBag)} kg${money ? `<span class="sub">${P.rs(r.rate)} per kg</span>` : ''}` },
      { k: 'kg', t: 'Kgs', nb: 7, num: true, nowrap: true, f: (v, r) => `<b>${TB.n(v)}</b>${r.billKg ? `<span class="sub">bill ${TB.n(r.billKg)}</span>` : ''}` },
      { k: 'bill', t: 'Bill no.', nb: 8, nowrap: true, f: (v) => `<span class="mono">${v}</span>` },
      { k: 'at', t: 'Taken at', nb: [9, 12], nowrap: true, f: (v, r) => `${v}<span class="sub mono">${r.truck}</span>` },
      { k: 'transport', t: 'Transport', nb: [10, 11], nowrap: true, f: (v, r) => `${v}<span class="sub mono">L.R. ${r.lr}</span>` },
      { k: 'tfo', t: 'TFO', nb: 13, f: (v) => (v ? TB.pill('Yes', 'info') : TB.pill('No')) },
      { k: 'freight', t: 'Freight', nb: 14, num: true, f: (v) => TB.inr(v) },
    ].filter((c) => money || c.k !== 'freight');
    const register = TB.card({
      title: 'Yarn inward register', cls: 'iw-reg', sub: `${lots.length} of ${{ all: 247, c1: 186, c2: 42, c3: 19 }[co] || lots.length} entries · ${P.whose()} · newest first`, flush: true,
      right: `<div class="chips row" style="gap:6px"><button type="button" class="chip on">All counts</button><button type="button" class="chip">20s carded</button><button type="button" class="chip">10s OE</button><button type="button" class="chip">Fit for TFO</button></div>`,
      body: tbl({ dense: true, cols: regCols, rows: lots,
        foot: { sr: '', code: 'From outside', kg: TB.n(lots.filter((l) => !l.own).reduce((s, l) => s + l.kg, 0)), freight: TB.inr(lots.reduce((s, l) => s + l.freight, 0)) } }),
    });

    const yarnHtml = !main ? `<div class="stack">${lots.length ? register : P.none('yarn inward yet')}
      ${TB.note(`${P.whose()} takes its yarn at its own shed. The bill must carry its own name and GSTIN (${P.firm(co).gstin}, dummy). Yarn bought from an own company keeps the lot code of the mill.`)}</div>` : `<div class="stack">
      <div class="grid s21">${yarnForm}<div class="iw-side">${totals}${tag}</div></div>
      ${TB.note('The lot code is made when you press save: stage letter, month and the next running number, so today it will be Y-DEC26-06. Every bag we keep gets a printed tag with that code. Bags can be of any weight: use one bag line for each size, or weigh each bag. Item 6 in the notebook holds bags and rate together, here they are two boxes.')}
      ${D.panel('inward', 'Y-DEC26-06', { title: 'Documents for this inward' })}
      ${register}
      ${TB.note('An agent only brings the mill and the deal. The goods bill stays with the mill and the agent sends his own commission bill. If we pay him, his commission is part of the cost per kg. If the mill pays him, it is shown only for information. For imports the indenting agent is often paid in dollars or inside the price, so both are shown on his statement in <a href="#/parties?tab=commission">Parties</a>. GST and TDS on commission: confirm with your accountant.')}
    </div>`;

    /* ---------- packing material ---------- */
    const packForm = TB.card({
      title: 'New packing material inward', right: TB.pill('Draft · not saved', 'warn'),
      body: TB.form([
        { l: 'Firm on the bill', v: P.firm('c1').name, auto: true, add: true },
        { l: 'Sr. no.', v: 'PM-0093', auto: true, add: true },
        { l: 'Date', v: '26 Dec 2026', add: true },
        { l: 'Item', type: 'select', v: 'Poly bags 30 × 60 in, printed', opts: ['Poly bags 16 × 24 in', 'Cartons 5-ply', 'Bale cloth 60 in', 'Care labels', 'Strapping roll 12 mm'], add: true },
        { l: 'Supplier', type: 'select', v: 'Shree Ganesh Packaging', opts: ['Mahalaxmi Corrugators', 'Siddheshwar Bale Cloth'], add: true },
        { l: 'Quantity', v: '10,000', unit: 'pcs', add: true },
        { l: 'Rate', v: '2.40', unit: '₹ per pc', add: true },
        { l: 'Amount', v: '24,000', unit: '₹', auto: true, add: true },
        { l: 'Bill no.', v: 'SGP/1187', add: true },
        { l: 'Bought', type: 'select', v: 'Direct from supplier', opts: ['Through an agent'], add: true },
        'FREIGHT',
        { l: 'Delivered to', type: 'select', v: 'Unit 3 · Packing', opts: ['Unit 1 · Store'], add: true },
        { l: 'Transport', type: 'select', v: 'Own tempo', opts: ['Shivneri Roadlines', 'Bhima Cargo'], add: true },
        { l: 'Receiver', type: 'select', v: 'Sunita Jadhav', opts: ['Yusuf Patel', 'Balu Shinde'], add: true },
        { l: 'Date / Time', v: '26 Dec 2026 · 09:40', auto: true, add: true },
      ]).replace('<div class="form-sec">FREIGHT</div>', P.freightField('sup', { l: 'Who pays the freight', span: 2 })) + `<div class="iw-go">${TB.btn('Reject goods', '', '#/returns?tab=reject')}${TB.btn('Save inward', 'primary')}</div>`,
    });
    const packReg = TB.card({
      title: 'Packing material register', sub: 'December', flush: true,
      body: TB.table({ dense: true,
        cols: [{ k: 'sr', t: 'Sr. no.', nowrap: true }, { k: 'd', t: 'Date', nowrap: true }, { k: 'i', t: 'Item' }, { k: 's', t: 'Supplier' }, { k: 'q', t: 'Quantity', num: true, nowrap: true }, { k: 'r', t: 'Rate', num: true, nowrap: true }, { k: 'a', t: 'Amount', num: true, f: (v) => TB.inr(v) }, { k: 'fr', t: 'Freight', nowrap: true, f: (v) => v || '<span class="muted">Supplier pays</span>' }, { k: 'b', t: 'Bill no.', f: (v) => `<span class="mono">${v}</span>` }, { k: 'by', t: 'Receiver', nowrap: true }].filter((c) => money || !['r', 'a'].includes(c.k)),
        rows: [
          { sr: 'PM-0092', d: '25 Dec 2026', i: 'Cartons 5-ply, 24 × 18 × 18 in', s: 'Mahalaxmi Corrugators', q: '800 pcs', r: '₹38.00', a: 30400, fr: 'Half each<span class="sub">₹600 of ₹1,200 ours</span>', b: 'MC-5521', by: 'Sunita Jadhav' },
          { sr: 'PM-0091', d: '22 Dec 2026', i: 'Strapping roll 12 mm', s: 'Shree Ganesh Packaging', q: '200 kg', r: '₹118.00', a: 23600, b: 'SGP/1171', by: 'Yusuf Patel' },
          { sr: 'PM-0090', d: '19 Dec 2026', i: 'Bale cloth 60 in', s: 'Siddheshwar Bale Cloth', q: '1,500 m', r: '₹21.00', a: 31500, b: 'SBC-208', by: 'Sunita Jadhav' },
          { sr: 'PM-0089', d: '16 Dec 2026', i: 'Care labels, woven', s: 'Shree Ganesh Packaging', q: '50,000 pcs', r: '₹0.28', a: 14000, b: 'SGP/1158', by: 'Sunita Jadhav' },
          { sr: 'PM-0088', d: '12 Dec 2026', i: 'Poly bags 16 × 24 in', s: 'Shree Ganesh Packaging', q: '30,000 pcs', r: '₹0.85', a: 25500, b: 'SGP/1149', by: 'Yusuf Patel' },
          { sr: 'PM-0087', d: '5 Dec 2026', i: 'Barcode stickers for bale tags', s: 'Shree Ganesh Packaging', q: '20,000 pcs', r: '₹0.35', a: 7000, b: 'SGP/1130', by: 'Balu Shinde' },
        ] }),
    });
    const packHtml = !main ? P.none('packing material', 'Yemul Industries cuts, stitches and packs for the group, so it buys all packing material.') : `<div class="stack">${packForm}
      ${TB.note('The notebook names packing material and spare parts (items 2 and 3) but lists no fields for them. These two forms copy the yarn entry and leave out what does not apply, such as count and TFO.')}
      ${packReg}</div>`;

    /* ---------- spare parts ---------- */
    /* rapier parts are bought by the two companies with rapier looms, shuttle parts by Yemul Industries */
    const sp = co === 'c1' ? { co: 'c1', part: 'Shuttle, cornel wood', type: 'Jacquard powerloom', sup: 'Sangam Loom Spares', q: '6', r: '980', a: '5,880', b: 'SLS-3401', on: TB.loom(6, { long: true, text: true }) + ' · shuttle box, 5 spare', sr: 'SP-0141' }
      : co === 'c3' ? { co: 'c3', part: 'Rapier tape 2.5 m, left hand', type: 'Jacquard rapier', sup: 'Precision Rapier Parts', q: '4', r: '2,850', a: '11,400', b: 'PRP-664', on: TB.loom(50, { long: true, text: true }) + ' · tape worn, 3 spare', sr: 'SP-M-012' }
        : { co: 'c2', part: 'Rapier tape 2.5 m, left hand', type: 'Dobby rapier', sup: 'Precision Rapier Parts', q: '6', r: '2,850', a: '17,100', b: 'PRP-662', on: TB.loom(43, { long: true, text: true }) + ' · tape worn, 5 spare', sr: 'SP-U-031' };
    const but = (v, list) => list.filter((x) => x !== v);
    const spareForm = TB.card({
      title: 'New spare parts inward', right: TB.pill('Draft · not saved', 'warn'),
      body: TB.form([
        { l: 'Firm on the bill', type: 'select', v: P.firm(sp.co).name, opts: P.buyers().filter((c) => c.id !== sp.co).map((c) => c.name), add: true },
        { l: 'Sr. no.', v: sp.sr, auto: true, add: true },
        { l: 'Date', v: '26 Dec 2026', add: true },
        { l: 'Part', type: 'select', v: sp.part, opts: but(sp.part, ['Rapier tape 2.5 m, left hand', 'Shuttle, cornel wood', 'Picker, buffalo hide', 'Heald wire 300 mm', 'Jacquard hooks, pack of 100', 'Bearing 6205 ZZ']), add: true },
        { l: 'For machine type', type: 'select', v: sp.type, opts: but(sp.type, ['Jacquard powerloom', 'Dobby rapier', 'Jacquard rapier', 'Warping machine', 'Sewing machine']), add: true },
        { l: 'Supplier', type: 'select', v: sp.sup, opts: but(sp.sup, ['Precision Rapier Parts', 'Sangam Loom Spares', 'Jai Bearing House']), add: true },
        { l: 'Quantity', v: sp.q, unit: 'pcs', add: true },
        { l: 'Rate', v: sp.r, unit: '₹ per pc', add: true },
        { l: 'Amount', v: sp.a, unit: '₹', auto: true, add: true },
        { l: 'Bill no.', v: sp.b, add: true },
        { l: 'Bought', type: 'select', v: 'Direct from supplier', opts: ['Through an agent'], add: true },
        'FREIGHT',
        { l: 'Bought for', v: sp.on, add: true, hint: 'Optional: the breakdown it is for' },
        { l: 'Receiver', type: 'select', v: 'Dattatray Gaikwad', opts: ['Balu Shinde', 'Prakash Yemul'], add: true },
        { l: 'Date / Time', v: '26 Dec 2026 · 11:30', auto: true, add: true },
      ]).replace('<div class="form-sec">FREIGHT</div>', P.freightField('sup', { l: 'Who pays the freight', span: 2 })) + `<div class="iw-go">${TB.btn('Reject goods', '', '#/returns?tab=reject')}${TB.btn('Save inward', 'primary')}</div>`,
    });
    const spRows = [
          { sr: 'SP-0140', d: '24 Dec 2026', i: 'Jacquard hooks, pack of 100', m: 'Jacquard', s: 'Sangam Loom Spares', q: '4 packs', r: '₹1,450', a: 5800, b: 'SLS-3390' },
          { sr: 'SP-0139', d: '21 Dec 2026', i: 'Bearing 6205 ZZ', m: 'All looms', s: 'Jai Bearing House', q: '20 pcs', r: '₹185', a: 3700, b: 'JBH-0912' },
          { sr: 'SP-0138', d: '18 Dec 2026', i: 'Picker, buffalo hide', m: 'Jacquard powerloom', s: 'Sangam Loom Spares', q: '24 pcs', r: '₹160', a: 3840, b: 'SLS-3371' },
          { sr: 'SP-0137', d: '15 Dec 2026', i: 'Heald wire 300 mm', m: 'All looms', s: 'Sangam Loom Spares', q: '2,000 pcs', r: '₹3.10', a: 6200, b: 'SLS-3358' },
          { sr: 'SP-0136', d: '11 Dec 2026', i: 'V-belt B-48', m: 'All looms', s: 'Jai Bearing House', q: '10 pcs', r: '₹290', a: 2900, b: 'JBH-0897' },
          { sr: 'SP-0135', d: '6 Dec 2026', i: 'Shuttle, cornel wood', m: 'Jacquard powerloom', s: 'Sangam Loom Spares', q: '8 pcs', r: '₹980', a: 7840, b: 'SLS-3322' },
          { co: 'c3', sr: 'SP-M-011', d: '5 Dec 2026', i: 'Rapier tape 2.5 m', m: 'Jacquard rapier', s: 'Precision Rapier Parts', q: '5 pcs', r: '₹2,850', a: 14250, b: 'PRP-644' },
          { co: 'c2', sr: 'SP-U-030', d: '3 Dec 2026', i: 'Rapier tape 2.5 m', m: 'Dobby rapier', s: 'Precision Rapier Parts', q: '6 pcs', r: '₹2,850', a: 17100, b: 'PRP-641' },
          { co: 'c2', sr: 'SP-U-029', d: '2 Dec 2026', i: 'Weft cutter blade', m: 'Dobby rapier', s: 'Precision Rapier Parts', q: '10 pcs', r: '₹505', a: 5050, b: 'PRP-639' },
    ].filter((x) => P.show(x.co));
    const spareReg = TB.card({
      title: 'Spare parts register', sub: 'December', flush: true,
      body: TB.table({ dense: true,
        cols: [{ k: 'sr', t: 'Sr. no.', nowrap: true, f: (v, x) => `${v} ${P.tag(x.co)}` }, { k: 'd', t: 'Date', nowrap: true }, { k: 'i', t: 'Part' }, { k: 'm', t: 'For', nowrap: true }, { k: 's', t: 'Supplier' }, { k: 'q', t: 'Qty', num: true, nowrap: true }, { k: 'r', t: 'Rate', num: true, nowrap: true }, { k: 'a', t: 'Amount', num: true, f: (v) => TB.inr(v) }, { k: 'b', t: 'Bill no.', f: (v) => `<span class="mono">${v}</span>` }].filter((c) => money || !['r', 'a'].includes(c.k)),
        rows: spRows }),
    });
    const spareHtml = `<div class="stack">${spareForm}${spareReg}</div>`;

    const tabs = nbTab(TB.tabs([
      { k: 'yarn', t: 'Yarn', cnt: dec.length, html: yarnHtml },
      { k: 'pack', t: 'Packing material', cnt: main ? 6 : 0, html: packHtml },
      { k: 'spare', t: 'Spare parts', cnt: spRows.length, html: spareHtml },
    ], ['yarn', 'pack', 'spare'].includes(params.tab) ? params.tab : 'yarn'), { yarn: 1, pack: 2, spare: 3 });

    return P.mask(css + `<div class="stack">${kpis}${tabs}</div>`);
  },
  /* on-screen sums for the yarn form: bag lines, rejected bags, freight deal, agent commission, landed cost */
  mount(el) {
    const P = TB.purchase, nk = P.nk, num = P.num, q = (p) => el.querySelector(`[id^="f-${p}-"]`);
    const bags = q('iw-bags'), rate = q('iw-rate'), fr = q('iw-fr'), kg = q('iw-kg'), amt = q('iw-amt'), rb = q('iw-rb'), rk = q('iw-rk');
    if (!bags) { P.mount(el); return; }
    /* formulas 1 and 18: length of the lot and the towels it can make with standard losses. Works in kg, whatever a bag weighs */
    const C = TB.calc, cnt = q('count'), sku = el.querySelector('#iw-sku'), out = el.querySelector('#iw-yield');
    const make = (k) => {
      const ne = C.countNe(cnt.value), g = C.lotGrams(sku.value, cnt.value), weft = /OE/.test(cnt.value);
      out.innerHTML = `<div class="cl-big" style="margin-top:8px">${g ? 'about ' + TB.n(C.lotTowels(sku.value, cnt.value, k)) : '-'}<small>${g ? 'towels' : 'this towel does not use ' + cnt.value}</small></div>`
        + (g ? C.line(18, `${TB.n(k)} kg × 1,000 ÷ ${TB.n(g, 1)} g of this yarn per good towel${weft ? '. Weft only, pile and ground come from twisted yarn' : '. Weft comes from another lot'}`) : '')
        + C.line(1, `Length ${TB.n(C.yarnLength(k, ne) / 1000)} km = ${TB.n(k)} kg × 1,693.6 × ${TB.n(ne)} ÷ 1,000`);
    };
    let T = null, acc = 0;
    const box = el.querySelector('.iw-side').parentNode.querySelector('.pu-fr');
    const upd = () => {
      if (!T) return;
      const rej = num(rk.value), rBags = num(rb.value), short = Math.max(0, T.bill - T.n), R = num(rate.value), f = num(fr.value), deal = box.querySelector('select').value, pct = num(box.querySelector('.pct input').value) / 100;
      acc = T.n - rej; const keep = T.b - rBags, wrong = acc < -0.005 || keep < 0;
      const ourF = { sup: 0, rec: 0, we: f, bill: f, share: f * pct }[deal], fKg = T.n ? ourF / T.n : 0, ag = P.boughtRead(el, acc, acc * R, keep), aKg = acc > 0 ? ag.ours / acc : 0;
      bags.value = TB.n(T.b); kg.value = nk(T.n); if (P.money()) amt.value = nk(T.bill * R);
      const row = (a, b, c = '') => `<span class="${c}">${a}</span><b class="${c}">${b}</b>`;
      el.querySelector('#iw-sum').innerHTML = P.mask(wrong ? '<span class="badc b" style="grid-column:1/-1">You cannot reject more than what came.</span>' : row('Came', `${TB.n(T.b)} bags · ${nk(T.n)} kg`) + row('Rejected', `${TB.n(rBags)} bags · ${nk(rej)} kg`, rej ? 'badc' : '')
        + row('Goes into store', `${TB.n(keep)} bags · ${nk(acc)} kg`, 'tot') + (short > 0.005 ? row('Short on the bill', nk(short) + ' kg', 'badc') : '')
        + row('Bill amount', P.rs(T.bill * R)) + row('To claim back', P.rs((rej + short) * R + rej * fKg)) + row('To pay the mill', P.rs((T.n - rej) * R - rej * fKg))
        + (ag.on ? row(`${ag.name}<br>${P.BASIS[ag.basis] === '% of bill value' ? ag.rate + '% on accepted kg' : 'on accepted kg'}`, `${P.rs(ag.amt)}<br><span class="sm muted">${{ we: 'we pay', sup: 'supplier pays', share: 'half is ours' }[ag.pays]}</span>`) : '')
        + row('Bill rate', P.rs(R) + ' per kg', 'tot') + row('+ freight, our part', TB.inr(fKg, 2)) + row('+ agent, our part', TB.inr(aKg, 2)) + row('Landed cost', TB.inr(R + fKg + aKg, 2) + ' per kg', 'tot'));
      let weftDay = 319; try { weftDay = (TB.stock.build().mats.find((m) => m.id === 'w10') || {}).use || 319; } catch (e) { /* stock plan not loaded */ }
      el.querySelector('#iw-after').innerHTML = wrong ? '' : `After you save, <b>10s OE</b> in store goes from <b>4,350 kg</b> to <b>${nk(4350 + acc)} kg</b>: about <b>${Math.round((4350 + acc) / weftDay)} days</b> of weft instead of ${Math.round(4350 / weftDay)}. The rejected bags never enter stock.`;
      el.querySelector('.iw-save').textContent = `Save and print ${TB.n(Math.max(0, keep))} tags`;
      make(Math.max(0, acc));
    };
    P.mount(el, { onBags(t) { if (t.in) { T = t.in; upd(); } } });
    P.boughtMount(el, upd);
    [rate, fr, rb, rk].forEach((i) => i.addEventListener('input', upd));
    box.addEventListener('input', upd); box.addEventListener('change', upd);
    [cnt, sku].forEach((i) => i.addEventListener('change', () => make(acc)));
  },
});
