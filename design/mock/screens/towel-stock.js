/* Towel stock: packed finished towels in the Unit 3 godown, by size, quality, design and colour, with bale locations. */
TB.screen({
  id: 'towel-stock',
  title: 'Towel stock',
  sub: 'Finished towels in the Unit 3 godown of Yemul Industries, in bales and loose on shelves · what is promised and what is free to sell · 26 Dec 2026, 10:30',
  actions: () => TB.btn('Stock list for buyers') + TB.btn('New dispatch', 'primary', '#/sales'),
  render({ db, params }) {
    const P = TB.purchase, money = P.money();
    const badge = (c) => [].concat(c.nb == null ? [] : c.nb).map((n) => ` <span class="nb" title="Item ${n} in the notebook">${n}</span>`).join('') + (c.add ? ' <span class="add" title="Not in the notebook. Proposed.">added</span>' : '');
    const tbl = (o) => o.cols.reduce((h, c) => (c.nb == null && !c.add ? h : h.replace(`>${TB.esc(c.t)}</th>`, `>${TB.esc(c.t)}${badge(c)}</th>`)), TB.table(o));
    const css = `<style>
      .ts-dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgba(0,0,0,.2); vertical-align: -2px; margin-right: 7px; flex: none; }
      html[data-theme="dark"] .ts-dot { border-color: var(--line-strong); }
      .ts-filters { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 8px 12px; align-items: center; padding: 12px 16px; border-bottom: 1px solid var(--line-2); }
      .ts-filters > span { font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); font-weight: 700; }
      .ts-filters > div { display: flex; gap: 6px; flex-wrap: wrap; }
      .ts-tbl tr.zero td { color: var(--muted); }
      .ts-gone td { color: var(--muted); background: repeating-linear-gradient(135deg, var(--surface) 0 8px, var(--surface-2) 8px 12px); }
      @media (max-width: 1024px) { .ts-filters > div { flex-wrap: nowrap; } }
      @media (max-width: 600px) { .ts-filters { padding: 10px 12px; gap: 6px 10px; } }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .ts-page .scroll-x > table { width: max-content; min-width: 100%; } }
    </style>`;
    const COL = { Navy: '#1f2a5a', White: '#ffffff', 'Sky blue': '#8cc4ea', 'Maroon / gold': 'linear-gradient(135deg, #7b1f2e 50%, #d4a63a 50%)', Teal: '#1f8a8a', 'Bottle green': '#1e5b3a', 'Red / white': 'linear-gradient(135deg, #c2362c 50%, #ffffff 50%)' };
    const FLAT = { Navy: '#1f2a5a', White: '#cfd3df', 'Sky blue': '#8cc4ea', 'Maroon / gold': '#7b1f2e', Teal: '#1f8a8a', 'Bottle green': '#1e5b3a', 'Red / white': '#c2362c' };
    const dot = (c) => `<span class="ts-dot" style="background:${COL[c] || '#ccc'}"></span>`;
    const cost = { 'BT-3060-450': 128, 'BT-2754-400': 94, 'JT-3060-500': 214, 'JT-3060-500P': 214, 'HT-1624-450': 41, 'FT-1212-400': 14, 'NP-1421-300': 21 };
    const perBale = { 'BT-3060-450': 200, 'BT-2754-400': 240, 'JT-3060-500': 150, 'JT-3060-500P': 160, 'HT-1624-450': 500, 'FT-1212-400': 1000, 'NP-1421-300': 1000 };
    const oldest = [11, 9, 4, 18, 7, 68, 6, 0, 12, 52];

    if (!P.show('c1')) { // finished stock sits with the company named in the settings (finAt)
      return P.mask(css + `<div class="stack">${P.none('finished towels of its own', 'Pieces are cut, stitched, checked and packed by Yemul Industries in Unit 3. What this company weaves is on <a href="#/rolls">Fabric rolls</a>, and the stock per colour is on <a href="#/stock-plan">Stock planning</a>.')}${P.storeOf('finAt')}${P.awayCard(['grey', 'towel'], 'Grey rolls and towels that move between our companies. Borrowed goods keep the lot code of the lender.')}</div>`);
    }
    /* loose pieces on the shelves, colour by colour: the same list as on Stock planning */
    let loose = []; try { loose = TB.stock.build().rows.filter((x) => !x.bale).map((x, i) => ({ sr: i + 1, sku: x.sku, name: x.name, size: x.size, quality: x.gsm, color: x.col, co: x.co, wt: x.wt, pcs: x.stock, reserved: x.res, free: x.stock - x.res, kg: (x.stock * x.wt) / 1000, val: x.stock * x.cost, old: x.age })); } catch (e) { /* stock plan not loaded: only the bales show */ }
    const rows = db.towelStock.map((r, i) => Object.assign({ sr: i + 1, free: r.pcs - r.reserved, kg: (r.pcs * r.wt) / 1000, val: r.pcs * cost[r.sku], bales: Math.ceil(r.pcs / perBale[r.sku]), old: oldest[i] }, r));
    const all = rows.concat(loose), S = (list, k) => list.reduce((s, r) => s + r[k], 0), pcs = S(rows, 'pcs'), kg = S(rows, 'kg'), lp = S(loose, 'pcs'), lk = S(loose, 'kg'), allP = pcs + lp, allKg = kg + lk, val = S(all, 'val'), lres = S(loose, 'reserved');
    const res = rows.reduce((s, r) => s + r.reserved, 0), slow = all.filter((r) => r.old > 45 && r.pcs);
    const slowPcs = slow.reduce((s, r) => s + r.pcs, 0);

    const kpis = `<div class="grid g6">
      ${TB.kpi({ label: 'Pieces in stock', value: TB.n(allP), unit: 'pcs', sub: `${TB.n(pcs)} in ${TB.n(rows.reduce((s, r) => s + r.bales, 0))} bales, ${TB.n(lp)} loose on shelves`, tone: 'brand' })}
      ${TB.kpi({ label: 'Weight', value: TB.n(Math.round(allKg)), unit: 'kg', sub: `bales ${TB.n(Math.round(kg))}, shelves ${TB.n(Math.round(lk))}` })}
      ${money ? TB.kpi({ label: 'Stock value', value: TB.cr(val), sub: 'at making cost, not sale price' }) : TB.kpi({ label: 'Returns area', value: '450', unit: 'pcs', sub: 'not in this stock', tone: 'warn' })}
      ${TB.kpi({ label: 'Reserved for orders', value: TB.n(res + lres), unit: 'pcs', sub: `${TB.pct(((res + lres) / allP) * 100, 0)} of stock · bales ${TB.n(res)}, shelves ${TB.n(lres)}`, tone: 'warn' })}
      ${TB.kpi({ label: 'Free to sell', value: TB.n(allP - res - lres), unit: 'pcs', sub: 'ready for new buyers', tone: 'ok' })}
      ${TB.kpi({ label: 'Slow moving', value: TB.n(slowPcs), unit: 'pcs', sub: 'oldest piece is over 45 days · ' + slow.length + ' items', tone: 'bad' })}
    </div>`;

    const chips = (list, on) => `<div class="chips" data-single="1">${list.map((t) => `<button type="button" class="chip${t === on ? ' on' : ''}">${t}</button>`).join('')}</div>`;
    const colours = [...new Set(db.towelStock.map((r) => r.color))];
    const grams = TB.wtMode() === 'g'; /* the Weight column already names the towel, so Quality is left out */
    const filters = `<div class="ts-filters">
        <span>Size</span>${chips(['All sizes', '30 × 60', '27 × 54', '16 × 24', '12 × 12', '14 × 21'], 'All sizes')}
        ${grams ? `<span>Weight</span>${chips(['All'].concat([...new Set(db.towelStock.map((r) => r.wt))].sort((a, b) => a - b).map((w) => w + ' g')), 'All')}` : `<span>Quality</span>${chips(['All', '300 GSM', '400 GSM', '450 GSM', '500 GSM'], 'All')}`}
        <span>Design</span>${chips(['All designs', 'Plain dobby', 'Dobby border', 'Peacock', 'Paisley', 'Checks'], 'All designs')}
        <span>Colour</span><div class="chips" data-single="1"><button type="button" class="chip on">All colours</button>${colours.map((c) => `<button type="button" class="chip">${dot(c)}${c}</button>`).join('')}</div>
      </div>`;
    let table = tbl({ cols: [
      { k: 'sr', t: 'Sr.', nb: 1, num: true },
      { k: 'size', t: 'Size', nb: 2, nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub mono">${r.sku}</span>` },
      ...(grams ? [] : [{ k: 'quality', t: 'Quality', nb: 3, nowrap: true }]),
      { k: 'design', t: 'Design name', nb: 4, nowrap: true },
      { k: 'wt', t: 'Weight', nb: 5, num: true, nowrap: true, f: (v) => `${v} g<span class="sub">a piece</span>` },
      { k: 'color', t: 'Colour', nb: 6, nowrap: true, f: (v) => dot(v) + v },
      { k: 'pcs', t: 'Pieces', num: true, f: (v, r) => `<b>${TB.n(v)}</b><span class="sub">${r.bales} bales</span>` },
      { k: 'reserved', t: 'Reserved', num: true, f: (v) => (v ? TB.n(v) : '<span class="muted">-</span>') },
      { k: 'free', t: 'Free to sell', w: '170px', f: (v, r) => (r.pcs ? TB.meter((v / r.pcs) * 100, { tone: v === 0 ? 'bad' : 'ok', label: TB.n(v) }) : TB.pill('Out of stock', 'bad')) },
      { k: 'kg', t: 'Total kg', num: true, f: (v) => TB.n(Math.round(v)) },
      { k: 'old', t: 'Oldest bale', f: (v, r) => (!r.pcs ? '' : v > 45 ? TB.pill(v + ' days · slow', 'bad') : `<span class="sm">${v} days</span>`) },
    ], rows, foot: { sr: '', size: 'Total', pcs: TB.n(pcs), reserved: TB.n(res), free: TB.n(pcs - res), kg: TB.n(Math.round(kg)) } });
    table = table.replace(/<tr>(?=<td class="num">8<\/td>)/, '<tr class="zero">');
    const baleStock = TB.card({ title: 'Towels in bales', sub: 'One line per size, quality, design and colour', flush: true, cls: 'ts-tbl',
      right: '<input type="search" placeholder="Search design or code" aria-label="Search towel stock" style="height:32px;border:1px solid var(--line);border-radius:7px;padding:0 10px;width:200px;max-width:100%;background:var(--field)">',
      body: filters + table });

    const looseStock = TB.card({ title: 'Loose on shelves', sub: 'Folded pieces, colour by colour, not packed yet. The same list as on Stock planning', flush: true, cls: 'ts-tbl', right: TB.btn('Stock planning', 'sm', '#/stock-plan'),
      body: TB.table({ cols: [
        { k: 'sr', t: 'Sr.', num: true }, { k: 'size', t: 'Size', nowrap: true, f: (v, r) => `<b>${v} in</b><span class="sub mono">${r.sku}</span>` }, { k: 'name', t: 'Towel', f: (v, r) => `${v}<span class="sub">${r.quality}</span>` },
        { k: 'color', t: 'Colour', nowrap: true, f: (v) => (TB.stock.dot ? TB.stock.dot(v) + ' ' : '') + v }, { k: 'co', t: 'Woven mostly by', nowrap: true, f: (v) => TB.coTag(v) },
        { k: 'pcs', t: 'Pieces', num: true, f: (v) => `<b>${TB.n(v)}</b>` }, { k: 'reserved', t: 'Reserved', num: true, f: (v) => (v ? TB.n(v) : '<span class="muted">-</span>') }, { k: 'free', t: 'Free to sell', num: true, f: (v) => TB.n(v) },
        { k: 'kg', t: 'Total kg', num: true, f: (v) => TB.n(Math.round(v)) }, { k: 'old', t: 'Oldest piece', f: (v) => (v > 45 ? TB.pill(v + ' days · slow', 'bad') : `<span class="sm">${v} days</span>`) },
      ], rows: loose, foot: { sr: '', size: 'Total', pcs: TB.n(lp), reserved: TB.n(lres), free: TB.n(lp - lres), kg: TB.n(Math.round(lk)) } }) });
    const away = P.awayCard(['grey', 'towel'], 'Grey rolls and towels. Not part of the stock above. Borrowed goods keep the lot code of the lender.');
    const stockCard = TB.tabs([{ k: 'bale', t: 'In bales', cnt: rows.length, html: baleStock }, { k: 'loose', t: 'Loose on shelves', cnt: loose.length, html: looseStock }].concat(away ? [{ k: 'own', t: 'With own company', cnt: P.away(['grey', 'towel']).length, html: away }] : []), ['loose', 'own'].includes((params || {}).tab) ? params.tab : 'bale');

    /* charts */
    const bySize = {};
    all.forEach((r) => { const k = r.size.replace(' in', ''); bySize[k] = bySize[k] || { p: 0, kg: 0 }; bySize[k].p += r.pcs; bySize[k].kg += r.kg; });
    const sizeCard = TB.card({ title: 'Stock by size', sub: 'Pieces in bales and on shelves, with weight',
      body: TB.hbars(Object.keys(bySize).map((k) => ({ t: k + ' in', v: bySize[k].p, sub: TB.n(Math.round(bySize[k].kg)) + ' kg', c: '#5a657f' })), { fmt: (v) => TB.n(v) + ' pcs' })
        + `<p class="sm muted" style="margin-top:10px">Bath towels 30 × 60 are ${TB.pct(((bySize['30 × 60'] || { kg: 0 }).kg / allKg) * 100, 0)} of the weight. Hand and face towels are ${TB.pct((((bySize['16 × 24'] || { p: 0 }).p + (bySize['12 × 12'] || { p: 0 }).p) / allP) * 100, 0)} of the pieces.</p>` });
    const byCol = {};
    all.forEach((r) => { byCol[r.color] = (byCol[r.color] || 0) + r.kg; });
    const colS = Object.keys(byCol).filter((k) => byCol[k] > 0).sort((a, b) => byCol[b] - byCol[a]), few = colS.slice(0, 9), rest = colS.slice(9), flat = (k) => FLAT[k] || ((TB.stock && TB.stock.COL[k]) || ['#9aa1bd'])[0];
    const colCard = TB.card({ title: 'Stock by colour', sub: 'Share of weight',
      body: TB.donut(few.map((k) => ({ t: k, v: Math.round(byCol[k]), c: flat(k) })).concat(rest.length ? [{ t: `${rest.length} other colours`, v: Math.round(rest.reduce((t, k) => t + byCol[k], 0)), c: '#9aa1bd' }] : []), { center: TB.n(Math.round(allKg / 1000), 0) + 't', centerSub: 'in stock', label: 'Towel stock by colour', fmt: (v) => TB.n(v) + ' kg' })
        + `<p class="sm muted" style="margin-top:10px">Bottle green hand towels are at zero; ${TB.tag('D-NOV26-011')} with 2,760 pieces is still at the dye house.</p>` });

    /* bale list */
    const bales = [
      { code: 'P-DEC26-0962', d: '25 Dec 2026', item: 'Bath towel 30 × 60 · 450 GSM', c: 'White', pcs: 200, kg: 104, rack: 'A-07', st: ['Reserved SO-0418', 'warn'], by: 'Yusuf Patel' },
      { code: 'P-DEC26-0958', d: '25 Dec 2026', item: 'Bath towel 30 × 60 · 450 GSM', c: 'Navy', pcs: 200, kg: 104, rack: 'A-03', st: ['Free', 'ok'], by: 'Yusuf Patel' },
      { code: 'P-DEC26-0930', d: '24 Dec 2026', item: 'Hand towel 16 × 24 · 450 GSM', c: 'White', pcs: 500, kg: 56, rack: 'C-02', st: ['Reserved SO-0421', 'warn'], by: 'Yusuf Patel' },
      { code: 'P-DEC26-0885', d: '23 Dec 2026', item: 'Face towel 12 × 12 · 400 GSM', c: 'White', pcs: 1000, kg: 37, rack: 'D-01', st: ['Free', 'ok'], by: 'Yusuf Patel' },
      { code: 'P-DEC26-0838', d: '22 Dec 2026', item: 'Bath towel 27 × 54 · 400 GSM', c: 'White', pcs: 240, kg: 90, rack: 'B-04', st: ['Free', 'ok'], by: 'Yusuf Patel' },
      { code: 'P-DEC26-0716', d: '19 Dec 2026', item: 'Jacquard bath towel · Peacock', c: 'Maroon / gold', pcs: 150, kg: 87, rack: 'E-01', st: ['Reserved SO-0423', 'warn'], by: 'Yusuf Patel' },
      { code: 'P-NOV26-0347', d: '4 Nov 2026', item: 'Napkin 14 × 21 · Checks', c: 'Red / white', pcs: 1000, kg: 57, rack: 'F-06', st: ['Slow · 52 days', 'bad'], by: 'Yusuf Patel' },
      { code: 'P-OCT26-0512', d: '19 Oct 2026', item: 'Jacquard bath towel · Paisley', c: 'Teal', pcs: 160, kg: 92.8, rack: 'E-05', st: ['Slow · 68 days', 'bad'], by: 'Yusuf Patel' },
      { code: 'P-DEC26-0231', d: '6 Dec 2026', item: 'Bath towel 30 × 60 · 450 GSM', c: 'Navy', pcs: 200, kg: 104, rack: 'was A-02', st: ['Dispatched · INV-1182', ''], by: 'Yusuf Patel', from: '180 from R-NOV26-142 · 20 from R-NOV26-139', gone: true },
    ];
    let baleTable = TB.table({ dense: true, cols: [
      { k: 'code', t: 'Bale', f: (v) => TB.tag(v) },
      { k: 'd', t: 'Packed', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.by}</span>` },
      { k: 'item', t: 'What is inside', f: (v, r) => `${v}${r.from ? `<span class="sub">${r.from}</span>` : ''}` },
      { k: 'c', t: 'Colour', nowrap: true, f: (v) => dot(v) + v },
      { k: 'pcs', t: 'Pieces', num: true, f: (v) => TB.n(v) },
      { k: 'kg', t: 'Kg', num: true, f: (v) => TB.n(v, v % 1 ? 1 : 0) },
      { k: 'rack', t: 'Rack', nowrap: true, f: (v) => `<span class="mono b">${v}</span>` },
      { k: 'st', t: 'Status', f: (v, r) => TB.pill(v[0], v[1]) + (r.gone ? '<span class="sub">8 Dec 2026 · Coastal Linen Traders</span>' : '') },
    ], rows: bales });
    baleTable = baleTable.replace(/<tr>(?=<td class=""><a class="tag" href="#\/trace\?code=P-DEC26-0231")/, '<tr class="ts-gone">');
    const baleCard = TB.card({ title: 'Bales and where they sit', sub: 'Scan the bale tag at loading to move it out of stock', flush: true,
      right: `<div class="seg" data-single="1"><button class="on">Recent and slow</button><button>All ${TB.n(rows.reduce((s, r) => s + r.bales, 0))} bales</button></div>`,
      body: baleTable });

    /* goods that came back from buyers: kept apart until the credit note is approved */
    const back = P.cases('sell').filter((c) => c.open && c.out), sumO = (k) => back.reduce((s, c) => s + c.out[k], 0), came = sumO('firsts') + sumO('rework') + sumO('seconds') + sumO('scrap');
    const returnsCard = TB.card({ title: 'Returns area', sub: `${TB.n(came)} pieces that came back · not in the ${TB.n(allP)} finished pieces above`, right: TB.btn('Goods came back', 'sm', '#/buyer-returns?tab=inspect'),
      body: `<div class="pu-out">${[['Good, can go back to stock', 'firsts', 'ok'], ['Rework', 'rework', 'info'], ['Seconds', 'seconds', 'warn'], ['Scrap', 'scrap', 'bad']].map(([t, k, c]) => `<div class="${c}"><b>${TB.n(sumO(k))}</b><span>${t}</span></div>`).join('')}</div>
        <dl class="pu-chg" style="margin-top:14px">${back.map((c) => `<dt>${P.link(c.id)}</dt><dd>${c.item}, ${TB.n(c.sum[2][1])} pcs from ${c.party}. ${c.out.how}: ${c.out.rework}. ${P.statePill(P.note(c.note).state)}</dd>`).join('')}<dt>${P.link('RB-DEC26-03')}</dt><dd>Bath towel 27 × 54 · White, 240 pcs. Wet bale, expected 29 Dec. Not counted here yet.</dd></dl>
        <p class="sm muted" style="margin-top:8px">They move to finished stock, stitching, dyeing, seconds or scrap when the credit note is approved.</p>` });

    return P.mask(css + `<div class="stack ts-page">
      ${kpis}
      ${stockCard}
      ${returnsCard}
      ${TB.note('The six notebook columns (Sr. no., size, quality, design name, weight, colour) are kept in the same order. Pieces, reserved, free and kg are added because they answer "can I promise this buyer 3,000 pieces today?". Weight here is the weight of one piece.')}
      <div class="grid g2">${sizeCard}${colCard}</div>
      ${baleCard}
      ${TB.note(`${TB.tag('P-DEC26-0231')} left on invoice INV-1182 on 8 Dec, so it shows greyed with the invoice and its rolls. Should "reserved" lock bales to an order (they cannot be picked for anyone else), or only show the number?`)}
    </div>`);
  },
});
