/* Buyers: everyone who buys from us in one list (towels in bulk, hotels, export houses, beams and yarn, jobwork parties),
   with the profile of one selected buyer. Phone numbers and GSTINs are dummies. Amounts match Parties and Orders and dispatch. */
TB.screen({
  id: 'buyers',
  title: 'Buyers',
  sub: 'Everyone who buys from us: towels in bulk, hotels, export, beams and yarn, and jobwork parties · phones and GSTINs are dummies',
  actions: () => TB.btn('Export list') + TB.btn('Add buyer', 'primary'),
  render({ db, state }) {
    const P = TB.purchase, held = (n) => { const c = P.claim(n); return c.booked + c.gst; };
    const css = `<style>
      .by-tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; padding: 10px 16px; border-bottom: 1px solid var(--line-2); }
      .by-tools .chip b { font-weight: 700; font-variant-numeric: tabular-nums; margin-left: 2px; }
      .by-tools .chip:not(.on) b { color: var(--muted); }
      .by-tools input[type="search"] { height: 32px; border: 1px solid var(--line); border-radius: 7px; padding: 0 10px; width: 270px; margin-left: auto; background: var(--field); font-size: 13px; }
      .by-tbl .tbl td { font-size: 12.5px; vertical-align: top; }
      .by-tbl .tbl td, .by-tbl .tbl th { padding-left: 8px; padding-right: 8px; }
      .by-hb .hb { grid-template-columns: max-content minmax(0, 1fr) max-content; }
      .by-tbl .tbl td .stage { font-size: 11px; padding: 0 6px; }
      .by-tbl tr.by-sel td { background: var(--brand-soft); }
      .by-tbl tr.by-sel td:first-child { box-shadow: inset 3px 0 0 var(--brand); }
      .by-tbl tbody tr { cursor: default; }
      .by-gst { font-family: var(--f-mono); font-size: 11.5px; color: var(--text); }
      .by-dummy { font-family: var(--f-ui); font-size: 9.5px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--warn); background: var(--warn-soft); border-radius: 4px; padding: 0 4px; margin-left: 4px; }
      .by-yr { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
      .by-yr i { display: block; width: 76px; height: 5px; background: var(--line-2); border-radius: 3px; overflow: hidden; }
      .by-yr i b { display: block; height: 100%; background: var(--brand); border-radius: 3px; }
      .by-empty { padding: 26px 16px; text-align: center; color: var(--muted); }
      .by-pg { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.3fr); }
      .by-pg > div { padding: 0 20px; border-left: 1px solid var(--line-2); min-width: 0; }
      .by-pg > div:first-child { padding-left: 0; border-left: 0; }
      .by-pg > div:last-child { padding-right: 0; }
      .by-head { display: flex; gap: 12px; align-items: center; }
      .by-logo { width: 46px; height: 46px; border-radius: 10px; background: var(--st-pack-bg); color: var(--st-pack-fg); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; flex: none; }
      .by-sec { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin: 14px 0 8px; padding-top: 10px; border-top: 1px dashed var(--line); }
      .by-pg > div > .by-sec:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
      .by-tags { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
      .by-mini { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
      .by-mini div { background: var(--paper); border-radius: 8px; padding: 7px 10px; }
      .by-mini span { display: block; font-size: 11px; color: var(--muted); }
      .by-mini b { font-size: 15px; font-variant-numeric: tabular-nums; color: var(--head); }
      .by-li { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
      .by-li .bar { width: 4px; align-self: stretch; border-radius: 2px; background: var(--line); flex: none; }
      .by-li.bad .bar { background: var(--bad); } .by-li.warn .bar { background: var(--warn); } .by-li.ok .bar { background: var(--ok); } .by-li.info .bar { background: var(--info); }
      .by-li .t { font-weight: 600; font-size: 13px; } .by-li .d { color: var(--muted); font-size: 12.5px; }
      .by-inv .tbl td { font-size: 12.5px; }
      .by-notes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: start; }
      @media (max-width: 1100px) {
        .by-pg, .by-notes { grid-template-columns: minmax(0, 1fr); }
        .by-pg > div { padding: 0; border-left: 0; }
        .by-pg > div + div { margin-top: 16px; }
      }
      @media (max-width: 600px) {
        .by-tools { padding: 10px 12px; }
        .by-tools input[type="search"] { flex: 1 1 100%; width: auto; min-width: 0; margin-left: 0; height: 40px; }
      }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .by-page .scroll-x > table { width: max-content; min-width: 100%; } }
    </style>`;

    const money = !state || ['super', 'admin'].includes(state.role);
    const ph = (n) => '+91 90000 ' + String(n).padStart(5, '0');
    const gst = (g) => `<span class="by-gst">${g}</span><span class="by-dummy">dummy</span>`;
    const KIND = { bulk: ['Towels in bulk', 'pack'], hotel: ['Hotels', 'weave'], export: ['Export', 'sale'], beam: ['Beams and yarn', 'yarn'], jw: ['Jobwork party', 'tfo'] };
    const kindChip = (k) => TB.stage(KIND[k][1], KIND[k][0]);

    /* all 14 buyers, largest this year first. The top 5 are the ones on the Parties screen, same contacts, GSTINs and balances.
       y = sold this financial year (from 1 Apr 2026). Added below: m = sold in December so far, owe = open balance with GST, od = overdue part */
    const ALL = [
      { n: 'Coastal Linen Traders', city: 'Mumbai', k: 'bulk', c: 'Farhan Merchant', p: 10051, g: '27DUMMY0051A1Z5', w: 'Bath, hand and face towels, with their own label', y: 25500000, inv: 'INV-1206', invD: '21 Dec 2026', odAge: ['31 to 60 days', 'warn'], terms: '30 days', sel: true },
      { n: 'Deccan Hotel Supplies', city: 'Hyderabad', k: 'hotel', c: 'Srinivas Reddy', p: 10052, g: '36DUMMY0052A1Z6', w: 'White hotel towels, and their crest design (JW-0049)', y: 23500000, inv: 'INV-1211', invD: '25 Dec 2026', odAge: ['61 to 90 days', 'bad'], terms: '30 days' },
      { n: 'Northstar Exports', city: 'Tiruppur', k: 'export', c: 'Karthik Rajan', p: 10053, g: '33DUMMY0053A1Z7', w: 'Jacquard towels for export, in cartons', y: 21160000, inv: 'INV-1201', invD: '18 Dec 2026', odAge: ['1 to 30 days', 'warn'], terms: '30 days', more: 'JW-0055 sample' },
      { n: 'Sahyadri Weaves', city: 'Ichalkaranji', k: 'beam', c: 'Rohit Chougule', p: 10055, g: '27DUMMY0055A1Z9', w: 'Warp beams 2/20s and surplus yarn', y: 8180000, inv: 'INV-1209', invD: '23 Dec 2026', terms: '30 days' },
      { n: 'Pune Towel Mart', city: 'Pune', k: 'bulk', c: 'Nilesh Gandhi', p: 10056, g: '27DUMMY0056A1Z1', w: 'Bath and hand towels, white and colours, for shops', y: 4400000, inv: 'INV-1210', invD: '24 Dec 2026', terms: '45 days' },
      { n: 'Gulf Home Exports', city: 'Mumbai', k: 'export', c: 'Imtiaz Kazi', p: 10072, g: '27DUMMY0072A1Z6', w: 'Plain and jacquard towels for the UAE, in export cartons', y: 3770000, inv: 'INV-1207', invD: '22 Dec 2026', terms: '30% advance' },
      { n: 'Raghunath Textile Agency', city: 'Nagpur', k: 'bulk', c: 'Sameer Deshpande', p: 10058, g: '27DUMMY0058A1Z3', w: 'Bath towels 27 × 54 and some jacquard for shops in Vidarbha', y: 2950000, inv: 'INV-1205', invD: '20 Dec 2026', terms: '45 days' },
      { n: 'Konkan Resorts Linen', city: 'Goa', k: 'hotel', c: 'Agnelo Fernandes', p: 10059, g: '30DUMMY0059A1Z4', w: 'Bath and hand towels, napkins for 6 resorts', y: 2680000, inv: 'INV-1202', invD: '19 Dec 2026', terms: '45 days' },
      { n: 'Malabar Hospitality Linen', city: 'Kochi', k: 'hotel', c: 'Thomas Varghese', p: 10071, g: '32DUMMY0071A1Z5', w: 'Hotel hand towels with dobby border', y: 2320000, inv: 'INV-1194', invD: '14 Dec 2026', terms: '45 days' },
      { n: 'Madhav Powerloom Works', city: 'Ichalkaranji', k: 'beam', c: 'Amit Kumbhar', p: 10073, g: '27DUMMY0073A1Z7', w: 'Warp beams 2/20s when their own warping is full', y: 1280000, inv: 'INV-1162', invD: '28 Nov 2026', terms: '30 days' },
      { n: 'Annapurna Cloth Stores', city: 'Solapur', k: 'bulk', c: 'Basavraj Hiremath', p: 10057, g: '27DUMMY0057A1Z2', co: 'c2', w: 'Seconds and face towels, picked up at our gate', y: 1180000, inv: 'INV-1208', invD: '23 Dec 2026', terms: 'cash on pickup' },
      { n: 'Bhiwandi Terry Weavers', city: 'Bhiwandi', k: 'beam', c: 'Javed Momin', p: 10074, g: '27DUMMY0074A1Z8', w: 'Surplus yarn, 10s OE and 20s carded', y: 670000, inv: 'INV-1118', invD: '27 Oct 2026', terms: 'advance' },
      { n: 'Kaveri Home Textiles', city: 'Bengaluru', k: 'jw', c: 'Nandini Rao', p: 10054, g: '29DUMMY0054A1Z8', w: 'Their Lotus design, woven with their yarn (JW-0052)', y: 440000, inv: 'INV-1204', invD: '20 Dec 2026', terms: '15 days' },
      { n: 'Sunrise Linen House', city: 'Hyderabad', k: 'jw', c: 'Prasad Gaddam', p: 10075, g: '36DUMMY0075A1Z9', w: 'Their checks design on napkins, their yarn (JW-0047)', y: 260000, inv: 'INV-1104', invD: '16 Oct 2026', terms: '15 days' },
    ].map((r) => { const o = P.owes(r.n); return Object.assign(r, { m: o.m, nInv: o.n, owe: o.open, od: o.od }); }); // from the invoice list in assets/purchase.js
    const co = P.co(), main = P.show('c1'), B = ALL.filter((r) => P.show(r.co)), nInv = B.reduce((s, r) => s + r.nInv, 0);
    if (!main) {
      const c = P.set(co), t = B[0];
      return P.mask(css + `<div class="stack by-page">
        ${B.length ? TB.card({ title: 'Outside buyers of ' + TB.esc(P.whose()), sub: `${B.length} ${B.length > 1 ? 'buyers' : 'buyer'} · invoice carries GSTIN ${P.firm(co).gstin} (dummy)`, flush: true, right: TB.btn('Orders and dispatch', 'sm', '#/sales'), body: TB.table({ cols: [
          { k: 'n', t: 'Buyer', nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.city} · ${kindChip(r.k)}</span>` }, { k: 'c', t: 'Contact and GSTIN', nowrap: true, f: (v, r) => `${v}<span class="sub mono">${ph(r.p)}</span><span class="sub">${gst(r.g)}</span>` }, { k: 'w', t: 'What they buy' },
          { k: 'm', t: 'This month', num: true, money: true, f: (v) => TB.inr(v) }, { k: 'y', t: 'This year', num: true, money: true, f: (v) => TB.inr(v) }, { k: 'inv', t: 'Last invoice', nowrap: true, f: (v, r) => `<b class="mono">${v}</b><span class="sub">${r.invD}</span>` }, { k: 'owe', t: 'They owe us', num: true, money: true, f: (v, r) => (v ? TB.inr(v) : 'Nothing open') + `<span class="sub">terms ${r.terms}</span>` },
        ].filter((x) => money || !x.money), rows: B }) }) : P.none('outside buyers', c.sellsOut === false ? 'It is set to sell only to our own companies. An admin can change this in <a href="#/modules?tab=cos">Modules, Sub-companies</a>.' : 'It may sell outside, but no buyer is added yet.')}
        ${P.ownCard('sell')}</div>`);
    }
    const sum = (k, rows = B) => rows.reduce((s, r) => s + (r[k] || 0), 0);
    const totM = sum('m'), totY = sum('y'), totOwe = sum('owe'), totOd = sum('od');
    const odRows = B.filter((r) => r.od > 0);

    /* open orders come from the shared order list, so the numbers match Orders and dispatch */
    const orders = db.orders || [];
    const ordOf = (r) => orders.filter((o) => o.customer === r.n);
    const ordState = (o) => (o.done >= o.qty ? ['ready', 'good'] : o.status === 'warn' ? ['at risk', 'badc'] : [Math.round((o.done / o.qty) * 100) + '% made', '']);

    /* ---------- KPI tiles ---------- */
    const hidden = '<span class="muted" style="font-size:16px">Hidden</span>';
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Buyers active this year', value: B.length, sub: `${B.filter((r) => r.m > 0).length} bought in December · year from 1 Apr 2026`, tone: 'brand' })}
      ${TB.kpi({ label: 'Sold this month', value: money ? TB.cr(totM).replace(' Cr', '') : hidden, unit: money ? 'Cr' : '', sub: money ? nInv + ' invoices · 3 largest ' + Math.round((B.map((r) => r.m).sort((a, b) => b - a).slice(0, 3).reduce((s, x) => s + x, 0) / totM) * 100) + '%' : 'only super admin and admin see amounts', tone: 'ok' })}
      ${TB.kpi({ label: 'They owe us', value: money ? TB.cr(totOwe).replace(' Cr', '') : hidden, unit: money ? 'Cr' : '', sub: money ? TB.inr(totOwe) + ' · ' + B.filter((r) => r.owe > 0).length + ' buyers · <a href="#/buyer-returns">' + P.rs(B.reduce((s, r) => s + held(r.n), 0)) + ' under claim</a>' : '', tone: 'warn' })}
      ${TB.kpi({ label: 'Overdue', value: money ? TB.cr(totOd).replace(' L', '') : hidden, unit: money ? 'L' : '', sub: money ? `<span class="badc b">${odRows.length} buyers</span> · oldest 64 days late` : '', tone: 'bad' })}
    </div>`;

    /* ---------- the list ---------- */
    const cnt = (k) => (k === 'all' ? B.length : B.filter((r) => r.k === k).length);
    const chips = `<div class="by-chips row" style="gap:6px" data-single="1">${[['all', 'All']].concat(Object.keys(KIND).map((k) => [k, KIND[k][0]])).map(([k, t], i) => `<button type="button" class="chip${i ? '' : ' on'}" data-k="${k}">${t} <b>${cnt(k)}</b></button>`).join('')}</div>`;
    const tools = `<div class="by-tools">${chips}<input type="search" id="by-q" placeholder="Search name, city, GSTIN, invoice" aria-label="Search buyers"></div>`;

    const cols = [
      { k: 'n', t: 'Buyer', nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.city} · ${kindChip(r.k)}</span>${P.multi() ? `<span class="sub">buys from ${P.tag(r.co)}</span>` : ''}` },
      { k: 'c', t: 'Contact and GSTIN', nowrap: true, f: (v, r) => `${v}<span class="sub mono">${ph(r.p)}</span><span class="sub">${gst(r.g)}</span>` },
      { k: 'w', t: 'What they buy', f: (v) => `<span class="sm">${v}</span>` },
      { k: 'm', t: 'This month', num: true, money: true, f: (v) => (v ? `<b>${TB.cr(v)}</b>` : '<span class="muted">-</span>') },
      { k: 'y', t: 'This year', num: true, money: true, f: (v) => `<div class="by-yr"><b>${TB.cr(v)}</b><i title="${TB.pct((v / totY) * 100)} of all sales this year"><b style="width:${((v / B[0].y) * 100).toFixed(1)}%"></b></i></div>` },
      { k: 'inv', t: 'Last invoice', nowrap: true, f: (v, r) => `<b class="mono">${v}</b><span class="sub">${r.invD}</span>` },
      { k: 'ord', t: 'Open orders, returns', nowrap: true, f: (v, r) => { const os = ordOf(r), c = TB.CASES.filter((x) => x.side === 'sell' && x.party === r.n && P.show(x.co)), back = c.length ? `<span class="sub"><b>${c.length} ${c.length > 1 ? 'returns' : 'return'}</b>${c.some((x) => x.open) ? '' : ', closed'}</span>` + c.filter((x) => x.open).map((x) => `<span class="sub">${P.link(x.id)}</span>`).join('') : ''; return (os.length ? `<b>${os.length}</b>` + os.map((o) => { const s = ordState(o); return `<span class="sub"><span class="mono">${o.no}</span> · <span class="${s[1]}">${s[0]}</span></span>`; }).join('') + (r.more ? `<span class="sub">${r.more}</span>` : '') : '<span class="muted">-</span>') + back; } },
      { k: 'owe', t: 'They owe us', num: true, money: true, f: (v, r) => (v ? `<b>${TB.inr(v)}</b>` : '<span class="muted">Nothing open</span>') + `<span class="sub">terms ${r.terms}</span>${held(r.n) ? `<span class="sub warnc">${P.rs(held(r.n))} under claim,<br>inside the balance</span>` : ''}` },
      { k: 'od', t: 'Overdue', nowrap: true, money: true, f: (v, r) => (v ? TB.pill(TB.cr(v), r.odAge[1]) + `<span class="sub">${r.odAge[0]}</span>` : '<span class="muted">None</span>') },
    ].filter((c) => money || !c.money);

    const esc = TB.esc;
    let table = TB.table({ dense: true, cols, rows: B, foot: {
      n: `<span id="by-f-n">All ${B.length} buyers</span>`,
      m: `<span id="by-f-m">${TB.cr(totM)}</span>`,
      y: `<span id="by-f-y">${TB.cr(totY)}</span>`,
      ord: `${orders.length} open`,
      owe: `<span id="by-f-o">${TB.inr(totOwe)}</span>`,
      od: `<span id="by-f-d">${TB.cr(totOd)}</span>`,
    } });
    /* each body row gets its kind and search text, so the chips and the search box can filter without a reload */
    let ri = 0;
    table = table.replace(/<tbody>([\s\S]*)<\/tbody>/, (all, body) => '<tbody>' + body.replace(/<tr>/g, () => {
      const r = B[ri++];
      const q = [r.n, r.city, KIND[r.k][0], r.c, ph(r.p), r.g, r.w, r.inv].concat(ordOf(r).map((o) => o.no)).join(' ').toLowerCase();
      return `<tr data-k="${r.k}" data-q="${esc(q)}" data-m="${r.m}" data-y="${r.y}" data-o="${r.owe}" data-d="${r.od}"${r.sel ? ' class="by-sel" aria-selected="true"' : ''}>`;
    }) + '</tbody>');

    const listCard = TB.card({ title: 'Outside buyers', sub: `${P.whose()} · ${B.length} buyers · largest this year first · this year means April to December 2026`, flush: true, cls: 'by-tbl',
      right: `<span class="sm muted" id="by-shown">Showing ${B.length} of ${B.length}</span>`,
      body: tools + table + '<div class="by-empty" id="by-empty" hidden>No buyer matches. Clear the search or pick All.</div>' });

    /* ---------- profile of the selected buyer: Coastal Linen Traders ---------- */
    const cl = B[0];
    const limit = 4000000, used = cl.owe, so = orders.find((o) => o.no === 'SO-0421');
    const soGst = so ? so.value * 1.05 : 642600;
    const invs = [
      { no: 'INV-1206', d: '21 Dec 2026', item: 'Bath towel 30 × 60 · Navy', q: '4,000 pcs · 20 bales', a: 620000, st: ['Due 20 Jan', 'info'] },
      { no: 'INV-1199', d: '17 Dec 2026', item: 'Hand towel 16 × 24 · White', q: '8,000 pcs · 16 bales', a: 408000, st: ['Due 16 Jan', 'info'] },
      { no: 'INV-1188', d: '10 Dec 2026', item: 'Face towel 12 × 12 · White', q: '6,000 pcs · 6 bales', a: 105000, st: ['Paid', 'ok'] },
      { no: 'INV-1182', d: '8 Dec 2026', item: 'Bath towel 30 × 60 · Navy', q: '3,000 pcs · 15 bales · ₹155 per pc', a: 465000, st: ['Paid', 'ok'] },
      { no: 'INV-1180', d: '6 Dec 2026', item: 'Bath towel 30 × 60 · White', q: '6,000 pcs · 30 bales', a: 930000, st: ['Due 5 Jan', 'info'] },
    ];
    const invTable = TB.table({ dense: true, cols: [
      { k: 'no', t: 'Invoice', nowrap: true, f: (v, r) => `<b class="mono">${v}</b><span class="sub">${r.d.replace(' 2026', '')}</span>${P.casesOf(v).map((c) => `<span class="sub">${P.link(c.id)}</span>`).join('')}` },
      { k: 'item', t: 'What left', f: (v, r) => `${v}<span class="sub">${r.q}</span>` },
      { k: 'a', t: 'Amount', num: true, f: (v) => TB.inr(v) },
      { k: 'st', t: 'State', nowrap: true, f: (v) => TB.pill(v[0], v[1]) },
    ], rows: invs });
    const li = (tone, t, d) => `<div class="by-li ${tone}"><span class="bar"></span><div><div class="t">${t}</div><div class="d">${d}</div></div></div>`;
    const months = (db.months && db.months.length === 6) ? db.months : ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec*'];
    const mData = [26.8, 29.4, 25.1, 31.6, 30.2, cl.m / 1e5];
    const lastBales = ['P-DEC26-0771', 'P-DEC26-0772', 'P-DEC26-0774', 'P-DEC26-0775', 'P-DEC26-0779', 'P-DEC26-0780'];

    const col1 = `<div class="by-head"><span class="by-logo">CL</span><div><b style="font-size:16px;color:var(--head)">${cl.n}</b><div class="sm muted">${KIND[cl.k][0]} · ${cl.city} · buying from us since 2018</div></div></div>
      <div style="margin-top:12px">${TB.dl([
        ['Contact', `${cl.c} · <span class="mono">${ph(cl.p)}</span>`],
        ['GSTIN', gst(cl.g)],
        ['Address', 'Unit 4, Cotton Exchange Lane, Mumbai 400002'],
        ['Terms', 'Pays in 30 days, bank transfer'],
        ['Pays in', '38 days on average, last 10 invoices'],
        ['Ships by', 'Shivneri Roadlines to their Bhiwandi godown'],
      ])}</div>
      <div class="by-sec">Credit limit</div>
      ${TB.meter((used / limit) * 100, { tone: 'bad', label: TB.cr(used) + ' of ' + TB.cr(limit) })}
      <p class="sm muted" style="margin-top:6px">${Math.round((used / limit) * 100)}% used. Sending ${so ? so.no : 'SO-0421'} adds ${TB.inr(soGst)} with GST and takes them to <b class="badc">${TB.cr(used + soGst)}</b>, over the limit.</p>
      <div class="by-sec">Kept for them</div>
      ${li('info', '24 bales reserved for ' + (so ? so.no : 'SO-0421'), `${so ? TB.n(so.qty) : '12,000'} hand towels 16 × 24, white, ready in the Unit 3 godown. Due ${so ? so.due : '30 Dec 2026'}.`)}
      ${li('warn', 'Their brand label: 4,200 pcs in store', 'Below the 5,000 minimum. Used only on their orders. See Packing and spares.')}`;

    const col2 = `<div class="by-sec">What they buy, this year</div>
      <div class="by-hb">${TB.hbars([
        { t: 'Bath towel 30 × 60', v: 138, c: '#2c3fa8', sub: 'navy, white' },
        { t: 'Hand towel 16 × 24', v: 66.8, c: '#2c3fa8' },
        { t: 'Face towel 12 × 12', v: 28.7, c: '#2c3fa8' },
        { t: 'Bath towel 27 × 54', v: 21.5, c: '#2c3fa8' },
      ], { fmt: (v) => TB.cr(v * 1e5) })}</div>
      <p class="sm muted" style="margin-top:6px">${TB.cr(cl.y)} in all, ${TB.pct((cl.y / totY) * 100)} of our sales this year.</p>
      <div class="by-sec">Sales by month</div>
      ${TB.bar({ labels: months, series: [{ name: 'Sales', data: mData, colors: mData.map((_, i) => (i === 5 ? '#e9ac1c' : '#2c3fa8')) }], max: 40, unit: ' L', h: 180, w: 380, label: 'Sales to Coastal Linen Traders per month, ₹ lakh' })}
      <div class="row between" style="margin-top:4px">${TB.legend([{ c: '#2c3fa8', t: 'Full month' }, { c: '#e9ac1c', t: 'December so far' }])}<span class="sm muted">₹ lakh, before GST</span></div>`;

    const col3 = `<div class="by-sec">Last 5 invoices</div>
      <div class="by-inv">${invTable}</div>
      <p class="sm muted" style="margin-top:6px">${cl.nInv} invoices in December, ${TB.cr(cl.m)} before GST.</p>
      ${li('bad', TB.cr(cl.od) + ' overdue on 2 older invoices', 'INV-1098 of 14 Oct, ₹7,40,000, 43 days late. They hold it back over a shade complaint on 300 navy towels, ' + P.link('RB-DEC26-01') + '. INV-1131 of 6 Nov, ₹5,90,000, 20 days late. They refuse the interest, ' + P.link('RB-DEC26-06') + '.')}
      ${li('warn', P.rs(held(cl.n)) + ' under claim, inside what they owe', 'CN-014 for 300 navy towels waits for your approval. CN-012 for oil stains is sent and comes off with INV-1206. Both with GST.')}`;

    const col2b = `<div class="by-sec">Open orders</div>
      ${ordOf(cl).map((o) => li(o.done >= o.qty ? 'ok' : 'info', `<span class="mono">${o.no}</span> · ${o.item}`, `${TB.n(o.done)} of ${TB.n(o.qty)} ready · due ${o.due} · ${TB.inr(o.value)}`)).join('') || '<p class="sm muted">No open order.</p>'}
      <div class="by-sec">Last dispatch · ${cl.inv} · ${cl.invD}</div>
      <div class="by-tags">${lastBales.map((c) => TB.tag(c)).join('')}<span class="sm muted">+ 14 more bales</span></div>
      <p class="sm muted" style="margin-top:8px">Click a bale to trace it. Bale ${TB.tag('P-DEC26-0231')} of INV-1182 goes back to yarn lot ${TB.tag('Y-NOV26-14')} from Sri Lakshmi Spinners.</p>`;

    const profile = money
      ? TB.card({ title: 'Buyer profile · ' + cl.n, sub: 'The row picked in the list above', right: TB.btn('Statement', 'sm') + TB.btn('New order', 'sm') + TB.btn('Edit', 'sm'), body: `<div class="by-pg"><div>${col1}</div><div>${col2}${col2b}</div><div>${col3}</div></div>` })
      : TB.card({ title: 'Buyer profile · ' + cl.n, body: `<p class="muted">Amounts, credit and invoices are hidden for a ${TB.esc(TB.ROLES[state.role] || 'this role').toLowerCase()}. Contact: ${cl.c} · <span class="mono">${ph(cl.p)}</span>. Open order ${so ? so.no : 'SO-0421'} is ready to dispatch.</p>` });

    const notes = `<div class="by-notes">
      ${TB.note('A party that is both a buyer and a supplier, for example a weaver who buys our beams and sometimes sells us yarn, is kept once in <a href="#/parties">Parties</a> with both roles. It shows on this list and on Suppliers, and its balance is one number: what they owe us minus what we owe them.')}
      ${TB.note('Rupee columns (this month, this year, they owe us, overdue) and the credit limit are seen only by the super admin and admins. A supervisor sees the same list with names, phones and open orders, so dispatch can still call the buyer.')}
      ${TB.note(`Question for Shrikant: should a credit limit stop a new invoice? ${cl.n} is at ${TB.cr(used)} of ${TB.cr(limit)}. Today the screen only warns. It could also block the invoice until you approve it on your phone.`)}
    </div>`;

    return P.mask(css + `<div class="stack by-page">
      ${kpis}
      ${listCard}
      ${profile}
      ${P.ownCard('sell')}
      ${notes}
    </div>`);
  },

  /* chips and search filter the rows and redo the footer totals */
  mount(el) {
    const rows = [...el.querySelectorAll('.by-tbl tbody tr[data-k]')];
    const q = el.querySelector('#by-q');
    if (!rows.length || !q) return;
    let kind = 'all';
    const set = (id, html) => { const n = el.querySelector('#' + id); if (n) n.innerHTML = html; };
    const apply = () => {
      const s = q.value.trim().toLowerCase();
      let n = 0, m = 0, y = 0, o = 0, d = 0;
      rows.forEach((r) => {
        const show = (kind === 'all' || r.dataset.k === kind) && (!s || r.dataset.q.includes(s));
        r.hidden = !show;
        if (show) { n++; m += +r.dataset.m; y += +r.dataset.y; o += +r.dataset.o; d += +r.dataset.d; }
      });
      set('by-shown', `Showing ${n} of ${rows.length}`);
      set('by-f-n', n === rows.length ? `All ${n} buyers` : `${n} of ${rows.length} buyers`);
      set('by-f-m', TB.cr(m)); set('by-f-y', TB.cr(y)); set('by-f-o', TB.inr(o)); set('by-f-d', d ? TB.cr(d) : '-');
      const e = el.querySelector('#by-empty'); if (e) e.hidden = n > 0;
    };
    el.querySelectorAll('.by-chips .chip').forEach((c) => c.addEventListener('click', () => { kind = c.dataset.k; apply(); }));
    q.addEventListener('input', apply);
  },
});
