/* Jobwork balance: what each outside jobworker (TFO and dyeing) holds of ours, how old it is, and what we owe them. */
TB.screen({
  id: 'jw-ledger',
  title: 'Jobwork balance',
  sub: 'Every lot at a TFO party or a dye house · outward − inward = balance · December so far, as on 26 Dec 2026',
  actions: () => (!TB.jw.sees() ? '' : TB.btn('Open Jobwork control', '', '#/jw-control') + TB.btn('Send reminder to late parties') + TB.btn('Print party statement', 'primary')),
  render({ db, params }) {
    const none = TB.jw.gate(`${TB.coName ? TB.coName(TB.co()) : 'This company'} has nothing at outside jobworkers`, 'The four outside parties work for Yemul Industries. Pick it, or All companies, in the top bar.'); if (none) return none;
    const badge = (c) => [].concat(c.nb == null ? [] : c.nb).map((n) => ` <span class="nb" title="Item ${n} in the notebook">${n}</span>`).join('') + (c.add ? ' <span class="add" title="Not in the notebook. Proposed.">added</span>' : '');
    const tbl = (o) => o.cols.reduce((h, c) => (c.nb == null && !c.add ? h : h.replace(`>${TB.esc(c.t)}</th>`, `>${TB.esc(c.t)}${badge(c)}</th>`)), TB.table(o));
    const css = `<style>
      .jl-led { display: grid; grid-template-columns: 1fr max-content; gap: 3px 10px; font-size: 12.5px; font-variant-numeric: tabular-nums; }
      .jl-led span:nth-child(odd) { color: var(--muted); }
      .jl-led span:nth-child(even) { text-align: right; font-weight: 600; }
      .jl-led .bal { border-top: 1px solid var(--line); padding-top: 4px; color: var(--head) !important; font-weight: 700 !important; font-size: 14px; }
      .jl-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-top: 12px; padding-top: 10px; border-top: 1px dashed var(--line); }
      .jl-facts span { display: block; font-size: 11px; color: var(--muted); }
      .jl-facts .pill { display: inline-flex; font-size: 11px; padding: 0 6px; margin-top: 2px; } .jl-facts .pill.bad { color: var(--bad); } .jl-facts .pill.warn { color: var(--warn); } .jl-facts .pill::before { display: none; }
      .jl-facts b { font-size: 14px; font-variant-numeric: tabular-nums; }
      .jl-pay { margin-top: 12px; padding-top: 10px; border-top: 1px dashed var(--line); }
      .jl-card.late { border-top: 3px solid var(--bad); }
      .jl-card.ok { border-top: 3px solid var(--ok); }
      .jl-bk { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
      .jl-bk div { border-radius: 9px; padding: 10px 12px; border-left: 4px solid var(--c); background: var(--bg); }
      .jl-bk span { display: block; font-size: 11.5px; color: var(--muted); }
      .jl-bk b { font-size: 20px; color: var(--head); font-variant-numeric: tabular-nums; }
      .jl-loss { display: grid; grid-template-columns: minmax(130px, max-content) minmax(0, 1fr); gap: 12px 14px; align-items: center; font-size: 13px; }
      .jl-loss small { display: block; color: var(--muted); font-size: 11.5px; }
      .jl-st td.in { color: var(--ok); } .jl-st td.out { color: var(--bad); }
      @media (max-width: 1100px) { .jl-bk { grid-template-columns: repeat(2, minmax(0, 1fr)); } .jl-lots .tbl td:nth-child(3) { min-width: 170px; } }
    </style>`;

    /* the four jobworkers. TFO in kg only; dyeing in kg and pieces */
    const P = [
      { name: 'Balaji Twisters', kind: 'tfo', open: 0, sent: 7000, recd: 3960, loss: 40, bal: 3000, lots: 1, oldest: 12, late: 0, avgLoss: 0.81, pay: 55440, usual: '7 days' },
      { name: 'Om Sai Doubling', kind: 'tfo', open: 0, sent: 9270, recd: 5768, loss: 82, bal: 3420, lots: 2, oldest: 18, late: 1, avgLoss: 1.35, pay: 83636, usual: '10 days' },
      { name: 'Rangoli Dye House', kind: 'dye', open: 926, sent: 5808, recd: 605.6, loss: 10.4, bal: 6118, pcs: 13928, short: 1, lots: 4, oldest: 31, late: 1, avgLoss: 1.69, pay: 37547, usual: '7 days' },
      { name: 'Indigo Process Works', kind: 'dye', open: 600, sent: 4134, recd: 990.4, loss: 11.6, bal: 3732, pcs: 18356, short: 2, lots: 3, oldest: 11, late: 1, avgLoss: 1.93, pay: 47539, usual: '8 days' },
    ].map((p) => { const l = TB.jw.partyLimit(p.name), d = TB.jw.dyed(p.name); return Object.assign(p, { open: p.open + d.open, sent: p.sent + d.sent, recd: p.recd + d.back, loss: p.loss + d.loss, /* whole lots, back and paid */ limit: l.limit, words: l.words, rules: l.rules, hold: TB.jw.pay(p.name) }); });
    const PU = TB.purchase;
    const totBal = P.reduce((s, p) => s + p.bal, 0), totPay = P.reduce((s, p) => s + p.pay, 0), totHeld = P.reduce((s, p) => s + p.hold.held, 0);

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Our material at jobworkers', value: TB.n(totBal), unit: 'kg', sub: `TFO ${TB.n(P.slice(0, 2).reduce((s, p) => s + p.bal, 0))} · dyeing ${TB.n(P.slice(2).reduce((s, p) => s + p.bal, 0))}`, tone: 'brand' })}
      ${TB.kpi({ label: 'Open lots', value: '10', sub: '3 at TFO · 7 at dye houses' })}
      ${TB.kpi({ label: 'Late lots', value: '3', sub: 'past the agreed return date', tone: 'bad' })}
      ${TB.kpi({ label: 'Bills to pay', value: '₹' + (totPay / 1e5).toFixed(2), unit: 'L', sub: `${TB.inr(totHeld)} held · payable now ${TB.inr(totPay - totHeld)}`, tone: 'warn' })}
    </div>`;

    const f1 = (v) => TB.n(v, v % 1 ? 1 : 0);
    /* part of the loss that the limit does not cover, from Jobwork control */
    const un = (p) => { if (!TB.jw) return ''; const v = TB.jw.unexplained(p.name); return `<span>of it, unexplained</span><span>${v ? `<a class="badc" href="#/jw-control?tab=bal">${f1(v)} kg</a>` : '0 kg'}</span>`; };
    const ageFlag = (p) => (p.oldest > 30 ? (' &nbsp;' + TB.pill('30+ days', 'bad')) : p.oldest > 15 ? (' &nbsp;' + TB.pill('15+ days', 'warn')) : '');
    /* bill, held, payable now. A claim is under claim, inside the balance */
    const pay = (p) => { const h = p.hold; return `<div class="jl-led jl-pay"><span>Bill, due ${h.due}</span><span>${TB.inr(h.bill)}</span>
        ${h.rows.map((r) => `<span>− ${r.claim ? `Under claim ${PU.link(r.rc)}` : `<a href="#/${r.go}">${r.t}</a>`}</span><span class="warnc">${TB.inr(r.amt)}</span>`).join('')}
        <span class="bal">Payable now</span><span class="bal">${TB.inr(h.now)}</span></div>${h.rows.length ? `<p class="sm muted" style="margin-top:6px">${TB.inr(h.held)} held${h.claim ? `. ${TB.inr(h.claim)} is under claim, inside the balance` : ''}.</p>` : '<p class="sm muted" style="margin-top:6px">Nothing held.</p>'}`; };
    const card = (p) => `<section class="card jl-card ${p.late ? 'late' : 'ok'}"><div class="card-h"><div><h3>${p.name}</h3><div class="sub">${TB.stage(p.kind, p.kind === 'tfo' ? 'TFO' : 'Dyeing')} usual return ${p.usual}${TB.jw.coTag(p)}</div></div><div class="right">${p.late ? TB.pill(p.late + ' late', 'bad') : TB.pill('On time', 'ok')}</div></div>
      <div class="card-b"><div class="jl-led">
        <span>Opening 1 Dec</span><span>${f1(p.open)} kg</span>
        <span>+ Sent</span><span>${f1(p.sent)} kg</span>
        <span>− Received</span><span>${f1(p.recd)} kg</span>
        <span>− Loss booked</span><span>${f1(p.loss)} kg</span>
        ${un(p)}
        <span class="bal">Balance</span><span class="bal">${TB.n(p.bal)} kg${p.pcs ? `<small class="muted" style="display:block;font-weight:600;font-size:11.5px">${TB.n(p.pcs)} pcs</small>` : ''}</span>
      </div>
      <div class="jl-facts">
        <div><span>Oldest lot</span><b class="${p.oldest > 30 ? 'badc' : p.oldest > 15 ? 'warnc' : ''}">${p.oldest} d</b>${ageFlag(p)}</div>
        <div><span>Avg loss</span><b class="${p.avgLoss > p.limit ? 'badc' : ''}">${TB.pct(p.avgLoss)}</b>${p.short ? `<span>${p.short} pc short</span>` : ''}</div>
        <div><span>Limit</span><b>${p.words}</b></div>
      </div>${pay(p)}</div></section>`;
    const cards = `<div class="grid g4">${P.map(card).join('')}</div>`;

    /* open lots, oldest first */
    const D = {}; db.dyeLots.forEach((d) => { D[d.code] = d; });
    const T = {}; db.tfoLots.forEach((t) => { T[t.code] = t; });
    const lots = [
      { code: 'D-NOV26-011', party: D['D-NOV26-011'].party, kind: 'dye', q: D['D-NOV26-011'].quality, d: 'Hand towel 16 × 24 · bottle green', sentKg: 310, sentPcs: 2760, inKg: 0, inPcs: 0, date: D['D-NOV26-011'].date, age: 31, due: '2 Dec 2026' },
      { code: 'T-DEC26-03', party: T['T-DEC26-03'].party, kind: 'tfo', q: T['T-DEC26-03'].count, d: 'Grey · ' + T['T-DEC26-03'].mill, sentKg: 1800, inKg: 1178, lossKg: 22, date: T['T-DEC26-03'].date, age: 18, due: '18 Dec 2026' },
      { code: 'T-DEC26-04', party: T['T-DEC26-04'].party, kind: 'tfo', q: T['T-DEC26-04'].count, d: 'Grey · ' + T['T-DEC26-04'].mill, sentKg: 3000, inKg: 0, date: T['T-DEC26-04'].date, age: 12, due: '28 Dec 2026' },
      { code: 'D-DEC26-024', party: D['D-DEC26-024'].party, kind: 'dye', q: D['D-DEC26-024'].quality, d: 'Bath towel 27 × 54 · white', sentKg: 640, sentPcs: 1706, inKg: 402, inPcs: 1080, date: D['D-DEC26-024'].date, age: 11, due: '23 Dec 2026' },
      { code: 'D-DEC26-025', party: 'Indigo Process Works', kind: 'dye', q: '450 GSM dobby border', d: 'Hand towel 16 × 24 · white', sentKg: 1344, sentPcs: 12000, inKg: 0, inPcs: 0, date: '19 Dec 2026', age: 7, due: '27 Dec 2026' },
      { code: 'D-DEC26-026', party: 'Rangoli Dye House', kind: 'dye', q: '450 GSM plain dobby', d: 'Bath towel 30 × 60 · white', sentKg: 2600, sentPcs: 5000, inKg: 0, inPcs: 0, date: '21 Dec 2026', age: 5, due: '28 Dec 2026' },
      { code: 'D-DEC26-027', party: D['D-DEC26-027'].party, kind: 'dye', q: D['D-DEC26-027'].quality, d: 'Bath towel 30 × 60 · sky blue', sentKg: 482, sentPcs: 926, inKg: 0, inPcs: 0, date: D['D-DEC26-027'].date, age: 4, due: '29 Dec 2026' },
      { code: 'T-DEC26-05', party: 'Om Sai Doubling', kind: 'tfo', q: '30s → 2/30s', d: 'Grey · Godavari Cotspin', sentKg: 2820, inKg: 0, date: '22 Dec 2026', age: 4, due: '1 Jan 2027' },
      { code: 'D-DEC26-028', party: 'Indigo Process Works', kind: 'dye', q: '400 GSM plain dobby', d: 'Bath towel 27 × 54 · white', sentKg: 2150, sentPcs: 5730, inKg: 0, inPcs: 0, date: '23 Dec 2026', age: 3, due: '31 Dec 2026' },
      { code: 'D-DEC26-029', party: 'Rangoli Dye House', kind: 'dye', q: '450 GSM plain dobby', d: 'Bath towel 30 × 60 · navy', sentKg: 2726, sentPcs: 5242, inKg: 0, inPcs: 0, date: '24 Dec 2026', age: 2, due: '31 Dec 2026' },
    ];
    const bucket = (a) => (a > 30 ? ['Over 30 days', 'bad'] : a > 15 ? ['16 to 30 days', 'warn'] : a > 7 ? ['8 to 15 days', 'info'] : ['0 to 7 days', 'ok']);
    const balKg = (r) => r.sentKg - r.inKg - (r.lossKg || 0);
    const late = (r) => ['D-NOV26-011', 'T-DEC26-03', 'D-DEC26-024'].includes(r.code);
    const bks = [['0 to 7 days', 'ok', '--ok', '--ok-soft'], ['8 to 15 days', 'info', '--info', '--info-soft'], ['16 to 30 days', 'warn', '--warn', '--warn-soft'], ['Over 30 days', 'bad', '--bad', '--bad-soft']].map(([t, , c, bg]) => {
      const rs = lots.filter((r) => bucket(r.age)[0] === t);
      return `<div style="--c:var(${c});--bg:var(${bg})"><span>${t}</span><b>${rs.length}</b> ${rs.length === 1 ? 'lot' : 'lots'} · ${TB.n(rs.reduce((s, r) => s + balKg(r), 0))} kg</div>`;
    }).join('');
    const lotTable = tbl({ cols: [
      { k: 'code', t: 'Code', nb: 1, f: (v, r) => TB.tag(v) + TB.jw.coTag(r) },
      { k: 'party', t: 'Jobwork name', nb: 2, nowrap: true, f: (v, r) => `${v}<span class="sub">${r.kind === 'tfo' ? 'TFO' : 'Dyeing'}</span>` },
      { k: 'q', t: 'Quality', nb: 3, f: (v, r) => `${v}<span class="sub">${r.d}</span>` },
      { k: 'sentKg', t: 'Kgs / pieces', nb: 4, num: true, nowrap: true, f: (v, r) => `${TB.n(v)} kg${r.sentPcs ? `<span class="sub">${TB.n(r.sentPcs)} pcs</span>` : ''}` },
      { k: 'inKg', t: 'Back', num: true, nowrap: true, f: (v, r) => (v ? `${TB.n(v)} kg<span class="sub">${r.inPcs ? TB.n(r.inPcs) + ' pcs' : '+ ' + r.lossKg + ' kg loss'}</span>` : '<span class="muted">-</span>') },
      { k: 'bal', t: 'Balance', num: true, nowrap: true, f: (v, r) => `<b>${TB.n(balKg(r))} kg</b>${r.sentPcs ? `<span class="sub">${TB.n(r.sentPcs - r.inPcs)} pcs</span>` : ''}` },
      { k: 'date', t: 'Sent on', nowrap: true, f: (v, r) => `${v}<span class="sub">due ${r.due}</span>` },
      { k: 'age', t: 'Age', num: true, f: (v) => `<b>${v}</b> d` },
      { k: 'bk', t: 'Age bucket', f: (v, r) => TB.pill(bucket(r.age)[0], bucket(r.age)[1]) + (late(r) ? ' ' + TB.pill('Late', 'bad') : '') },
    ], rows: lots, foot: { code: '10 lots', bal: TB.n(lots.reduce((s, r) => s + balKg(r), 0)) + ' kg' } });
    const lotsCard = TB.card({ title: 'All open lots', sub: 'Oldest first · notebook "Jobwork dashboard"', flush: true, cls: 'jl-lots',
      right: '<div class="seg" data-single="1"><button class="on">All</button><button>TFO</button><button>Dyeing</button><button>Late only</button></div>',
      body: `<div style="padding:12px 16px;border-bottom:1px solid var(--line-2)"><div class="jl-bk">${bks}</div></div>` + lotTable });

    /* party statement with running balance */
    const st = [
      { d: '1 Dec 2026', e: 'Opening balance', lot: '', ok: null, op: null, ik: null, ip: null, ls: '', bk: 5400, bp: 12548, ch: '' },
      { d: '2 Dec 2026', e: 'Received back, shade OK', lot: 'D-NOV26-015', ok: null, op: null, ik: 511, ip: 1000, ls: '9 kg', bk: 4880, bp: 11548, ch: 31682 },
      { d: '3 Dec 2026', e: 'Received back, shade OK', lot: 'D-NOV26-019', ok: null, op: null, ik: 94.6, ip: 183, ls: '1.4 kg · 1 pc short', bk: 4784, bp: 11364, ch: 5865 },
      { d: '1 to 7 Dec 2026', e: 'Received back, 6 lots of November', lot: '', ok: null, op: null, ik: 4398.2, ip: 8604, ls: '75.8 kg', bk: 310, bp: 2760, ch: 'Paid' },
      { d: '1 to 8 Dec 2026', e: 'Sent, 5 lots', lot: '', ok: 850, op: 1635, ik: null, ip: null, ls: '', bk: 1160, bp: 4395, ch: '' },
      { d: '10 to 14 Dec 2026', e: 'Sent, 3 lots', lot: ['D-DEC26-016', 'D-DEC26-018', 'D-DEC26-021'], ok: 2766, op: 5320, ik: null, ip: null, ls: '', bk: 3926, bp: 9715, ch: '' },
      { d: '8 to 15 Dec 2026', e: 'Received back, the 5 lots', lot: '', ok: null, op: null, ik: 835.6, ip: 1635, ls: '14.4 kg', bk: 3076, bp: 8080, ch: 'Paid' },
      { d: '17 to 21 Dec 2026', e: 'Received back, the 3 lots', lot: ['D-DEC26-016', 'D-DEC26-018', 'D-DEC26-021'], ok: null, op: null, ik: 2719.1, ip: 5320, ls: '46.9 kg', bk: 310, bp: 2760, ch: 'Paid' },
      { d: '21 Dec 2026', e: 'Sent, memo DM-227 · white', lot: 'D-DEC26-026', ok: 2600, op: 5000, ik: null, ip: null, ls: '', bk: 2910, bp: 7760, ch: '' },
      { d: '22 Dec 2026', e: 'Sent, memo DM-229 · sky blue', lot: 'D-DEC26-027', ok: 482, op: 926, ik: null, ip: null, ls: '', bk: 3392, bp: 8686, ch: '' },
      { d: '24 Dec 2026', e: 'Sent, memo DM-232 · navy', lot: 'D-DEC26-029', ok: 2726, op: 5242, ik: null, ip: null, ls: '', bk: 6118, bp: 13928, ch: '' },
    ];
    const stCard = TB.card({ title: 'Party statement · Rangoli Dye House', sub: '1 to 26 Dec 2026 · running balance in kg and pieces', flush: true, cls: 'jl-st',
      right: '<select aria-label="Pick a party" style="height:30px;border:1px solid var(--line);border-radius:7px;padding:0 6px;background:var(--field)"><option>Rangoli Dye House</option><option>Indigo Process Works</option><option>Balaji Twisters</option><option>Om Sai Doubling</option></select>',
      body: TB.table({ cols: [
        { k: 'd', t: 'Date', nowrap: true },
        { k: 'e', t: 'Entry', f: (v, r) => `${v}${r.lot ? `<span class="sub">${[].concat(r.lot).map((c) => TB.tag(c)).join(' ')}</span>` : ''}` },
        { k: 'ok', t: 'Sent', num: true, nowrap: true, f: (v, r) => (v ? `<span class="badc b">+${TB.n(v)} kg</span><span class="sub">${TB.n(r.op)} pcs</span>` : '') },
        { k: 'ik', t: 'Back', num: true, nowrap: true, f: (v, r) => (v ? `<span class="good b">−${f1(v)} kg</span><span class="sub">${TB.n(r.ip)} pcs</span>` : '') },
        { k: 'ls', t: 'Loss, short', nowrap: true, f: (v) => (v ? `<span class="warnc">${v}</span>` : '') },
        { k: 'bk', t: 'Balance', num: true, nowrap: true, f: (v, r) => `<b>${TB.n(v)} kg</b><span class="sub">${TB.n(r.bp)} pcs</span>` },
        { k: 'ch', t: 'Charge', num: true, f: (v) => (v === 'Paid' ? TB.pill('Paid', 'ok') : v ? TB.inr(v) + '<span class="sub">₹62 per kg</span>' : '') },
      ], rows: st, foot: { d: 'Closing', bk: '6,118 kg · 13,928 pcs', ch: TB.inr(37547) + ' to pay' } }) });

    /* loss % by party against its limit: scale 0 to 3% */
    const lossCard = TB.card({ title: 'Weight loss by party', sub: 'Average of lots back in the last 60 days · bar mark is the limit, averaged over the lots',
      body: `<div class="jl-loss">${P.map((p) => `<div><b>${p.name}</b><small>${p.kind === 'tfo' ? 'TFO' : 'Dyeing'}, limit ${p.words}</small></div>${TB.meter((p.avgLoss / 3) * 100, { mark: (p.limit / 3) * 100, tone: p.avgLoss > p.limit ? 'bad' : p.avgLoss > p.limit * 0.85 ? 'warn' : 'ok', label: TB.pct(p.avgLoss) })}`).join('')}</div>
        <p class="sm muted" style="margin-top:12px">Om Sai Doubling is close to its limit on average, and its lot ${TB.tag('T-DEC26-03')} is above it at 1.8% (${TB.jw.lim(TB.jw.lotRule(TB.jw.lot('T-DEC26-03')))}). Indigo is close too. Dye houses also lost 3 pieces this month. <a href="#/jw-control?tab=limits">Change the limits</a></p>` });

    const tabs = TB.tabs([
      { k: 'lots', t: 'Open lots', cnt: 10, html: lotsCard },
      { k: 'st', t: 'Party statement', html: stCard },
    ].concat(TB.jw.ownDocs().length ? [{ k: 'own', t: 'Between our companies', cnt: TB.jw.ownDocs().length, html: TB.jw.ownCard() }] : []), ['lots', 'st', 'own'].includes(params.tab) ? params.tab : 'lots');

    return PU.mask(css + `<div class="stack">
      ${kpis}
      ${cards}
      ${tabs}
      <div class="grid g2">${lossCard}<div class="stack">
        ${TB.note('Under Indian GST, inputs sent for jobwork should come back within one year, or they count as a supply by us. This screen warns long before that: at the agreed return date, then at 30 days. Please confirm the exact rule and the filing with your accountant.')}
        ${TB.note(`${TB.tag('D-NOV26-011')} is the worst: 31 days at Rangoli Dye House, 2,760 hand towels. "Send reminder" sends the party its open lots list on WhatsApp or by email.`)}
      </div></div>
    </div>`);
  },
});
