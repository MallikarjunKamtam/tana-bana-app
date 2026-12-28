/* Products and designs: what we make, the recipe of one product, the design gallery and the size by colour range. */
TB.screen({
  id: 'products',
  title: 'Products and designs',
  sub: 'Every towel we make: size, quality, design, weight, loom, the yarn it needs and the standard rates · setup for super admin and admin',
  actions: () => TB.btn('Add design') + TB.btn('Add product', 'primary'),
  render({ db }) {
    const css = `<style>
      .pd-dot { display: inline-block; width: 11px; height: 11px; border-radius: 50%; border: 1px solid rgba(0,0,0,.2); vertical-align: -1px; }
      html[data-theme="dark"] .pd-dot { border-color: var(--line-strong); }
      .pd-cols { display: flex; gap: 4px; align-items: center; flex-wrap: wrap; }
      .pd-route { display: flex; flex-wrap: wrap; gap: 6px 4px; align-items: center; }
      .pd-route .stage { position: relative; }
      .pd-route i { width: 0; height: 0; border-left: 5px solid var(--line-strong); border-top: 4px solid transparent; border-bottom: 4px solid transparent; }
      .pd-sec { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin: 16px 0 8px; padding-top: 12px; border-top: 1px dashed var(--line); }
      .pd-sec:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
      .pd-rates { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 20px; font-size: 13px; }
      .pd-rates div { display: flex; justify-content: space-between; gap: 10px; border-bottom: 1px solid var(--line-2); padding-bottom: 4px; }
      .pd-rates span { color: var(--muted); } .pd-rates b { font-variant-numeric: tabular-nums; white-space: nowrap; }
      .pd-gal { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(196px, 100%), 1fr)); gap: 14px; }
      .pd-card { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; background: var(--surface); display: flex; flex-direction: column; }
      .pd-card svg { width: 100%; height: auto; border-bottom: 1px solid var(--line-2); }
      .pd-card .pd-b { padding: 9px 11px 11px; display: flex; flex-direction: column; gap: 3px; font-size: 12px; }
      .pd-card .pd-b strong { font-size: 13.5px; color: var(--head); }
      .pd-card .pd-b span { color: var(--muted); }
      .pd-card .pd-b .pd-own { color: var(--st-tfo-fg); }
      .pd-card.own { border-color: color-mix(in srgb, var(--st-tfo) 55%, var(--surface)); box-shadow: 0 0 0 2px var(--st-tfo-bg); }
      .pd-own { display: inline-flex; align-items: center; gap: 5px; margin-top: 4px; padding: 2px 7px; border-radius: 5px; background: var(--st-tfo-bg); color: var(--st-tfo-fg); font-weight: 700; font-size: 11.5px; }
      .pd-own::before { content: ""; width: 8px; height: 7px; border-radius: 1.5px; background: currentColor; box-shadow: 0 -4px 0 -1px transparent; }
      .pd-mx td, .pd-mx th { text-align: center !important; }
      .pd-mx td:first-child, .pd-mx th:first-child { text-align: left !important; }
      .pd-cell { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; font-size: 12px; }
      .pd-cell small { color: var(--muted); font-size: 11px; }
      .pd-wt { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 20px; padding: 12px 16px; }
      .pd-wt > div:first-child { flex: 1 1 300px; min-width: 0; } .pd-wt p { margin: 2px 0 0; } .pd-wt > div:first-child b, .pd-wt-ro b { color: var(--head); }
      .pd-wt .seg button { min-height: 36px; padding: 5px 14px; } .pd-wt-ro { display: flex; flex-direction: column; gap: 2px; }
      @media (max-width: 600px) {
        .pd-rates { grid-template-columns: minmax(0, 1fr); }
        .pd-gal { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; }
      }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .pd-page .scroll-x > table { width: max-content; min-width: 100%; } .grid.pd-pair { grid-template-columns: minmax(0, 1fr); } }
    </style>`;
    const COL = { White: '#ffffff', Navy: '#1f2a5a', 'Sky blue': '#8cc4ea', 'Bottle green': '#1e5b3a', 'Maroon / gold': 'linear-gradient(135deg, #7b1f2e 50%, #d4a63a 50%)', Teal: '#1f8a8a', 'Red / white': 'linear-gradient(135deg, #c2362c 50%, #ffffff 50%)', 'Blue / white': 'linear-gradient(135deg, #2c3fa8 50%, #ffffff 50%)', 'Navy / silver': 'linear-gradient(135deg, #1f2a5a 50%, #c9ccd6 50%)', 'Ivory / rose': 'linear-gradient(135deg, #f6efe2 50%, #c9607a 50%)' };
    const dot = (c) => `<span class="pd-dot" style="background:${COL[c] || '#ccc'}" title="${c}"></span>`;
    const made = { 'BT-3060-450': ['White', 'Navy', 'Sky blue'], 'BT-2754-400': ['White', 'Navy'], 'JT-3060-500': ['Maroon / gold', 'Navy / silver'], 'JT-3060-500P': ['Teal', 'Maroon / gold'], 'HT-1624-450': ['White', 'Bottle green', 'Navy'], 'FT-1212-400': ['White'], 'NP-1421-300': ['Red / white', 'Blue / white'], 'KHT-LOTUS': ['Ivory / rose'] };

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Products', value: db.products.length, sub: '1 made only for a party', tone: 'brand' })}
      ${TB.kpi({ label: 'Designs', value: '9', sub: '3 owned by parties, locked to them' })}
      ${TB.kpi({ label: 'Size and colour variations', value: '15', sub: '9 in stock today' })}
      ${TB.kpi({ label: 'Recipes complete', value: '7', unit: 'of 8', sub: 'napkin 14 × 21 has no yarn recipe yet', tone: 'warn' })}
    </div>`;

    /* the one place where the towel weight setting is changed, see assets/weight.js */
    const grams = TB.wtMode() === 'g', wtOpts = [['gsm', 'GSM'], ['g', 'Grams per piece']];
    const wtCard = `<section class="card pd-wt" aria-labelledby="pd-wt-t"><div><b id="pd-wt-t">Show towel weight as</b><p class="sm muted">One setting for all companies. Changes product names on every screen, tag and report. Recipes and spec checks always show both.</p></div>
      ${TB.canSetWt() ? `<div class="seg" role="group" aria-labelledby="pd-wt-t">${wtOpts.map(([k, t]) => `<button type="button" data-setwt="${k}" class="${(k === 'g') === grams ? 'on' : ''}" aria-pressed="${(k === 'g') === grams}">${t}</button>`).join('')}</div>`
        : `<div class="pd-wt-ro"><b>${wtOpts[grams ? 1 : 0][1]}</b><span class="sm muted">Only an admin or the super admin can change this.</span></div>`}</section>`;

    /* product table */
    const prodCard = TB.card({ title: 'Products', sub: 'One line per size, quality and design. Colours are variations of the same product.', flush: true,
      right: '<div class="seg" data-single="1"><button class="on">All</button><button>Dobby rapier</button><button>Jacquard</button><button>Party designs</button></div>',
      body: (() => {
        let h = TB.table({ cols: [
          { k: 'sku', t: 'Code', nowrap: true, f: (v) => `<span class="mono b">${v}</span>` },
          { k: 'name', t: 'Product', nowrap: true },
          { k: 'size', t: 'Size', nowrap: true },
          ...(grams ? [] : [{ k: 'quality', t: 'Quality', nowrap: true }]),
          { k: 'design', t: 'Design', f: (v, r) => (r.sku === 'KHT-LOTUS' ? `Lotus<span class="sub">Kaveri only</span>` : v) },
          { k: 'wt', t: 'Weight a piece', num: true, nowrap: true, f: (v, r) => `${v} g${grams ? `<span class="sub wt-keep">${r.quality}</span>` : ''}` },
          { k: 'y', t: 'Yarn a piece', num: true, f: (v, r) => { const y = TB.calc.perTowel(r.sku); return y ? `${TB.n(y.total)} g` : '<span class="muted">-</span>'; } },
          { k: 'tol', t: 'Weight allowed', num: true, nowrap: true, f: (v, r) => { const t = TB.ls.tol(r.sku); return `± ${t.wt}%<span class="sub">${TB.n(r.wt * (1 - t.wt / 100))} to ${TB.n(r.wt * (1 + t.wt / 100))} g</span>`; } },
          { k: 'loom', t: 'Loom types', nowrap: true, f: (v, r) => TB.ls.CAN[r.sku].map((k) => db.loomTypes[k]).join('<br>') },
          { k: 'cols', t: 'Colours made', f: (v, r) => `<span class="pd-cols">${made[r.sku].map(dot).join('')}<span class="sm muted">&nbsp;${made[r.sku].length}</span></span>` },
          { k: 'rec', t: 'Recipe', f: (v, r) => (r.sku === 'NP-1421-300' ? TB.pill('Missing', 'bad') : TB.pill('Complete', 'ok')) },
        ], rows: db.products });
        return h.replace(/<tr>(?=<td class=" nowrap"><span class="mono b">BT-3060-450)/, '<tr style="background:var(--brand-soft)">');
      })() });

    /* recipe of one product */
    const p = db.products[0];
    const tol = TB.ls.tol(p.sku), C = TB.calc, L = TB.STANDARDS.loss, R = C.recipe(p.sku, { type: p.loom }), jpR = C.recipe(p.sku, { type: 'JP' }), SL = TB.STANDARDS.loom, per = C.perTowel(p.sku), g1 = (x) => TB.n(x * 1000, 1);
    /* formula 19 by yarn, whole grams that add up to the standard in the monthly report */
    const pileG = Math.round(per.pile), groundG = Math.round(per.ground), yarnG = Math.round(per.total);
    const yarn = [{ t: 'Pile 2/20s, twisted', v: pileG, c: '#7a5fd0', from: '20s carded via TFO, 14 TPI' }, { t: 'Ground 2/20s, twisted', v: groundG, c: '#3f78d8', from: '20s carded via TFO, 14 TPI' }, { t: 'Weft 10s OE', v: yarnG - pileG - groundG, c: '#b88a2a', from: 'Krishna Valley Yarns' }];
    const shiftM = C.shiftMetres(p.sku, p.loom), shiftPcs = C.rollPieces(shiftM, R.lenM, R.hemM, R.across), jpM = C.shiftMetres(p.sku, 'JP');
    const kv = (a) => `<div class="pd-rates">${a.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
    const yTot = yarn.reduce((s, y) => s + y.v, 0);
    const route = ['yarn', 'tfo', 'warp', 'weave', 'roll', 'dye', 'cut', 'stitch', 'check', 'pack', 'sale'];
    const recipe = TB.card({ title: `Recipe · bath towel 30 × 60, 450 GSM`, cls: 'wt-keep', sub: `<span class="mono">${p.sku}</span> · plain dobby · ${p.wt} g finished`, right: TB.btn('Edit recipe', 'sm'),
      body: `<div class="pd-sec">Yarn needed for one piece</div>
        ${TB.stack100(yarn.map((y) => ({ t: y.t, v: y.v, c: y.c })))}
        <div style="margin-top:10px">${TB.hbars(yarn.map((y) => ({ t: `${y.t}<br><span class="muted" style="font-size:11.5px">${y.from}</span>`, v: y.v, c: y.c })), { fmt: (v) => v + ' g', max: 320 })}</div>
        <p class="sm" style="margin-top:8px"><b>${yTot} g of yarn</b> <span class="muted">for a ${p.wt} g towel: ${yTot - p.wt} g goes in TFO, warping and loom waste, cutting, stitching and seconds (${TB.pct(((yTot - p.wt) / yTot) * 100)}). For 1,000 pieces: ${TB.n((yTot * 1000) / 1000)} kg.</span></p>
        ${C.line(19, `${TB.n(per.gPc, 1)} g a grey piece, then the standard losses below. Weft skips TFO and warping`)}
        <div class="pd-sec">Fabric recipe, one towel width</div>
        ${kv([['Reed width', R.reed + ' in'], ['Picks per inch', R.ppi], ['Ground ends', `${R.groundEnds} of ${R.groundT}`], ['Pile ends', `${R.pileEnds} of ${R.pileT}`], ['Weft', R.weftT], ['Pile ratio', R.ratio + ' m per m'], ['Crimp', R.crimp + '%'], ['Hem and cutting gap', R.hem + ' cm'], ['Towels across the loom', R.across + ' on both loom types'], ['GSM', R.gsm]])}
        <div class="pd-sec">Tolerance on the loom</div>
        ${kv([['Piece weight', `± ${tol.wt}% · ${TB.n(p.wt * (1 - tol.wt / 100))} to ${TB.n(p.wt * (1 + tol.wt / 100))} g`], ['GSM', `± ${tol.gsm}% · ${TB.n(R.gsm * (1 - tol.gsm / 100))} to ${TB.n(R.gsm * (1 + tol.gsm / 100))}`], ['Length on the loom', `${TB.n(R.pieceM * 100, 1)} ± ${tol.len} cm`], ['Width', `${TB.n(R.widM * 100, 1)} ± ${tol.wid} cm`], ['Picks per inch', `${R.ppi} ± ${tol.ppi}`], ['Pile height', `about ${TB.n(TB.ls.pileMm(R.ratio, R.ppi), 1)} mm`]])}
        <p class="sm muted" style="margin-top:6px"><a href="#/loom-spec">Loom spec control</a> checks every loom against these numbers.</p>
        <div class="pd-sec">Weight check</div>
        <div class="row" style="gap:6px 8px">${C.chip(R.gLabel, p.wt, 'g', TB.STANDARDS.tol.weight, { e: 'By GSM', a: 'product list' })}${C.chip(R.gsm, R.gsmCalc, 'GSM', TB.STANDARDS.tol.gsm, { e: 'Label', a: 'by recipe' })}</div>
        ${C.line(14, `${R.gsm} × ${TB.n(R.lenM, 3)} × ${TB.n(R.widM, 3)} m = ${TB.n(R.gLabel)} g. The list says ${p.wt} g, the ${TB.n(R.gLabel - p.wt)} g between them is rounding`)}
        ${C.how([[7, `${R.groundEnds} × 1 m × 1.08 ÷ (1,693.6 × 10) = ${g1(R.kgm.ground)} g`], [8, `${R.pileEnds} × 1 m × ${R.ratio} ÷ (1,693.6 × 10) = ${g1(R.kgm.pile)} g. Check the pile ratio on a measured sample`], [9, `${R.ppi} × ${R.reed} × 1 m ÷ (1,693.6 × 10) = ${g1(R.kgm.weft)} g`], [10, `${TB.n(R.kgm.total, 3)} kg a metre × 1,000 ÷ ${TB.n(R.widM, 3)} m = ${TB.n(R.gsmCalc)} GSM`]])}
        <div class="pd-sec">Standard loss per step</div>
        ${kv(Object.keys(L).filter((k) => C.has(L[k].proc)).map((k) => [L[k].t, `${TB.n(L[k].std, 1)}% · limit ${TB.n(L[k].limit, 1)}%`]))}
        <div class="pd-sec">Process route</div>
        <div class="pd-route">${route.map((k) => TB.stage(k)).join('<i aria-hidden="true"></i>')}</div>
        <p class="sm muted" style="margin-top:6px">One piece every 1.54 m, so 184 pieces in a 284 m roll. On a jacquard powerloom such a roll takes about 9 shifts, on a dobby rapier about 5.</p>
        <p class="sm" style="margin-top:4px"><span class="muted">Looms that can weave it:</span> ${TB.loom([1, 40])} ${TB.loom([41, 48])} <span class="muted">· jacquard powerloom and dobby rapier</span></p>
        ${!TB.ls.money() ? '' : `<div class="pd-sec">Standard rates</div>
        <div class="pd-rates">
          <div><span>TFO twisting</span><b>₹14.00 per kg</b></div><div><span>Warping</span><b>₹0.35 per m</b></div>
          <div><span>Weaver, dobby rapier</span><b>${TB.inr(TB.ls.rate(41, 2), 2)} per m</b></div><div><span>Weaver, powerloom</span><b>${TB.inr(TB.ls.rate(27, 2), 2)} per m</b></div><div><span>Dyeing, dark shade</span><b>₹62 per kg</b></div>
          <div><span>Cutting</span><b>₹0.40 per pc</b></div><div><span>Stitching and cleaning</span><b>₹1.80 per pc</b></div>
          <div><span>Checking and folding</span><b>₹0.35 per pc</b></div><div><span>Packing</span><b>₹6.00 per bale</b></div>
        </div>`}
        <div class="pd-sec">Targets</div>
        <div class="pd-rates">
          <div><span>Seconds limit</span><b>2%</b></div><div><span>Loom efficiency</span><b>85%</b></div>
          <div><span>Dobby rapier, a shift</span><b>${TB.n(shiftM)} m · ${shiftPcs} pcs</b></div><div><span>Powerloom, a shift</span><b>${TB.n(jpM)} m · ${C.rollPieces(jpM, R.lenM, R.hemM, jpR.across)} pcs</b></div><div><span>Stitching a day</span><b>215 pcs a machine</b></div>
          <div><span>TFO weight loss</span><b>up to ${TB.n(C.limit('tfo'), 1)}%</b></div><div><span>Dyeing weight loss</span><b>up to ${TB.n(C.limit('dye'), 1)}%</b></div>
        </div>
        ${C.line(12, `${TB.STANDARDS.loom[p.loom].rpm} RPM × 60 × ${C.hTxt(C.shiftHours(SL[p.loom].unit))} h × 85% ÷ (${R.ppi} picks × 39.37) = ${TB.n(shiftM, 1)} m a loom`)}` });

    /* towels side by side: standard per product and loom type, with the fit check */
    const acRows = db.products.flatMap((pr) => TB.ls.CAN[pr.sku].map((k) => ({ pr, k, v: C.acrossFor(pr.sku, k), wid: Number(pr.size.split(' × ')[0]) * 2.54 })));
    const fitCell = (r, v) => { const f = C.loomFit(r.wid, v, r.k); return `<b class="${f.ok ? 'good' : 'badc'}">${TB.n(f.need)} of ${f.space} cm</b><span class="sub">${f.ok ? 'fits, the most is ' + f.max : 'does not fit, the most is ' + f.max}</span>`; };
    this._fit = (i, v) => fitCell(acRows[i], v);
    const can = TB.ls.money();
    const acCard = TB.card({ title: 'Towels side by side on the loom', sub: `Needed width = (finished width + ${TB.STANDARDS.shrink}% shrinkage + ${TB.STANDARDS.selv} cm selvedge) × towels across`, flush: true,
      body: TB.table({ dense: true, cols: [
        { k: 'pr', t: 'Product', nowrap: true, f: (v) => `<b>${v.name.replace('Jacquard bath', 'Jacquard').replace('Party design', 'Party')} ${v.size.replace(' in', '')}</b><span class="sub">${v.quality} · ${TB.esc(v.design.split(' (')[0])}</span>` }, { k: 'k', t: 'Loom type', nowrap: true, f: (v) => db.loomTypes[v] },
        { k: 'v', t: 'Across', f: (v, r) => (can ? `<span class="ls-st" data-ac="${acRows.indexOf(r)}"><button type="button" aria-label="One less">−</button><b>${v}</b><button type="button" aria-label="One more">+</button></span>` : `<b>${v}</b>`) }, { k: 'wid', t: 'Width needed', nowrap: true, f: (v, r) => `<span data-fit="${acRows.indexOf(r)}">${fitCell(r, r.v)}</span>` },
      ], rows: acRows }) + `<p class="sm muted" style="padding:10px 16px;margin:0" data-acsay aria-live="polite">Mostly 1. Hand and face towels run 2 across on the dobby rapier: ${TB.loom(47)} ${TB.loom(48)}. A new standard counts from the next beam. A running loom changes only with a <a href="#/loom-spec?tab=orders&loom=47">change order</a>.</p>` });

    /* size by colour matrix, from towel stock */
    const sizes = ['30 × 60 in', '27 × 54 in', '16 × 24 in', '12 × 12 in', '14 × 21 in'];
    const colours = ['White', 'Navy', 'Sky blue', 'Bottle green', 'Maroon / gold', 'Teal', 'Red / white'];
    const short = ['White', 'Navy', 'Sky blue', 'Green', 'Maroon', 'Teal', 'Red'];
    const madeBy = {}; db.products.forEach((pr) => { if (pr.sku !== 'KHT-LOTUS') made[pr.sku].forEach((c) => { madeBy[pr.size + '|' + c] = true; }); });
    const stock = {}; db.towelStock.forEach((r) => { const k = r.size + '|' + r.color; stock[k] = (stock[k] || 0) + r.pcs; });
    const cell = (s, c) => { const k = s + '|' + c; if (stock[k] > 0) return `<span class="pd-cell">${dot(c)}<b>${TB.n(stock[k])}</b></span>`; if (stock[k] === 0 || madeBy[k]) return `<span class="pd-cell">${dot(c)}<small>0 now</small></span>`; return '<span class="muted">-</span>'; };
    const mxRows = sizes.map((s) => { const o = { s: `<b>${s}</b>` }; colours.forEach((c, i) => { o['c' + i] = cell(s, c); }); return o; });
    const matrix = TB.card({ title: 'Sizes by colour', sub: 'Pieces in stock now · "0 now" = in the range but sold out', flush: true, cls: 'pd-mx',
      body: TB.table({ dense: true, cols: [{ k: 's', t: 'Size', nowrap: true }].concat(colours.map((c, i) => ({ k: 'c' + i, t: short[i] }))), rows: mxRows })
        + `<p class="sm muted" style="padding:10px 16px">Jacquard colours (navy / silver Peacock, maroon / gold Paisley) and the blue napkin are in the range but not shown in this view.</p>` });

    /* design gallery: each design drawn as a small SVG pattern */
    const sv = (id, inner, bg) => `<svg viewBox="0 0 200 110" role="img" aria-label="${id} pattern"><defs>${inner.defs || ''}</defs><rect width="200" height="110" fill="${bg}"/>${inner.body}</svg>`;
    const terry = (id, c1, c2) => `<pattern id="pd-${id}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${c1}"/><circle cx="3" cy="3" r="1.6" fill="${c2}"/></pattern>`;
    const designs = [
      { n: 'Plain dobby', s: 'Powerloom and dobby rapier · bath, face', used: '3 products', svg: sv('plain', { defs: terry('pl', '#f4f4f0', '#dedfe6'), body: '<rect width="200" height="110" fill="url(#pd-pl)"/><rect y="84" width="200" height="12" fill="#c9ccd6"/><rect y="88" width="200" height="2" fill="#f4f4f0"/>' }, '#fff') },
      { n: 'Dobby border', s: 'Powerloom and dobby rapier · hand towel', used: '1 product', svg: sv('border', { defs: terry('db', '#f4f4f0', '#dedfe6'), body: '<rect width="200" height="110" fill="url(#pd-db)"/><rect y="76" width="200" height="22" fill="#1e5b3a"/><path d="M0 87 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8" fill="none" stroke="#f4f4f0" stroke-width="2"/>' }, '#fff') },
      { n: 'Peacock', s: 'Jacquard powerloom · 500 GSM', used: '1 product', svg: sv('peacock', { defs: '<pattern id="pd-pk" width="50" height="55" patternUnits="userSpaceOnUse"><rect width="50" height="55" fill="#7b1f2e"/><ellipse cx="25" cy="27" rx="11" ry="17" fill="#d4a63a"/><ellipse cx="25" cy="30" rx="6" ry="9" fill="#1f8a8a"/><circle cx="25" cy="31" r="3" fill="#1b2140"/></pattern>', body: '<rect width="200" height="110" fill="url(#pd-pk)"/>' }, '#7b1f2e') },
      { n: 'Paisley', s: 'Powerloom and jacquard rapier · 500 GSM', used: '1 product', svg: sv('paisley', { defs: '<pattern id="pd-ps" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#1f8a8a"/><path d="M14 34 C2 30 4 10 20 9 C34 8 36 24 26 27 C20 29 18 22 23 21" fill="none" stroke="#e8f3f1" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="36" r="2.5" fill="#e8f3f1"/></pattern>', body: '<rect width="200" height="110" fill="url(#pd-ps)"/>' }, '#1f8a8a') },
      { n: 'Checks', s: 'Jacquard powerloom · napkin', used: '1 product', svg: sv('checks', { defs: '<pattern id="pd-ck" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#fff"/><rect width="10" height="20" fill="#c2362c" opacity=".55"/><rect width="20" height="10" fill="#c2362c" opacity=".55"/></pattern>', body: '<rect width="200" height="110" fill="url(#pd-ck)"/>' }, '#fff') },
      { n: 'Temple border', s: 'Jacquard rapier · difficult, 1 loom a weaver', used: 'no product yet', svg: sv('temple', { defs: terry('tb', '#f6efe2', '#e6dcc8'), body: '<rect width="200" height="110" fill="url(#pd-tb)"/><rect y="70" width="200" height="30" fill="#7b1f2e"/><path d="M0 100 l10 -22 l10 22 l10 -22 l10 22 l10 -22 l10 22 l10 -22 l10 22 l10 -22 l10 22 l10 -22 l10 22 l10 -22 l10 22 l10 -22 l10 22 l10 -22 l10 22 l10 -22 l10 22" fill="#d4a63a"/>' }, '#fff') },
      { n: 'Lotus', s: 'Jacquard powerloom · 480 GSM', used: 'JW-0052, 5,000 pcs', own: 'Kaveri Home Textiles', svg: sv('lotus', { defs: '<pattern id="pd-lt" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f6efe2"/><g transform="translate(20 23)" fill="#c9607a"><ellipse rx="3.4" ry="9" transform="translate(0 -6)"/><ellipse rx="3.4" ry="8" transform="rotate(-38) translate(0 -6)" opacity=".85"/><ellipse rx="3.4" ry="8" transform="rotate(38) translate(0 -6)" opacity=".85"/></g><path d="M7 36 q6 -5 13 0 q7 -5 13 0" fill="none" stroke="#7d9c34" stroke-width="1.8"/></pattern>', body: '<rect width="200" height="110" fill="url(#pd-lt)"/>' }, '#f6efe2') },
      { n: 'Crest border', s: 'Dobby rapier · hand towel', used: 'JW-0049, closed', own: 'Deccan Hotel Supplies', svg: sv('crest', { defs: terry('cb', '#f4f4f0', '#dedfe6'), body: '<rect width="200" height="110" fill="url(#pd-cb)"/><rect y="78" width="200" height="18" fill="#2c3fa8"/><g fill="#d4a63a"><path d="M40 20 h24 v14 q0 12 -12 18 q-12 -6 -12 -18 z"/><path d="M136 20 h24 v14 q0 12 -12 18 q-12 -6 -12 -18 z"/></g><path d="M52 28 l3 6 l-3 6 l-3 -6 z M148 28 l3 6 l-3 6 l-3 -6 z" fill="#2c3fa8"/>' }, '#fff') },
      { n: 'Wave stripe', s: 'Jacquard rapier · 500 GSM', used: 'JW-0055 of Yemul Industries, sample waiting', by: 'Weaving by Madhavi Udyog, as jobwork between own companies', own: 'Northstar Exports', svg: sv('wave', { defs: '', body: '<rect width="200" height="110" fill="#e6f0f8"/>' + [14, 34, 54, 74, 94].map((y, i) => `<path d="M0 ${y} q25 -12 50 0 t50 0 t50 0 t50 0" fill="none" stroke="${i % 2 ? '#8cc4ea' : '#1f2a5a'}" stroke-width="7"/>`).join('') }, '#e6f0f8') },
    ];
    const gallery = TB.card({ title: 'Design gallery', sub: '9 designs · party-owned designs can only be woven for that party',
      right: '<div class="seg" data-single="1"><button class="on">All</button><button>Ours</button><button>Party owned</button></div>',
      body: `<div class="pd-gal">${designs.map((d) => `<div class="pd-card${d.own ? ' own' : ''}">${d.svg}<div class="pd-b"><strong>${d.n}</strong><span>${d.s}</span><span>${d.used}</span>${d.by ? `<span>${d.by}. <a href="#/inter-company">See the jobwork</a></span>` : ''}${d.own ? `<span class="pd-own">Only for ${d.own}</span>` : ''}</div></div>`).join('')}</div>` });

    return css + `<div class="stack pd-page">
      ${wtCard}
      ${kpis}
      ${prodCard}
      <div class="grid g2 pd-pair">${recipe}<div class="stack">${acCard}${matrix}
        ${TB.note('The recipe drives other screens: yarn needed for an order (5,000 pieces need ' + TB.n(5 * yarnG) + ' kg), the piece rates on the pay sheet and the seconds limit on checking. Change a rate here and it applies from the next entry, not to old ones.')}
        ${TB.note('A party-owned design is locked to that party. It cannot be picked for another order, and its pieces never go into our towel stock. Should the lock also hide the design from supervisors who do not handle that party?')}
      </div></div>
      ${gallery}
    </div>`;
  },
  mount(el) {
    /* mock: the stepper shows the fit check at once, nothing is stored */
    el.querySelectorAll('[data-ac]').forEach((q) => q.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const t = q.querySelector('b'), v = Math.min(6, Math.max(1, Number(t.textContent) + (b === q.firstElementChild ? -1 : 1))); t.textContent = v; el.querySelector(`[data-fit="${q.dataset.ac}"]`).innerHTML = this._fit(Number(q.dataset.ac), v); }));
  },
});
