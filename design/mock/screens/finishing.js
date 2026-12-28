/* Cutting to packing: Unit 3. Notebook pages "Towel / fabric cutting", "Stitching and cleaning", "Checking and folding". Packing is proposed. */
TB.screen({
  id: 'finishing',
  title: 'Cutting to packing',
  sub: 'Unit 3 · dyed or yarn-dyed fabric becomes packed towels · the lot code moves with the pieces through every step',
  actions: () => (!TB.jw.sees() ? '' : TB.btn('Print bale labels') + TB.btn('Day report') + TB.btn('New entry', 'primary')),
  render({ db, params }) {
    const none = TB.jw.gate(`${TB.coName ? TB.coName(TB.co()) : 'This company'} has no finishing unit`, 'Unit 3 of Yemul Industries cuts, stitches and packs for the group. Open work between our companies is listed below.'); if (none) return none;
    const css = `<style>
      .fn-board { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .fn-col { background: var(--bg); border-radius: 10px; padding: 10px; min-width: 0; border-top: 4px solid var(--c); }
      .fn-col h4 { margin: 0 0 2px; font-size: 13px; color: var(--fg); }
      .fn-col .s { font-size: 12px; color: var(--fg); opacity: .85; margin-bottom: 10px; }
      .fn-card { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 9px 10px; margin-bottom: 8px; box-shadow: 0 1px 2px rgba(27,33,64,.05); font-size: 12.5px; }
      .fn-card .t { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 5px; }
      .fn-card .p { font-weight: 600; color: var(--text); }
      .fn-card .m { color: var(--muted); font-size: 12px; }
      .fn-card .fn-ft { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-top: 7px; padding-top: 6px; border-top: 1px dashed var(--line); }
      .fn-card .pcs { white-space: nowrap; font-weight: 700; font-variant-numeric: tabular-nums; }
      .fn-card.hero { border-color: var(--haldi); box-shadow: 0 0 0 2px var(--haldi-soft); }
      .fn-flow { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; font-size: 12.5px; margin-top: 4px; }
      .fn-flow b { font-variant-numeric: tabular-nums; }
      .fn-flow i { font-style: normal; color: var(--muted); }
      .fn-sum { display: flex; gap: 10px; align-items: center; padding: 9px 12px; border-radius: 8px; background: var(--brand-soft); color: var(--head); margin-top: 12px; font-size: 13px; }
      .fn-sum b { font-size: 17px; font-variant-numeric: tabular-nums; }
      .fn-bale { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 16px; }
      .fn-label { border: 2px solid var(--head); border-radius: 8px; padding: 12px 14px; font-size: 12.5px; background: var(--surface); }
      .fn-label h5 { margin: 0 0 6px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
      .fn-label .big { font-size: 22px; font-weight: 800; color: var(--head); margin: 6px 0; }
      .fn-bars { display: grid; grid-template-columns: repeat(18, 1fr); gap: 1.5px; height: 34px; margin-top: 10px; }
      .fn-bars i { background: var(--head); }
      .fn-bars i:nth-child(3n) { background: transparent; }
      .fn-bars i:nth-child(5n) { opacity: .55; }
      @media (max-width: 1100px) { .fn-board { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 600px) {
        .fn-board { grid-template-columns: minmax(0, 1fr); }
        .fn-bale { grid-template-columns: minmax(0, 1fr); }
        .fn-label { max-width: 320px; }
        .fn-sum { flex-wrap: wrap; }
      }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .fn-page .scroll-x > table { width: max-content; min-width: 100%; } }
    </style>`;

    /* today up to the clock of the loom board, from TB.day, so Home shows the same. The small lines are the last 7 full days, in thousands */
    const FN = TB.day.finish(), AT = TB.ls.NOW.t, keep = (k) => 1 - TB.calc.std(k) / 100, full = TB.day.packDaily().slice(-8, -1).map((x) => x / 1000 / TB.stock.good()), days = (...ks) => full.map((x) => Math.round(ks.reduce((v, k) => v * keep(k), x) * 100) / 100);
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Cut today', value: TB.n(FN.cut), unit: 'pcs', sub: `by ${AT} · 3 cutters · waste 0.5%`, tone: 'brand', spark: days('cut') })}
      ${TB.kpi({ label: 'Stitched and cleaned', value: TB.n(FN.stitched), unit: 'pcs', sub: `by ${AT} · ${TB.day.stitchOn} of ${TB.day.stitchAll} machines working`, tone: 'ok', spark: days('cut', 'stitch') })}
      ${TB.kpi({ label: 'Checked and folded', value: TB.n(FN.checked), unit: 'pcs', sub: `by ${AT} · seconds ${TB.n(TB.day.seconds, 1)}% · limit 2%`, tone: 'warn', spark: [2.3, 2.1, 1.9, 2.2, 2.4, 2.2, 2.0] })}
      ${TB.kpi({ label: 'Packed', value: TB.n(FN.packed), unit: 'pcs', sub: `by ${AT} · 5 bales closed · 3 lots waiting over a day`, tone: 'ok', spark: days('cut', 'stitch', 'check') })}
    </div>`;

    /* ---------- Board ---------- */
    const lc = (code, prod, pcs, who, wait, tone, hero) => `<div class="fn-card${hero ? ' hero' : ''}"><div class="t">${TB.tag(code)}${TB.jw.coTag()}${TB.pill(wait, tone || '')}</div><div class="p">${prod}</div><div class="fn-ft"><span class="m">${who}</span><span class="pcs">${TB.n(pcs)} pcs</span></div></div>`;
    const col = (k, name, sub, cards) => `<div class="fn-col" style="--c:var(--st-${k});--bg:var(--st-${k}-bg);--fg:var(--st-${k}-fg)"><h4>${name}</h4><div class="s">${sub}</div>${cards.join('')}</div>`;
    const finB = TB.stock.build(), finRows = finB.rows || finB, finAll = TB.stock.sum(finRows, (r) => r.w.fin); /* 14,089 = the first three columns below */
    const board = TB.card({
      title: 'Lots on the floor now', sub: 'A card moves right when the next step saves its entry. Waiting time counts from the last entry.',
      right: TB.legend([{ c: 'var(--line)', t: 'Under 1 day' }, { c: 'var(--warn)', t: 'Over 1 day' }]),
      body: `<div class="fn-board">
        ${col('cut', 'Cutting', '3 lots · 1,869 pcs', [
          lc('D-DEC26-024', 'Bath towel 27 × 54 · 400 GSM · white', 1080, 'Rekha Bhosale and 1 more · 950 cut', '3 h'),
          lc('R-DEC26-385', 'Napkin 14 × 21 · checks · yarn dyed', 610, 'Nanda Gaikwad · 490 cut', '3 h'),
          lc('R-DEC26-377', 'Jacquard bath towel 30 × 60 · Peacock', 179, 'Not started', '1 day 4 h', 'warn'),
        ])}
        ${col('stitch', 'Stitching and cleaning', '3 lots · 8,200 pcs', [
          lc('D-DEC26-022', 'Hand towel 16 × 24 · 450 GSM · white', 2140, 'Savita More · S-07 and 7 more · 548 done', '3 h'),
          lc('D-DEC26-021', 'Bath towel 30 × 60 · 450 GSM · white', 1860, 'Jyoti Kshirsagar · S-11 and 6 more · 482 done', '1 day 2 h', 'warn'),
          lc('D-DEC26-020', 'Face towel 12 × 12 · 400 GSM · white', 4200, 'Line 3 · S-21 to S-26 · 960 done', '3 h'),
        ])}
        ${col('check', 'Checking and folding', '2 lots · 4,020 pcs', [
          lc('D-DEC26-018', 'Bath towel 30 × 60 · 450 GSM · navy', 1420, 'Farida Mulla · 380 checked', '3 h'),
          lc('D-DEC26-017', 'Hand towel 16 × 24 · 450 GSM · white', 2600, 'Rupali Mane and 2 more · 1,970 checked', '1 day 1 h', 'warn'),
        ])}
        ${col('pack', 'Packing', '2 lots · 3,200 pcs', [
          lc('D-DEC26-016', 'Bath towel 30 × 60 · 450 GSM · white', 2000, 'Yusuf Patel · 2 of 10 bales', '1 h'),
          lc('D-DEC26-015', 'Bath towel 27 × 54 · 400 GSM · white', 1200, 'Yusuf Patel · 1 of 5 bales', '2 h'),
        ])}
      </div>${finAll > 14089 ? `<p class="sm muted" style="margin-top:10px">Not on the board: about ${TB.n(finAll - 14089)} jacquard pieces, woven in dyed yarn, that wait on the rack for cutting. With them ${TB.n(finAll)} pieces are in cutting, stitching and checking. That is about ${TB.n(finAll / (TB.stock.sum(finRows, (r) => r.sale) || 1), 1)} days of sale, and the plan allows 3. <a href="#/stock-plan">Stock planning</a></p>` : ''}`,
    });
    /* formulas 15 and 17 per lot */
    const C = TB.calc, T = TB.STANDARDS.tol, good = (n) => Math.round(C.goodPieces(n, C.std('check')));
    const cutRows = [['R-NOV26-142', 'BT-3060-450', 284, 184, 'hero roll, before dyeing'], ['R-DEC26-388', 'BT-3060-450', 290, 188, 'in grey store'], ['R-DEC26-381', 'BT-2754-400', 316, 228, 'in grey store'], ['R-DEC26-377', 'JT-3060-500', 276, 179, 'next to cut']].map(([code, sku, m, pcs, w]) => { const r = C.recipe(sku); return { code, m, pcs, w, r, e: C.rollPieces(m, r.lenM, r.hemM, r.across) }; });
    const cutExp = TB.card({ title: 'Pieces a roll should give', sub: 'Check this before the roll goes on the cutting table', flush: true,
      body: TB.table({ dense: true, cols: [
        { k: 'code', t: 'Roll', f: (v, r) => TB.tag(v) + `<span class="sub">${r.w}</span>` }, { k: 'm', t: 'Metres', num: true }, { k: 'pcs', t: 'Pieces', f: (v, r) => C.chip(r.e, v, 'pcs', T.pieces) }, { k: 'e', t: 'How', f: (v, r) => C.line(15, `${r.m} ÷ ${TB.n(r.r.pieceM, 3)} m a piece, rounded down`) },
      ], rows: cutRows }) });
    const heroPath = TB.card({
      title: 'One lot from start to end', sub: 'Dye lot D-NOV26-019: every step on the tabs above shows this lot as its example',
      body: `<div class="fn-flow">${TB.tag('D-NOV26-019')} <i>back from dyeing 3 Dec</i> <b>183</b> ${TB.stage('cut')} <i>4 Dec</i> <b>183</b> ${TB.stage('stitch', 'Stitching and cleaning')} <i>5 Dec</i> <b>182</b> ${TB.stage('check', 'Checking and folding')} <i>6 Dec</i> <b>180 good + 2 seconds</b> ${TB.stage('pack')} <i>6 Dec</i> ${TB.tag('P-DEC26-0231')} <b>200 pcs</b> <i>with 20 from</i> ${TB.tag('R-NOV26-139')}</div>`,
    });

    /* ---------- Cutting ---------- */
    const formCard = (title, sub, pill, form, btns, extra = '') => TB.card({ title, sub, right: pill, body: form + extra + `<div class="row" style="margin-top:14px">${btns}</div>` });
    const cutForm = formCard('Cutting entry', 'Shown: the entry for dye lot D-NOV26-019', TB.pill('Approved · 4 Dec 17:40', 'ok'), TB.form([
      'From the notebook',
      { l: 'Sr. no.', v: '18', nb: 1, auto: true },
      { l: 'Quality', v: '450 GSM plain dobby', nb: 2 },
      { l: 'Size', v: '30 × 60', unit: 'in', nb: 3 },
      { l: 'Date', v: '4 Dec 2026', nb: 4 },
      { l: 'Pcs', v: '183', unit: 'pcs', nb: 5, req: true, hint: '183 came back from dyeing' },
      'Proposed',
      { l: 'Lot code', v: 'D-NOV26-019', add: true, req: true, hint: 'Scan the dye-lot tag' },
      { l: 'Cutter', v: 'Rekha Bhosale', type: 'select', opts: ['Nanda Gaikwad', 'Mangal Waghmare'], add: true },
      { l: 'Waste', v: '0.9', unit: 'kg', add: true, hint: 'Ends and selvedge' },
      { l: 'Colour', v: 'Navy', auto: true },
      { l: 'Roll', v: 'R-NOV26-142', auto: true },
      { l: 'Dyed at', v: 'Rangoli Dye House · DM-204', auto: true, span: 2 },
    ]), TB.btn('Save and move to stitching', 'primary') + TB.btn('Save'), `<div style="margin-top:12px">${C.box('Expected from this roll', `<div class="row" style="gap:6px 8px">${C.chip(184, 183, 'pcs', T.pieces, { side: 'low' })}<span class="sm muted">1 piece was already short from the dyer, none was lost in cutting</span></div>${C.line(15, '284 m ÷ (1.524 + 0.015) m = 184 pieces, rounded down')}`)}</div>`);
    const cutReg = TB.card({
      title: 'Cutting register', sub: 'Latest first · one row per cutter and lot, picked rows before today', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'sr', t: 'Sr.', num: true }, { k: 'd', t: 'Date', nowrap: true }, { k: 'lot', t: 'Lot code', f: (v) => TB.tag(v) }, { k: 'q', t: 'Quality' }, { k: 's', t: 'Size', nowrap: true },
          { k: 'p', t: 'Pcs', num: true, f: (v) => TB.n(v) }, { k: 'c', t: 'Cutter', nowrap: true }, { k: 'w', t: 'Waste kg', num: true, f: (v) => TB.n(v, 1) }],
        rows: [
          { sr: 143, d: '26 Dec', lot: 'D-DEC26-024', q: '400 GSM plain dobby', s: '27 × 54', p: 480, c: 'Rekha Bhosale', w: 0.9 },
          { sr: 142, d: '26 Dec', lot: 'D-DEC26-024', q: '400 GSM plain dobby', s: '27 × 54', p: 470, c: 'Mangal Waghmare', w: 0.9 },
          { sr: 141, d: '26 Dec', lot: 'R-DEC26-385', q: '300 GSM checks', s: '14 × 21', p: 490, c: 'Nanda Gaikwad', w: 0.1 },
          { sr: 138, d: '24, 25 Dec', lot: 'D-DEC26-022', q: '450 GSM dobby border', s: '16 × 24', p: 2140, c: 'Mangal Waghmare', w: 1.2 },
          { sr: 135, d: '23, 24 Dec', lot: 'D-DEC26-021', q: '450 GSM plain dobby', s: '30 × 60', p: 1860, c: 'Rekha Bhosale', w: 4.8 },
          { sr: 131, d: '21 to 24 Dec', lot: 'D-DEC26-020', q: '400 GSM plain dobby', s: '12 × 12', p: 4200, c: 'Nanda Gaikwad', w: 0.8 },
          { sr: 18, d: '4 Dec', lot: 'D-NOV26-019', q: '450 GSM plain dobby', s: '30 × 60', p: 183, c: 'Rekha Bhosale', w: 0.9 },
        ], foot: { d: 'Today', p: TB.n(480 + 470 + 490), w: '1.9' },
      }),
    });

    /* ---------- Stitching and cleaning ---------- */
    const stForm = formCard('Stitching and cleaning entry', 'Shown: the entry for dye lot D-NOV26-019', TB.pill('Approved · 5 Dec 18:05', 'ok'), TB.form([
      'From the notebook',
      { l: 'Sr. no.', v: '21', nb: 1, auto: true },
      { l: 'Quality', v: '450 GSM plain dobby', nb: 2 },
      { l: 'Size', v: '30 × 60', unit: 'in', nb: 3 },
      { l: 'Date', v: '5 Dec 2026', nb: 4 },
      { l: 'Rate', id: 'fn-rate', v: '1.80', unit: '₹ per pc', nb: 5, hint: 'From the rate list for 30 × 60' },
      { l: 'Machine no.', v: 'S-07', type: 'select', opts: ['S-11', 'S-21'], nb: 6 },
      { l: 'Name emp', v: 'Savita More', type: 'select', opts: ['Jyoti Kshirsagar'], nb: 7, span: 2 },
      'Proposed',
      { l: 'Lot code', v: 'D-NOV26-019', add: true, req: true },
      { l: 'Pieces', id: 'fn-pcs', v: '182', unit: 'pcs', add: true, req: true, hint: '183 received from cutting' },
      { l: 'Amount', id: 'fn-amt', v: '327.60', unit: '₹', add: true, auto: true, hint: 'Pieces × rate' },
      { l: 'Rejects', v: '1', unit: 'pcs', add: true, hint: 'Hem torn, kept for rags' },
    ]), TB.btn('Save and move to checking', 'primary') + TB.btn('Save'));
    const stReg = TB.card({
      title: 'Stitching and cleaning register', sub: 'Latest first, picked rows before today · amount is the piece part of the wage, the day wage comes on top', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'sr', t: 'Sr.', num: true }, { k: 'd', t: 'Date', nowrap: true }, { k: 'lot', t: 'Lot code', f: (v) => TB.tag(v) }, { k: 'q', t: 'Quality, size', f: (v, r) => `${v}<span class="sub">${r.s}</span>` },
          { k: 'm', t: 'Machine' }, { k: 'e', t: 'Name', nowrap: true }, { k: 'p', t: 'Pcs', num: true, f: (v) => TB.n(v) }, { k: 'r', t: 'Rate', num: true, f: (v) => TB.inr(v, 2) },
          { k: 'a', t: 'Amount', num: true, f: (v, r) => TB.inr(r.p * r.r, 2) }, { k: 'x', t: 'Rejects', num: true }],
        rows: [
          { sr: 168, d: '26 Dec', lot: 'D-DEC26-022', q: '450 GSM dobby border', s: '16 × 24', m: 'S-07', e: 'Savita More', p: 88, r: 0.9, x: 3 },
          { sr: 167, d: '26 Dec', lot: 'D-DEC26-021', q: '450 GSM plain dobby', s: '30 × 60', m: 'S-11', e: 'Jyoti Kshirsagar', p: 78, r: 1.8, x: 2 },
          { sr: 166, d: '26 Dec', lot: 'D-DEC26-022', q: '450 GSM dobby border', s: '16 × 24', m: '7 machines', e: 'Kalpana Shinde and 6 more', p: 460, r: 0.9, x: 0 },
          { sr: 165, d: '26 Dec', lot: 'D-DEC26-021', q: '450 GSM plain dobby', s: '30 × 60', m: '6 machines', e: 'Manisha Pawar and 5 more', p: 404, r: 1.8, x: 0 },
          { sr: 164, d: '26 Dec', lot: 'D-DEC26-020', q: '400 GSM plain dobby', s: '12 × 12', m: 'S-21', e: 'Line 3 (6 machines)', p: 270, r: 0.35, x: 3 },
          { sr: 163, d: '26 Dec', lot: 'R-DEC26-385', q: '300 GSM checks', s: '14 × 21', m: 'S-17', e: 'Shabnam Shaikh and 2 more', p: 110, r: 0.5, x: 0 },
          { sr: 160, d: '25 Dec', lot: 'D-DEC26-020', q: '400 GSM plain dobby', s: '12 × 12', m: 'S-21', e: 'Line 3 (6 machines)', p: 690, r: 0.35, x: 6 },
          { sr: 159, d: '25 Dec', lot: 'D-DEC26-018', q: '450 GSM plain dobby', s: '30 × 60', m: 'S-07', e: 'Savita More', p: 223, r: 1.8, x: 1 },
          { sr: 158, d: '25 Dec', lot: 'D-DEC26-018', q: '450 GSM plain dobby', s: '30 × 60', m: 'S-11', e: 'Jyoti Kshirsagar', p: 196, r: 1.8, x: 2 },
          { sr: 157, d: '25 Dec', lot: 'D-DEC26-018', q: '450 GSM plain dobby', s: '30 × 60', m: '7 machines', e: 'Kalpana Shinde and 6 more', p: 1001, r: 1.8, x: 0 },
          { sr: 21, d: '5 Dec', lot: 'D-NOV26-019', q: '450 GSM plain dobby', s: '30 × 60', m: 'S-07', e: 'Savita More', p: 182, r: 1.8, x: 1 },
        ], foot: { d: 'Today', p: TB.n(88 + 78 + 460 + 404 + 270 + 110), x: '8' },
      }),
    });

    /* defects by type, traced to the stitcher and machine: shared with Jobwork control (assets/jobwork.js) */
    const jkSt = TB.jw ? TB.card({ title: 'Defects by type, 24 to 26 Dec', sub: 'Traced to the stitcher and the machine, with the seconds they caused', flush: true, right: TB.btn('Open Jobwork control', 'sm', '#/jw-control?tab=dmg'), body: TB.jw.stitchTable() }) : '';
    const jkCk = TB.jw ? TB.card({ title: 'Count the defects while checking', sub: `${TB.tag('D-DEC26-017')} 1,300 checked by Rupali Mane on 25 and 26 Dec: 17 seconds and 2 rejected, all from S-11`, right: TB.btn('Open the lot', 'sm', '#/jw-control?tab=bal&lot=D-DEC26-017'), body: `<div class="jk-ds">${TB.jw.ST_TYPES.map((t, i) => { const v = TB.jw.STITCH[0].v[i]; return `<label class="jk-d${v ? ' has' : ''}"><span>${t}</span><span class="st"><button type="button" data-jk-step="-1" aria-label="Less ${t}">−</button><input type="text" inputmode="numeric" value="${v}" aria-label="${t}"><button type="button" data-jk-step="1" aria-label="More ${t}">+</button></span></label>`; }).join('')}</div><p class="sm muted" style="margin-top:8px">The name of the stitcher fills in from the bundle number, so nobody has to guess.</p>` }) : '';

    /* ---------- Checking and folding ---------- */
    const ckForm = formCard('Checking and folding entry', 'Shown: the entry for dye lot D-NOV26-019', TB.pill('Approved · 6 Dec 16:30', 'ok'), TB.form([
      'From the notebook',
      { l: 'Sr. no.', v: '19', nb: 1, auto: true },
      { l: 'Name emp', v: 'Farida Mulla', type: 'select', opts: ['Shabana Inamdar', 'Rupali Mane'], nb: 2 },
      { l: 'Quality', v: '450 GSM plain dobby', nb: 3 },
      { l: 'Size', v: '30 × 60', unit: 'in', nb: 4 },
      { l: 'Date', v: '6 Dec 2026', nb: 5 },
      { l: 'Quantity', v: '182', unit: 'pcs', nb: 6, req: true },
      'Proposed',
      { l: 'Lot code', v: 'D-NOV26-019', add: true, req: true },
      { l: 'Good', v: '180', unit: 'pcs', add: true },
      { l: 'Seconds', v: '2', unit: 'pcs', add: true, hint: 'Sold as seconds' },
      { l: 'Rejected', v: '0', unit: 'pcs', add: true },
      { l: 'Defect reason', v: 'Loose pile', type: 'select', opts: ['Weaving fault', 'Shade variation', 'Stitch open', 'Stain'], add: true, span: 2, hint: 'Both seconds: 2 to 3 loose pile loops near the border' },
      { l: 'Traced to', v: 'R-NOV26-142 · ' + TB.loom(27, { long: true, text: true }) + ' · Imran Shaikh', auto: true, span: 2, hint: 'Weaving defects go to the weaver\'s quality score' },
    ]), TB.btn('Save and move to packing', 'primary') + TB.btn('Save'),
      `<div class="fn-sum"><span>Check:</span> <b>180</b> good + <b>2</b> seconds + <b>0</b> rejected = <b>182</b> <span class="muted">= quantity checked</span> <span class="right">${TB.pill('Adds up', 'ok')}</span></div><div style="margin-top:12px">${C.box('Expected good pieces', `${C.chip(good(182), 180, 'pcs', T.pieces, { side: 'low' })}${C.line(17, `182 × (1 − ${C.std('check')}% seconds) = ${good(182)}`)}`)}</div>`);
    const ckReg = TB.card({
      title: 'Checking and folding register', sub: 'Latest first, picked rows before today', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'sr', t: 'Sr.', num: true }, { k: 'd', t: 'Date', nowrap: true }, { k: 'e', t: 'Name', nowrap: true }, { k: 'lot', t: 'Lot code', f: (v) => TB.tag(v) }, { k: 'q', t: 'Quality, size', f: (v, r) => `${v}<span class="sub">${r.s}</span>` },
          { k: 'n', t: 'Qty', num: true, f: (v) => TB.n(v) }, { k: 'g', t: 'Good', num: true, nowrap: true, f: (v, r) => `${TB.n(v)}<span class="sub">expected ${TB.n(good(r.n))}</span>` }, { k: 'sc', t: 'Seconds', num: true }, { k: 'rj', t: 'Rej.', num: true },
          { k: 'pc', t: 'Seconds %', f: (v, r) => TB.meter(((r.sc + r.rj) / r.n) * 100 * 25, { tone: (r.sc + r.rj) / r.n > 0.02 ? 'bad' : 'ok', label: TB.pct(((r.sc + r.rj) / r.n) * 100, 1) }) }, { k: 'why', t: 'Main defect' }],
        rows: [
          { sr: 192, d: '26 Dec', e: 'Farida Mulla', lot: 'D-DEC26-018', q: '450 GSM plain dobby', s: '30 × 60', n: 380, g: 365, sc: 15, rj: 0, why: 'Shade variation' },
          { sr: 191, d: '26 Dec', e: 'Rupali Mane', lot: 'D-DEC26-017', q: '450 GSM dobby border', s: '16 × 24', n: 340, g: 335, sc: 4, rj: 1, why: 'Stitch open' },
          { sr: 190, d: '26 Dec', e: 'Shabana Inamdar', lot: 'D-DEC26-017', q: '450 GSM dobby border', s: '16 × 24', n: 335, g: 331, sc: 4, rj: 0, why: 'Loose pile' },
          { sr: 189, d: '26 Dec', e: 'Vaishali Thorat', lot: 'D-DEC26-017', q: '450 GSM dobby border', s: '16 × 24', n: 335, g: 331, sc: 4, rj: 0, why: 'Loose pile' },
          { sr: 188, d: '25 Dec', e: 'Rupali Mane', lot: 'D-DEC26-017', q: '450 GSM dobby border', s: '16 × 24', n: 960, g: 946, sc: 13, rj: 1, why: 'Stitch open' },
          { sr: 187, d: '25 Dec', e: 'Shabana Inamdar', lot: 'D-DEC26-016', q: '450 GSM plain dobby', s: '30 × 60', n: 900, g: 880, sc: 18, rj: 2, why: 'Loose pile' },
          { sr: 186, d: '25 Dec', e: 'Vaishali Thorat', lot: 'D-DEC26-016', q: '450 GSM plain dobby', s: '30 × 60', n: 900, g: 881, sc: 18, rj: 1, why: 'Loose pile' },
          { sr: 185, d: '25 Dec', e: 'Farida Mulla', lot: 'D-DEC26-015', q: '400 GSM plain dobby', s: '27 × 54', n: 860, g: 832, sc: 26, rj: 2, why: 'Stain' },
          { sr: 184, d: '24 Dec', e: 'Farida Mulla', lot: 'D-DEC26-015', q: '400 GSM plain dobby', s: '27 × 54', n: 370, g: 368, sc: 0, rj: 2, why: 'Stain' },
          { sr: 183, d: '24 Dec', e: 'Shabana Inamdar', lot: 'D-DEC26-016', q: '450 GSM plain dobby', s: '30 × 60', n: 240, g: 239, sc: 0, rj: 1, why: 'Loose pile' },
          { sr: 19, d: '6 Dec', e: 'Farida Mulla', lot: 'D-NOV26-019', q: '450 GSM plain dobby', s: '30 × 60', n: 182, g: 180, sc: 2, rj: 0, why: 'Loose pile' },
        ], foot: { d: 'Today', n: '1,390', g: '1,362', sc: '27', rj: '1', pc: TB.pct((28 / 1390) * 100, 1) },
      }),
    });

    /* ---------- Packing (proposed) ---------- */
    const pkForm = TB.card({
      title: 'Packing entry', sub: 'Not in the notebook. Proposed so every bale has its own code and knows its lots.', right: TB.pill('Packed · 6 Dec 17:15', 'ok'),
      body: `<div class="fn-bale"><div>${TB.form([
        { l: 'Bale code', v: 'P-DEC26-0231', add: true, auto: true, hint: 'Made when you save' },
        { l: 'Date', v: '6 Dec 2026', add: true },
        { l: 'Product', v: 'Bath towel 30 × 60 · 450 GSM · navy', add: true, auto: true, span: 2 },
        { l: 'Pieces per bale', v: '200', unit: 'pcs', add: true, req: true },
        { l: 'From lot 1', v: 'R-NOV26-142 · 180 pcs', add: true, hint: 'Dye lot D-NOV26-019' },
        { l: 'From lot 2', v: 'R-NOV26-139 · 20 pcs', add: true, hint: 'Same quality and colour' },
        { l: 'Gross weight', v: '106', unit: 'kg', add: true },
        { l: 'Poly bags', v: '200', unit: 'pcs', add: true },
        { l: 'Bale wrap (HDPE)', v: '1', unit: 'pcs', add: true },
        { l: 'Strapping', v: '6', unit: 'm', add: true },
        { l: 'Labels', v: '2', unit: 'pcs', add: true },
        { l: 'Packer', v: 'Yusuf Patel', type: 'select', opts: ['Sachin Dhotre'], add: true },
        { l: 'Rack', v: 'A-02', add: true },
        { l: 'Remarks', v: 'Bale for Coastal Linen Traders order.', add: true, span: 2 },
      ])}<div class="row" style="margin-top:14px">${TB.btn('Save and print bale label', 'primary')}${TB.btn('Save')}</div></div>
        <div class="fn-label paper-light"><h5>Bale label preview</h5>${TB.tag('P-DEC26-0231', true)}<div class="big">200 pcs</div>Bath towel 30 × 60 in · 450 GSM<br>Plain dobby · navy<br><span class="muted">Packed 6 Dec 2026 · Yusuf Patel · rack A-02</span><div class="fn-bars">${'<i></i>'.repeat(18)}</div><div class="sm muted" style="margin-top:4px">Scan to trace every lot in this bale</div></div></div>`,
    });
    const pkReg = TB.card({
      title: 'Bales packed', sub: 'Latest first', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'b', t: 'Bale', f: (v) => (v === '-' ? '<span class="muted">no code yet</span>' : TB.tag(v)) }, { k: 'd', t: 'Date', nowrap: true }, { k: 'p', t: 'Product' }, { k: 'n', t: 'Pcs', num: true, f: (v) => TB.n(v) },
          { k: 'lots', t: 'Lots inside', f: (v) => v.map((c) => TB.tag(c)).join(' ') }, { k: 'e', t: 'Packer', nowrap: true }, { k: 'r', t: 'Rack' }, { k: 'st', t: 'Status', f: (v) => TB.pill(v[0], v[1]) }],
        rows: [
          { b: 'P-DEC26-0967', d: '26 Dec', p: 'Bath towel 30 × 60 · white', n: 200, lots: ['D-DEC26-016'], e: 'Yusuf Patel', r: 'A-08', st: ['In stock', 'info'] },
          { b: 'P-DEC26-0966', d: '26 Dec', p: 'Bath towel 30 × 60 · white', n: 200, lots: ['D-DEC26-016'], e: 'Yusuf Patel', r: 'A-08', st: ['In stock', 'info'] },
          { b: 'P-DEC26-0965', d: '26 Dec', p: 'Hand towel 16 × 24 · white', n: 500, lots: ['D-DEC26-013', 'D-DEC26-014'], e: 'Sachin Dhotre', r: 'C-03', st: ['Reserved SO-0421', 'warn'] },
          { b: 'P-DEC26-0964', d: '26 Dec', p: 'Bath towel 27 × 54 · white', n: 240, lots: ['D-DEC26-015'], e: 'Yusuf Patel', r: 'B-05', st: ['Reserved SO-0418', 'warn'] },
          { b: 'P-DEC26-0963', d: '26 Dec', p: 'Jacquard bath towel · Peacock', n: 150, lots: ['R-DEC26-352'], e: 'Sachin Dhotre', r: 'E-02', st: ['Reserved SO-0423', 'warn'] },
          { b: '-', d: '26 Dec', p: '2 bales still open', n: 70, lots: [], e: 'Both packers', r: '-', st: ['Filling', 'info'] },
          { b: 'P-DEC26-0231', d: '6 Dec', p: 'Bath towel 30 × 60 · navy', n: 200, lots: ['R-NOV26-142', 'R-NOV26-139'], e: 'Yusuf Patel', r: 'A-02', st: ['Dispatched · INV-1182', 'ok'] },
        ], foot: { d: 'Today', p: '5 bales closed, 2 open', n: '1,360' },
      }),
    });

    const tab = (form, reg, note) => `<div class="stack">${form}${reg}${note ? TB.note(note) : ''}</div>`;
    return TB.purchase.mask(css + `<div class="stack fn-page">
      ${kpis}
      ${TB.tabs([
        { k: 'board', t: 'Board', cnt: 10, html: `<div class="stack">${board}${heroPath}${TB.note('One board for Unit 3. Each step saves an entry against the lot code, and the card moves on by itself. Nobody moves cards by hand, so the board always matches the registers.')}</div>` },
        { k: 'cut', t: 'Cutting', html: tab(cutForm + cutExp, cutReg, 'Notebook items 1 to 5 are kept as written. Lot code, cutter and waste are added so cut pieces stay tied to the dye lot and the roll.') },
        { k: 'stitch', t: 'Stitching and cleaning', html: tab(stForm, stReg, 'Rate and machine number come from the notebook. Amount is worked out (pieces × rate) and feeds the wage sheet, where the day wage of the stitcher is added. Nobody adds it up by hand at month end.') },
        ...(jkSt ? [{ k: 'defects', t: 'Stitching defects', cnt: 36, html: `<div class="stack">${jkSt}<div class="row between"><h3 style="font-size:15px;color:var(--head)">Wage cut for defects, December</h3>${TB.btn('Rates and safety limits', 'sm', '#/jw-control?tab=limits&sec=cut')}</div>${TB.jw.cutCards()}${TB.note('The supervisor proposes, the admin approves, and the stitcher sees the reason first. Approved cuts go into the monthly pay run on Advances and deductions. If stitching goes to an outside party, the same defect list is used at the gate. Then the pieces trace to the party and can become a claim.')}</div>` }] : []),
        { k: 'check', t: 'Checking and folding', html: tab(ckForm + jkCk, ckReg, 'Splitting quantity into good, seconds and rejected is the one change to the notebook page. It lets a weaving defect be traced back to the loom and weaver through the lot code.') },
        { k: 'pack', t: 'Packing', html: tab(pkForm, pkReg, 'Packing is not in the notebook. Open question for the owner: may one bale mix two rolls of the same quality and colour, as P-DEC26-0231 does, or must a bale hold one lot only?') },
      ], params.tab)}
    </div>`);
  },
  mount(el) {
    if (TB.jw) TB.jw.mount(el);
    const p = el.querySelector('[id^="f-fn-pcs"]'), r = el.querySelector('[id^="f-fn-rate"]'), a = el.querySelector('[id^="f-fn-amt"]');
    const upd = () => { a.value = ((Number(p.value) || 0) * (Number(r.value) || 0)).toFixed(2); };
    if (p && r && a && TB.purchase.money()) { p.addEventListener('input', upd); r.addEventListener('input', upd); }
  },
});
