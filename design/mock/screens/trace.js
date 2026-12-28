/* Trace: type or scan any lot code and see the whole journey, raw yarn to customer.
   The mock always shows the one sample chain kept consistent across all screens. */
TB.screen({
  id: 'trace',
  title: 'Trace a lot code',
  sub: 'Type or scan any code on a bag, beam, roll or bale. You get every step with date, time, machine, person and remarks.',
  actions: () => TB.btn('Print trace sheet') + TB.btn('Share as PDF'),
  render({ params, db }) {
    const P = TB.purchase, D = TB.docs;
    const STEPS = [
      { st: 'yarn', code: 'Y-NOV26-14', t: 'Yarn received', when: '12 Nov 2026 · 10:40', where: 'Unit 1 gate', who: 'Balu Shinde', role: 'Store keeper',
        facts: [['Yarn', '20s carded, grey'], ['Mill', 'Sri Lakshmi Spinners'], ['Quantity', '100 bags · 5,000 kg'], ['Bill', 'SLS/4471'], ['Bought', 'direct from supplier'], ['Truck', 'MH 13 CU 4127 · L.R. 88213']], rem: '2 bags wet at one corner. Dried and accepted.' },
      { st: 'tfo', code: 'T-NOV26-09', t: 'Sent for TFO twisting', when: '14 Nov 2026 · 09:15', where: 'Balaji Twisters (jobwork)', who: 'Balu Shinde', role: 'Store keeper',
        facts: [['Delivery no.', 'DC-311'], ['Sent', '60 bags · 3,000 kg'], ['Twist', '14 TPI, 20s to 2/20s'], ['Through', 'Own tempo']] },
      { st: 'tfo', code: 'T-NOV26-09', t: 'Twisted yarn received back', when: '21 Nov 2026 · 11:40', where: 'Unit 1 yarn store', who: 'Balu Shinde', role: 'Store keeper',
        facts: [['Gross', '3,105 kg'], ['Cones and bags', '126 kg'], ['Net', '2,979 kg'], ['Weight loss', '21 kg · 0.7% · ₹5,208']], rem: 'Loss within the 1.5% limit.' },
      { st: 'warp', code: 'B-NOV26-031', t: 'Warped on a pile beam', when: '23 Nov 2026 · 08:10 to 13:40', where: 'Unit 2 · warping machine W-2', who: 'Shankar Mhetre', role: 'Warper',
        facts: [['Beam', 'Pile · 2/20s grey'], ['Length', '2,400 m'], ['Yarn used', '420 kg · 8.4 bags'], ['For', TB.loom(27, { long: true })]] },
      { st: 'weave', code: 'B-NOV26-031', t: 'Beam put on the loom and knotted', when: '23 Nov 2026 · 16:20', where: TB.loom(27, { long: true }), who: 'Nagesh Konda', role: 'Knotter',
        facts: [['Loom', TB.loom(27, { long: true }) + ' · jacquard powerloom'], ['Ground beam', 'B-NOV26-028'], ['Time taken', '1 h 50 min']] },
      { st: 'roll', code: 'R-NOV26-142', t: 'Woven and doffed as a roll', when: '23 Nov 2026 shift B to 26 Nov 2026 shift A', where: TB.loom(27, { long: true }), who: 'Imran Shaikh', role: 'Weaver of the last shift · supervisor Prakash Yemul',
        facts: [['Woven on', TB.loom(27, { long: true }) + ' · jacquard powerloom'], ['Product', 'Bath towel 30 × 60 · 450 GSM plain dobby'], ['Output', '284 m · 184 pcs · 96 kg'], ['Woven over', '9 shifts, 3,499 minutes running'], ['Weavers', 'Imran Shaikh (A), Rafiq Bagwan (B), Salim Attar (C)']], rem: 'Power cut on 26 Nov, 11:05 to 11:24.' },
      { st: 'dye', code: 'D-NOV26-019', t: 'Sent for dyeing', when: '28 Nov 2026 · 10:00', where: 'Rangoli Dye House (jobwork)', who: 'Sunita Jadhav', role: 'Supervisor',
        facts: [['Delivery memo', 'DM-204'], ['Sent', '96 kg · 184 pcs'], ['Colour', 'Navy'], ['Transport', 'Own tempo']] },
      { st: 'dye', code: 'D-NOV26-019', t: 'Dyed rolls received back', when: '3 Dec 2026 · 15:10', where: 'Unit 3 inward', who: 'Sunita Jadhav', role: 'Supervisor',
        facts: [['Received', '94.6 kg · 183 pcs'], ['Short', '1 piece'], ['Shade check', 'OK against approved shade']], rem: '1 piece short. Noted on the dyer\'s account.', warn: true },
      { st: 'dye', cs: 'RC-DEC26-01', code: '', t: 'Claim on the dye house, closed', when: '3 Dec to 15 Dec 2026', where: 'Rangoli Dye House', who: 'Meera Kulkarni', role: 'Admin',
        facts: [['Short', '1 piece'], ['Debit note', 'DN-032'], ['Value', '₹290'], ['Taken off', '15 Dec payment']], rem: 'The dye house cut one piece for a shade test.', warn: true },
      { st: 'cut', code: 'D-NOV26-019', t: 'Cut into pieces', when: '4 Dec 2026 · 09:30', where: 'Unit 3 · cutting table 2', who: 'Rekha Bhosale', role: 'Cutter',
        facts: [['Pieces cut', '183'], ['Waste', '0.9 kg']] },
      { st: 'stitch', code: 'D-NOV26-019', t: 'Stitched and cleaned', when: '5 Dec 2026 · 10:15 to 14:50', where: 'Unit 3 · sewing machine S-07', who: 'Savita More', role: 'Stitcher',
        facts: [['Pieces', '182'], ['Rate', '₹1.80 per piece'], ['Rejected', '1 (hem torn)']], warn: true },
      { st: 'check', code: 'D-NOV26-019', t: 'Checked and folded', when: '6 Dec 2026 · 11:10', where: 'Unit 3 · checking table', who: 'Farida Mulla', role: 'Checker and folder',
        facts: [['Good', '180'], ['Seconds', '2 (pile pulled)']], warn: true },
      { st: 'pack', code: 'P-DEC26-0231', t: 'Packed in a bale', when: '6 Dec 2026 · 16:40', where: 'Unit 3 · godown rack A-02', who: 'Yusuf Patel', role: 'Packer',
        facts: [['Bale', '200 pcs · 104 kg'], ['From this roll', '180 pcs'], ['Also in the bale', '20 pcs from R-NOV26-139']] },
      { st: 'sale', code: 'INV-1182', t: 'Dispatched to the customer', when: '8 Dec 2026 · 12:20', where: 'Coastal Linen Traders', who: 'Meera Kulkarni', role: 'Admin',
        facts: [['Invoice', 'INV-1182'], ['Quantity', '15 bales · 3,000 pcs'], ['Transport', 'Shivneri Roadlines · L.R. 88402'], ['Truck', 'MH 13 CU 7781']] },
      { st: 'sale', cs: 'RB-DEC26-02', code: '', t: 'Buyer complaint on another bale of this invoice', when: '11 Dec 2026', where: 'Coastal Linen Traders', who: 'Meera Kulkarni', role: 'Admin',
        facts: [['Bale', TB.tag('P-DEC26-0238')], ['Oil stains', '40 of 200 pcs'], ['Credit note', 'CN-012, ₹1,240'], ['Goods', 'buyer keeps them at 20% off']], rem: 'Bale P-DEC26-0231 is not affected.', warn: true },
    ];
    const KNOWN = { 'Y-NOV26-14': 0, 'T-NOV26-09': 2, 'B-NOV26-031': 3, 'B-NOV26-028': 3, 'R-NOV26-142': 5, 'D-NOV26-019': 7, 'P-DEC26-0231': 12, 'INV-1182': 13 };
    const LETTER = { Y: ['yarn', 'Yarn lot', 'a batch of yarn received from a mill'], T: ['tfo', 'Twisted lot', 'yarn sent for TFO twisting and received back'], B: ['warp', 'Beam', 'one warp beam'], R: ['roll', 'Roll', 'one roll of towel fabric off a loom'], D: ['dye', 'Dye lot', 'rolls sent together for dyeing'], P: ['pack', 'Bale', 'one packed bale of towels'] };
    const co = P.co(), code = (params.code || { c2: 'R-DEC26-421', c3: 'R-DEC26-405' }[co] || 'R-NOV26-142').toUpperCase();
    const here = KNOWN[code] != null ? KNOWN[code] : 5;
    const known = KNOWN[code] != null;
    /* items that our companies sold, lent or worked on for each other: how they came from the mill lot. via = codes in between */
    const SRC = {
      'T-NOV26-12': { lot: 'Y-NOV26-14', via: [], by: 'c1', t: 'Twisted at Balaji Twisters', st: 'tfo', when: '27 Nov 2026', x: 'Two companies own a part of it: Yemul Industries and Yemul Udyog.' },
      'B-DEC26-121': { lot: 'Y-NOV26-12', via: ['T-DEC26-01'], by: 'c1', t: 'Warped by Yemul Industries', st: 'warp', when: '10 Dec 2026' },
      'B-DEC26-123': { lot: 'Y-NOV26-14', via: ['T-NOV26-09'], by: 'c1', t: 'Warped by Yemul Industries', st: 'warp', when: '12 Dec 2026' },
      'B-NOV26-062': { lot: 'Y-NOV26-06', via: ['T-NOV26-05'], by: 'c1', t: 'Warped by Yemul Industries', st: 'warp', when: '29 Nov 2026' },
      'B-NOV26-061': { lot: 'Y-OCT26-07', via: [], by: 'c1', t: 'Warped by Yemul Industries', st: 'warp', when: '28 Nov 2026' },
      'B-DEC26-126': { lot: 'Y-NOV26-06', via: ['T-NOV26-05'], by: 'c1', t: 'Warped by Yemul Industries', st: 'warp', when: '1 Dec 2026' },
      'R-DEC26-421': { lot: 'Y-NOV26-06', via: ['T-NOV26-05'], by: 'c2', t: 'Woven by Yemul Udyog', st: 'roll', when: '19 Dec 2026' },
      'R-DEC26-424': { lot: 'Y-NOV26-06', via: ['T-NOV26-05'], by: 'c2', t: 'Woven by Yemul Udyog', st: 'roll', when: '17 Dec 2026' },
      'R-DEC26-405': { lot: 'Y-NOV26-12', via: ['T-DEC26-01', 'B-DEC26-121'], by: 'c3', t: 'Woven by Madhavi Udyog', st: 'roll', when: '18 Dec 2026' },
      'R-DEC26-401': { lot: 'Y-OCT26-07', via: [], by: 'c3', t: 'Woven by Madhavi Udyog', st: 'roll', when: '8 Dec 2026' },
    };
    Object.assign(SRC, { 'B-DEC26-122': SRC['B-DEC26-121'], 'B-DEC26-124': SRC['B-DEC26-123'], 'R-DEC26-422': SRC['R-DEC26-421'], 'B-DEC26-127': Object.assign({}, SRC['B-DEC26-126'], { by: 'c2', t: 'Warped for Yemul Udyog', when: '18 Dec 2026' }) });
    TB.acct.of = params.of || ''; const acct = TB.stageAcct(code), src = SRC[code] || TB.acct.src(code), passed = P.ownSteps(code), chain = P.loanChain(code), lots = P.lots({ all: true }).concat([P.IMPORT], TB.acct.lots);
    const mineLot = lots.find((l) => l.code === code && P.show(l.co)) || lots.find((l) => l.code === code && passed.length);
    const own0 = !known && (P.casesOf(code).length > 0 || !!TB.THROUGH[code] || passed.length > 0 || !!src || !!chain || !!mineLot || !!acct);
    /* a chain of a company that this person may not see stays closed */
    const holder = known ? 'c1' : (src && src.by) || (mineLot && mineLot.co) || 'c1', may = !TB.coAllowed || !P.firms().length || TB.coAllowed().includes(holder) || passed.length > 0 || !!chain;
    const L = LETTER[code[0]] || LETTER.R;
    const parts = code.split('-');

    const css = `<style>
      .tr-find { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
      .tr-find input { height: 44px; flex: 1 1 260px; max-width: 380px; border: 2px solid var(--inv); border-radius: 9px; padding: 0 14px; font: 600 17px var(--f-mono); letter-spacing: .03em; background: var(--haldi-soft); }
      .tr-sum { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0; border-top: 1px solid var(--line-2); }
      .tr-sum div { padding: 12px 16px; border-right: 1px solid var(--line-2); }
      .tr-sum div:last-child { border-right: 0; }
      .tr-sum b { display: block; font-size: 20px; color: var(--head); font-variant-numeric: tabular-nums; }
      .tr-sum span { font-size: 12px; color: var(--muted); }
      .tr-sum[hidden] { display: none; }
      .tr-here .box { border: 2px solid var(--inv); background: var(--row-hover); box-shadow: var(--shadow); }
      .tr-here .hd::after { content: "You searched this"; font-size: 11px; font-weight: 700; background: var(--inv); color: var(--on-inv); padding: 1px 8px; border-radius: 10px; }
      .tr-i .facts .lu-l > span { color: var(--lu-fg); }
      .tr-i h4 { font-size: 14px; font-weight: 650; color: var(--head); }
      .tr-who { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin: 4px 0 8px; font-size: 12.5px; color: var(--muted); }
      .tr-anat { display: flex; gap: 6px; align-items: stretch; margin: 10px 0 4px; }
      .tr-anat div { flex: 1; border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; text-align: center; }
      .tr-anat b { display: block; font: 700 20px var(--f-mono); color: var(--head); }
      .tr-anat span { font-size: 11.5px; color: var(--muted); }
      .tr-lw { --tr-hole: var(--surface); }
      .tr-label { border: 1.5px solid var(--head); border-radius: 8px; padding: 12px; display: grid; grid-template-columns: minmax(0, 1fr) 92px; gap: 10px; background: var(--surface); position: relative; }
      .tr-label::before { content: ""; position: absolute; left: 50%; top: -9px; width: 14px; height: 14px; border-radius: 50%; background: var(--tr-hole, var(--surface)); border: 1.5px solid var(--head); transform: translateX(-50%); }
      .tr-label .c { font: 700 19px var(--f-mono); color: var(--head); letter-spacing: .02em; }
      .tr-label p { font-size: 12px; line-height: 1.45; }
      .tr-tree { display: grid; grid-template-columns: repeat(7, minmax(128px, 1fr)); gap: 10px; overflow-x: auto; padding-bottom: 4px; }
      .tr-col { border: 1px solid var(--line); border-radius: 9px; padding: 10px; background: var(--surface); border-top: 4px solid var(--c); display: flex; flex-direction: column; gap: 6px; position: relative; }
      .tr-col b { font-size: 22px; color: var(--head); line-height: 1.1; font-variant-numeric: tabular-nums; }
      .tr-col .q { font-size: 12px; color: var(--muted); }
      .tr-col .tag { align-self: flex-start; }
      .tr-col .more { font-size: 12px; color: var(--muted); }
      @media (max-width: 900px) { .tr-sum { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    </style>`;

    const ex = ['Y-NOV26-14', 'T-NOV26-09', 'B-NOV26-031', 'R-NOV26-142', 'D-NOV26-019', 'P-DEC26-0231', 'Y-DEC26-01', 'Y-DEC26-02', 'Y-NOV26-11', 'Y-NOV26-12', 'D-OCT26-004'].concat(P.firms().length > 1 ? ['Y-NOV26-18', 'R-DEC26-421', 'R-DEC26-405'] : []);
    const find = `<section class="card">
      <div class="card-b">
        <div class="tr-find">
          <input id="tr-code" type="text" value="${TB.esc(code)}" aria-label="Lot code">
          <button type="button" class="btn primary" id="tr-go" style="height:44px">Trace</button>
          <button type="button" class="btn" style="height:44px">Scan with camera</button>
          <span class="right seg" data-single="1"><button class="on">Whole journey</button><button>Back to raw yarn</button><button>Forward to customer</button></span>
        </div>
        <div class="row" style="margin-top:10px"><span class="sm muted">Try:</span>${ex.map((c) => TB.tag(c)).join('')}</div>
        ${known || own0 ? '' : `<div class="banner" style="margin:12px 0 0">The mock holds one sample chain. It is shown for any other code you type.</div>`}
        ${may && !passed.length && !chain && !P.show(holder) ? `<div class="banner" style="margin:12px 0 0">This code belongs to ${TB.esc(TB.coName(holder))}. ${TB.esc(P.whose())} is picked in the top bar.</div>` : ''}
      </div>
      <div class="tr-sum"${own0 || !may ? ' hidden' : ''}>
        <div><b>26 days</b><span>yarn received to towels dispatched</span></div>
        <div><b>15 steps</b><span>3 units and 2 jobworkers</span></div>
        <div><b>${new Set(STEPS.map((s) => s.who).concat('Rafiq Bagwan', 'Salim Attar')).size} people</b><span>handled this material</span></div>
        <div><b>184 → 180</b><span>pieces woven to good pieces (97.8%)</span></div>
        <div><b>3 notes</b><span>1 short at dyer, 1 reject, 2 seconds · 2 claims</span></div>
      </div>
    </section>`;

    if (!may) return P.mask(css + `<div class="stack">${find}<div class="card"><div class="empty"><b>This code belongs to a company you cannot open.</b><br>Ask a super admin for access.</div></div></div>`);

    /* what every stage did with this batch, and how much of its yarn is left (assets/lot-acct.js) */
    const account = acct ? TB.acctView.css + TB.acctView.stages(code) + TB.acctView.yarn(code) : '';

    const timeline = `<div class="tl">${STEPS.map((s, i) => `
      <div class="tl-i tr-i${i === here ? ' tr-here' : ''}" style="--dot:var(--st-${s.st})">
        <div class="box">
          <div class="hd">${TB.stage(s.st)}<h4>${s.t}</h4>${s.cs ? P.link(s.cs) : s.code.startsWith('INV') ? `<span class="pill plain">${s.code}</span>` : TB.tag(s.code)}<span class="when">${s.when}</span></div>
          <div class="tr-who">${TB.emp(s.who, s.role)}<span>at <b style="color:var(--text)">${s.where}</b></span></div>
          <div class="facts">${s.facts.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>
          ${s.rem ? `<div class="rem">Remark: ${s.rem}</div>` : ''}
        </div>
      </div>`).join('')}</div>`;

    const what = TB.card({
      title: 'What this code is',
      body: `<div class="row">${TB.tag(code, true)}${TB.stage(L[0], L[1])}</div>
        <div class="tr-anat">
          <div><b>${TB.esc(parts[0] || 'R')}</b><span>${L[1]}: ${L[2]}</span></div>
          <div><b>${TB.esc(parts[1] || 'NOV26')}</b><span>month it was made</span></div>
          <div><b>${TB.esc(parts[2] || '142')}</b><span>running number in that month</span></div>
        </div>
        <p class="sm muted" style="margin-top:8px">Read aloud as “${L[1].toLowerCase()}, ${TB.esc((parts[1] || 'NOV26').replace(/(\D+)(\d+)/, '$1 $2'))}, number ${TB.esc(String(parseInt(parts[2] || '142', 10)))}”. Letters used: <b>Y</b> yarn lot, <b>T</b> twisted lot, <b>B</b> beam, <b>R</b> roll, <b>D</b> dye lot, <b>P</b> bale.</p>`,
    });

    const also = TB.card({
      title: 'Also inside this towel', sub: 'A towel is made from more than one lot. All of them are linked.', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'p', t: 'Part' }, { k: 'c', t: 'Lot', f: (v) => TB.tag(v) }, { k: 'd', t: 'What' }],
        rows: [
          { p: 'Pile warp', c: 'B-NOV26-031', d: '2/20s from T-NOV26-09' },
          { p: 'Ground warp', c: 'B-NOV26-028', d: '2/20s from T-NOV26-09' },
          { p: 'Weft', c: 'Y-NOV26-11', d: '10s OE, Krishna Valley Yarns' },
          { p: 'Same bale', c: 'R-NOV26-139', d: '20 pcs, ' + TB.loom(28, { long: true }) },
        ],
      }),
    });

    const weight = TB.card({
      title: 'Weight along the way', sub: 'This roll only, kg',
      body: TB.hbars([
        { t: 'Yarn issued', v: 99.2, c: 'var(--st-yarn)' }, { t: 'Grey roll', v: 96, c: 'var(--st-roll)' },
        { t: 'After dyeing', v: 94.6, c: 'var(--st-dye)' }, { t: 'Good towels', v: 93.6, c: 'var(--st-pack)' },
      ], { max: 100, fmt: (v) => TB.n(v, 1) + ' kg' }) + `<p class="sm muted" style="margin-top:10px">Kept from yarn to good towels: <b style="color:var(--text)">94.4%</b>. November average for this product: 92.7%.</p>`,
    });

    /* expected against actual along the chain: standards from TB.STANDARDS, recipe of the 30 x 60 bath towel */
    const C = TB.calc, r = C.recipe('BT-3060-450'), per = C.perTowel('BT-3060-450', true), T = TB.STANDARDS.tol, one = (x) => TB.n(x, 1);
    const eRow = (st, what, i, e, a, u, d, limit, o = {}) => ({ st, what, i, e: `${TB.n(e, d)} ${u}`, a: `<b>${TB.n(a, d)}</b> ${u}`, v: TB.pill(C.signed(C.variance(a, e)), C.tone(C.variance(a, e), limit, o.side)), l: o.loss != null ? TB.pill(TB.pct(o.loss), C.lossTone(o.loss, o.lim || C.limit(o.k))) + `<span class="sub">limit ${TB.pct(o.lim || C.limit(o.k))}</span>` : `<span class="muted sm">within ${limit}%</span>`, w: o.w });
    const room = (k) => C.limit(k) - C.std(k);
    const checks = [
      eRow('tfo', 'Twisted yarn back', 3, C.weightBack(3000, C.std('tfo')), 2979, 'kg', 0, room('tfo'), { side: 'low', k: 'tfo', loss: C.lossPct(3000, 2979), w: `3,000 kg less ${C.std('tfo')}%` }),
      { st: 'warp', what: 'Metres on the beam', i: 6, e: '-', a: '<b>2,400</b> m', v: TB.pill('No check'), l: '<span class="muted sm">ends not recorded</span>', w: '420 kg. Fill the number of ends on the beam to check it' },
      eRow('weave', 'Fabric from the yarn issued', 11, C.yarnToFabric(99.2, C.std('weave'), r.kgm.total), 284, 'm', 0, T.weight, { side: 'low', k: 'weave', loss: C.lossPct(99.2, 96), w: `99.2 kg less ${C.std('weave')}%, at ${TB.n(r.kgm.total, 3)} kg a metre` }),
      eRow('roll', 'Weight of the roll', 10, 284 * r.kgm.total, 96, 'kg', 1, T.weight, { w: `284 m × ${TB.n(r.kgm.total, 3)} kg` }),
      eRow('roll', 'Pieces in the roll', 15, C.rollPieces(284, r.lenM, r.hemM, r.across), 184, 'pcs', 0, T.pieces, { w: `284 m ÷ ${TB.n(r.pieceM, 3)} m` }),
      eRow('dye', 'Weight back from dyeing', 16, C.weightBack(96, C.std('dye')), 94.6, 'kg', 1, room('dye'), { side: 'low', k: 'dye', lim: TB.jw && TB.jw.lot('D-NOV26-019') ? TB.jw.lotRule(TB.jw.lot('D-NOV26-019')).limit : 0, loss: C.lossPct(96, 94.6), w: `96 kg less ${C.std('dye')}%` }),
      eRow('stitch', 'Pieces after stitching', 17, Math.round(C.goodPieces(183, C.std('stitch'))), 182, 'pcs', 0, T.pieces, { side: 'low', k: 'stitch', loss: C.lossPct(183, 182), w: `183 pcs less ${C.std('stitch')}%` }),
      eRow('check', 'Good pieces after checking', 17, Math.round(C.goodPieces(182, C.std('check'))), 180, 'pcs', 0, T.pieces, { side: 'low', k: 'check', loss: C.lossPct(182, 180), w: `182 pcs less ${C.std('check')}%` }),
    ];
    const eGood = Math.floor(99200 / per.total);
    const expected = TB.card({
      title: 'Expected against actual', sub: 'Roll R-NOV26-142 and its lots, checked with the mill\'s standard losses', flush: true, right: TB.btn('Yield calculator', 'sm', '#/calc'),
      body: TB.table({ dense: true, cols: [
        { k: 'what', t: 'Step', f: (v, x) => `${TB.stage(x.st)} ${v}` }, { k: 'e', t: 'Expected', num: true, nowrap: true }, { k: 'a', t: 'Actual', num: true, nowrap: true }, { k: 'v', t: 'Variance' }, { k: 'l', t: 'Loss and limit', nowrap: true }, { k: 'w', t: 'How', f: (v, x) => C.line(x.i, v) },
      ], rows: checks })
        + `<div style="padding:12px 16px">${C.box('Overall, from yarn issued to the loom to good towels', `<div class="row" style="gap:6px 8px">${C.chip(eGood, 180, 'pcs', T.weight, { side: 'low' })}${C.chip(per.yield, (180 * 520) / 992, '% kept', T.weight, { d: 1, side: 'low', e: 'Standard' })}</div>${C.line(18, `99.2 kg × 1,000 ÷ ${one(per.total)} g of yarn per good towel = ${TB.n(eGood)} pieces`)}${C.line(20, `(180 − ${eGood}) ÷ ${eGood} × 100 = ${C.signed(C.variance(180, eGood))}`)}`)}</div>`,
    });

    /* a drawn stand-in for a QR code: fixed pattern, not scannable */
    const qr = (() => {
      const n = 21; let s = '', seed = 7;
      const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      const finder = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let on;
        if (finder(x, y)) { const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y; on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5); }
        else on = rnd() > 0.52;
        if (on) s += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
      }
      return `<svg viewBox="-1 -1 23 23" width="92" height="92" role="img" aria-label="QR code placeholder" fill="#1b2140">${s}</svg>`;
    })();
    const label = TB.card({
      title: 'Tag printed for this item', sub: 'Tied to the roll. Scan it with the phone to open this page.',
      body: `<div class="tr-lw"><div class="tr-label paper-light"><div><div class="c">R-NOV26-142</div><p><b>Bath towel 30 × 60 · 450 GSM</b><br>Plain dobby · grey<br>284 m · 184 pcs · 96 kg<br>${TB.esc(P.firm('c1').name)}<br>Unit 1 · Loom 27<br>Doffed 26 Nov 2026 · shift A<br>Weaver: Imran Shaikh and 2 more<br>Yarn lot: Y-NOV26-14</p></div><div>${qr}</div></div></div>`,
    });

    let shifts = ''; try { shifts = TB.card({ title: 'Woven over 9 shifts', sub: '284 m on ' + TB.loom(27, { long: true, text: true }) + ', 23 to 26 Nov 2026', flush: true, body: TB.ls.rollTable('R-NOV26-142') }); } catch (e) { /* loom rules not loaded: the step above says the same in words */ }
    const col = (st, title, big, q, codes, more) => `<div class="tr-col" style="--c:var(--st-${st})">${TB.stage(st, title)}<b>${big}</b><span class="q">${q}</span>${codes.map((c) => TB.tag(c)).join('')}${more ? `<span class="more">${more}</span>` : ''}</div>`;
    /* the same numbers as the account of the yarn lot */
    const YA = TB.stageAcct('Y-NOV26-14').stages, g = (k) => YA.find((x) => x.st === k), YT = TB.acct.total({ stages: YA }), wp = g('warp').det, beamsN = 12, dyeN = new Set(g('dye').det.map((e) => e.code)).size, dyeOpen = g('dye').left.length, bales = Math.round(YT.packed / 200);
    const tree = TB.card({
      title: 'Everything made from yarn lot Y-NOV26-14',
      sub: 'Forward trace: one batch of 100 bags, followed to the customers who received it',
      right: TB.btn('Download as Excel', 'sm'),
      body: `<div class="tr-tree">
        ${col('yarn', 'Yarn lot', '5,000 kg', '100 bags · 12 Nov 2026', ['Y-NOV26-14'])}
        ${col('tfo', 'Twisted lots', '2', '4,966 kg back · loss 34 kg', ['T-NOV26-09', 'T-NOV26-12'], P.firms().length > 1 ? '600 kg of T-NOV26-12 belongs to Yemul Udyog' : '')}
        ${col('warp', 'Beams', String(beamsN), `${TB.n(wp.reduce((q, e) => q + Number(/([\d,]+) m$/.exec(e.q)[1].replace(/,/g, '')), 0))} m warped`, ['B-NOV26-028', 'B-NOV26-031', 'B-DEC26-112'], '+ 9 more')}
        ${col('roll', 'Rolls', String(g('weave').outSub.split(' · ')[1].split(' ')[0]), `${TB.n(g('roll').in)} kg of fabric`, ['R-NOV26-139', 'R-NOV26-142', 'R-DEC26-381'], `+ ${Number(g('weave').outSub.split(' · ')[1].split(' ')[0]) - 3} more`)}
        ${col('dye', 'Dye lots', String(dyeN), `${dyeN - dyeOpen} back · ${dyeOpen} at the dyer`, ['D-NOV26-019', 'D-NOV26-015', 'D-DEC26-016'], `+ ${dyeN - 3} more`)}
        ${col('pack', 'Bales', `about ${bales}`, `${TB.n(YT.packed)} pcs packed`, ['P-DEC26-0231'], '')}
        ${col('sale', 'Customers', '1', `${TB.n(YT.sent)} pcs dispatched`, [], g('sale').outSub)}
      </div>
      <p class="sm muted" style="margin-top:10px">Still inside: ${TB.acct.q(YT.leftKg, 'kg')} and ${TB.acct.q(YT.leftPcs, 'pcs')}. The account of the yarn lot says where and why.</p>`,
    });

    /* codes with a return, a claim or an agent, but outside the sample chain: show their own steps */
    const cases = known ? [] : P.casesOf(code);
    if (!known && own0) {
      /* today's truck is not in the store yet */
      const NEW = { 'Y-DEC26-06': { co: 'c1', code: 'Y-DEC26-06', date: '26 Dec 2026', time: '10:15', count: '10s OE', color: 'Grey', mill: 'Krishna Valley Yarns', bags: 120, kgBag: 50, kg: 6000, bill: 'KV-10042', lr: '88533', truck: 'MH 13 CU 7781', receiver: 'Balu Shinde', at: 'Unit 1 gate' } };
      const lot = mineLot || lots.find((l) => l.code === code) || NEW[code], fee = P.fee(code);
      const own = [];
      /* a mill lot that is fully used and no longer on Yarn stock. The same bill as on Suppliers */
      const OLD = { 'Y-NOV26-06': { date: '4 Nov 2026', time: '11:20', at: 'Unit 1 gate', receiver: 'Balu Shinde', mill: 'Sri Lakshmi Spinners', count: '20s carded', kg: 4000, bill: 'SLS/4452' } };
      const mill = src && (lots.find((l) => l.code === src.lot) || OLD[src.lot]);
      /* the mill lot first, then what was made of it, so the supplier stays visible after a sale, a loan or a jobwork */
      if (src) own.push({ st: 'yarn', code: src.lot, co: 'c1', d: mill ? mill.date : '10 Nov 2026', t: 'Yarn received from the mill', when: mill ? `${mill.date} · ${mill.time}` : '10 Nov 2026 · 11:30', where: mill ? mill.at : 'Unit 1 gate', who: mill ? mill.receiver : 'Balu Shinde', role: 'Store', facts: [['Mill', mill ? mill.mill : 'Sri Lakshmi Spinners'], ['Yarn', mill ? mill.count : '20s carded'], ['Quantity', `${P.nk(mill ? mill.kg : 5000)} kg`], ['Bill', mill ? mill.bill : 'SLS/4463']] });
      if (src) own.push({ st: src.st, code, co: src.by, d: src.when, t: src.t, when: src.when, where: TB.coName(src.by), who: { tfo: 'Balu Shinde', warp: 'Shankar Mhetre', roll: src.by === 'c3' ? 'Shailesh Nandal' : 'Ramdas Phadke' }[src.st], role: { tfo: 'Store keeper', warp: 'Warper', roll: 'Supervisor' }[src.st], facts: [['Mill lot', TB.tag(src.lot)]].concat(src.via.length ? [['Through', src.via.map((v) => TB.tag(v)).join(' ')]] : []), rem: src.x || '' });
      if (chain && chain.lot !== code) { const f = lots.find((l) => l.code === chain.lot); if (f) own.push({ st: 'yarn', code: f.code, co: f.co, d: f.date, t: 'The lent lot was received from the mill', when: `${f.date} · ${f.time}`, where: f.at, who: f.receiver, role: 'Store', facts: [['Mill', f.mill], ['Bill', f.bill], ['Quantity', `${P.nk(f.kg)} kg`]] }); }
      if (lot) own.push({ st: 'yarn', code, co: lot.co, d: lot.date, t: lot.own ? 'Yarn received from own company' : 'Yarn received', when: `${lot.date} · ${lot.time}`, where: lot.at, who: lot.receiver, role: 'Store', facts: [['Yarn', `${lot.count}, ${String(lot.color || 'grey').toLowerCase()}`], ['Mill', lot.mill], ['Bought', lot.own ? `<a href="#/${lot.link}">${lot.own}</a>` : P.via(code)], ['Quantity', `${lot.bags} bags × ${P.nk(lot.kgBag)} kg · ${P.nk(lot.kg)} kg`], ['Bill', lot.bill], ['Truck', `${lot.truck} · L.R. ${lot.lr}`]].concat(fee ? [['Agent commission', `${P.rs(fee.net)}${fee.off ? `, after ${P.rs(fee.off)} taken off` : ''}, ${fee.a.pays === 'we' ? 'we pay' : 'supplier pays'}`]] : []) });
      if (code === 'Y-DEC26-01') own.push({ st: 'warp', d: '15 Dec 2026', co: 'c1', code: 'B-DEC26-104', t: 'Part used for the border', when: '15 Dec 2026', where: 'Unit 2 · warping machine W-1', who: 'Vithal Kore', role: 'Warper', facts: [['Used', '190 kg'], ['For', TB.loom(9, { long: true })], ['Rolls made', '26']] });
      /* loans, sales and jobwork between our companies, also of the codes this item was made from */
      const seen = {}; (src ? src.via : []).concat(code).forEach((c) => P.ownSteps(c).forEach((q) => { if (seen[q.no + q.t]) return; seen[q.no + q.t] = 1; own.push({ st: q.st, d: q.d, lk: q, code: '', co: q.x.from, co2: q.x.to, t: q.t, when: q.d, where: '', who: '', facts: (c === code ? [] : [['For', TB.tag(c)]]).concat(q.facts), rem: q.rem }); }));
      const strip = chain ? `<div class="row" style="gap:6px 8px">${chain.trace.map(([a, b]) => `<span>${/^[YTBRDP]-/.test(a) ? TB.tag(a) : /^ML-/.test(a) ? `<a class="b" href="#/loans?loan=${a}">${a}</a>` : `<b>${TB.esc(a)}</b>`} <span class="sm muted">${TB.esc(b)}</span></span>`).join('<span class="muted" aria-hidden="true">›</span>')}</div>` : '';
      const box = (s) => `<div class="tl-i tr-i" style="--dot:var(--st-${s.st})"><div class="box"><div class="hd">${TB.stage(s.st)}<h4>${s.t}</h4>${s.lk ? `<a class="pill info" href="#/${s.lk.link}">${s.lk.no}</a>` : s.cs ? P.link(s.cs) : TB.tag(s.code)}${s.co && P.firms().length > 1 ? `${TB.coTag(s.co)}${s.co2 ? `<span class="sm muted">to</span>${TB.coTag(s.co2)}` : ''}` : ''}<span class="when">${s.when}</span></div><div class="tr-who">${s.who ? TB.emp(s.who, s.role) : ''}<span>${s.where ? `at <b style="color:var(--text)">${s.where}</b>` : ''}</span></div><div class="facts">${s.facts.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}</div>${s.more || ''}${s.rem ? `<div class="rem">${s.rem}</div>` : ''}</div></div>`;
      cases.slice().sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).forEach((c) => own.push({ st: c.side === 'sell' ? 'sale' : c.job ? c.job.process : 'yarn', cs: c.id, d: c.date, co: c.co, code: '', t: c.title, when: c.date, where: c.party, who: c.tl[0][1], role: c.open ? 'Case is open' : 'Case is closed', facts: c.sum.map(([k, v]) => [k, `${P.nk(v)} ${c.u}`]).concat(c.note ? [['Note', `${c.note}, ${P.rs(P.val(P.note(c.note)))}`]] : []), more: `<div style="margin:12px 0 4px">${P.chain(c.id)}</div>`, rem: c.decide }));
      own.sort((a, b) => (Date.parse(a.d) || 0) - (Date.parse(b.d) || 0));
      const rec = D.RECORDS.find((x) => x.id === code) || D.RECORDS.find((x) => cases.some((c) => c.id === x.id));
      const proof = cases.flatMap((c) => c.proof || []);
      return P.mask(css + `<div class="stack">${find}${account}
        <div class="grid s21" style="align-items:start">${TB.card({ title: 'Journey', sub: 'Only the steps this mock holds for this code: how it was bought, moves between our companies, returns and claims.', body: `<div class="tl">${own.map(box).join('')}</div>` })}
          <div class="stack">${what}${strip ? TB.card({ title: 'From the mill to the towel, through a loan', body: strip }) : ''}${proof.length ? TB.card({ title: 'Rolls made with it that failed', body: `<div class="row" style="gap:5px">${proof.map((x) => TB.tag(x)).join('')}</div>` }) : ''}${rec && P.show(rec.co) ? D.panel(rec.type, rec.id) : ''}</div></div>
        ${TB.note('A return, a claim, a loan or a sale between our companies is a step in the journey, like twisting or dyeing. The code does not change when the goods move to another of our companies. Prices between them are only on <a href="#/inter-company">Sale and jobwork</a>. So a search on any code shows what came back, who pays and which papers prove it.')}</div>`);
    }

    return P.mask(css + `<div class="stack">
      ${find}${account}
      ${TB.note('One code per item, short enough to say on the phone: stage letter, month, running number. The month is written as a word (NOV26), so nobody mixes it up with a date. The code is created when the item is made (yarn on inward, twisted lot when the TFO delivery is written, as in the notebook: “code generate”). The system keeps the links between codes, so one search goes both ways.')}
      <div class="grid s21">
        ${TB.card({ title: 'Journey', sub: 'Oldest step first. Each box is one register entry.', body: timeline })}
        <div class="stack">${what}${label}${shifts}${also}${weight}</div>
      </div>
      ${expected}
      ${TB.note(`Weaving is amber: 99.2 kg went to the loom and 96 kg came off, a loss of 3.2% against the 2.5% limit. Loom speed is fine: 284 m in 9 shifts is ${TB.n(284 / 9, 1)} m a shift, and a jacquard powerloom at 150 RPM gives about ${TB.n(C.shiftMetres('BT-3060-450', 'JP'), 0)} m (formula 12).`)}
      ${tree}
      ${TB.note(`If a customer complains about one bale, open the bale code and go back: ${TB.loom(27, { long: true })}, weaver, shift, beam, yarn lot and mill are all on this page. If a mill sends bad yarn, open the yarn lot and go forward: every roll, bale and customer that got it.`)}
    </div>`);
  },
  mount(el, ctx) {
    TB.acctView.mount(el, (ctx && ctx.params) || {});
    const go = () => { const v = el.querySelector('#tr-code').value.trim(); if (v) location.hash = '#/trace?code=' + encodeURIComponent(v.toUpperCase()); };
    el.querySelector('#tr-go').addEventListener('click', go);
    el.querySelector('#tr-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  },
});
