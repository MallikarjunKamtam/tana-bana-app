/* Work for other parties: incoming jobwork. A party gives its own design, sometimes its own yarn, and we weave it for them. */
TB.screen({
  id: 'jw-in',
  title: 'Work for other parties',
  sub: 'Incoming jobwork · their design, often their yarn, woven on our looms · party material kept apart from our stock · 26 Dec 2026',
  actions: () => TB.btn('Return pieces to party') + TB.btn('New party order', 'primary'),
  render({ db, params }) {
    const LS = TB.ls, J = TB.jw, main = J.sees({ co: 'c1' });
    const css = `<style>
      .ji-design { display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 14px; align-items: start; }
      .ji-design svg { width: 150px; height: auto; border-radius: 8px; border: 1px solid var(--line); }
      .ji-lock { display: flex; gap: 10px; align-items: flex-start; margin-top: 12px; padding: 10px 12px; border-radius: 8px; background: var(--st-tfo-bg); color: var(--st-tfo-fg); font-size: 12.5px; }
      .ji-lock i { flex: none; width: 14px; height: 11px; margin-top: 5px; border-radius: 2px; background: currentColor; position: relative; }
      .ji-lock i::before { content: ""; position: absolute; left: 2px; top: -7px; width: 6px; height: 7px; border: 2px solid currentColor; border-bottom: 0; border-radius: 5px 5px 0 0; }
      .ji-lock b { display: block; font-size: 13px; }
      .ji-loom { display: grid; grid-template-columns: 96px minmax(140px, 1fr) 160px minmax(130px, 1.2fr) 70px; gap: 8px 14px; align-items: center; font-size: 13px; padding: 10px 16px; border-bottom: 1px solid var(--line-2); }
      .ji-loom:last-child { border-bottom: 0; }
      .ji-loom .no { font-size: 18px; font-weight: 700; color: var(--head); }
      .ji-loom .no small { display: block; font-size: 10.5px; font-weight: 600; color: var(--muted); margin-top: 3px; }
      .ji-loom .no .lu { font-size: 14px; line-height: 22px; }
      .ji-apart { display: flex; gap: 8px; align-items: center; padding: 8px 16px; background: var(--haldi-soft); border-bottom: 1px solid var(--line-2); font-size: 12.5px; color: var(--haldi-fg); }
      /* tablet: the two tables at the bottom stack, and the order table keeps its order and design columns readable */
      @media (max-width: 1100px) {
        .ji-two { grid-template-columns: minmax(0, 1fr); }
        .ji-ord .tbl td:first-child { white-space: nowrap; }
        .ji-ord .tbl td:nth-child(3) { min-width: 210px; }
      }
      /* phone: each loom row becomes a small card, loom and status on top, weaver and today's count, then the bar */
      @media (max-width: 600px) {
        .ji-loom { grid-template-columns: minmax(0, 1fr) max-content; grid-template-areas: "no st" "emp td" "bar bar"; gap: 8px 10px; padding: 10px 12px; }
        .ji-loom > :nth-child(1) { grid-area: no; }
        .ji-loom > :nth-child(2) { grid-area: emp; min-width: 0; }
        .ji-loom > :nth-child(3) { grid-area: st; }
        .ji-loom > :nth-child(4) { grid-area: bar; }
        .ji-loom > :nth-child(5) { grid-area: td; }
        .ji-design { grid-template-columns: minmax(0, 1fr); }
        .ji-apart { flex-wrap: wrap; padding: 8px 12px; }
      }
    </style>`;

    const ord = db.orders.find((o) => o.no === 'JW-0052');
    const left = ord.qty - ord.done, returned = 2400, atUs = ord.done - returned, rate = ord.value / ord.qty;
    const looms = db.looms.filter((l) => l.no >= 35 && l.no <= 38);
    const perLoom = { 35: 780, 36: 720, 37: 750, 38: 600 }, sum1 = LS.sum;
    /* pieces a loom gives in one shift at the standard efficiency, and today up to 12:10, from the loom board */
    const pm = TB.calc.recipe('KHT-LOTUS').pieceM, shift = (nos) => sum1(nos, (no) => LS.metres(no, TB.STANDARDS.loom.JP.eff) / pm), four = looms.map((l) => l.no);
    const today = {}; looms.forEach((l) => { today[l.no] = LS.pcs(l.no, l.mtrs); });
    const cap = Math.round(shift(four) * 2), cap6 = Math.round(shift(four.concat(39, 40)) * 2), daysLeft = 10, need = Math.ceil(left / daysLeft);
    const endOn = (c) => TB.grp.addDays('26 Dec 2026', Math.ceil(left / c)), lateBy = Math.ceil(left / cap) - daysLeft;

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'JW-0052 woven', value: TB.n(ord.done), unit: 'of ' + TB.n(ord.qty) + ' pcs', sub: TB.pct((ord.done / ord.qty) * 100, 0) + ' · Lotus for Kaveri Home Textiles', tone: 'brand' })}
      ${TB.kpi({ label: 'Due date', value: '10', unit: 'days left', sub: ord.due + ` · needs ${need} pcs a day, looms give ${cap}`, tone: cap < need ? 'bad' : 'ok' })}
      ${TB.kpi({ label: 'Party yarn with us', value: TB.n(1411), unit: 'kg', sub: 'kept apart · enough for the rest', tone: 'ok' })}
      ${TB.kpi({ label: 'Jobwork charge billed', value: TB.inr(returned * rate), sub: `${TB.n(returned)} pcs × ₹${rate} · 3 bills` })}
    </div>`;

    /* order list */
    const orders = [
      { no: 'JW-0055', co: 'c1', date: '20 Dec 2026', party: 'Northstar Exports', design: 'Wave stripe', item: 'Bath towel 30 × 60 · 500 GSM jacquard', yarn: 'Our yarn', qty: 3000, done: 0, due: '30 Jan 2027', charge: 'Sold at ₹260 per pc', st: ['Sample waiting', 'warn'] },
      { no: ord.no, co: 'c1', date: ord.date, party: ord.customer, design: 'Lotus', item: 'Party design towel · 30 × 60 · 480 GSM', yarn: 'Their yarn', qty: ord.qty, done: ord.done, due: ord.due, charge: `Jobwork ₹${rate} per pc`, st: ['Weaving', 'info'] },
      { no: 'JW-0049', co: 'c2', date: '2 Nov 2026', party: 'Deccan Hotel Supplies', design: 'Crest border', item: 'Hand towel 16 × 24 · 450 GSM dobby', yarn: 'Their yarn', qty: 8000, done: 8000, due: '30 Nov 2026', charge: 'Jobwork ₹9 per pc', st: ['Closed', 'ok'] },
    ].filter(J.sees);
    const orderCard = TB.card({ title: 'Party orders', sub: 'Their design on our looms', flush: true, cls: 'ji-ord',
      body: TB.table({ cols: [
        { k: 'no', t: 'Order', f: (v, r) => `<b>${v}</b>${J.coTag(r)}<span class="sub">${r.date}</span>` },
        { k: 'party', t: 'Party', nowrap: true },
        { k: 'design', t: 'Design', f: (v, r) => `<b>${v}</b><span class="sub">${r.item}</span>` },
        { k: 'yarn', t: 'Yarn', f: (v) => TB.pill(v, v === 'Their yarn' ? 'info' : '') },
        { k: 'done', t: 'Progress', w: '190px', f: (v, r) => TB.meter((v / r.qty) * 100, { tone: v === r.qty ? 'ok' : v ? 'warn' : 'bad', label: `${TB.n(v)} / ${TB.n(r.qty)}` }) },
        { k: 'due', t: 'Due', nowrap: true },
        { k: 'charge', t: 'Charge', nowrap: true },
        { k: 'st', t: 'Status', f: (v) => TB.pill(v[0], v[1]) },
      ], rows: orders }) });

    /* production by loom, jacquard powerlooms 35 to 38 */
    const loomRows = looms.map((l) => `<div class="ji-loom">
        <span class="no">${TB.loom(l.no)}<small>${db.loomTypes[l.type]}</small></span>
        ${TB.emp(l.weaver, 'Weaver · shift A')}
        <span>${l.status === 'run' ? TB.pill('Running', 'ok') : TB.pill(l.reason + ' ' + l.stopMin + ' min', 'warn')}</span>
        ${TB.meter((perLoom[l.no] / 1250) * 100, { tone: perLoom[l.no] >= 700 ? 'ok' : 'warn', label: `${perLoom[l.no]} / 1,250` })}
        <span class="num sm"><b>${today[l.no]}</b> today</span>
      </div>`).join('');
    /* three shifts a day up to 19 Dec, two shifts since. The first day takes what is left of the total, today is up to 12:10 */
    const mid = [232, 240, 236, 244, 238, 241, 235, 162, 158, 165, 160, 164, 161], now = sum1(four, (n) => today[n]);
    const daily = [ord.done - now - sum1(mid, (x) => x)].concat(mid, now), avg = Math.round(sum1(mid.slice(-6), (x) => x) / 6);
    const prodCard = TB.card({ title: 'Production by loom', sub: `${ord.no} · ${TB.loom([35, 38], { long: true, text: true })} · started 12 Dec 2026 · target 1,250 pcs a loom`, flush: true,
      right: `<b>${TB.n(ord.done)} pcs</b>`,
      body: loomRows + `<div style="padding:12px 16px;border-top:1px solid var(--line-2)">
          <div class="row between"><span class="sm b">Pieces a day, all 4 looms</span><span class="sm muted">needs ${need} a day from 27 Dec · last 6 full days ${avg}</span></div>
          ${TB.bar({ labels: daily.map((_, i) => String(12 + i)), series: [{ name: 'pcs', data: daily, colors: daily.map((v) => (v < need ? '#e07b2e' : '#7a5fd0')) }], target: need, targetLabel: `Needed ${need}`, max: 270, h: 170, w: 700, label: 'Lotus pieces woven per day' })}
          <p class="sm" style="margin-top:4px"><b class="warnc">Two shifts give ${cap} a day. It finishes on ${endOn(cap)}, ${lateBy} days late.</b> <span class="muted">Three shifts ran until 19 Dec. Adding ${TB.loom([39, 40], { long: true, text: true })} gives ${cap6} a day, and it is done on ${endOn(cap6)}.</span></p>
        </div>` });

    /* design card: Lotus drawn as SVG */
    const lotus = `<svg viewBox="0 0 150 190" role="img" aria-label="Lotus design, ivory ground with rose lotus">
        <defs><pattern id="ji-lt" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill="#f6efe2"/>
          <g transform="translate(25 27)" fill="#c9607a">
            <ellipse rx="4" ry="11" transform="rotate(0) translate(0 -7)"/><ellipse rx="4" ry="10" transform="rotate(-38) translate(0 -7)" opacity=".85"/><ellipse rx="4" ry="10" transform="rotate(38) translate(0 -7)" opacity=".85"/>
            <ellipse rx="3.5" ry="8" transform="rotate(-72) translate(0 -7)" opacity=".7"/><ellipse rx="3.5" ry="8" transform="rotate(72) translate(0 -7)" opacity=".7"/>
          </g>
          <path d="M8 44 q8 -6 17 0 q9 -6 17 0" fill="none" stroke="#7d9c34" stroke-width="2"/>
        </pattern></defs>
        <rect width="150" height="190" fill="url(#ji-lt)"/>
        <rect y="0" width="150" height="16" fill="#c9607a"/><rect y="174" width="150" height="16" fill="#c9607a"/>
        <path d="M0 8 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5" fill="none" stroke="#f6efe2" stroke-width="1.5"/>
        <path d="M0 182 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5" fill="none" stroke="#f6efe2" stroke-width="1.5"/>
      </svg>`;
    const designCard = TB.card({ title: 'Design card · Lotus', sub: 'Owned by Kaveri Home Textiles', right: TB.pill('Sample approved', 'ok'),
      body: `<div class="ji-design">${lotus}<div>${TB.dl([
          ['Design no.', '<span class="mono">KHT-L-07</span>'],
          ['Loom', 'Jacquard powerloom · 2,688 hooks'],
          ['Size, quality', '30 × 60 in · 480 GSM'],
          ['Weight', '555 g a piece'],
          ['Colours', 'Ivory ground, rose lotus'],
          ['Design file', '<span class="mono">lotus_kht_v3</span> · on ' + TB.loom([35, 38], { long: true })],
          ['Sample', 'Approved 9 Dec 2026 by Nandini Rao, Kaveri Home Textiles'],
        ])}</div></div>
        <div class="ji-lock"><i aria-hidden="true"></i><div><b>Only for Kaveri Home Textiles</b>This design cannot be put on a loom for any other order, and pieces cannot go into our towel stock. Only a super admin can unlock it, with the party's letter.</div></div>` });

    /* party material held by us */
    const yarn = [
      { y: 'Pile 2/20s · dyed ivory', lot: 'KHT-Y-311', ch: 'KHT/DC/118 · 12 Dec', rec: 1000, used: 545, ret: 0 },
      { y: 'Pile 2/20s · dyed rose', lot: 'KHT-Y-312', ch: 'KHT/DC/118 · 12 Dec', rec: 600, used: 325, ret: 12 },
      { y: 'Ground 2/20s · grey', lot: 'KHT-Y-305', ch: 'KHT/DC/118 · 12 Dec', rec: 600, used: 330, ret: 0 },
      { y: 'Weft 10s OE · white', lot: 'KHT-Y-298', ch: 'KHT/DC/121 · 14 Dec', rec: 900, used: 477, ret: 0 },
    ].map((r) => Object.assign(r, { bal: r.rec - r.used - r.ret, need: Math.round((r.used / ord.done) * left) }));
    const sum = (k) => yarn.reduce((s, r) => s + r[k], 0);
    const matCard = TB.card({ title: "Party's yarn held by us", sub: 'Received − used − returned = balance', flush: true,
      body: `<div class="ji-apart">${TB.pill('Party owned', 'info')} Kept in cage K, Unit 1 yarn store. Never counted in our yarn stock or its value. 12 kg rose returned: wrong shade.</div>` + TB.table({ dense: true, cols: [
        { k: 'y', t: 'Yarn', nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub"><span class="mono">${r.lot}</span> · in ${r.ch.split(' · ')[1]}</span>` },
        { k: 'rec', t: 'Received', num: true, f: (v) => TB.n(v) },
        { k: 'used', t: 'Used', num: true, f: (v) => TB.n(v) },
        { k: 'ret', t: 'Returned', num: true, f: (v) => (v ? `${TB.n(v)}<span class="sub">18 Dec</span>` : '<span class="muted">-</span>') },
        { k: 'bal', t: 'Balance', num: true, f: (v) => `<b>${TB.n(v)}</b>` },
        { k: 'need', t: 'Needed', num: true, f: (v, r) => `${TB.n(v)}<span class="sub">${r.bal >= v ? '<span class="good b">enough</span>' : '<span class="badc b">short</span>'}</span>` },
      ], rows: yarn, foot: { y: 'Total kg', rec: TB.n(sum('rec')), used: TB.n(sum('used')), ret: TB.n(sum('ret')), bal: TB.n(sum('bal')), need: TB.n(sum('need')) } }) });

    /* pieces returned and billed */
    const ret = [
      { no: 'JWD-077', d: '24 Dec 2026', pcs: 700, bales: '7 bales', first: 'P-DEC26-0921', bill: 'JB-035', paid: false },
      { no: 'JWD-074', d: '22 Dec 2026', pcs: 900, bales: '9 bales', first: 'P-DEC26-0846', bill: 'JB-033', paid: false },
      { no: 'JWD-071', d: '18 Dec 2026', pcs: 800, bales: '8 bales', first: 'P-DEC26-0695', bill: 'JB-031', paid: true },
    ];
    const retCard = TB.card({ title: 'Pieces returned and billed', sub: `${TB.n(returned)} returned · ${TB.n(atUs)} woven, in finishing · ${TB.n(left)} still to weave`, flush: true,
      body: `<div style="padding:12px 16px;border-bottom:1px solid var(--line-2)">${TB.stack100([{ t: 'Returned', v: returned, c: '#17845a' }, { t: 'Woven, in finishing', v: atUs, c: '#7a5fd0' }, { t: 'Still to weave', v: left, c: 'var(--st-sale-bg)' }])}
          <div style="margin-top:6px">${TB.legend([{ c: '#17845a', t: `Returned ${TB.n(returned)}` }, { c: '#7a5fd0', t: `In finishing ${TB.n(atUs)}` }, { c: 'var(--line-strong)', t: `To weave ${TB.n(left)}` }])}</div></div>`
        + TB.table({ dense: true, cols: [
          { k: 'no', t: 'Delivery', f: (v, r) => `<b>${v}</b><span class="sub">${r.d}</span>` },
          { k: 'pcs', t: 'Pieces', num: true, f: (v, r) => `${TB.n(v)}<span class="sub">${r.bales}</span>` },
          { k: 'first', t: 'Bales from', f: (v) => TB.tag(v) },
          { k: 'bill', t: 'Bill', f: (v, r) => `<span class="mono">${v}</span><span class="sub">${TB.inr(r.pcs * rate)} + GST 5%</span>` },
          { k: 'paid', t: 'Payment', f: (v) => (v ? TB.pill('Paid', 'ok') : TB.pill('Due', 'warn')) },
        ], rows: ret, foot: { no: 'Total', pcs: TB.n(returned), bill: TB.inr(returned * rate) } }) });

    const page = (h) => TB.purchase.mask(css + h);
    if (!orders.length) return page(`<section class="card"><div class="empty"><b>${TB.coName(TB.co())} has no party orders</b><br>Pick All companies in the top bar to see the others.</div></section>`);
    if (!main) return page(`<div class="stack">${orderCard}</div>`);
    const tabs = [
      { k: 'orders', t: 'Party orders', cnt: orders.length, html: `<div class="stack">${orderCard}${TB.note('Question for the owner: does the reverse case also happen, where a party\'s design is woven by an outside weaver, with you in the middle? If yes, we add "weaving sent out" next to TFO and dyeing.')}</div>` },
      { k: 'prod', t: 'Production and design', html: `<div class="grid s32">${prodCard}${designCard}</div>` },
      { k: 'yarn', t: 'Their yarn', html: `<div class="stack">${matCard}${TB.note('The party\'s yarn gets its own code series (for example PY-DEC26-01), so it can never be issued as our yarn. The woven pieces carry the order number JW-0052 and do not go into towel stock. Their own lot numbers (KHT-Y-311) stay on the tag for their records.')}</div>` },
      { k: 'ret', t: 'Returned and billed', html: retCard } ];
    return page(`<div class="stack">${kpis}${TB.tabs(tabs, tabs.some((t) => t.k === params.tab) ? params.tab : 'orders')}</div>`);
  },
});
