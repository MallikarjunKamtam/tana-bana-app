/* Orders and dispatch: towels in bulk, warp beams to other manufacturers, and yarn. Every dispatch line carries the codes that left. */
TB.screen({
  id: 'sales',
  title: 'Orders and dispatch',
  sub: 'Sales orders, invoices and what left the gate · every invoice line lists the bale, beam or yarn lot codes · December 2026',
  actions: () => TB.btn('Receivables list') + TB.btn('Goods came back', '', '#/buyer-returns?tab=inspect') + TB.btn('New dispatch', 'primary'),
  render({ db, params }) {
    const P = TB.purchase, D = TB.docs, money = P.money(), co = P.co(), main = P.show('c1'), two = P.show('c2'), MD = P.monthNow('dec'), MN = P.monthNow('nov'), outSum = MD.salesOutside, inv = (no) => P.SALES.find((x) => x.no === no) || { amt: 0, q: 0 }, nInv = MD.invoices, tw = P.SALES.filter((x) => x.k === 'pack' && P.show(x.co)).length, by = (n) => P.owes(n).m, cn = (st) => TB.NOTES.filter((n) => n.kind === 'scn' && n.state === st).reduce((s, n) => s + P.val(n), 0);
    const css = `<style>
      .sa-kind { border-top: 3px solid var(--c); }
      .sa-kind .card-b { display: flex; flex-direction: column; gap: 4px; }
      .sa-kind .v { font-size: 22px; font-weight: 700; color: var(--head); font-variant-numeric: tabular-nums; }
      .sa-kind .how { font-size: 12px; color: var(--muted); }
      .sa-sold { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
      .sa-sold button { flex: 1 1 180px; text-align: left; border: 1.5px solid var(--line); background: var(--surface); border-radius: 9px; padding: 9px 12px; cursor: pointer; font-size: 13px; }
      .sa-sold button b { display: block; font-size: 13.5px; }
      .sa-sold button span { color: var(--muted); font-size: 12px; }
      .sa-sold button.on { border-color: var(--brand); background: var(--brand-soft); }
      .sa-tot { display: grid; grid-template-columns: 1fr max-content; gap: 5px 16px; font-size: 13px; max-width: 340px; margin-left: auto; padding: 12px 16px; }
      .sa-tot span:nth-child(odd) { color: var(--muted); }
      .sa-tot b { text-align: right; font-variant-numeric: tabular-nums; }
      .sa-tot .g { border-top: 1px solid var(--line); padding-top: 6px; font-size: 16px; color: var(--head); }
      .sa-ex { border: 1px dashed var(--line); border-radius: 9px; padding: 10px 12px; font-size: 12.5px; display: flex; flex-direction: column; gap: 6px; }
      .sa-ex .tags { display: flex; gap: 5px; flex-wrap: wrap; }
      .sa-hero td { background: var(--haldi-soft); }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .sa-page .scroll-x > table { width: max-content; min-width: 100%; } }
    </style>`;

    const open = db.orders.filter((o) => o.done < o.qty || o.no === 'SO-0421');
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Sales to outside buyers', value: TB.cr(outSum).replace(' Cr', ''), unit: 'Cr', delta: Math.round((outSum / MN.salesOutside - 1) * 1000) / 10, sub: `December so far, vs all of November · credit notes ${P.rs(cn('issued'))} sent, ${P.rs(cn('draft'))} to approve`, tone: 'ok', spark: money ? db.mSales.map((v) => v / 1e5) : null })}
      ${TB.kpi({ label: 'Invoices this month', value: nInv, sub: `${tw} towels · 3 beams · 2 yarn · 3 jobwork` })}
      ${TB.kpi({ label: 'Open orders', value: open.length, sub: TB.cr(open.reduce((s, o) => s + o.value, 0)) + ' · SO-0418 due in 2 days', tone: 'warn' })}
      ${TB.kpi({ label: 'To receive from buyers', value: TB.cr(MD.receivable).replace(' Cr', ''), unit: 'Cr', sub: `<span class="badc b">${TB.cr(MD.overdue)} overdue</span> · ${P.owes().odN} buyers`, tone: 'bad' })}
    </div>`;

    /* the three kinds of sale (plus jobwork charges) */
    const kind = (c, t, v, n, how) => `<section class="card sa-kind" style="--c:${c}"><div class="card-b"><span class="sm b">${t}</span><span class="v">${v}</span><span class="sm">${n}</span><span class="how">${how}</span></div></section>`;
    const kinds = `<div class="grid g4">
      ${kind('var(--st-pack)', 'Towels in bulk', TB.cr(MD.salesTowels), `${tw} invoices · ${TB.n(MD.pcsDispatched)} pcs`, 'Picked by bale code, P-DEC26-0231')}
      ${kind('var(--st-warp)', 'Warp beams to other weavers', TB.cr(MD.beams), `${P.kindSum('warp').n} invoices · ${P.kindSum('warp').q} beams`, 'Picked by beam code, B-DEC26-109')}
      ${kind('var(--st-yarn)', 'Yarn', TB.cr(MD.yarn), `${P.kindSum('yarn').n} invoices · ${TB.n(P.kindSum('yarn').q)} kg`, 'Picked by yarn lot code, Y-NOV26-13')}
      ${kind('var(--st-tfo)', 'Jobwork charges', TB.cr(MD.jobwork), `${P.kindSum('tfo').n} bills · ${TB.n(P.kindSum('tfo').q)} pcs woven`, 'Their design, see Work for other parties')}
    </div>`;

    /* tab 1: orders */
    const kindOf = (o) => (o.unit === 'beams' ? TB.stage('warp', 'Warp beams') : o.no.startsWith('JW') ? TB.stage('tfo', 'Their design') : TB.stage('pack', 'Towels'));
    const ordersCard = TB.card({ title: 'Sales orders', sub: 'Open and recent · ready = packed or made for the order', flush: true,
      right: TB.btn('Check an enquiry', 'sm', '#/enquiry?tab=check') + '<div class="seg" data-single="1"><button class="on">All</button><button>Towels</button><button>Warp beams</button><button>Yarn</button></div>',
      body: TB.table({ cols: [
        { k: 'no', t: 'Order', f: (v, r) => `<b>${v}</b><span class="sub">${r.date}</span>` },
        { k: 'customer', t: 'Customer', nowrap: true },
        { k: 'kind', t: 'Kind', f: (v, r) => kindOf(r) },
        { k: 'item', t: 'Item' },
        { k: 'done', t: 'Ready', w: '200px', f: (v, r) => TB.meter((v / r.qty) * 100, { tone: v >= r.qty ? 'ok' : r.status === 'warn' ? 'bad' : 'warn', label: `${TB.n(v)} / ${TB.n(r.qty)}${r.unit ? ' ' + r.unit : ''}` }) },
        { k: 'due', t: 'Due', nowrap: true, f: (v, r) => (r.status === 'warn' ? `<span class="badc b">${v}</span><span class="sub">in 2 days</span>` : v) },
        { k: 'value', t: 'Value', num: true, f: (v) => TB.inr(v) },
        { k: 'st', t: 'Status', f: (v, r) => (r.done >= r.qty ? TB.pill('Ready to dispatch', 'ok') : r.status === 'warn' ? TB.pill('At risk', 'bad') : TB.pill('In making', 'info')) },
      ], rows: db.orders, foot: { no: 'Total', value: TB.inr(db.orders.reduce((s, o) => s + o.value, 0)) } }) });
    /* what the open towel orders still need: formula 19 for yarn, formula 12 for loom days.
       Yarn that can be used now = grey yarn in store plus twisted yarn back from TFO (yarn stock screen) */
    const C = TB.calc, S = TB.STANDARDS, WARP = 14460 + 2000 + 4000 + 2340 + 1192, WEFT = 4350, W30 = 4590;
    const plan = [['SO-0418', 'BT-3060-450', 4, 'Already woven, at bleaching'], ['SO-0423', 'JT-3060-500', 6, ''], ['JW-0052', 'KHT-LOTUS', 4, 'Party sends the yarn']].map(([no, sku, looms, note]) => {
      const o = db.orders.find((x) => x.no === no), type = db.products.find((x) => x.sku === sku).loom, r = C.recipe(sku), y = C.perTowel(sku), left = o.qty - o.done;
      const m = C.shiftMetres(sku, type), need = (left / C.losses(['cut', 'stitch', 'check']).reduce((a, l) => a * (1 - l / 100), 1)) * (r.pieceM / r.across), day = m * S.shifts * looms;
      return { o, r, y, left, looms, note, type, m, need, day, days: Math.ceil(need / day), kg: (left * y.total) / 1000, pile: (left * y.pile) / 1000, ground: (left * y.ground) / 1000, weft: (left * y.weft) / 1000 };
    });
    const stockTone = (r) => { if (/Party/.test(r.note)) return TB.pill('Party yarn', 'info'); const w20 = r.ground + (r.r.pileT === '2/20s' ? r.pile : 0); return w20 <= WARP && (r.r.pileT !== '2/30s' || r.pile <= W30) && r.weft <= WEFT ? TB.pill('Stock covers it', 'ok') : TB.pill('Short', 'bad'); };
    const planCard = TB.card({ title: 'Yarn and loom days still needed', sub: 'Open towel orders · from the recipe, the standard losses and the loom speed', flush: true, right: TB.btn('Yield calculator', 'sm', '#/calc'),
      body: TB.table({ cols: [
        { k: 'no', t: 'Order', nowrap: true, f: (v, r) => `<b>${r.o.no}</b><span class="sub">${r.o.customer}</span>` },
        { k: 'left', t: 'Still to make', num: true, nowrap: true, f: (v) => TB.n(v) + ' pcs' },
        { k: 'kg', t: 'Yarn needed', num: true, nowrap: true, f: (v, r) => `<b>${TB.n(v)} kg</b><span class="sub">pile ${TB.n(r.pile)} · ground ${TB.n(r.ground)} · weft ${TB.n(r.weft)}</span>` },
        { k: 'st', t: 'Yarn in stock', f: (v, r) => stockTone(r) + `<span class="sub">${r.note || `pile needs ${r.r.pileT}`}</span>` },
        { k: 'day', t: 'Loom days', num: true, nowrap: true, f: (v, r) => `<b>${r.days} days</b><span class="sub">${r.looms} looms · ${TB.n(r.need)} m</span>` },
        { k: 'due', t: 'Due', nowrap: true, f: (v, r) => r.o.due },
        { k: 'how', t: 'How', f: (v, r) => C.line(19, `${TB.n(r.left)} × ${TB.n(r.y.total)} g`) + C.line(12, `${TB.n(r.m, 1)} m a shift × ${S.shifts} shifts × ${r.looms} looms`) },
      ], rows: plan }) + `<p class="sm muted" style="padding:10px 16px">In store now: ${TB.n(WARP)} kg of 20s and 2/20s, ${TB.n(W30)} kg of 2/30s for jacquard pile, ${TB.n(WEFT)} kg of 10s OE weft.</p>` });
    const ordersHtml = `<div class="stack">${ordersCard}${planCard}
      ${TB.note('Yarn needed is for all pieces not yet ready, also when some are already on a loom or at the dyer. The real app takes off what is in process. Loom days use the standard speed of the loom type. The number of looms per order is an input for the planner.')}
      ${TB.note('SO-0418 is at risk: 3,720 of 6,000 white bath towels are ready and it is due on 28 Dec. The 30 × 60 white rolls for the rest left for bleaching with Rangoli Dye House on 21 Dec (D-DEC26-026).')}</div>`;

    /* tab 2: new dispatch */
    const bales = [
      { code: 'P-DEC26-0961', rack: 'A-07', pcs: 200, kg: 104, packed: '25 Dec 2026' },
      { code: 'P-DEC26-0957', rack: 'A-07', pcs: 200, kg: 104, packed: '25 Dec 2026' },
      { code: 'P-DEC26-0954', rack: 'A-07', pcs: 200, kg: 104, packed: '25 Dec 2026' },
      { code: 'P-DEC26-0949', rack: 'A-08', pcs: 200, kg: 104, packed: '24 Dec 2026' },
      { code: 'P-DEC26-0946', rack: 'A-08', pcs: 200, kg: 104, packed: '24 Dec 2026' },
      { code: 'P-DEC26-0940', rack: 'A-08', pcs: 200, kg: 104, packed: '24 Dec 2026' },
    ];
    const qty = bales.reduce((s, b) => s + b.pcs, 0), rate = 186, amt = qty * rate, gst = amt * 0.05;
    const dispForm = TB.card({ title: 'New dispatch · invoice INV-1212', sub: 'Draft · fills from the order and the scanned tags', right: TB.pill('Draft · not saved', 'warn'),
      body: `<div class="sa-sold" data-single="1">
          <button type="button" class="on"><b>Finished towels</b><span>Scan bale codes (P-)</span></button>
          <button type="button"><b>Warp beams</b><span>Scan beam codes (B-)</span></button>
          <button type="button"><b>Yarn</b><span>Scan yarn lot codes (Y-)</span></button>
        </div>` + TB.form([
          'Invoice',
          { l: 'Firm on the invoice', type: 'select', v: P.firm('c1').name, opts: P.sellers().filter((c) => c.id !== 'c1').map((c) => c.name), req: true, span: 2, hint: `GSTIN ${P.firm('c1').gstin}, dummy. Printed on the invoice` },
          { l: 'Invoice no.', v: 'INV-1212', auto: true },
          { l: 'Date', v: '26 Dec 2026', req: true },
          { l: 'Customer', type: 'select', v: 'Deccan Hotel Supplies', opts: ['Coastal Linen Traders', 'Northstar Exports', 'Sahyadri Weaves', 'Kaveri Home Textiles'], req: true },
          { l: 'Against order', type: 'select', v: 'SO-0418 · 3,720 of 6,000 ready', opts: ['No order (open sale)'] },
          'What is sold',
          { l: 'Item', v: 'Bath towel 30 × 60 · 450 GSM · White', auto: true, span: 2, hint: 'From the bale tags' },
          { l: 'Quantity', v: `${TB.n(qty)} pcs · ${bales.length} bales`, auto: true },
          { l: 'Rate', v: String(rate), unit: '₹ per pc', req: true, hint: 'Rate in the order' },
          { l: 'GST', type: 'select', v: '5% (IGST, Telangana)', opts: ['12%', '5% (CGST + SGST)'] },
          { l: 'HSN code', v: '6302 60 00', auto: true },
          { l: 'Amount', v: TB.n(amt), unit: '₹', auto: true },
          { l: 'Invoice total', v: TB.n(amt + gst), unit: '₹', auto: true },
          'Transport',
          { l: 'Transport', type: 'select', v: 'Shivneri Roadlines', opts: ['Bhima Cargo', 'Own tempo'] },
          { l: 'L.R. no.', v: '88541' },
          'FREIGHT',
          { l: 'Truck no.', v: 'MH 13 DX 2290' },
          { l: 'E-way bill no.', v: '3215 8860 4417', hint: 'Made from the invoice' },
          { l: 'Remarks', type: 'area', v: 'Part dispatch for SO-0418. Next truck on 28 Dec with the rest.', span: 4 },
        ]).replace('<div class="form-sec">FREIGHT</div>', P.freightField('bill', { side: 'sell', l: 'Who pays the freight', span: 2 })) + `<div class="row" style="margin-top:14px;justify-content:flex-end">${TB.btn('Save as draft')}${TB.btn('Save, print invoice and gate pass', 'primary')}</div>` });
    const itemsCard = TB.card({ title: 'Items on this invoice', sub: 'Bale codes picked by scanning at the loading bay', flush: true,
      right: TB.btn('Scan more bales', 'sm'),
      body: TB.table({ dense: true, cols: [
        { k: 'code', t: 'Bale', f: (v, r) => TB.tag(v) + `<span class="sub">packed ${r.packed.replace(' 2026', '')}</span>` },
        { k: 'rack', t: 'Rack', f: (v) => `<span class="mono">${v}</span>` },
        { k: 'pcs', t: 'Pcs', num: true },
        { k: 'amt', t: 'Amount', num: true, f: (v, r) => TB.inr(r.pcs * rate) },
      ], rows: bales, foot: { code: bales.length + ' bales · ' + TB.n(bales.reduce((s, b) => s + b.kg, 0)) + ' kg', pcs: TB.n(qty), amt: TB.inr(amt) } })
        + `<div class="sa-tot"><span>Amount</span><b>${TB.inr(amt)}</b><span>IGST 5%</span><b>${TB.inr(gst)}</b><span class="g">Invoice total</span><b class="g">${TB.inr(amt + gst)}</b></div>` });
    const examples = TB.card({ title: 'The other two kinds look like this',
      body: `<div class="stack" style="gap:10px">
          <div class="sa-ex"><div class="row between"><b>Warp beams · INV-1209</b>${TB.stage('warp', 'Beams')}</div><span class="muted">Sahyadri Weaves · 2 beams of 2/20s, 2,400 m each · ₹99,000 a beam</span><div class="tags">${TB.tag('B-DEC26-109')}${TB.tag('B-DEC26-108')}</div></div>
          <div class="sa-ex"><div class="row between"><b>Yarn · INV-1196</b>${TB.stage('yarn', 'Yarn')}</div><span class="muted">Sahyadri Weaves · 16s combed grey · 20 bags, 1,000 kg · ₹298 per kg</span><div class="tags">${TB.tag('Y-NOV26-13')}</div></div>
        </div>` });
    const dispHtml = `<div class="stack"><div class="grid s21">${dispForm}<div class="stack">${itemsCard}${examples}</div></div>
      ${TB.note('One invoice screen for all three kinds of sale; only the code you scan changes. Because each line holds codes, any towel, beam or yarn bag can be traced back from the invoice to the loom, the weaver and the mill.')}</div>`;

    /* tab 3: dispatch register */
    const reg = [
      { no: 'INV-1211', d: '25 Dec 2026', cust: 'Deccan Hotel Supplies', k: 'pack', item: 'Bath towel 30 × 60 · White', codes: ['P-DEC26-0902'], more: '+ 9 bales', qty: '2,000 pcs', amt: 372000, tr: 'Shivneri Roadlines', lr: '88530', truck: 'MH 13 DX 2290', pay: ['Due 24 Jan', ''] },
      { no: 'INV-1209', d: '23 Dec 2026', cust: 'Sahyadri Weaves', k: 'warp', item: 'Warp beam 2/20s · 2,400 m', codes: ['B-DEC26-109', 'B-DEC26-108'], more: '', qty: '2 beams', amt: 198000, tr: 'Own tempo', lr: '-', truck: 'MH 13 AB 6045', pay: ['Due 22 Jan', ''] },
      { co: 'c2', no: 'INV-1208', d: '23 Dec 2026', cust: 'Annapurna Cloth Stores', k: 'pack', item: 'Seconds: 10,000 face towels at ₹14, 950 bath towels at ₹100', codes: [], more: 'loose, picked up at our gate', qty: '10,950 pcs', amt: 235000, tr: 'Their own van', lr: '-', truck: 'MH 13 AB 7712', pay: ['Paid, cash on pickup', 'ok'] },
      { no: 'INV-1206', d: '21 Dec 2026', cust: 'Coastal Linen Traders', k: 'pack', item: 'Bath towel 30 × 60 · Navy', codes: ['P-DEC26-0771'], more: '+ 19 bales', qty: '4,000 pcs', amt: 620000, tr: 'Shivneri Roadlines', lr: '88497', truck: 'MH 13 CU 4127', pay: ['Due 20 Jan', ''] },
      { no: 'INV-1201', d: '18 Dec 2026', cust: 'Northstar Exports', k: 'pack', item: 'Jacquard bath towel · Peacock', codes: ['P-DEC26-0680'], more: '+ 7 bales', qty: '1,200 pcs', amt: 312000, tr: 'Bhima Cargo', lr: '55188', truck: 'MH 12 KQ 3310', pay: ['Due 17 Jan', ''] },
      { no: 'INV-1198', d: '16 Dec 2026', cust: 'Sahyadri Weaves', k: 'yarn', item: 'Yarn 30s combed · Grey', codes: ['Y-NOV26-16'], more: '', qty: '1,300 kg', amt: 382200, rate: '₹294 per kg', tr: 'Own tempo', lr: '-', truck: 'MH 13 AB 6045', pay: ['Due 15 Jan', ''] },
      { no: 'INV-1196', d: '15 Dec 2026', cust: 'Sahyadri Weaves', k: 'yarn', item: 'Yarn 16s combed · Grey', codes: ['Y-NOV26-13'], more: '20 bags', qty: '1,000 kg', amt: 298000, tr: 'Own tempo', lr: '-', truck: 'MH 13 AB 6045', pay: ['Paid', 'ok'] },
      { no: 'INV-1192', d: '13 Dec 2026', cust: 'Deccan Hotel Supplies', k: 'pack', item: 'Hand towel 16 × 24 · White', codes: ['P-DEC26-0455'], more: '+ 11 bales', qty: '6,000 pcs', amt: 306000, tr: 'Shivneri Roadlines', lr: '88451', truck: 'MH 13 DX 2290', pay: ['Paid', 'ok'] },
      { no: 'INV-1188', d: '10 Dec 2026', cust: 'Coastal Linen Traders', k: 'pack', item: 'Face towel 12 × 12 · White', codes: ['P-DEC26-0322'], more: '+ 5 bales', qty: '6,000 pcs', amt: 105000, tr: 'Shivneri Roadlines', lr: '88426', truck: 'MH 13 CU 7781', pay: ['Paid', 'ok'] },
      { no: 'INV-1185', d: '9 Dec 2026', cust: 'Northstar Exports', k: 'pack', item: 'Bath towel 27 × 54 · White', codes: ['P-DEC26-0262'], more: '+ 11 bales', qty: '2,880 pcs', amt: 322560, tr: 'Bhima Cargo', lr: '55140', truck: 'MH 12 KQ 3310', pay: ['Overdue 1 day', 'bad'] },
      { no: 'INV-1182', d: '8 Dec 2026', cust: 'Coastal Linen Traders', k: 'pack', item: 'Bath towel 30 × 60 · 450 GSM · Navy', codes: ['P-DEC26-0231'], more: '+ 14 bales', qty: '3,000 pcs', amt: 3000 * 155, rate: '₹155 per pc', tr: 'Shivneri Roadlines', lr: '88402', truck: 'MH 13 CU 7781', pay: ['Paid', 'ok'], hero: true },
      { no: 'INV-1179', d: '5 Dec 2026', cust: 'Sahyadri Weaves', k: 'warp', item: 'Warp beam 2/20s · 2,400 m', codes: ['B-NOV26-047', 'B-NOV26-049', 'B-NOV26-052'], more: '', qty: '3 beams', amt: 292500, tr: 'Own tempo', lr: '-', truck: 'MH 13 AB 6045', pay: ['Due 4 Jan', ''] },
      { no: 'INV-1131', d: '6 Nov 2026', cust: 'Coastal Linen Traders', k: 'pack', item: 'Bath and hand towels · White', codes: [], more: 'older, not paid', qty: 'mixed load', amt: 561905, tr: 'Shivneri Roadlines', lr: '88164', truck: 'MH 13 CU 4127', pay: ['Overdue 20 days', 'bad'] },
      { no: 'INV-1098', d: '14 Oct 2026', cust: 'Coastal Linen Traders', k: 'pack', item: 'Bath towels · Navy and white', codes: ['P-OCT26-0388', 'P-OCT26-0391'], more: '+ other bales, older, not paid', qty: 'mixed load', amt: 704762, tr: 'Shivneri Roadlines', lr: '88012', truck: 'MH 13 CU 7781', pay: ['Overdue 43 days', 'bad'] },
    ].filter((r) => P.show(r.co));
    const label = { pack: 'Towels', warp: 'Warp beams', yarn: 'Yarn' };
    let regTable = TB.table({ cols: [
      { k: 'no', t: 'Invoice', nowrap: true, f: (v, r) => `<b>${v}</b> ${P.tag(r.co)}<span class="sub">${r.d}</span>` },
      { k: 'cust', t: 'Customer', nowrap: true },
      { k: 'k', t: 'Kind', f: (v) => TB.stage(v === 'pack' ? 'pack' : v, label[v]) },
      { k: 'item', t: 'What left', f: (v, r) => `${v}<span class="sub">${r.codes.map((c) => TB.tag(c)).join(' ')} ${r.more}</span>` },
      { k: 'qty', t: 'Quantity', num: true, nowrap: true, f: (v, r) => `${v}${r.rate ? `<span class="sub">${r.rate}</span>` : ''}` },
      { k: 'amt', t: 'Amount', num: true, f: (v) => TB.inr(v) + `<span class="sub">+ GST ${TB.inr(v * 0.05)}</span>` },
      { k: 'tr', t: 'Transport', nowrap: true, f: (v, r) => `${v}<span class="sub mono">L.R. ${r.lr} · ${r.truck}</span>` },
      { k: 'pay', t: 'Payment, returns', nowrap: true, f: (v, r) => TB.pill(v[0], v[1]) + P.casesOf(r.no).filter((c) => c.bill === r.no).map((c) => `<span class="sub">${P.link(c.id)}</span><span class="sub">${P.statePill(P.note(c.note).state)}</span><span class="sub">${c.sum[2] ? `${P.nk(c.sum[2][1])} ${c.u}, ` : ''}${P.rs(P.val(P.note(c.note)))}</span>`).join('') },
    ].filter((c) => money || c.k !== 'amt'), rows: reg });
    regTable = regTable.replace(/<tr>(?=<td class="[^"]*"><b>INV-1182)/, '<tr class="sa-hero">');
    const own = P.ownCard('sell');
    if (!main) { // no order book here: show what this company sold outside and to our own companies
      const c = P.set(co), sum = reg.reduce((s, r) => s + r.amt, 0);
      return P.mask(css + `<div class="stack sa-page">
        <div class="grid g3">
          ${TB.kpi({ label: 'Sales to outside buyers', value: sum ? TB.cr(sum) : 'None', sub: reg.length ? `${reg.length} ${reg.length > 1 ? 'invoices' : 'invoice'} in December` : 'December', tone: sum ? 'ok' : '' })}
          ${TB.kpi({ label: 'Sales and jobwork to own companies', value: TB.cr(P.ownMonth('sell')), sub: '<a href="#/inter-company">December bills</a> · not an outside sale', tone: 'brand' })}
          ${TB.kpi({ label: 'Open orders', value: '0', sub: 'the order book is with Yemul Industries' })}
        </div>
        ${reg.length ? TB.card({ title: 'Dispatch register', sub: `December · invoices of ${TB.esc(P.whose())}, GSTIN ${P.firm(co).gstin} (dummy)`, flush: true, body: regTable }) : P.none('sale to an outside buyer', c.sellsOut === false ? 'It is set to sell only to our own companies. An admin can change this in <a href="#/modules?tab=cos">Modules, Sub-companies</a>.' : 'It may sell outside, but no invoice is made yet.')}
        ${own}
        ${P.storeOf('finAt')}</div>`);
    }
    const regHtml = `<div class="stack">${TB.card({ title: 'Dispatch register', sub: `${reg.length - 2} of ${nInv} invoices this month, and 2 older ones not paid · newest first`, flush: true, right: '<input type="search" placeholder="Invoice, customer or code" aria-label="Search invoices" style="height:32px;border:1px solid var(--line);border-radius:7px;padding:0 10px;width:220px;max-width:100%;background:var(--field)">', body: regTable })}
      ${D.panel('dispatch', 'INV-1182', { title: 'Documents for INV-1182' })}
      ${TB.note(`INV-1182 is highlighted: 15 bales and 3,000 navy bath towels to Coastal Linen Traders on 8 Dec. Its first bale ${TB.tag('P-DEC26-0231')} traces back through dyeing, ${TB.loom(27, { long: true })} and TFO to yarn lot ${TB.tag('Y-NOV26-14')}.`)}</div>`;

    const tabs = TB.tabs([
      { k: 'orders', t: 'Orders', cnt: db.orders.length, html: ordersHtml },
      { k: 'new', t: 'New dispatch', html: dispHtml },
      { k: 'reg', t: 'Dispatch register', cnt: nInv, html: regHtml },
    ], ['orders', 'new', 'reg'].includes(params.tab) ? params.tab : 'orders');

    /* charts */
    const monthly = TB.card({ title: 'Sales by month', sub: `Outside buyers, all companies together · before GST, ₹ lakh`,
      body: TB.bar({ labels: db.months, series: [{ name: 'Sales', data: db.mSales.map((v) => v / 1e5), colors: db.mSales.map((_, i) => (i === db.mSales.length - 1 ? '#e9ac1c' : '#2c3fa8')) }], max: 140, unit: ' L', h: 230, w: 620, label: 'Sales per month' })
        + `<div class="row between" style="margin-top:6px">${TB.legend([{ c: '#2c3fa8', t: 'Full month' }, { c: '#e9ac1c', t: 'December, 26 days' }])}<span class="sm muted">Best month November · ${TB.cr(Math.max(...db.mSales))}</span></div>` });
    const top = TB.card({ title: 'Top customers this month', sub: 'Invoice value, ₹ lakh',
      body: TB.hbars([
        ...['Northstar Exports', 'Coastal Linen Traders', 'Deccan Hotel Supplies'].map((n) => ({ t: n, v: by(n) / 1e5, c: '#2c3fa8' })),
        { t: 'Sahyadri Weaves', v: by('Sahyadri Weaves') / 1e5, c: '#3f78d8', sub: 'beams and yarn' }, { t: 'Kaveri Home Textiles', v: by('Kaveri Home Textiles') / 1e5, c: '#7a5fd0', sub: 'jobwork' }, { t: two ? 'Other 6 buyers' : 'Other 5 buyers', v: (outSum - ['Northstar Exports', 'Coastal Linen Traders', 'Deccan Hotel Supplies', 'Sahyadri Weaves', 'Kaveri Home Textiles'].reduce((s, n) => s + by(n), 0)) / 1e5, c: '#9aa1bd' },
      ], { fmt: (v) => '₹' + v.toFixed(1) + ' L' }) });

    return P.mask(css + `<div class="stack sa-page">
      ${kpis}
      ${kinds}
      ${tabs}
      ${money ? `<div class="grid s32">${monthly}${top}</div>` : ''}
      ${own}
    </div>`);
  },
  mount(el) { TB.purchase.mount(el); },
});
