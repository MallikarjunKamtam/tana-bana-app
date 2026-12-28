/* Warping: make warp beams from twisted yarn, for our looms or for sale. Notebook page "Warping". */
TB.screen({
  id: 'warping',
  title: 'Warping',
  sub: 'Unit 2 of Yemul Industries · 3 warping machines · every beam is made from one twisted-yarn lot and keeps that lot code',
  actions: () => TB.btn('Print beam tags') + TB.btn('Monthly warping report', '', '#/reports') + TB.btn('New beam', 'primary'),
  render({ db }) {
    const P = TB.purchase, money = P.money();
    const css = `<style>
      .wp-for { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .wp-opt { border: 1.5px solid var(--line); border-radius: 9px; padding: 9px 12px; display: flex; gap: 10px; align-items: flex-start; background: var(--surface); cursor: pointer; }
      .wp-opt input { margin-top: 3px; accent-color: var(--brand); }
      .wp-opt.on { border-color: var(--brand); background: var(--brand-soft); }
      .wp-opt b { display: block; font-size: 13px; }
      .wp-opt .lu-l b { display: inline; font-size: inherit; }
      .wp-opt span { font-size: 12px; color: var(--muted); }
      .wp-scan { display: flex; gap: 10px; align-items: center; background: var(--st-tfo-bg); color: var(--st-tfo-fg); border-radius: 8px; padding: 8px 12px; font-size: 12.5px; margin-bottom: 12px; }
      .wp-scan b { font-weight: 700; }
      .wp-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--line-2); }
      .wp-so { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; margin: 8px 0 6px; }
      .wp-so i { height: 30px; border-radius: 5px; background: var(--line-2); border: 1px dashed var(--line-strong); display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 10.5px; color: var(--muted); }
      .wp-so i.d { background: var(--st-warp); border: 0; color: #fff; font-weight: 700; }
      @media (max-width: 600px) { .wp-for { grid-template-columns: minmax(0, 1fr); } .wp-opt { padding: 10px 12px; } }
    </style>`;

    /* December so far. Every metre of cloth needs one metre of pile beam and one of ground beam, so about 2,00,000 m for 99,947 m woven.
       Numbers 1 to 33 went to the beams that were already in the shed on 1 December, so 118 - 33 = 85 beams were made. kg = yarn of the pile and ground in the towels woven, plus the 838 kg of the two beams sold */
    const WP = [['Shankar Mhetre', 'W-2', 19, 43650], ['Vithal Kore', 'W-1', 17, 40930], ['Sachin Lavate', 'W-3', 17, 39610], ['Mohan Gavade', 'W-1 shift 2', 16, 38510], ['Dnyaneshwar Shelke', 'W-3 shift 2', 16, 37200]];
    const BM = { n: WP.reduce((s, w) => s + w[2], 0), m: WP.reduce((s, w) => s + w[3], 0), kg: P.twist().out };
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Beams this month', value: String(BM.n), unit: 'beams', sub: `numbers 34 to 118 · ${P.kindSum('warp').q} sold`, tone: 'ok', spark: [3, 4, 3, 3, 4, 2, 3, 4, 3, 3, 4, 3, 2, 4, 3, 3, 4, 3, 4, 3, 3] })}
      ${TB.kpi({ label: 'Metres warped', value: TB.n(BM.m), unit: 'm', sub: `about ${TB.n(Math.round(BM.m / BM.n))} m a beam`, tone: 'brand' })}
      ${TB.kpi({ label: 'Twisted yarn put on beams', value: TB.n(BM.kg), unit: 'kg', sub: `about ${TB.n(Math.round(BM.kg / BM.n))} kg a beam. Bath towel beams are heavier, 380 to 420 kg`, tone: 'brand' })}
      ${TB.kpi({ label: 'Looms waiting for a beam', value: '1', unit: 'loom', sub: TB.loom(29, { long: true }) + ' · stopped 10 h 10 min', tone: 'bad' })}
    </div>`;

    /* the filled "New beam" form. Notebook items 1 to 12 carry nb; the rest is proposed. */
    const form = TB.card({
      title: 'New beam',
      sub: 'Scan the twisted-lot tag on the yarn bag first. The lot fills the yarn details.',
      right: TB.pill('Not saved yet', 'warn'),
      body: `<div class="wp-scan"><b>Scanned ${TB.tag('T-DEC26-01')}</b> Balaji Twisters · 2/20s grey · 2,340 kg left in this lot before this beam</div>`
        + TB.form([
          'Beam',
          { l: 'Sr. no.', v: '119', nb: 1, auto: true, hint: 'Next number this month' },
          { l: 'Date', v: '26 Dec 2026', nb: 1, type: 'date' },
          { l: 'Beam code', v: 'B-DEC26-119', add: true, auto: true, hint: 'Made when you save. Printed on the beam tag.' },
          { l: 'Beam kind', v: 'Pile', type: 'select', opts: ['Ground'], add: true },
          'Yarn on this beam',
          { l: 'Code (twisted lot)', id: 'wp-lot', type: 'select', v: 'T-DEC26-01', opts: ['T-NOV26-12', 'T-DEC26-03', 'T-DEC26-02', 'Y-DEC26-01'], nb: 2, req: true, hint: 'Scan or pick the code' },
          { l: 'TFO name', id: 'wp-tfo', v: 'Balaji Twisters', nb: 3, auto: true },
          { l: 'Count', id: 'wp-ne', v: '2/20s', nb: 4, auto: true },
          { l: 'Colour', id: 'wp-col', v: 'Grey', nb: 5, auto: true },
          { l: 'Mill name', id: 'wp-mill', v: 'Sri Lakshmi Spinners', nb: 6, auto: true, span: 2, hint: '<span id="wp-src"></span>' },
          'ISSUE',
          { l: 'Kgs', id: 'wp-kg', v: '405', unit: 'kg', nb: 8, auto: true, hint: '<span id="wp-left"></span>' },
          { l: 'Bags', id: 'wp-bags', v: '9', unit: 'bags', nb: 9, auto: true, hint: 'From the bag lines' },
          'Beam details',
          { l: 'Size', v: '16 × 24', unit: 'in', nb: 7, type: 'select', opts: ['30 × 60', '27 × 54', '14 × 21', '12 × 12'], hint: 'Hand towel, dobby border' },
          { l: 'Meters', id: 'wp-m', v: '2,200', unit: 'm', nb: 11, req: true },
          { l: 'Number of ends', id: 'wp-ends', v: '3,240', unit: 'ends', add: true },
          { l: 'Warping machine', v: 'W-2', type: 'select', opts: ['W-1', 'W-3'], add: true },
          { l: 'Emp name', v: 'Shankar Mhetre', nb: 12, type: 'select', opts: ['Vithal Kore', 'Sachin Lavate', 'Mohan Gavade', 'Dnyaneshwar Shelke'] },
          { l: 'Start time', v: '08:10', add: true },
          { l: 'End time', v: '13:40', add: true, hint: '5 h 30 min' },
          { l: 'Loom no.', v: 'Unit 1 · Loom 29', nb: 10, type: 'select', opts: ['Unit 1 · Loom 13', 'Unit 1 · Loom 38', 'Not for our loom'], hint: 'Each loom is listed with its unit. Unit 1 · Loom 29 has no beam since 02:00' },
          'Beam is for',
        ]).replace('<div class="form-sec">ISSUE</div>', '<div class="pu-bags" id="wp-issue" aria-live="polite"></div>')
        + `<div class="wp-for" style="margin-top:10px">
            <label class="wp-opt on" for="wp-for-own"><input type="radio" name="wp-for" id="wp-for-own" checked><span><b>Own loom</b><span>Goes on ${TB.loom(29, { long: true })} after gaiting. Rolls from it keep this beam code.</span></span></label>
            <label class="wp-opt" for="wp-for-sale"><input type="radio" name="wp-for" id="wp-for-sale"><span><b>Sale to another manufacturer</b><span>Order SO-0425 · Sahyadri Weaves · 4 of 6 beams still to deliver</span></span></label>
          </div>
          <div style="margin-top:12px">${TB.form([{ l: 'Remarks', v: 'Two cones changed after a break at 11:05. Beam weighed at 405 kg on the Unit 2 scale.', type: 'area', add: true, span: 4 }])}</div>
          <div style="margin-top:12px">${TB.calc.box('Check: metres against yarn', '<div id="wp-chk" aria-live="polite"></div>')}</div>
          <div class="wp-actions">${TB.btn('Save and print beam tag', 'primary wp-save')}${TB.btn('Save and start next beam')}${TB.btn('Clear', 'ghost')}</div>`,
    });

    const warpers = WP.map(([n, w, b, m]) => ({ t: `${n}<span class="sub muted sm" style="display:block">${w} · ${b} beams</span>`, v: m }));
    const byWarper = TB.card({
      title: 'Metres by warper', sub: 'December so far · target 1,700 m a day',
      body: TB.hbars(warpers, { fmt: (v) => TB.n(v) + ' m', color: 'var(--st-warp)' })
        + `<p class="sm muted" style="margin-top:10px">Shankar Mhetre is at 101% of target. Dnyaneshwar Shelke is lowest at 84%.</p>`,
    });

    const plan = TB.card({
      title: 'Yarn for a planned beam', sub: 'How much twisted yarn to issue before warping starts',
      body: `<div class="form c2"><div class="f"><label for="wp-sku">Towel</label><select id="wp-sku">${TB.calc.skuOpts('BT-3060-450')}</select></div><div class="f"><label for="wp-fab">Fabric to weave</label><span class="inwrap"><input id="wp-fab" type="text" inputmode="decimal" value="2,000"><span class="u">m</span></span></div></div><div id="wp-plan" style="margin-top:10px" aria-live="polite"></div>`,
    });

    const sale = TB.card({
      title: 'Beams sold to other manufacturers', sub: 'Order SO-0425 · Sahyadri Weaves · due 2 Jan 2027',
      right: `<a class="sm" href="#/sales">Open order</a>`,
      body: `<div class="row between sm"><span><b>Warp beam 2/20s · 2,400 m</b></span>${money ? `<span class="muted">${TB.inr(99000)} a beam</span>` : ''}</div>
        <div class="wp-so"><i class="d">113</i><i class="d">115</i><i>3</i><i>4</i><i>5</i><i>6</i></div>
        ${TB.meter(33, { tone: 'warn', label: '2 of 6 delivered' })}
        <p class="sm muted" style="margin-top:8px">Both delivered beams came from twisted lot ${TB.tag('T-NOV26-09')}, so Sahyadri Weaves can be traced back to yarn lot ${TB.tag('Y-NOV26-14')}.</p>`,
    });

    /* register: DB.beams plus a few more rows, newest first */
    const extra = [
      { code: 'B-DEC26-117', from: 'T-NOV26-05', date: '22 Dec 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 404, bags: 8.1, loom: 31, mtrs: 2350, emp: 'Vithal Kore', kind: 'Ground', status: 'On loom' },
      { code: 'B-DEC26-116', from: 'T-NOV26-07', date: '21 Dec 2026', count: '2/16s', color: 'Grey', mill: 'Godavari Cotspin', size: '30 × 60', kg: 448, bags: 9.0, loom: 38, mtrs: 2200, emp: 'Sachin Lavate', kind: 'Pile', status: 'Gaiting on loom 38' },
      db.beams.find((b) => b.code === 'B-DEC26-115'),
      { code: 'B-DEC26-114', from: 'T-NOV26-07', date: '20 Dec 2026', count: '2/16s', color: 'Grey', mill: 'Godavari Cotspin', size: '30 × 60', kg: 441, bags: 8.8, loom: 38, mtrs: 2200, emp: 'Mohan Gavade', kind: 'Ground', status: 'Gaiting on loom 38' },
      db.beams.find((b) => b.code === 'B-DEC26-113'),
      { code: 'B-DEC26-111', from: 'T-NOV26-05', date: '19 Dec 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 390, bags: 7.8, loom: 13, mtrs: 2300, emp: 'Vithal Kore', kind: 'Pile', status: 'On beam rack' },
      { code: 'B-DEC26-110', from: 'T-NOV26-05', date: '18 Dec 2026', count: '2/20s', color: 'Grey', mill: 'Sri Lakshmi Spinners', size: '30 × 60', kg: 395, bags: 7.9, loom: 22, mtrs: 2350, emp: 'Sachin Lavate', kind: 'Pile', status: 'On loom' },
      { code: 'B-DEC26-104', from: 'Y-DEC26-01', date: '15 Dec 2026', count: '2/40s dyed', color: 'Maroon', mill: 'Krishna Valley Yarns', size: '30 × 60', kg: 190, bags: 6.3, loom: 9, mtrs: 1800, emp: 'Vithal Kore', kind: 'Pile', status: 'On loom', noTfo: true },
    ];
    const tfoName = (code) => (db.tfoLots.find((t) => t.code === code) || {}).party || { 'T-NOV26-05': 'Balaji Twisters', 'T-NOV26-07': 'Om Sai Doubling' }[code] || '';
    const rows = [db.beams[0], extra[0], extra[1], extra[2], extra[3], extra[4], db.beams[1], extra[5], extra[6], extra[7], db.beams[2], db.beams[3]];
    const srOf = (r) => Number(r.code.split('-')[2]); /* running number in the month */
    const short = (s) => s.replace('Sold · delivered 22 Dec', 'Sold 22 Dec').replace(/Gaiting on loom \d+/, 'Gaiting now').replace('On loom · 310 m left', 'On loom · 310 m left');
    const statusPill = (s) => TB.pill(short(s), /^Sold/.test(s) ? 'info' : /Gaiting|rack/.test(s) ? 'warn' : 'ok');

    const register = TB.card({
      title: 'Beam register', sub: 'December so far, numbers 34 to 118. Numbers 1 to 33 are beams that were in the shed on 1 December. Plus the two November beams still on ' + TB.loom(27, { long: true, text: true }), flush: true,
      right: `<div class="seg" data-single="1"><button class="on">All</button><button>Pile</button><button>Ground</button><button>Sold</button></div>${TB.btn('Download Excel', 'sm')}`,
      body: `<div class="toolbar"><input type="search" id="wp-q" style="width:280px" placeholder="Search beam, lot, loom or warper" aria-label="Search beams"><select id="wp-m" aria-label="Warping machine"><option>All machines</option><option>W-1</option><option>W-2</option><option>W-3</option></select><span class="sm muted right">12 of ${BM.n} beams shown</span></div>`
        + TB.table({
          dense: true,
          cols: [
            { k: 'date', t: 'Sr. / date', nowrap: true, f: (v, r) => `<b>${srOf(r)}</b><span class="sub">${v.replace(' 2026', '')}</span>` },
            { k: 'code', t: 'Beam', f: (v, r) => `${TB.tag(v)}<span class="sub">${r.kind}</span>` },
            { k: 'from', t: 'Yarn lot (code)', f: (v, r) => `${TB.tag(v)}<span class="sub">${r.noTfo ? 'Dyed yarn, no TFO' : TB.esc(tfoName(v))}</span>${P.onHold(v) ? `<span class="sub">${TB.pill('Lot on hold', 'bad')} ${P.link(P.onHold(v).id)}</span>` : ''}` },
            { k: 'count', t: 'Count, colour, mill', nowrap: true, f: (v, r) => `${v} · ${r.color}<span class="sub">${r.mill}</span>` },
            { k: 'size', t: 'Size', nowrap: true },
            { k: 'kg', t: 'Kg, bags', num: true, f: (v, r) => `${TB.n(v)}<span class="sub">${TB.n(r.bags, 1)} bags</span>` },
            { k: 'loom', t: 'Loom / for', nowrap: true, f: (v, r) => (r.sale ? `<b>${r.sale}</b><span class="sub">Sahyadri Weaves</span>` : TB.loom(v)) },
            { k: 'mtrs', t: 'Metres', num: true, f: (v) => TB.n(v) },
            { k: 'emp', t: 'Warper', nowrap: true },
            { k: 'status', t: 'Status', nowrap: true, f: statusPill },
          ],
          rows,
          foot: { date: 'Shown', kg: TB.n(rows.reduce((s, r) => s + r.kg, 0)), mtrs: TB.n(rows.reduce((s, r) => s + r.mtrs, 0)) },
        }),
    });

    /* beams that Yemul Industries made for our other companies: warping jobwork, beams sold and beams lent. Read from the Group data */
    const g = TB.grp || {}, seeB = (x) => P.show(x.from) || P.show(x.to), own = (g.DOCS || []).filter((d) => seeB(d) && (d.proc === 'warp' || d.cat === 'beam')).map((d) => { const j = d.kind === 'jw' ? g.jw(d) : null; return { d: d.date, no: d.no, link: 'inter-company?doc=' + d.no, a: d.from, b: d.to, kind: j ? 'Warping jobwork' : 'Beams sold', what: d.item, lots: j ? d.mats.map((m) => m[1]) : d.lots, q: j ? `${TB.n(j.sent)} kg sent, ${TB.n(j.back)} kg back` : `${TB.n(d.qty)} ${d.u}`, st: g.state(d) }; })
      .concat((g.LOANS || []).filter((l) => l.k === 'beam' && l.on && seeB(l)).map((l) => ({ d: l.on, no: l.no, link: 'loans?loan=' + l.no, a: l.from, b: l.to, kind: 'Beam lent', what: l.item, lots: [l.lot].concat(l.rets.map((x) => x.lot)), q: `${TB.n(l.qty)} ${l.u}`, st: g.ln(l).s })));
    const ownCard = own.length ? TB.card({ title: 'Warping and beams between our companies', sub: 'The beam keeps its code at the other company', flush: true, right: TB.btn('Sale and jobwork', 'sm', '#/inter-company'), body: TB.table({ cols: [
      { k: 'd', t: 'Date', nowrap: true }, { k: 'no', t: 'Entry', nowrap: true, f: (v, x) => `<a href="#/${x.link}">${v}</a><span class="sub">${x.kind}</span>` }, { k: 'a', t: 'From and to', nowrap: true, f: (v, x) => `${TB.coTag(v)} to ${TB.coTag(x.b)}` },
      { k: 'what', t: 'Work or goods', f: (v, x) => `${TB.esc(v)}<span class="sub">${x.lots.map((c) => TB.tag(c)).join(' ')}</span>` }, { k: 'q', t: 'Quantity', nowrap: true }, { k: 'st', t: 'State', f: (v) => TB.pill(v[0], v[1]) },
    ], rows: own }) }) : '';
    if (!P.show('c1')) return css + `<div class="stack">${P.none('warping machines', 'Its beams are warped by Yemul Industries in Unit 2, or bought from there. They are listed below.')}${ownCard}</div>`;

    return css + `<div class="stack">
      ${kpis}
      <div class="grid s21">${form}<div class="stack">${plan}${byWarper}${sale}
        ${TB.note('The notebook has 12 items. Items 3 to 6 are never typed again: scanning the twisted-lot code fills them, so a beam can always be traced to the TFO party, the mill and the yarn bill. Warping is in Unit 2, but beams go to looms in Unit 1, and to other companies of ours in Units 4 and 5, so the loom list always shows the unit with the loom.')}
      </div></div>
      ${register}
      ${ownCard}
      ${TB.note('The metres check needs the number of ends, so the ends box must be filled on every beam. The recipes count ends for one towel width (952 for a 30 × 60 bath towel), while this beam has 3,240 ends. Most towels are woven one across, with an option for two in Loom spec control. Open question for the owner: is one beam 2,400 m for both pile and ground? Pile yarn is used about 3 times faster than ground yarn.')}
      ${TB.note('Yarn is issued by bag line, because bags can be of any weight: 45 kg after TFO, 50 or 60 kg from the mill, or an opened bag. A lot on hold can not be issued. Pick Y-DEC26-01 above to see it blocked.')}
      ${TB.note('"Beam is for" keeps beams sold to other manufacturers in the same register, so yarn balances and traces stay right. Open question for the owner: are sold beams priced per beam, per kg or per metre?')}
    </div>`;
  },
  mount(el) {
    if (!el.querySelector('#wp-issue')) return; // no form for a company without warping machines
    el.querySelectorAll('input[name="wp-for"]').forEach((r) => r.addEventListener('change', () => {
      el.querySelectorAll('.wp-opt').forEach((o) => o.classList.toggle('on', o.querySelector('input').checked));
    }));
    /* formula 6: metres the yarn can give, against the metres typed. Formulas 7 and 8: yarn for planned fabric */
    const P = TB.purchase, C = TB.calc, q = (p) => el.querySelector(`[id^="f-${p}-"]`), num = (i) => Number(String(i.value).replace(/[^0-9.]/g, '')) || 0;
    const kg = q('wp-kg'), m = q('wp-m'), ends = q('wp-ends'), tol = TB.STANDARDS.tol.beam;
    const chk = () => {
      const ne = C.countNe(q('wp-ne').value), e = C.beamLength(num(kg), ne, num(ends)), v = C.variance(num(m), e);
      el.querySelector('#wp-chk').innerHTML = Number.isFinite(v)
        ? `${C.chip(e, num(m), 'm', tol)}${C.line(6, `${TB.n(num(kg))} kg × 1,693.6 × ${TB.n(ne)} ÷ ${TB.n(num(ends))} ends = ${TB.n(e)} m`)}<div class="sm" style="margin-top:5px">${Math.abs(v) <= tol ? 'Yarn, ends and metres agree.' : `More than ${tol}% apart. Check the ends, the weight or the metre counter before you save.`}</div>`
        : '<span class="muted">Fill kgs, ends and meters to see the check.</span>';
    };
    [m, ends].forEach((i) => i.addEventListener('input', chk));
    /* issue by bag line: pick bags of each size, or part of an opened bag. A lot on hold is blocked */
    const LOTS = { 'T-DEC26-01': ['Balaji Twisters', '2/20s', 'Grey', 'Sri Lakshmi Spinners', 'From yarn lot Y-NOV26-12, bill SLS/4463', 9], 'T-NOV26-12': ['Balaji Twisters', '2/20s', 'Grey', 'Sri Lakshmi Spinners', 'From yarn lot Y-NOV26-14, bill SLS/4471', 9], 'T-DEC26-03': ['Om Sai Doubling', '2/16s', 'Grey', 'Godavari Cotspin', 'From yarn lot Y-DEC26-02, bill GC/2198', 9], 'T-DEC26-02': ['Om Sai Doubling', '2/30s', 'Grey', 'Godavari Cotspin', 'From yarn lot Y-NOV26-15', 9], 'Y-DEC26-01': ['Dyed yarn, no TFO', '2/40s', 'Maroon', 'Krishna Valley Yarns', 'Bill KV-9864', 0] };
    const lot = q('wp-lot'), box = el.querySelector('#wp-issue'), save = el.querySelector('.wp-save'), scan = el.querySelector('.wp-scan');
    const total = () => {
      let k = 0, b = 0, over = false; const L = P.BAGS[lot.value], have = L.reduce((s, x) => s + x[0] * x[1], 0);
      box.querySelectorAll('input[data-i]').forEach((i) => { const l = L[i.dataset.i], n = num(i), x = n * l[1]; if (n > l[0]) over = true; k += x; b += n; box.querySelector(`[data-t="${i.dataset.i}"]`).textContent = P.nk(x) + ' kg'; });
      kg.value = P.nk(k); q('wp-bags').value = P.nk(b);
      el.querySelector('#wp-left').innerHTML = over ? '<span class="badc b">More bags than the lot has</span>' : `${P.nk(have - k)} kg stays in the lot`;
      save.disabled = over || !!P.onHold(lot.value); chk();
    };
    const pick = () => {
      const c = lot.value, d = LOTS[c], h = P.onHold(c), L = P.BAGS[c];
      ['wp-tfo', 'wp-ne', 'wp-col', 'wp-mill'].forEach((k, i) => { q(k).value = d[i]; }); el.querySelector('#wp-src').textContent = d[4];
      scan.innerHTML = `<b>Scanned ${TB.tag(c)}</b> ${d[0]} · ${d[1]} ${d[2].toLowerCase()} · ${P.nk(L.reduce((s, x) => s + x[0] * x[1], 0))} kg in this lot`;
      box.innerHTML = `<div class="hd"><b>Bags to issue</b>${h ? TB.pill('On hold, not for use', 'bad') : ''}</div>${h ? `<p style="padding:0 12px 12px">${P.link(h.id)} ${TB.esc(h.title)}. This lot goes back to the mill, so it can not be put on a beam.</p>` : ''}<div class="scroll-x"><table class="tbl dense"><thead><tr><th>Bag size</th><th class="num">In store</th><th>Issue bags</th><th class="num">Kg</th></tr></thead><tbody>${L.map((l, i) => `<tr><td><b>${P.nk(l[1])} kg</b>${l[2] ? ` <span class="muted">${l[2]}</span>` : ''}</td><td class="num">${TB.n(l[0])}</td><td><input type="text" inputmode="decimal" data-i="${i}" value="${i ? 0 : d[5]}" aria-label="Bags of ${P.nk(l[1])} kg to issue"${h ? ' disabled' : ''}></td><td class="num" data-t="${i}"></td></tr>`).join('')}</tbody></table></div>`;
      total();
    };
    box.addEventListener('input', total); lot.addEventListener('change', pick); pick();
    const sku = el.querySelector('#wp-sku'), fab = el.querySelector('#wp-fab');
    const plan = () => {
      const r = C.recipe(sku.value), M = num(fab), ge = r.groundEnds * r.across, pe = r.pileEnds * r.across, g = C.groundKg(ge, M, r.crimp, r.groundNe), p = C.pileKg(pe, M, r.ratio, r.pileNe), w = 1 - C.std('warp') / 100;
      el.querySelector('#wp-plan').innerHTML = `<div class="grid g2" style="gap:10px"><div><div class="sm muted">Ground beam, ${r.groundT}</div><div class="cl-big">${TB.n(g, 1)}<small>kg</small></div><div class="sm muted">${TB.n(M * (1 + r.crimp / 100))} m of warp</div></div><div><div class="sm muted">Pile beam, ${r.pileT}</div><div class="cl-big">${TB.n(p, 1)}<small>kg</small></div><div class="sm muted">${TB.n(M * r.ratio)} m of warp</div></div></div>
        ${C.line(7, `${TB.n(ge)} ends × ${TB.n(M)} × ${TB.n(1 + r.crimp / 100, 2)} ÷ (1,693.6 × ${r.groundNe})`)}${C.line(8, `${TB.n(pe)} ends × ${TB.n(M)} × ${r.ratio} ÷ (1,693.6 × ${r.pileNe})`)}
        <div class="sm" style="margin-top:5px">Issue about <b>${TB.n((g + p) / w)} kg</b> with ${C.std('warp')}% warping loss.</div>`;
    };
    sku.addEventListener('change', plan); fab.addEventListener('input', plan); plan();
  },
});
