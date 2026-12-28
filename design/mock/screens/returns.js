/* Returns and notes, buying side: rejected at the gate, returned later, debit and credit notes, freight.
   Data and shared parts come from assets/purchase.js.
   Links: ?case=RC-DEC26-08, ?tab=reject|later|notes|freight, ?print=DN-037. */
TB.screen({
  id: 'returns',
  title: 'Returns and notes',
  sub: 'Goods refused or sent back, claims and notes with suppliers and jobworkers. Each purchase is one chain. Values are before GST.',
  actions: ({ params }) => (params.print ? '' : TB.btn('Reject at inward', 'primary', '#/returns?tab=reject') + TB.btn('Return to supplier', '', '#/returns?tab=later') + TB.btn('Add a note', '', '#/returns?tab=notes')),
  render({ params }) {
    const P = TB.purchase, D = TB.docs, money = P.money();
    if (params.print) return P.printPage(params.print, 'returns');
    const css = `<style>
      .rt-k { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      @media (max-width: 1100px) { .rt-k { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      .rt-live { display: grid; grid-template-columns: 1fr max-content; gap: 7px 0; font-size: 13px; } .rt-live span { color: var(--muted); padding-right: 12px; } .rt-live b { text-align: right; font-variant-numeric: tabular-nums; }
      .rt-live .t { border-top: 1px solid var(--line); padding-top: 7px; }
      .rt-pick { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
      .rt-pick label { display: flex; gap: 9px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 9px; font-size: 13px; cursor: pointer; } .rt-pick label:has(:checked) { border-color: var(--brand); background: var(--brand-soft); } .rt-pick input { accent-color: var(--brand); width: 17px; height: 17px; flex: none; } .rt-pick small { display: block; color: var(--muted); }
      .rt-go { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; margin-top: 14px; }
      .rt-tot td { font-variant-numeric: tabular-nums; }
      @media (max-width: 600px) { .rt-pick { grid-template-columns: minmax(0, 1fr); } .rt-go .btn { flex: 1 1 auto; justify-content: center; } }
    </style>`;
    const all = P.cases('buy'); if (!all.length) return css + `<div class="stack">${P.none('returns, claims or notes with suppliers')}</div>`;
    const c1 = P.show('c1'), open = all.filter((c) => c.open), notes = P.notes('buy'), sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
    const claims = notes.filter((n) => n.kind === 'dn' && n.state !== 'adjusted'), under = sum(claims, P.val);
    const hold = sum(open, (c) => c.hold || 0), wait = open.filter((c) => D.check(c.type, c.id).some((x) => x.k.startsWith('cn') && x.st !== 'have' && x.st !== 'na'));
    /* yarn at the gate this month: the lots bought from outside, today's truck, and the truck that was refused */
    const mills = {}; (c1 ? [['Krishna Valley Yarns', 6000], ['Godavari Cotspin', 3760.8]] : []).concat(P.lots().filter((l) => l.date.includes('Dec') && !l.own).map((l) => [l.mill, l.kg])).forEach(([m, k]) => { mills[m] = (mills[m] || 0) + k; });
    const rej = (m) => sum(all.filter((c) => c.type === 'reject' && c.party === m), (c) => c.sum[2][1]);
    const came = sum(Object.values(mills), (x) => x), refused = sum(Object.keys(mills), rej);
    const kpis = `<div class="grid rt-k">
      ${TB.kpi({ label: 'Open cases', value: open.length, sub: `${all.length - open.length} closed since 27 Nov`, tone: 'brand' })}
      ${TB.kpi({ label: 'Under claim', value: P.rs(under), sub: `${claims.length} notes · still inside what we owe`, tone: 'warn' })}
      ${TB.kpi({ label: 'On hold in store', value: TB.n(hold), unit: 'kg', sub: hold ? 'maroon yarn, 14 bags' : 'nothing on hold', tone: hold ? 'warn' : 'ok' })}
      ${TB.kpi({ label: 'Credit notes awaited', value: wait.length, sub: P.alerts().lateCredit ? '1 is late: Precision, 12 days' : 'none is late', tone: P.alerts().lateCredit ? 'bad' : '' })}
      ${TB.kpi({ label: 'Rejected this month', value: TB.pct(came ? (refused / came) * 100 : 0), sub: `${P.nk(refused)} of ${P.nk(came)} kg yarn${refused ? ' · mostly 1 truck' : ''}`, tone: refused ? 'bad' : 'ok' })}
    </div>`;

    const cur = all.some((c) => c.id === params.case) ? params.case : all[0].id;
    const openHtml = `<div class="stack">${TB.card({ title: 'Cases', sub: 'Pick one to see the whole chain', flush: true, body: P.list('buy', cur) })}<div id="pu-detail">${P.detail(cur)}</div></div>`;
    const go = (a) => `<div class="rt-go">${a.join('')}</div>`;
    const papers = (title) => TB.card({ title: 'Papers for this entry', body: `<ul class="pu-chk">${title.map(([t, s, w]) => `<li class="${s}"><i aria-hidden="true"></i><span>${t}<small>${w}</small></span></li>`).join('')}</ul><div class="row pu-add"><button type="button" class="btn sm" data-pu-add>Take a photo</button><button type="button" class="btn sm" data-pu-add>Add a file</button><span class="sm muted" data-pu-said></span></div>` });

    /* ---------- rejected at inward ---------- */
    const rejForm = TB.card({ title: 'Reject at inward', sub: 'Part of the load or all of it', right: TB.pill('Draft · not saved', 'warn'), body: `<div class="form">
      ${TB.field({ l: 'Firm on the bill', v: P.firm('c1').name, auto: true, add: true, span: 2 })}
      ${TB.field({ l: 'Inward entry', type: 'select', v: 'Y-DEC26-06 · Krishna Valley Yarns · KV-10042', opts: ['PM-0093 · Shree Ganesh Packaging', 'SP-0141 · Precision Rapier Parts'], span: 2, add: true })}
      ${TB.field({ l: 'Item', v: '10s OE grey', auto: true, add: true })}
      ${TB.field({ l: 'Rejection note no.', v: 'RJ-DEC26-02', auto: true, add: true })}
      ${P.bagEditor('got', 'What came on the truck', [[120, 50, 20, 1.1]])}
      ${P.bagEditor('rej', 'What we reject', [[2, 50, 20, 1.1, [[37, 49.8], [88, 50.2]]]], { weigh: true })}
      ${TB.field({ l: 'Reason', type: 'select', v: P.REASONS.inward[0], opts: P.REASONS.inward.slice(1), req: true, span: 2, add: true })}
      ${TB.field({ l: 'What is wrong', type: 'area', v: 'Bags 37 and 88 have a torn cover and dirty cones on top.', span: 2, add: true })}
      <div class="form-sec">What happens to the rejected bags</div>
      <div class="rt-pick"><label><input type="radio" name="rt-w" checked><span>Send back on the same truck<small>The driver signs the rejection note</small></span></label><label><input type="radio" name="rt-w"><span>Keep on hold, not for use<small>Until the supplier takes back or replaces</small></span></label><label><input type="radio" name="rt-w"><span>Keep it for a discount<small>The supplier gives a credit note</small></span></label></div>
      ${P.freightField('we', { l: 'Freight for this delivery', span: 2 })}
      ${P.freightField('sup', { l: 'Freight for the way back', span: 2 })}
      ${TB.field({ l: 'Bought', v: 'Through Mehta Yarn Agency', auto: true, add: true, span: 2, hint: 'From the inward. No commission on rejected bags' })}
      ${TB.field({ l: 'Who follows up with the mill', type: 'select', v: 'The agent, Jignesh Mehta', opts: ['We call the mill'], add: true, span: 2 })}
    </div>${go([TB.btn('Save as draft'), TB.btn('See the rejection note', '', '#/returns?print=RJ-DEC26-02'), TB.btn('Save and print', 'primary')])}` });
    const rejLive = TB.card({ title: 'What this will do', sub: 'Changes as you type', body: `<div class="rt-live" id="rt-rl"></div>` });
    const rejRows = all.filter((c) => c.type === 'reject' || c.type === 'claim');
    const rejReg = TB.card({ title: 'Rejected or short at the gate', flush: true, body: TB.table({ cols: [
      { k: 'date', t: 'Date', nowrap: true, f: (v, c) => `${v}<span class="sub">${P.link(c.id)}</span>` }, { k: 'party', t: 'Supplier', nowrap: true, f: (v, c) => `<b>${v}</b> ${P.tag(c.co)}<span class="sub">${c.item} · ${c.bill}</span>` },
      { k: 'l', t: 'Bags × kg', nowrap: true, f: (v, c) => (c.type === 'reject' && c.lot ? c.lines.slice(0, 1) : c.lines).map((l) => `${l[1]} × ${P.nk(l[2])}`).join('<br>') },
      { k: 'r', t: 'Came kg', num: true, f: (v, c) => P.nk(c.type === 'claim' ? c.sum[1][1] : c.sum[0][1]) }, { k: 'a', t: 'Accepted', num: true, f: (v, c) => P.nk(c.sum[1][1]) },
      { k: 'x', t: 'Rejected', num: true, f: (v, c) => `<b class="${c.sum[2][1] ? 'badc' : ''}">${P.nk(c.sum[2][1])}</b>${c.sum[3] ? `<span class="sub">${c.sum[3][1]} short</span>` : ''}` },
      { k: 'reason', t: 'Reason', nowrap: true }, { k: 'went', t: 'Rejected part', f: (v) => `<span class="sm">${v}</span>` },
    ], rows: rejRows }) });
    const score = TB.card({ title: 'Yarn suppliers in December', sub: 'Rejected at the gate, by kg', flush: true, body: TB.table({ dense: true, cols: [{ k: 'm', t: 'Supplier', nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 'c', t: 'Came kg', num: true, f: (v) => P.nk(v) }, { k: 'x', t: 'Rejected kg', num: true, f: (v) => P.nk(v) }, { k: 'p', t: 'Rejected', w: '150px', f: (v) => TB.meter(v, { tone: v > 5 ? 'bad' : v > 0 ? 'warn' : 'ok', label: TB.pct(v) }) }], rows: Object.keys(mills).map((m) => ({ m, c: mills[m], x: rej(m), p: (rej(m) / mills[m]) * 100 })), foot: { m: 'Total', c: P.nk(came), x: P.nk(refused), p: TB.pct(came ? (refused / came) * 100 : 0) } }) });
    const rejHtml = `<div class="stack">${c1 ? `<div class="grid s21">${rejForm}<div class="stack">${rejLive}${papers([['Supplier invoice', 'have', 'KV-10042'], ['L.R.', 'have', '88533'], ['Photos of the bags', 'have', '2 added'], ['Scale slip', 'have', '120 bags'], ['E-way bill', 'missing', 'Take it before the truck leaves']])}</div></div>` : TB.note(`${P.whose()} has nothing at the gate now. A new entry starts from Goods inward, for the firm on the bill.`)}${rejRows.length ? rejReg : ''}${came ? score : ''}
      ${TB.note('Bags are never taken as 50 kg each. One line per bag size, and "Weigh each bag" keeps the weight of every bag when they are uneven. Any short weight goes to the claim by itself.')}</div>`;

    /* ---------- returned later ---------- */
    const lot = P.get('RC-DEC26-08');
    const lotCard = TB.card({ title: 'Where this lot is now', sub: `${TB.tag('Y-DEC26-01')} 20 bags × 30 kg`, body: `${TB.stack100([{ t: 'In store', v: 410 }, { t: 'Used', v: 190 }])}
      <div class="rt-live" style="margin-top:12px"><span>Received</span><b>600 kg</b><span class="t">In store, can go back</span><b class="t">410 kg</b><span>At jobworkers</span><b>0 kg</b><span>Used</span><b>190 kg</b><span>Returned before</span><b>0 kg</b><span class="t">You are returning</span><b class="t" id="rt-rq"></b></div><div id="rt-rm" style="margin-top:10px"></div>` });
    const proof = TB.card({ title: 'The used part', sub: '190 kg cannot go back. Claim for it instead.', body: `<div class="row" style="gap:5px">${lot.proof.map((x) => TB.tag(x)).join('')}</div><p class="sm muted" style="margin-top:8px">These rolls failed the wash test. They are the proof for the claim.</p>` });
    const retForm = TB.card({ title: 'Return to supplier', sub: 'For goods that were accepted and already have a lot code', right: TB.pill('Pickup on 28 Dec', 'info'), body: `<div class="form">
      ${TB.field({ l: 'Firm on the challan', v: P.firm('c1').name, auto: true, add: true, span: 2 })}
      ${TB.field({ l: 'Lot or item', type: 'select', v: 'Y-DEC26-01 · 2/40s dyed maroon · Krishna Valley Yarns', opts: ['Y-DEC26-04 · 10s OE · Krishna Valley Yarns'], span: 2, req: true, add: true })}
      ${TB.field({ l: 'Against bill', v: 'KV-9864', auto: true, add: true })}
      ${TB.field({ l: 'Return challan no.', v: 'RCH-DEC26-03', auto: true, add: true })}
      ${P.bagEditor('ret', 'Bags going back', [[13, 30, 24, 1.4], [1, 20, 16, 1]])}
      ${TB.field({ l: 'Reason', type: 'select', v: P.REASONS.later[0], opts: P.REASONS.later.slice(1), req: true, span: 2, add: true })}
      ${TB.field({ l: 'Claim for the used part', type: 'check', v: true, text: 'Yes, for the 190 kg used', hint: 'Fix wash of 4 rolls, 412 kg × ₹30 = ₹12,360', span: 2, add: true })}
      ${P.freightField('sup', { l: 'Freight for the way back', span: 2 })}
      ${TB.field({ l: 'Transport', type: 'select', v: 'Bhima Cargo', opts: ['Shivneri Roadlines', 'Own tempo', 'Courier'], add: true })}
      ${TB.field({ l: 'Agent commission to take off', v: '1,689.20', unit: '₹', auto: true, add: true, hint: 'Mehta Yarn Agency, 1% on 410 kg' })}
      ${TB.field({ l: 'E-way bill no.', v: '3215 9012 4471', hint: 'Needed, goods are over ₹50,000', add: true })}
    </div>${go([TB.btn('Save as draft'), TB.btn('See the return challan', '', '#/returns?print=RCH-DEC26-03'), TB.btn('Save and print', 'primary')])}` });
    const retReg = TB.card({ title: 'Returned after inward', flush: true, body: TB.table({ cols: [
      { k: 'date', t: 'Opened', nowrap: true, f: (v, c) => `${v}<span class="sub">${P.link(c.id)}</span>` }, { k: 'party', t: 'Supplier', nowrap: true, f: (v, c) => `<b>${v}</b> ${P.tag(c.co)}<span class="sub">${c.item} · ${c.bill}</span>` }, { k: 'lot', t: 'Lot', f: (v) => (v ? TB.tag(v) : '<span class="muted">Spare part</span>') },
      { k: 'reason', t: 'Reason' }, { k: 'q', t: 'Going back', num: true, f: (v, c) => (c.hold ? `${c.hold} kg<span class="sub">14 bags</span>` : '5 pcs<span class="sub">gone 14 Dec</span>') }, { k: 'went', t: 'Where it is', f: (v) => `<span class="sm">${v}</span>` }, { k: 'note', t: 'Note', f: (v) => P.statePill(P.note(v).state) },
    ], rows: all.filter((c) => c.type === 'return') }) });
    const retHtml = `<div class="stack">${c1 ? `<div class="grid s21">${retForm}<div class="stack">${lotCard}${proof}</div></div>` : ''}${retReg}</div>`;

    /* ---------- notes ---------- */
    const states = {}; notes.filter((n) => n.kind !== 'cn').forEach((n) => { states[n.state] = (states[n.state] || 0) + 1; });
    const noteReg = TB.card({ title: 'Debit and credit notes', sub: Object.keys(states).map((s) => `${P.STATE[s][0].toLowerCase()} ${states[s]}`).join(' · ').replace(/^./, (x) => x.toUpperCase()), flush: true, body: TB.table({ cols: [
      { k: 'no', t: 'Note', nowrap: true, f: (v, n) => `<b>${v}</b><span class="sub">${P.NOTE_KIND[n.kind]}</span>` }, { k: 'date', t: 'Date', nowrap: true }, { k: 'party', t: 'Party', nowrap: true, f: (v, n) => `<b>${v}</b> ${P.tag(n.co)}<span class="sub">${n.bill} · ${P.link(n.cs)}</span>${P.get(n.cs).agent ? `<span class="sub">through ${P.agent(P.get(n.cs).agent).n}</span>` : ''}` }, { k: 'lot', t: 'Lot', f: (v) => (v ? TB.tag(v) : '') },
      { k: 'why', t: 'Reason', nowrap: true }, { k: 'v', t: 'Value', num: true, f: (v, n) => P.rs(P.val(n)) + `<span class="sub">+ GST ${P.rs(P.gst(n))}</span>` }, { k: 'state', t: 'State', nowrap: true, f: (v, n) => P.statePill(v) + `<span class="sub">${n.next}</span>` },
    ], rows: notes.slice().reverse(), foot: { no: 'Under claim', v: P.rs(under) } }) });
    const noteForm = TB.card({ title: 'Add debit or credit note', right: TB.pill('Draft · not saved', 'warn'), body: `<div class="form">
      ${TB.field({ l: 'Kind of note', id: 'rt-kind', type: 'select', v: P.NOTE_KIND.dn, opts: [P.NOTE_KIND.cn, P.NOTE_KIND.sdn], span: 2, req: true, add: true })}
      ${TB.field({ l: 'Our firm', v: P.firm('c1').name, auto: true, add: true, span: 2, hint: 'From the bill. Its GSTIN is printed on the note' })}
      ${TB.field({ l: 'Party', type: 'select', v: 'Krishna Valley Yarns', opts: ['Sri Lakshmi Spinners', 'Godavari Cotspin', 'Rangoli Dye House', 'Om Sai Doubling', 'Bhima Cargo'], req: true, add: true })}
      ${TB.field({ l: 'Case', type: 'select', v: 'RC-DEC26-09', opts: ['RC-DEC26-08', 'New case'], add: true })}
      ${TB.field({ l: 'Against bill', type: 'select', v: 'KV-10042', opts: ['KV-9917', 'KV-9864'], add: true })}
      ${TB.field({ l: 'Lot', type: 'select', v: 'Y-DEC26-06', opts: ['Y-DEC26-04', 'Y-DEC26-01', 'No lot'], add: true })}
      ${TB.field({ l: 'Reason', type: 'select', v: 'Goods returned', opts: ['Short weight', 'Quality discount', 'Rate difference', 'Rate increase', 'Extra freight', 'Interest', 'Loss at jobworker'], add: true })}
      ${TB.field({ l: 'Goods', type: 'check', v: true, text: 'Goods went back', hint: 'Untick for a claim only', add: true })}
      ${TB.field({ l: 'Quantity', id: 'rt-q', v: '100', unit: 'kg', add: true })}
      ${TB.field({ l: 'Rate', id: 'rt-r', v: '165', unit: '₹ per kg', add: true })}
      ${TB.field({ l: 'Freight to recover', id: 'rt-f', v: '130', unit: '₹', add: true })}
      ${TB.field({ l: 'GST', id: 'rt-g', type: 'select', v: '5%', opts: ['0%', '12%', '18%'], add: true })}
      ${TB.field({ l: 'Value before GST', id: 'rt-v', v: '', unit: '₹', auto: true, add: true })}
      ${TB.field({ l: 'Total with GST', id: 'rt-t', v: '', unit: '₹', auto: true, add: true })}
      ${TB.field({ l: 'State', type: 'select', v: 'Raised', opts: ['Accepted by supplier', 'Credit note received', 'Adjusted in payment', 'Disputed'], add: true })}
      ${TB.field({ l: 'Take off which payment', type: 'select', v: 'When KV-10042 is paid', opts: ['1 Jan payment', 'Do not adjust yet'], add: true })}
      ${P.freightField('rec', { l: 'Freight', span: 2 })}
    </div><p class="sm muted" id="rt-hint" style="margin-top:10px"></p>${go([TB.btn('Save as draft'), TB.btn('See a debit note', '', '#/returns?print=DN-037'), TB.btn('Save and send', 'primary')])}` });
    const noteHtml = money ? `<div class="stack">${noteReg}${c1 ? `<div class="grid s21">${noteForm}${papers([['Debit note', 'have', 'Made by the system'], ['Proof', 'have', '2 photos'], ['Supplier\'s credit note', 'wait', 'Add it when it comes']])}</div>` : ''}
      ${TB.note('Our debit note is a claim. In GST the seller gives the credit note (section 34), then we reverse the input credit. Please confirm with your accountant. A claim stays inside what we owe until it is set off in a payment.')}</div>`
      : '<div class="card"><div class="empty"><b>Notes are for the super admin and admins.</b><br>You can still reject goods and send them back.</div></div>';

    /* ---------- freight ---------- */
    const fl = P.freight('buy');
    const terms = TB.card({ title: 'Who pays, and where the money goes', flush: true, body: TB.table({ cols: [{ k: 't', t: 'Deal', nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 'to', t: 'What the system does' }], rows: Object.values(P.FREIGHT) }) });
    const frReg = TB.card({ title: 'Freight on these purchases and returns', flush: true, body: TB.table({ cols: [
      { k: 'd', t: 'Date', nowrap: true }, { k: 'what', t: 'Trip', f: (v, f) => `<b>${v}</b> ${P.tag(f.co)}<span class="sub">${f.by}${f.cs ? ' · ' + P.link(f.cs) : ''}</span>` }, { k: 'term', t: 'Who pays', f: (v, f) => P.term(v) + (f.pct ? ` (${f.pct}% ours)` : '') },
      { k: 'amt', t: 'Freight', num: true, f: (v) => P.rs(v) }, { k: 'ours', t: 'In our cost', num: true, f: (v) => P.rs(v) }, { k: 'rec', t: 'Recovered', num: true, f: (v) => P.rs(v) }, { k: 'go', t: 'Where it goes', f: (v) => `<span class="sm">${v}</span>` },
    ], rows: fl, foot: { d: 'Total', amt: TB.inr(sum(fl, (f) => f.amt)), ours: TB.inr(sum(fl, (f) => f.ours)), rec: TB.inr(sum(fl, (f) => f.rec)) } }) });
    const frHtml = `<div class="stack">${frReg}${terms}${TB.note('For a return the party at fault pays, unless you change it. If we already paid the truck and the supplier should pay, the same amount goes on our debit note.')}</div>`;

    const keys = ['open', 'reject', 'later', 'notes', 'freight'];
    return P.mask(css + `<div class="stack">${kpis}${TB.tabs([
      { k: 'open', t: 'Open cases', cnt: open.length, html: openHtml }, { k: 'reject', t: 'Rejected at inward', html: rejHtml }, { k: 'later', t: 'Returned later', html: retHtml },
      { k: 'notes', t: 'Debit and credit notes', cnt: notes.length, html: noteHtml }, { k: 'freight', t: 'Freight', html: frHtml },
    ], keys.includes(params.tab) ? params.tab : 'open')}</div>`);
  },
  mount(el, { params }) {
    if (params.print) return;
    const P = TB.purchase, nk = P.nk, q = (p) => el.querySelector(`[id^="f-${p}-"]`);
    P.mount(el, { onBags(t) {
      const L = el.querySelector('#rt-rl');
      if (L && t.got && t.rej) {
        const acc = t.got.n - t.rej.n, short = t.got.bill - t.got.n, bags = t.got.b - t.rej.b, claim = (t.rej.n + Math.max(0, short)) * 165 + t.rej.n * 1.3;
        const bad = t.rej.b > t.got.b || acc < -0.005;
        L.innerHTML = P.mask(`<span>Came</span><b>${t.got.b} bags · ${nk(t.got.n)} kg</b><span>Rejected</span><b>${t.rej.b} bags · ${nk(t.rej.n)} kg</b><span class="t">Goes into store</span><b class="t">${bad ? '-' : `${bags} bags · ${nk(acc)} kg`}</b><span>Short on the bill</span><b>${short > 0.005 ? nk(short) + ' kg' : 'None'}</b><span>Tags to print</span><b>${bad ? '-' : bags}</b><span>10s OE in store</span><b>${bad ? '-' : nk(4350 + acc) + ' kg'}</b><span class="t">Debit note, before GST</span><b class="t">${P.rs(claim)}</b><span>Agent commission taken off, 1%</span><b>${P.rs(t.rej.n * 1.65)}</b>${bad ? '<span class="badc b" style="grid-column:1/-1">You cannot reject more than what came.</span>' : ''}`);
      }
      const rq = el.querySelector('#rt-rq');
      if (rq && t.ret) { rq.textContent = `${t.ret.b} bags · ${nk(t.ret.n)} kg`; const over = t.ret.n - 410; el.querySelector('#rt-rm').innerHTML = over > 0.005 ? TB.pill(`${nk(over)} kg more than the store has`, 'bad') : over < -0.005 ? TB.pill(`${nk(-over)} kg stays on hold`, 'warn') : TB.pill('All of the store balance goes back', 'ok'); }
    } });
    const v = q('rt-v'); if (!v) return;
    const upd = () => { const a = P.num(q('rt-q').value) * P.num(q('rt-r').value), f = P.num(q('rt-f').value), g = (a * P.num(q('rt-g').value)) / 100; v.value = nk(a + f); q('rt-t').value = nk(a + f + g); };
    ['rt-q', 'rt-r', 'rt-f', 'rt-g'].forEach((k) => q(k).addEventListener('input', upd)); upd();
    const HINT = { [P.NOTE_KIND.dn]: 'We claim from the supplier. What we owe stays the same until the claim is set off in a payment.', [P.NOTE_KIND.cn]: 'The supplier gave us credit. Link it to our debit note. The next payment goes down and the GST input credit is reversed.', [P.NOTE_KIND.sdn]: 'The supplier asks for more. It is added to what we owe only after you accept it.' };
    const h = () => { el.querySelector('#rt-hint').textContent = HINT[q('rt-kind').value]; }; q('rt-kind').addEventListener('change', h); h();
  },
});
