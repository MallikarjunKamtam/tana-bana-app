/* Buyer returns and notes, selling side: complaints, goods that come back, inspection, our credit notes, buyers' debit notes.
   Same model and shared parts as screens/returns.js (assets/purchase.js).
   Links: ?case=RB-DEC26-05, ?tab=inspect|notes|cause|freight, ?print=CN-014. */
TB.screen({
  id: 'buyer-returns',
  title: 'Buyer returns and notes',
  sub: 'Complaints from buyers, bales that come back, what we do with them, and credit notes. Values are before GST.',
  actions: ({ params }) => (params.print ? '' : TB.btn('Goods came back', 'primary', '#/buyer-returns?tab=inspect') + TB.btn('Add a note', '', '#/buyer-returns?tab=notes')),
  render({ params }) {
    const P = TB.purchase;
    if (params.print) return P.printPage(params.print, 'buyer-returns');
    const css = `<style>
      .br-k { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      @media (max-width: 1100px) { .br-k { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      .br-go { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; margin-top: 14px; }
      .br-ins { grid-column: 1 / -1; } .br-ins .tbl th, .br-ins .tbl td { padding-left: 6px; padding-right: 6px; } .br-ins input { width: 54px; height: 34px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); padding: 0 8px; } .br-ins .cd input { width: 128px; font-family: var(--f-mono); font-size: 12.5px; }
      .br-box { border: 1px solid var(--line); border-radius: 9px; overflow: hidden; }
      .br-sum { display: grid; grid-template-columns: 1fr max-content; gap: 7px 0; font-size: 13px; } .br-sum span { color: var(--muted); padding-right: 12px; } .br-sum b { text-align: right; font-variant-numeric: tabular-nums; } .br-sum .t { border-top: 1px solid var(--line); padding-top: 7px; }
      @media (max-width: 600px) { .br-ins input { height: 40px; } .br-go .btn { flex: 1 1 auto; justify-content: center; } }
    </style>`;
    const sum = (a, f) => a.reduce((s, x) => s + f(x), 0), all = P.cases('sell'); if (!all.length) return css + `<div class="stack">${P.none('returns from outside buyers', 'Yemul Industries sells to outside buyers for the group. Goods between our own companies are in <a href="#/inter-company">Between our companies</a>.')}</div>`;
    const open = all.filter((c) => c.open), notes = P.notes('sell');
    const claims = notes.filter((n) => ['scn', 'bdn'].includes(n.kind)), under = sum(claims, P.val), out = all.filter((c) => c.open && c.out), O = (k) => sum(out, (c) => c.out[k]), back = O('firsts') + O('rework') + O('seconds') + O('scrap');
    const rec = sum(P.cases('buy').filter((c) => c.from), (c) => P.val(P.note(c.note)));
    const kpis = `<div class="grid br-k">
      ${TB.kpi({ label: 'Open cases', value: open.length, sub: `${all.length - open.length} closed since 27 Nov`, tone: 'brand' })}
      ${TB.kpi({ label: 'Buyers ask for', value: P.rs(under), sub: `${claims.length} notes · still inside what they owe`, tone: 'warn' })}
      ${TB.kpi({ label: 'Waiting for approval', value: claims.filter((n) => n.state === 'draft').length, unit: 'notes', sub: P.rs(sum(claims.filter((n) => n.state === 'draft'), P.val)), tone: 'bad' })}
      ${TB.kpi({ label: 'Came back and checked', value: TB.n(back), unit: 'pcs', sub: `${O('firsts')} good · ${O('rework')} rework · ${O('seconds')} seconds · ${O('scrap')} scrap`, tone: 'warn' })}
      ${TB.kpi({ label: 'Claimed from others', value: P.rs(rec), sub: 'from Rangoli Dye House', tone: 'ok' })}
    </div>`;
    const cur = all.some((c) => c.id === params.case) ? params.case : 'RB-DEC26-01';
    const openHtml = `<div class="stack">${TB.card({ title: 'Cases', sub: 'Pick one to see the whole chain', flush: true, body: P.list('sell', cur) })}<div id="pu-detail">${P.detail(cur)}</div></div>`;
    const go = (a) => `<div class="br-go">${a.join('')}</div>`;

    /* ---------- goods back and inspection ---------- */
    const f = (k, v, l) => `<input data-i="${k}" type="text" inputmode="numeric" value="${v}" aria-label="${l}">`;
    const insRow = (c, i, b, x, y, s, w) => `<tr><td class="cd"><input type="text" value="${c}" aria-label="Bale code"></td><td>${f('i', i, 'Pieces in the bale')}</td><td>${f('b', b, 'Pieces that came back')}</td><td>${f('g', x, 'Good pieces')}</td><td>${f('r', y, 'Pieces for rework')}</td><td>${f('s', s, 'Seconds')}</td><td>${f('x', w, 'Scrap')}</td><td data-i-o></td></tr>`;
    const insForm = TB.card({ title: 'Goods came back', sub: 'Scan the bale tags, count, then sort every piece', right: TB.pill('Draft · not saved', 'warn'), body: `<div class="form">
      ${TB.field({ l: 'Firm on the invoice', v: P.firm('c1').name, auto: true, add: true, span: 2 })}
      ${TB.field({ l: 'Invoice', type: 'select', v: 'INV-1201 · Northstar Exports', opts: ['INV-1185 · Northstar Exports', 'INV-1098 · Coastal Linen Traders'], span: 2, req: true, add: true })}
      ${TB.field({ l: 'Came back on', v: '24 Dec 2026', add: true })}
      ${TB.field({ l: 'Where refused', type: 'select', v: 'At their gate, part', opts: ['At their gate, full load', 'Later, after delivery', 'Nothing comes back'], add: true })}
      ${TB.field({ l: 'Reason', type: 'select', v: 'Stitching faults', opts: P.REASONS.buyer.filter((x) => x !== 'Stitching faults'), span: 2, req: true, add: true })}
      ${TB.field({ l: 'Buyer\'s challan', v: 'NX/RET/0311', add: true })}
      ${TB.field({ l: 'L.R. no.', v: '55231', add: true })}
      <div class="br-ins"><div class="br-box"><div class="scroll-x"><table class="tbl dense"><thead><tr><th>Bale</th><th>In bale</th><th>Back</th><th>Good</th><th>Rework</th><th>Seconds</th><th>Scrap</th><th>Check</th></tr></thead><tbody>${insRow('P-DEC26-0680', 150, 150, 42, 96, 12, 0)}</tbody></table></div><div class="row" style="padding:8px 10px"><button type="button" class="btn sm" data-br-add>Add a bale</button><span class="sm muted">Good + rework + seconds + scrap = pieces back.</span></div></div></div>
      ${TB.field({ l: 'Rework', type: 'select', v: 'Stitch again', opts: ['Dye again', 'Wash', 'Change label', 'Fold and pack again'], add: true })}
      ${TB.field({ l: 'Checked by', type: 'select', v: 'Sunita Jadhav', opts: ['Farida Mulla'], add: true })}
      ${P.freightField('sup', { l: 'Freight for the way back', span: 2, side: 'sell' })}
    </div>${go([TB.btn('Save as draft'), TB.btn('Save and prepare credit note', 'primary')])}` });
    const live = TB.card({ title: 'What this will do', sub: 'Changes as you type', body: '<div class="br-sum" id="br-live"></div>' });
    const area = TB.card({ title: `Returns area, ${P.unitNo('u3')}`, sub: 'Not counted in finished stock until the credit note is approved', flush: true, body: TB.table({ dense: true, cols: [{ k: 'id', t: 'Case', f: (v, c) => P.link(v) + `<span class="sub">${c.party}</span>` }, { k: 'item', t: 'Item' }].concat([['firsts', 'Good'], ['rework', 'Rework'], ['seconds', 'Seconds'], ['scrap', 'Scrap']].map(([k, t]) => ({ k, t, num: true, f: (v, c) => c.out[k] })), [{ k: 'all', t: 'Total', num: true, f: (v, c) => `<b>${c.out.firsts + c.out.rework + c.out.seconds + c.out.scrap}</b>` }]), rows: out, foot: { id: 'Total', firsts: O('firsts'), rework: O('rework'), seconds: O('seconds'), scrap: O('scrap'), all: back } }) });
    const need = TB.card({ title: 'Papers for this entry', body: `<ul class="pu-chk">${[['Buyer complaint', 'have', 'Message with photos'], ['Buyer\'s return challan', 'have', 'NX/RET/0311'], ['L.R.', 'have', '55231'], ['E-way bill', 'na', 'Not needed, goods under ₹50,000'], ['Our credit note', 'wait', 'Made after inspection']].map(([t, s, w]) => `<li class="${s}"><i aria-hidden="true"></i><span>${t}<small>${w}</small></span></li>`).join('')}</ul><div class="row pu-add"><button type="button" class="btn sm" data-pu-add>Take a photo</button><button type="button" class="btn sm" data-pu-add>Add a file</button><span class="sm muted" data-pu-said></span></div>` });
    const insHtml = `<div class="stack"><div class="grid s21">${insForm}<div class="stack">${live}${need}</div></div>${area}</div>`;

    /* ---------- notes ---------- */
    const reg = TB.card({ title: 'Credit and debit notes', flush: true, body: TB.table({ cols: [
      { k: 'no', t: 'Note', nowrap: true, f: (v, n) => `<b>${v}</b><span class="sub">${P.NOTE_KIND[n.kind]}</span>` }, { k: 'date', t: 'Date', nowrap: true }, { k: 'party', t: 'Buyer', nowrap: true, f: (v, n) => `<b>${v}</b> ${P.tag(n.co)}<span class="sub">${n.bill} · ${P.link(n.cs)}</span>` }, { k: 'lot', t: 'Code', f: (v) => (v ? TB.tag(v) : '') }, { k: 'why', t: 'Reason', nowrap: true },
      { k: 'v', t: 'Value', num: true, f: (v, n) => P.rs(P.val(n)) + `<span class="sub">+ GST ${P.rs(P.gst(n))}</span>` }, { k: 'state', t: 'State', nowrap: true, f: (v, n) => P.statePill(v) + `<span class="sub">${n.next}</span>` },
    ], rows: notes.slice().reverse(), foot: { no: 'Buyers ask for', v: P.rs(under) } }) });
    const form = TB.card({ title: 'Add a note', right: TB.pill('Draft · not saved', 'warn'), body: `<div class="form">
      ${TB.field({ l: 'Kind of note', id: 'br-kind', type: 'select', v: P.NOTE_KIND.scn, opts: [P.NOTE_KIND.bdn, P.NOTE_KIND.odn], span: 2, req: true, add: true })}
      ${TB.field({ l: 'Our firm', v: P.firm('c1').name, auto: true, add: true, span: 2, hint: 'From the invoice. Its GSTIN is printed on the note' })}
      ${TB.field({ l: 'Buyer', type: 'select', v: 'Northstar Exports', opts: ['Coastal Linen Traders', 'Deccan Hotel Supplies', 'Sahyadri Weaves', 'Kaveri Home Textiles'], req: true, add: true })}
      ${TB.field({ l: 'Invoice', type: 'select', v: 'INV-1201', opts: ['INV-1185'], add: true })}
      ${TB.field({ l: 'Reason', type: 'select', v: 'Stitching faults', opts: P.REASONS.buyer.filter((x) => x !== 'Stitching faults').concat(P.REASONS.us), span: 2, add: true })}
      ${TB.field({ l: 'Goods', type: 'check', v: true, text: 'Goods came back', hint: 'Untick for a discount only', add: true })}
      ${TB.field({ l: 'Discount', id: 'br-d', v: '100', unit: '% of rate', hint: '100% = full value', add: true })}
      ${TB.field({ l: 'Quantity', id: 'br-q', v: '150', unit: 'pcs', add: true })}
      ${TB.field({ l: 'Rate on the invoice', id: 'br-r', v: '260', unit: '₹ per pc', add: true })}
      ${TB.field({ l: 'GST', id: 'br-g', type: 'select', v: '5%', opts: ['0%', '12%', '18%'], add: true })}
      ${TB.field({ l: 'Value before GST', id: 'br-v', v: '', unit: '₹', auto: true, add: true })}
      ${TB.field({ l: 'Total with GST', id: 'br-t', v: '', unit: '₹', auto: true, add: true })}
      ${TB.field({ l: 'Take off which invoice', type: 'select', v: 'INV-1201, due 17 Jan', opts: ['INV-1185, overdue', 'Pay it back'], add: true })}
      ${TB.field({ l: 'Party at fault', type: 'select', v: 'Us, stitching', opts: ['Rangoli Dye House', 'Indigo Process Works', 'Bhima Cargo', 'Yarn mill'], hint: 'An outside party gets a claim', add: true })}
      ${TB.field({ l: 'Approved by', v: 'Waiting for Shrikant', auto: true, add: true })}
    </div><p class="sm muted" id="br-hint" style="margin-top:10px"></p>${go([TB.btn('Save as draft'), TB.btn('See a credit note', '', '#/buyer-returns?print=CN-014'), TB.btn('Send for approval', 'primary')])}` });
    const noteHtml = P.money() ? `<div class="stack">${reg}${form}${TB.note('We are the seller here, so the GST credit note (section 34) comes from us and lowers our output tax. It must be given within the time limit in the law. Please confirm with your accountant. What a buyer owes changes only when the note is approved and set off.')}</div>` : '<div class="card"><div class="empty"><b>Notes are for the super admin and admins.</b><br>You can still enter and inspect goods that came back.</div></div>';

    /* ---------- cause ---------- */
    const withRoot = all.filter((c) => c.root);
    const cause = TB.card({ title: 'Where it went wrong', sub: 'Found through the bale code', flush: true, body: TB.table({ cols: [
      { k: 'id', t: 'Case', nowrap: true, f: (v, c) => P.link(v) + `<span class="sub">${c.party}</span>` }, { k: 'reason', t: 'Complaint', f: (v, c) => `<b>${v}</b><span class="sub">${c.item}</span>` },
      { k: 'path', t: 'Bale to source', f: (v, c) => `<span class="row" style="gap:5px">${c.root.filter((r) => r[1]).map((r) => TB.tag(r[1])).join('')}</span>` },
      { k: 'f', t: 'Fault', f: (v, c) => { const r = c.root.find((x) => x[3]); return `<b>${r[0]}</b><span class="sub">${r[2]}</span>`; } }, { k: 'claim', t: 'Claim on them', f: (v) => (v ? `${P.link(v)}<span class="sub">${P.rs(P.val(P.note(P.get(v).note)))}</span>` : '<span class="muted">None</span>') },
    ], rows: withRoot }) });
    const causeHtml = `<div class="stack">${cause}${TB.note('A machine fault or a dye house fault is not charged to a worker. When the fault is outside, a claim on that party is made from the buyer case, so part of our credit note comes back.')}</div>`;

    /* ---------- freight ---------- */
    const fl = P.freight('sell');
    const frHtml = `<div class="stack">${TB.card({ title: 'Freight on goods that came back', flush: true, body: TB.table({ cols: [
      { k: 'd', t: 'Date', nowrap: true }, { k: 'what', t: 'Trip', f: (v, x) => `<b>${v}</b><span class="sub">${x.by} · ${P.link(x.cs)}</span>` }, { k: 'term', t: 'Who pays', f: (v) => P.term(v, 'sell') }, { k: 'amt', t: 'Freight', num: true, f: (v) => P.rs(v) }, { k: 'ours', t: 'Our cost', num: true, f: (v) => P.rs(v) }, { k: 'rec', t: 'To recover', num: true, f: (v) => P.rs(v) }, { k: 'go', t: 'Where it goes', f: (v) => `<span class="sm">${v}</span>` },
    ], rows: fl, foot: { d: 'Total', amt: TB.inr(sum(fl, (x) => x.amt)), ours: TB.inr(sum(fl, (x) => x.ours)), rec: TB.inr(sum(fl, (x) => x.rec)) } }) })}${TB.card({ title: 'Who pays, and where the money goes', flush: true, body: TB.table({ cols: [{ k: 'b', t: 'Deal', nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 'tob', t: 'What the system does' }], rows: Object.values(P.FREIGHT) }) })}</div>`;

    const keys = ['open', 'inspect', 'notes', 'cause', 'freight'];
    return P.mask(css + `<div class="stack">${kpis}${TB.tabs([
      { k: 'open', t: 'Open cases', cnt: open.length, html: openHtml }, { k: 'inspect', t: 'Goods back and inspection', html: insHtml }, { k: 'notes', t: 'Credit and debit notes', cnt: notes.length, html: noteHtml }, { k: 'cause', t: 'Cause', html: causeHtml }, { k: 'freight', t: 'Freight', html: frHtml },
    ], keys.includes(params.tab) ? params.tab : 'open')}</div>`);
  },
  mount(el, { params }) {
    if (params.print) return;
    const P = TB.purchase, q = (p) => el.querySelector(`[id^="f-${p}-"]`), box = el.querySelector('.br-ins');
    if (!box) return;
    P.mount(el);
    const ins = () => {
      const T = { b: 0, g: 0, r: 0, s: 0, x: 0 }; let ok = true;
      box.querySelectorAll('tbody tr').forEach((tr) => {
        const v = {}; tr.querySelectorAll('[data-i]').forEach((i) => { v[i.dataset.i] = P.num(i.value); });
        const d = v.b - v.g - v.r - v.s - v.x, more = v.b > v.i; if (d || more) ok = false;
        tr.querySelector('[data-i-o]').innerHTML = more ? TB.pill('More than the bale', 'bad') : d ? TB.pill(d > 0 ? `${d} not sorted` : `${-d} too many`, 'bad') : TB.pill('Adds up', 'ok');
        Object.keys(T).forEach((k) => { T[k] += v[k]; });
      });
      el.querySelector('#br-live').innerHTML = P.mask(`<span>Pieces back</span><b>${TB.n(T.b)}</b><span class="t">Good, back to stock</span><b class="t">${TB.n(T.g)}</b><span>Rework</span><b>${TB.n(T.r)}</b><span>Seconds, about ₹170 each</span><b>${P.rs(T.s * 170)}</b><span>Scrap</span><b>${TB.n(T.x)}</b><span class="t">Credit note, before GST</span><b class="t">${P.rs(T.b * 260)}</b><span>GST output tax goes down</span><b>${P.rs(T.b * 13)}</b>${ok ? '' : '<span class="badc b" style="grid-column:1/-1">Sort every piece before you save.</span>'}`);
    };
    box.addEventListener('input', ins);
    box.querySelector('[data-br-add]').addEventListener('click', () => { const tb = box.querySelector('tbody'), tr = tb.lastElementChild.cloneNode(true); tr.querySelectorAll('[data-i]').forEach((i) => { i.value = i.dataset.i === 'i' ? 150 : 0; }); tr.querySelector('.cd input').value = ''; tb.appendChild(tr); ins(); });
    ins();
    if (!q('br-v')) return;
    const upd = () => { const a = (P.num(q('br-q').value) * P.num(q('br-r').value) * P.num(q('br-d').value)) / 100; q('br-v').value = P.nk(a); q('br-t').value = P.nk(a * (1 + P.num(q('br-g').value) / 100)); };
    ['br-q', 'br-r', 'br-d', 'br-g'].forEach((k) => q(k).addEventListener('input', upd)); upd();
    const K = P.NOTE_KIND, H = { [K.scn]: 'We give credit. After approval the buyer owes less, sales go down and our GST output tax goes down.', [K.bdn]: 'The buyer asks for money. It changes nothing until you accept it and give your own credit note.', [K.odn]: 'We ask the buyer for more, for example interest or extra freight. It is added when the buyer accepts.' };
    const h = () => { el.querySelector('#br-hint').textContent = H[q('br-kind').value]; }; q('br-kind').addEventListener('change', h); h();
  },
});
