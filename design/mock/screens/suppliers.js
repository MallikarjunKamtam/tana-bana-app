/* Suppliers: everyone we buy from or pay for work (yarn mills, packing, spares, TFO and dyeing jobworkers, transporters, services),
   with the profile of one selected supplier. Phone numbers and GSTINs are dummies. Balances match Parties and Jobwork balance. */
TB.screen({
  id: 'suppliers',
  title: 'Suppliers',
  sub: 'Everyone we buy from or pay for work: yarn, packing, spares, TFO and dyeing jobwork, transport and services · phones and GSTINs are dummies',
  actions: () => TB.btn('Export list') + TB.btn('Add supplier', 'primary'),
  render({ db, state }) {
    const P = TB.purchase, co = P.co(), main = P.show('c1');
    const css = `<style>
      .sp-tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; padding: 10px 16px; border-bottom: 1px solid var(--line-2); }
      .sp-tools .chip b { font-weight: 700; font-variant-numeric: tabular-nums; margin-left: 2px; }
      .sp-tools .chip:not(.on) b { color: var(--muted); }
      .sp-tools input[type="search"] { height: 32px; border: 1px solid var(--line); border-radius: 7px; padding: 0 10px; width: 250px; max-width: 100%; margin-left: auto; background: var(--field); font-size: 13px; }
      .sp-tbl .tbl td { font-size: 12.5px; vertical-align: top; }
      .sp-tbl .tbl td, .sp-tbl .tbl th { padding-left: 8px; padding-right: 8px; }
      .sp-tbl .tbl td .stage, .sp-tbl .tbl td .pill { font-size: 11px; padding: 0 6px; }
      .sp-tbl tr.sp-sel td { background: var(--brand-soft); }
      .sp-tbl tr.sp-sel td:first-child { box-shadow: inset 3px 0 0 var(--brand); }
      .sp-gst { font-family: var(--f-mono); font-size: 11.5px; color: var(--text); }
      .sp-dummy { font-family: var(--f-ui); font-size: 9.5px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--warn); background: var(--warn-soft); border-radius: 4px; padding: 0 4px; margin-left: 4px; }
      .sp-yr { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
      .sp-yr i { display: block; width: 56px; height: 5px; background: var(--line-2); border-radius: 3px; overflow: hidden; }
      .sp-yr i b { display: block; height: 100%; background: var(--st-yarn); border-radius: 3px; }
      .sp-empty { padding: 26px 16px; text-align: center; color: var(--muted); }
      .sp-pg { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .sp-pg > div { padding: 0 20px; border-left: 1px solid var(--line-2); min-width: 0; }
      .sp-pg > div:first-child { padding-left: 0; border-left: 0; }
      .sp-pg > div:last-child { padding-right: 0; }
      .sp-head { display: flex; gap: 12px; align-items: center; }
      .sp-logo { width: 46px; height: 46px; border-radius: 10px; background: var(--st-yarn-bg); color: var(--st-yarn-fg); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; flex: none; }
      .sp-sec { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin: 14px 0 8px; padding-top: 10px; border-top: 1px dashed var(--line); }
      .sp-pg > div > .sp-sec:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
      .sp-rates { display: grid; grid-template-columns: 1fr max-content; gap: 4px 12px; font-size: 13px; }
      .sp-rates b { text-align: right; font-variant-numeric: tabular-nums; }
      .sp-rates small { display: block; color: var(--muted); font-size: 11.5px; }
      .sp-li { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
      .sp-li .bar { width: 4px; align-self: stretch; border-radius: 2px; background: var(--line); flex: none; }
      .sp-li.bad .bar { background: var(--bad); } .sp-li.warn .bar { background: var(--warn); } .sp-li.ok .bar { background: var(--ok); } .sp-li.info .bar { background: var(--info); }
      .sp-li .t { font-weight: 600; font-size: 13px; } .sp-li .d { color: var(--muted); font-size: 12.5px; }
      .sp-now { display: grid; grid-template-columns: max-content minmax(0, 1fr) max-content; gap: 7px 10px; align-items: center; font-size: 12.5px; margin-top: 10px; }
      .sp-now i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; }
      .sp-now .num { font-weight: 650; }
      .sp-now .tg { display: flex; flex-wrap: wrap; gap: 4px; }
      .sp-notes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: start; }
      @media (max-width: 1100px) {
        .sp-pg, .sp-notes { grid-template-columns: minmax(0, 1fr); }
        .sp-pg > div { padding: 0; border-left: 0; }
        .sp-pg > div + div { margin-top: 16px; }
      }
      .sp-tbl .tbl td:last-child { min-width: 122px; } .sp-tbl .tbl td:last-child a { white-space: nowrap; }
      @media (max-width: 1100px) { .sp-pg svg { max-width: 520px; } .sp-tbl .tbl td:nth-child(3) { min-width: 150px; } }
      @media (max-width: 1024px) { .sp-tools .sp-chips { flex: 1 1 100%; } .sp-tools input[type="search"] { margin-left: 0; } }
      @media (max-width: 600px) {
        .sp-tools { padding: 10px 12px; }
        .sp-tools input[type="search"] { width: 100%; height: 40px; }
      }
    </style>`;

    const money = !state || ['super', 'admin'].includes(state.role);
    const ph = (n) => '+91 90000 ' + String(n).padStart(5, '0');
    const gst = (g) => (g ? `<span class="sp-gst">${g}</span><span class="sp-dummy">dummy</span>` : '<span class="muted">No GSTIN, foreign supplier</span>');
    const KIND = { yarn: ['Yarn', 'yarn'], pack: ['Packing', 'pack'], spare: ['Spares', 'cut'], tfo: ['TFO jobwork', 'tfo'], dye: ['Dyeing jobwork', 'dye'], trans: ['Transport', 'sale'], other: ['Other', 'check'] };
    const kindChip = (k) => TB.stage(KIND[k][1], KIND[k][0]);

    /* all 21 suppliers, largest this year first. The first 16 are the ones on the Parties screen, same contacts, GSTINs and balances.
       m = bought in December so far, y = bought this financial year (from 1 Apr 2026), owe = what we owe now,
       with = kg of our material lying with a jobworker (same as Jobwork balance), soon = due by 2 Jan, over = part overdue */
    const ALL = [
      { n: 'Sri Lakshmi Spinners', city: 'Coimbatore', k: 'yarn', c: 'R. Senthil Kumar', p: 10011, g: '33DUMMY0011A1Z1', w: 'Yarn: 20s carded grey, 100 bag lots', m: 1245000, y: 29000000, last: 'Y-DEC26-03', tag: true, lastD: '12 Dec 2026', owe: 2140000, due: ['Due 12 Jan', 'info'], q: ['On time', 'ok', '3 kg short in 15,000'], sel: true },
      { n: 'Godavari Cotspin', city: 'Aurangabad', k: 'yarn', c: 'Sanjay Deshmukh', p: 10012, g: '27DUMMY0012A1Z2', w: 'Yarn: 16s, 20s and 30s, combed and carded', m: 2210700, y: 25500000, last: 'Y-DEC26-05', tag: true, lastD: '21 Dec 2026', owe: 1490000, due: ['Due 5 Jan', 'info'], q: ['34.9% rejected', 'bad', '1 truck refused, wrong count'],
        by: { c2: { m: 243900, y: 2860000, owe: 310000, last: 'Y-DEC26-09', lastD: '24 Dec 2026', q: ['On time', 'ok'] }, c3: { m: 100800, y: 910000, owe: 105840, last: 'Y-DEC26-08', lastD: '24 Dec 2026', q: ['On time', 'ok'] } } },
      { n: 'Krishna Valley Yarns', city: 'Sangli', k: 'yarn', c: 'Vinod Patil', p: 10013, g: '27DUMMY0013A1Z3', w: 'Yarn: 10s OE weft, dyed border yarn', m: 1231200, y: 14500000, last: 'Y-DEC26-04', tag: true, lastD: '18 Dec 2026', owe: 1230000, due: ['Due 1 Jan', 'warn'], soon: true, q: ['Colour bleeds', 'bad', '410 kg going back, 2 bags torn'], by: { c3: { m: 0, y: 240000, owe: 0, last: 'Y-SEP26-14', lastD: '18 Sep 2026', q: ['On time', 'ok'] } } },
      { n: 'Rangoli Dye House', city: 'Solapur', k: 'dye', c: 'Raju Kotgonde', p: 10043, g: '27DUMMY0043A1Z3', w: 'Dyeing and bleaching of grey rolls', m: 37547, y: 3860000, last: 'D-DEC26-021', tag: true, lastD: '21 Dec 2026', with: 6118, lots: 4, owe: 37547, due: ['Due 2 Jan', 'warn'], soon: true, q: ['1 lot 31 days', 'bad', '1 wrong shade, loss 1.69%'] },
      { n: 'Nilecot Fine Yarns', city: 'Egypt', k: 'yarn', imp: true, c: 'Rehan Kapadia', cSub: 'of our agent', p: 10014, g: null, w: 'Imported 30s combed long staple yarn for 500 GSM jacquard', m: 0, y: 3840000, last: 'Y-OCT26-07', tag: true, lastD: '9 Oct 2026', lastSub: 'bill of entry kept', owe: 0, due: ['Paid in advance', ''], q: ['41 days by sea', 'info', '2 lots this year'] },
      { n: 'Indigo Process Works', city: 'Ichalkaranji', k: 'dye', c: 'Abhijit Mane', p: 10044, g: '27DUMMY0044A1Z4', w: 'Bleaching and dyeing, mainly white', m: 47539, y: 2940000, last: 'D-DEC26-024', tag: true, lastD: '22 Dec 2026', lastSub: 'part back', with: 3732, lots: 3, owe: 47539, due: ['Due 10 Jan', 'info'], q: ['1 late lot', 'bad', '2 pcs short'] },
      { n: 'Shree Ganesh Packaging', city: 'Solapur', k: 'pack', c: 'Ganesh Bhandari', p: 10021, g: '27DUMMY0021A1Z4', w: 'Poly bags, labels, strapping, stickers', m: 162700, y: 1410000, last: 'PM-0091', lastD: '22 Dec 2026', owe: 68400, due: ['Due 31 Dec', 'warn'], soon: true, q: ['On time', 'ok'] },
      { n: 'Balaji Twisters', city: 'Ichalkaranji', k: 'tfo', c: 'Balaji Kolekar', p: 10041, g: '27DUMMY0041A1Z1', w: 'TFO doubling and twisting, 2/20s', m: 55440, y: 980000, last: 'T-DEC26-01', tag: true, lastD: '9 Dec 2026', with: 3000, lots: 1, owe: 55440, due: ['Due 8 Jan', 'info'], q: ['On time', 'ok', 'loss 0.81% of 1.5%'] },
      { n: 'Om Sai Doubling', city: 'Solapur', k: 'tfo', c: 'Sainath Gurram', p: 10042, g: '27DUMMY0042A1Z2', w: 'TFO doubling, 2/16s and 2/30s', m: 83636, y: 760000, last: 'T-DEC26-03', tag: true, lastD: '20 Dec 2026', lastSub: 'part back', with: 3420, lots: 2, owe: 83636, due: ['Due 15 Jan', 'info'], q: ['1 late lot', 'bad', 'loss 1.35% of 1.5%'] },
      { n: 'Sangam Loom Spares', city: 'Ichalkaranji', k: 'spare', c: 'Ajit Magdum', p: 10031, g: '27DUMMY0031A1Z7', w: 'Shuttles, pickers, heald wire, hooks, reeds', m: 99200, y: 640000, last: 'SP-0140', lastD: '24 Dec 2026', owe: 23580, over: 7840, due: ['₹7,840 late', 'bad'], q: ['On time', 'ok'] },
      { n: 'Shivneri Roadlines', city: 'Solapur', k: 'trans', c: 'Dnyaneshwar Shinde', p: 10061, g: '27DUMMY0061A1Z1', w: 'Yarn in from mills, towels out to Mumbai and Hyderabad', m: 58600, y: 510000, last: 'L.R. 88530', lastD: '25 Dec 2026', owe: 42300, due: ['Due 31 Dec', 'warn'], soon: true, q: ['On time', 'ok'] },
      { n: 'Precision Rapier Parts', city: 'Surat', k: 'spare', c: 'Hitesh Patel', p: 10032, g: '24DUMMY0032A1Z8', w: 'Rapier tapes and grippers', none: true, m: 36400, y: 390000, last: 'SP-M-011', lastD: '5 Dec 2026', owe: 17100, due: ['Due 2 Jan', 'warn'], soon: true, q: ['Tapes wear early', 'warn', '6 weeks, not 10'], by: { c2: { m: 22150, y: 250000, owe: 17100, last: 'SP-U-030', lastD: '3 Dec 2026' }, c3: { m: 14250, y: 140000, owe: 0, last: 'SP-M-011', lastD: '5 Dec 2026', q: ['On time', 'ok'] } } },
      { n: 'Mahalaxmi Corrugators', city: 'Solapur', k: 'pack', c: 'Suresh Kale', p: 10022, g: '27DUMMY0022A1Z5', w: 'Cartons for export orders', m: 41800, y: 360000, last: 'PM-0092', lastD: '25 Dec 2026', owe: 30400, due: ['Due 24 Jan', 'info'], q: ['On time', 'ok'] },
      { n: 'Siddheshwar Bale Cloth', city: 'Solapur', k: 'pack', c: 'Mallinath Swami', p: 10023, g: '27DUMMY0023A1Z6', w: 'Bale cloth for domestic bales', m: 31500, y: 270000, last: 'PM-0090', lastD: '19 Dec 2026', owe: 0, q: ['On time', 'ok'] },
      { n: 'Bhima Cargo', city: 'Pune', k: 'trans', c: 'Amol Jagtap', p: 10062, g: '27DUMMY0062A1Z2', w: 'Yarn from Aurangabad and Sangli, towels to Tiruppur', m: 24900, y: 230000, last: 'L.R. 55120', lastD: '21 Dec 2026', owe: 18600, due: ['Due 5 Jan', 'info'], cs: ['RB-DEC26-03'], q: ['1 wet bale', 'warn', 'payment held'], by: { c2: { m: 0, y: 14000, owe: 0, last: 'L.R. 55133', lastD: '24 Dec 2026', cs: [], q: ['On time', 'ok'] } } },
      { n: 'Sahyog Harness Works', city: 'Ichalkaranji', k: 'other', c: 'Prashant Gurav', p: 10034, g: '27DUMMY0034A1Z1', w: 'Jacquard harness tying and card punching for new designs', m: 18500, y: 146000, last: 'Bill SH-219', lastD: '11 Dec 2026', owe: 0, q: ['On time', 'ok'], by: { c3: { m: 5500, y: 31000, owe: 0, last: 'Bill SH-214', lastD: '4 Dec 2026' } } },
      { n: 'Jai Bearing House', city: 'Solapur', k: 'spare', c: 'Prakash Jain', p: 10033, g: '27DUMMY0033A1Z9', w: 'Bearings, V-belts, sewing needles', m: 6600, y: 92000, last: 'SP-0139', lastD: '21 Dec 2026', owe: 6600, due: ['Due 20 Jan', 'info'], q: ['On time', 'ok'], by: { c2: { m: 0, y: 12000, owe: 0, last: 'SP-U-024', lastD: '30 Oct 2026' } } },
      { n: 'Ujwal Electricals', city: 'Solapur', k: 'other', c: 'Kiran Waghmare', p: 10035, g: '27DUMMY0035A1Z2', w: 'Loom motor rewinding and panel repairs, on call', m: 12400, y: 88000, last: 'Bill UE-0571', lastD: '19 Dec 2026', owe: 0, q: ['Comes same day', 'ok'], by: { c2: { m: 3200, y: 16000, owe: 0, last: 'Bill UE-0566', lastD: '15 Dec 2026' }, c3: { m: 0, y: 8000, owe: 0, last: 'Bill UE-0540', lastD: '21 Nov 2026' } } },
      { n: 'Shakti Lubricants', city: 'Solapur', k: 'other', c: 'Rajesh Bang', p: 10024, g: '27DUMMY0024A1Z7', w: 'Loom oil, grease and warping wax', m: 9800, y: 74000, last: 'Bill SL-1342', lastD: '8 Dec 2026', owe: 0, q: ['On time', 'ok'], by: { c2: { m: 0, y: 9000, owe: 0, last: 'Bill SL-1290', lastD: '6 Oct 2026' } } },
      { n: 'Siddhi Scale Services', city: 'Solapur', k: 'other', c: 'Vaibhav Joshi', p: 10036, g: '27DUMMY0036A1Z3', w: 'Yearly check and stamping of our weighing scales', m: 0, y: 0, last: 'Bill SS-088', lastD: '14 Mar 2026', owe: 0, q: ['Yearly', 'info', 'next in Mar 2027'], quiet: true },
      { n: 'Own tempo', city: 'Our vehicle', k: 'trans', own: true, c: 'Sadashiv Kamble', cSub: 'driver', p: 10063, g: null, w: 'Short runs to TFO, dye houses and Sahyadri Weaves', m: null, y: null, last: 'DM-232', lastD: '24 Dec 2026', lastSub: 'took D-DEC26-029', owe: null, q: null },
    ];
    /* each of our companies has its own account with a supplier. by = the part of Yemul Udyog and Madhavi Udyog, the rest is Yemul Industries */
    const S = ALL.map((r) => {
      const by = r.by || {}, ids = (r.none ? [] : ['c1']).concat(Object.keys(by)), see = ids.filter(P.show); if (!see.length) return null;
      const val = (id, k) => (id === 'c1' ? (r[k] || 0) - Object.values(by).reduce((s, b) => s + (b[k] || 0), 0) : by[id][k] || 0), one = see.length === 1 && see[0] !== 'c1' ? by[see[0]] : {};
      const o = Object.assign({}, r, one, { cos: ids.sort(), see }); if (!r.own) ['m', 'y', 'owe'].forEach((k) => { o[k] = see.reduce((s, id) => s + val(id, k), 0); });
      if (see[0] !== 'c1') { o.with = 0; o.over = 0; if (!o.owe) o.due = null; }
      if (r.n === 'Godavari Cotspin' && see.length > 1) { const kg = see.reduce((s, id) => s + ({ c1: 10760.8, c2: 900, c3: 400 })[id], 0); Object.assign(o, { q: [TB.pct((3760.8 / kg) * 100) + ' rejected', 'bad', r.q[2]], last: 'Y-DEC26-09', lastD: '24 Dec 2026' }); }
      return o;
    }).filter(Boolean);
    const sum = (k, rows = S) => rows.reduce((s, r) => s + (r[k] || 0), 0);
    const totM = sum('m'), totY = sum('y'), totOwe = sum('owe'), totWith = sum('with'), totOver = sum('over'); // all companies: 54,13,462 · 52,91,142 · 16,270 kg
    const soon = S.filter((r) => r.soon), soonAmt = sum('owe', soon);
    const maxY = Math.max(...S.map((r) => r.y || 0));

    /* ---------- KPI tiles ---------- */
    const hidden = '<span class="muted" style="font-size:16px">Hidden</span>';
    const active = S.filter((r) => !r.own && !r.quiet).length;
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Suppliers active this year', value: active, sub: main ? `of ${S.length} · scale check is once a year · own tempo has no bill` : `of ${ALL.length} in the group list · each company has its own account`, tone: 'brand' })}
      ${TB.kpi({ label: 'Bought this month', value: money ? TB.cr(totM).replace(' L', '') : hidden, unit: money ? 'L' : '', sub: money ? `yarn ${TB.cr(sum('m', S.filter((r) => r.k === 'yarn')))} · jobwork ${TB.cr(sum('m', S.filter((r) => r.k === 'tfo' || r.k === 'dye')))}${main ? ', dyeing bills already paid not counted' : ''}` : 'only super admin and admin see amounts' })}
      ${TB.kpi({ label: 'We owe', value: money ? TB.cr(totOwe).replace(' L', '') : hidden, unit: money ? 'L' : '', sub: money ? `${totOver ? `<span class="badc b">${TB.inr(totOver)} overdue</span> · ` : ''}${TB.cr(soonAmt)} due by 2 Jan · <a href="#/returns">${P.rs(S.reduce((s, r) => s + P.claim(r.n).booked, 0))} under claim</a>` : '', tone: 'warn' })}
      ${TB.kpi({ label: 'Our material with jobworkers', value: TB.n(totWith), unit: 'kg', sub: main ? `TFO ${TB.n(sum('with', S.filter((r) => r.k === 'tfo')))} · dyeing ${TB.n(sum('with', S.filter((r) => r.k === 'dye')))} · <a href="#/jw-ledger">3 lots late</a>` : 'Yemul Industries sends the outside jobwork', tone: main ? 'bad' : '' })}
    </div>`;

    /* ---------- the list ---------- */
    const cnt = (k) => (k === 'all' ? S.length : S.filter((r) => r.k === k).length);
    const chips = `<div class="sp-chips row" style="gap:6px" data-single="1">${[['all', 'All']].concat(Object.keys(KIND).map((k) => [k, KIND[k][0]])).map(([k, t], i) => `<button type="button" class="chip${i ? '' : ' on'}" data-k="${k}">${t} <b>${cnt(k)}</b></button>`).join('')}</div>`;
    const tools = `<div class="sp-tools">${chips}<input type="search" id="sp-q" placeholder="Search name, city, GSTIN or lot code" aria-label="Search suppliers"></div>`;

    const hold = (r) => { if (r.k !== 'tfo' && r.k !== 'dye') return ''; const p = P.pay(r.n); return p && p.held ? `<span class="sub warnc">${TB.inr(p.held)} held,<br>pay ${TB.inr(p.now)}</span>` : ''; };
    const cols = [
      { k: 'n', t: 'Supplier', nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.city} · ${kindChip(r.k)}${r.imp ? ' ' + TB.pill('Import', 'info') : ''}</span>${P.multi() ? `<span class="sub">deals with ${P.tags(r.cos)}</span>` : ''}${main && P.agentOf(r.n) ? `<span class="sub"><a href="#/parties?tab=agents">${r.imp ? '' : 'some lots '}through ${P.agentOf(r.n).n}</a></span>` : ''}` },
      { k: 'c', t: 'Contact and GSTIN', nowrap: true, f: (v, r) => `${v}${r.cSub ? `<span class="muted">, ${r.cSub}</span>` : ''}<span class="sub mono">${ph(r.p)}</span><span class="sub">${r.own ? '<span class="mono">MH 13 AB 6045</span>' : gst(r.g)}</span>` },
      { k: 'w', t: 'What we get', f: (v) => `<span class="sm">${v}</span>` },
      { k: 'm', t: 'This month', num: true, money: true, f: (v, r) => (v ? `<b>${TB.cr(v)}</b>${r.k === 'dye' ? '<span class="sub">unpaid bills only</span>' : ''}` : '<span class="muted">-</span>') },
      { k: 'y', t: 'This year', num: true, money: true, f: (v) => (v ? `<div class="sp-yr"><b>${TB.cr(v)}</b><i title="${TB.pct((v / totY) * 100)} of all we bought this year"><b style="width:${Math.max(2, (v / maxY) * 100).toFixed(1)}%"></b></i></div>` : '<span class="muted">-</span>') },
      { k: 'last', t: 'Last receipt', nowrap: true, f: (v, r) => `${r.tag ? TB.tag(v) : `<b class="mono">${v}</b>`}<span class="sub">${r.lastD}</span>${r.lastSub ? `<span class="sub">${r.lastSub}</span>` : ''}` },
      { k: 'with', t: 'With them', num: true, nowrap: true, f: (v, r) => (v ? `<a href="#/jw-ledger"><b>${TB.n(v)} kg</b></a><span class="sub">${r.lots} open ${r.lots > 1 ? 'lots' : 'lot'}</span>` : '<span class="muted">-</span>') },
      { k: 'owe', t: 'We owe', num: true, nowrap: true, money: true, f: (v, r) => (r.own ? '<span class="muted">No bill</span>' : v ? `<b>${TB.inr(v)}</b><span class="sub">${TB.pill(r.due[0], r.due[1])}</span>${P.claim(r.n).booked ? `<span class="sub warnc">${P.rs(P.claim(r.n).booked)} under claim</span>` : ''}${hold(r)}` : `<span class="muted">Nothing due</span>${r.due ? `<span class="sub">${r.due[0]}</span>` : ''}`) },
      { k: 'q', t: 'On time, quality', f: (v, r) => (v ? TB.pill(v[0], v[1]) + (v[2] ? `<span class="sub">${v[2]}</span>` : '') + (r.cs || TB.CASES.filter((c) => c.party === r.n && P.show(c.co) && (c.open || r.n === 'Godavari Cotspin')).map((c) => c.id)).map((id) => `<span class="sub">${P.link(id)}</span>`).join('') : '<span class="muted">-</span>') },
    ].filter((c) => money || !c.money);

    const esc = TB.esc;
    let table = TB.table({ dense: true, cols, rows: S, foot: {
      n: `<span id="sp-f-n">All ${S.length} suppliers</span>`,
      m: `<span id="sp-f-m">${TB.cr(totM)}</span>`,
      y: `<span id="sp-f-y">${TB.cr(totY)}</span>`,
      with: `<span id="sp-f-w">${TB.n(totWith)} kg</span>`,
      owe: `<span id="sp-f-o">${TB.inr(totOwe)}</span>`,
    } });
    /* each body row gets its kind and search text, so the chips and the search box can filter without a reload */
    let ri = 0;
    table = table.replace(/<tbody>([\s\S]*)<\/tbody>/, (all, body) => '<tbody>' + body.replace(/<tr>/g, () => {
      const r = S[ri++];
      const q = [r.n, r.city, KIND[r.k][0], r.imp ? 'import' : '', r.c, ph(r.p), r.g || '', r.w, r.last, P.agentOf(r.n) ? P.agentOf(r.n).n + ' agent' : ''].join(' ').toLowerCase();
      return `<tr data-k="${r.k}" data-q="${esc(q)}" data-m="${r.m || 0}" data-y="${r.y || 0}" data-w="${r.with || 0}" data-o="${r.owe || 0}"${r.sel ? ' class="sp-sel" aria-selected="true"' : ''}>`;
    }) + '</tbody>');

    const listCard = TB.card({ title: 'Outside suppliers', sub: `${P.whose()} · ${S.length} suppliers · largest this year first · this year means April to December 2026`, flush: true, cls: 'sp-tbl',
      right: `<span class="sm muted" id="sp-shown">Showing ${S.length} of ${S.length}</span>`,
      body: tools + table + '<div class="sp-empty" id="sp-empty" hidden>No supplier matches. Clear the search or pick All.</div>' });

    /* ---------- profile of the selected supplier: Sri Lakshmi Spinners ---------- */
    const sl = ALL[0];
    const lots = (db.yarnLots || []).filter((l) => l.mill === sl.n);
    const L = {}; lots.forEach((l) => { L[l.code] = l; });
    const rec = [
      L['Y-DEC26-03'] || { code: 'Y-DEC26-03', date: '12 Dec 2026', bags: 100, kg: 5000, rate: 249, bill: 'SLS/4502' },
      { code: 'Y-NOV26-18', date: '28 Nov 2026', bags: 300, kg: 14997, rate: 250, bill: 'SLS/4488' },
      L['Y-NOV26-14'] || { code: 'Y-NOV26-14', date: '12 Nov 2026', bags: 100, kg: 5000, rate: 248, bill: 'SLS/4471' },
      { code: 'Y-NOV26-12', date: '10 Nov 2026', bags: 100, kg: 5000, rate: 247, bill: 'SLS/4463' },
      { code: 'Y-NOV26-06', date: '4 Nov 2026', bags: 80, kg: 4000, rate: 247, bill: 'SLS/4452' },
    ];
    const recTable = TB.table({ dense: true, cols: [
      { k: 'code', t: 'Lot', nowrap: true, f: (v, r) => TB.tag(v) + `<span class="sub">${r.date.replace(' 2026', '')}</span>` },
      { k: 'kg', t: 'Kg', num: true, f: (v, r) => `<b>${TB.n(v)}</b><span class="sub">${r.bags} bags</span>` },
      { k: 'bill', t: 'Bill', nowrap: true, f: (v) => `<span class="mono">${v}</span>` },
      { k: 'rate', t: 'Rate', num: true, nowrap: true, f: (v) => `₹${v}<span class="sub">per kg</span>` },
    ], rows: rec });
    const li = (tone, t, d) => `<div class="sp-li ${tone}"><span class="bar"></span><div><div class="t">${t}</div><div class="d">${d}</div></div></div>`;
    const months = (db.months && db.months.length === 6) ? db.months : ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec*'];
    const rateH = [238, 241, 243, 246, 250, 249];

    /* where this mill's yarn is today: store (Yarn stock), at TFO (T-DEC26-04), twisted and waiting (T-DEC26-01, T-NOV26-12), on looms (4 beams) */
    const now = [
      { t: 'In our store', v: 16460, c: '#b88a2a', codes: ['Y-NOV26-18', 'Y-DEC26-03'] },
      { t: 'At TFO, Balaji Twisters', v: 3000, c: '#7a5fd0', codes: ['T-DEC26-04'] },
      { t: 'Twisted, waiting for warping', v: 3532, c: '#3f78d8', codes: ['T-DEC26-01', 'T-NOV26-12'] },
      { t: 'On looms 24, 27 and 31', v: 1399, c: '#1f97a6', codes: ['B-NOV26-031', 'B-NOV26-028', 'B-DEC26-112', 'B-DEC26-118'] },
    ];
    const nowKg = now.reduce((s, x) => s + x.v, 0);

    const col1 = `<div class="sp-head"><span class="sp-logo">SL</span><div><b style="font-size:16px;color:var(--head)">${sl.n}</b><div class="sm muted">Yarn mill · ${sl.city} · supplying us since 2016</div></div></div>
      <div style="margin-top:12px">${TB.dl([
        ['Contact', `${sl.c} · <span class="mono">${ph(sl.p)}</span>`],
        ['GSTIN', gst(sl.g)],
        ['Address', 'Plot 7, SIDCO Estate, Coimbatore 641021'],
        ['Terms', '45 days, bank transfer'],
        ['Bought', 'Direct from supplier, no agent'],
        ['Comes by', 'Shivneri Roadlines, 100 bag lots'],
      ])}</div>
      <div class="sp-sec">Counts and current rate</div>
      <div class="sp-rates">
        <span>20s carded, grey<small>last bill SLS/4502, 12 Dec</small></span><b>₹249 per kg</b>
        <span>30s carded, grey<small>quote of 18 Dec, not bought yet</small></span><b>₹271 per kg</b>
      </div>
      <div class="sp-sec">20s carded rate, last 6 months</div>
      ${TB.line({ labels: months, series: [{ name: '20s carded', data: rateH, color: '#b88a2a', fill: true }], min: 230, max: 254, unit: '', h: 150, w: 380, label: 'Rate of 20s carded from Sri Lakshmi Spinners, ₹ per kg' })}
      <p class="sm muted" style="margin-top:4px">₹ per kg on the last bill of each month. Up ₹11 since July.</p>`;

    const col2 = `<div class="sp-sec">Last 5 receipts</div>
      ${recTable}
      <p class="sm muted" style="margin-top:6px">33,997 kg in these 5 lots, all bought direct. Every bag carries its lot tag.</p>
      <div class="sp-sec">Weight short and complaints</div>
      ${li('warn', TB.tag('Y-NOV26-18') + ' 3 kg short', '2 bags light on our scale. Debit note DN-031 for ₹750 sent on 30 Nov. Credit note SLS/CN/118 received, to set off on 12 Jan. ' + P.link('RC-NOV26-04'))}
      ${li('info', TB.tag('Y-NOV26-14') + ' 2 bags wet', 'Wet at one corner. Dried and accepted by Balu Shinde on 12 Nov.')}
      ${li('ok', 'No count or strength complaint this year', 'TFO loss on their yarn is 0.7% on average, well inside the 1.5% limit.')}`;

    const col3 = `<div class="sp-sec">What is due and when</div>
      ${li('warn', '₹8,95,000 on 12 Jan 2027', 'Rest of SLS/4488 of 28 Nov. ₹28,55,000 of it is paid. Pay ₹8,94,250 after the credit note.')}
      ${li('info', '₹12,45,000 on 26 Jan 2027', 'SLS/4502 of 12 Dec, for lot Y-DEC26-03.')}
      <p class="sm" style="margin-top:4px">We owe them <b>${TB.inr(sl.owe)}</b> in all. Nothing is overdue.</p>
      <div class="sp-sec">Lots from this mill now in</div>
      ${TB.stack100(now.map((x) => ({ t: x.t, v: x.v, c: x.c })))}
      <div class="sp-now">${now.map((x) => `<i style="background:${TB.tc(x.c)}"></i><span>${x.t}<span class="tg">${x.codes.map((c) => TB.tag(c)).join('')}</span></span><span class="num">${TB.n(x.v)} kg</span>`).join('')}</div>
      <p class="sm muted" style="margin-top:10px">${TB.n(nowKg)} kg of their yarn is in the factory now. If the mill reports a bad lot, these codes show at once what to stop, and ${TB.tag('Y-NOV26-14')} shows which buyer got it (INV-1182, Coastal Linen Traders).</p>`;

    const profile = money
      ? TB.card({ title: 'Supplier profile · ' + sl.n, sub: 'The row picked in the list above', right: TB.btn('Statement', 'sm') + TB.btn('New yarn inward', 'sm', '#/inward') + TB.btn('Edit', 'sm'), body: `<div class="sp-pg"><div>${col1}</div><div>${col2}</div><div>${col3}</div></div>` })
      : TB.card({ title: 'Supplier profile · ' + sl.n, body: `<p class="muted">Amounts, rates and bills are hidden for a ${TB.esc(TB.ROLES[state.role] || 'this role').toLowerCase()}. Contact: ${sl.c} · <span class="mono">${ph(sl.p)}</span>. Last lot ${TB.tag('Y-DEC26-03')} came on 12 Dec 2026.</p>` });

    /* a company without its own mill account yet: the largest supplier in its list, in short */
    if (!S.length) return P.mask(css + `<div class="stack">${kpis}${P.none('suppliers yet', 'Add the first supplier, or save the first goods inward.')}</div>`);
    const top = S[0], topLots = P.lots().filter((l) => l.mill === top.n && !l.own);
    const small = TB.card({ title: 'Supplier profile · ' + top.n, sub: 'The largest in the list above', right: TB.btn('New yarn inward', 'sm', '#/inward'), body: TB.dl([['Contact', `${top.c} · <span class="mono">${ph(top.p)}</span>`], ['GSTIN', gst(top.g)], ['Bill is made to', `${esc(P.whose())}, GSTIN ${P.firm(co).gstin} (dummy)`]].concat(money ? [['Bought this year', TB.inr(top.y)], ['We owe', `<b>${TB.inr(top.owe)}</b>`]] : [], [['Lots', topLots.map((l) => `${TB.tag(l.code)} ${TB.n(l.kg)} kg, ${l.date}`).join('<br>') || 'none this month']])) });
    const notes = `<div class="sp-notes">
      ${TB.note('Jobworkers and transporters are on this list because we pay them. The kg of our yarn and rolls lying with a jobworker, lot by lot, is kept on <a href="#/jw-ledger">Jobwork balance</a>. A party that also buys from us is kept once in <a href="#/parties">Parties</a> with both roles.')}
      ${TB.note('Nilecot Fine Yarns sells from Egypt, so it has no GSTIN and is paid in advance. Its bill of entry, customs duty and landed rate are kept on the goods inward record of each yarn lot, for example Y-OCT26-07. It is sold through Kapadia Indenting Agency, whose 2% is inside the dollar price. Agents, their commission and score are in <a href="#/parties?tab=agents">Parties, Agents</a>. Rupee columns are seen only by the super admin and admins.')}
      ${TB.note('Under claim is part of what we owe. It comes off only when the note is set off in a payment. A payment hold for a late or short lot is set in <a href="#/jw-control">Jobwork control</a>. ' + (P.pay('Rangoli Dye House') ? `Rangoli Dye House has a bill of ${TB.inr(P.pay('Rangoli Dye House').bill)}, ${TB.inr(P.pay('Rangoli Dye House').held)} is held, so ${TB.inr(P.pay('Rangoli Dye House').now)} is to be paid on 2 Jan.` : ''))}
    </div>`;

    return P.mask(css + `<div class="stack">
      ${kpis}
      ${listCard}
      ${main ? profile : small}
      ${P.ownCard('buy')}
      ${main ? notes : TB.note(`${esc(P.whose())} has its own account with each supplier here. Yarn, beams and oil that come from Yemul Industries are not on this list. They are under Own company as supplier.`)}
    </div>`);
  },

  /* chips and search filter the rows and redo the footer totals */
  mount(el) {
    const rows = [...el.querySelectorAll('.sp-tbl tbody tr[data-k]')];
    const q = el.querySelector('#sp-q');
    if (!rows.length || !q) return;
    let kind = 'all';
    const set = (id, html) => { const n = el.querySelector('#' + id); if (n) n.innerHTML = html; };
    const apply = () => {
      const s = q.value.trim().toLowerCase();
      let n = 0, m = 0, y = 0, w = 0, o = 0;
      rows.forEach((r) => {
        const show = (kind === 'all' || r.dataset.k === kind) && (!s || r.dataset.q.includes(s));
        r.hidden = !show;
        if (show) { n++; m += +r.dataset.m; y += +r.dataset.y; w += +r.dataset.w; o += +r.dataset.o; }
      });
      set('sp-shown', `Showing ${n} of ${rows.length}`);
      set('sp-f-n', n === rows.length ? `All ${n} suppliers` : `${n} of ${rows.length} suppliers`);
      set('sp-f-m', TB.cr(m)); set('sp-f-y', TB.cr(y)); set('sp-f-w', w ? TB.n(w) + ' kg' : '-'); set('sp-f-o', TB.inr(o));
      const e = el.querySelector('#sp-empty'); if (e) e.hidden = n > 0;
    };
    el.querySelectorAll('.sp-chips .chip').forEach((c) => c.addEventListener('click', () => { kind = c.dataset.k; apply(); }));
    q.addEventListener('input', apply);
  },
});
