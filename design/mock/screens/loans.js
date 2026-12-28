/* Material loans: one of our companies gives material to another and gets the same material back in kind.
   Only between our own companies. Data and shared parts: assets/group.js.
   Links: ?loan=ML-DEC26-04, ?tab=list|net|new|rules, ?print=ML-DEC26-04 */
(function () {
  const G = TB.grp, esc = TB.esc, inr = TB.inr, nk = G.nk;
  const fresh0 = () => ({ from: 'c1', to: 'c3', k: 'yarn', item: 0, qty: '200', days: '15', why: 'No yarn left. Our own purchase comes next week.' });
  const S = { tab: 'list', loan: '', f: { st: 'all', from: 'all', to: 'all' }, n: fresh0(), r: { qty: '', q: 'same', lot: '' }, msg: '', root: null };
  const name = (id) => esc(TB.coName(id)), seen = () => G.LOANS.filter(G.see);
  const cos = () => G.all().map((id) => [id, TB.coName(id)]), others = (id) => cos().filter(([k]) => k !== id);
  const CATS = [['yarn', 'Yarn'], ['beam', 'Beams'], ['grey', 'Grey rolls'], ['towel', 'Finished towels'], ['pack', 'Packing material'], ['spare', 'Spares'], ['oil', 'Oils, wax, dyes, chemicals']];
  const cat = (k) => (CATS.find((c) => c[0] === k) || CATS[0])[1];
  const isTop = () => TB.state.role === 'super';

  function detail(l) {
    const x = G.ln(l), q = (v) => `${nk(v)} ${l.u}`, done = l.st === 'inv' || (l.on && x.bal <= 0);
    const steps = [
      ['Asked', `${l.ask} · ${esc(l.by)}`, 'done'], ['Approved', l.st === 'no' ? 'Refused' : l.ap || G.WHO[G.SET.loanBy], l.st === 'req' ? 'now' : l.st === 'no' ? 'skip' : 'done'],
      ['Loan slip', l.st === 'req' || l.st === 'no' ? 'After approval' : l.no, l.st === 'req' || l.st === 'no' ? 'wait' : 'done'], ['Stock moved', l.on ? `${l.on} · ${q(l.qty)}` : 'Both stores sign', l.on ? 'done' : l.st === 'ok' ? 'now' : 'wait'],
      ['Returned in kind', !l.on ? 'Later' : l.st === 'check' ? 'Check the quality' : `${q(x.back)} of ${q(l.qty)}`, !l.on ? 'wait' : l.st === 'check' ? 'now' : done ? (x.back ? 'done' : 'skip') : 'now'], ['Closed', l.inv ? `Rest by invoice ${l.inv.no}` : done ? 'Nothing open' : x.due ? `Due ${x.due}` : '', done ? 'done' : 'wait']];
    const out = `<div class="pu-out"><div><b>${q(l.qty)}</b><span>${l.on ? 'Lent' : 'Asked'} · ${esc(l.pk || '')}</span></div><div class="ok"><b>${q(x.back)}</b><span>Back in kind</span></div>${x.inv ? `<div><b>${q(x.inv)}</b><span>Settled by invoice</span></div>` : ''}<div class="${x.bal ? (x.late ? 'bad' : 'warn') : ''}"><b>${l.on ? q(x.bal) : '-'}</b><span>${x.bal ? (x.late ? `Open, ${x.late} days late` : `Open, due ${x.due}`) : l.on ? 'Nothing open' : 'Not moved yet'}</span></div>${x.inv ? '' : `<div><b>${inr(x.val)}</b><span>Value at lender's cost, for information</span></div>`}</div>`;
    const books = G.books(
      { id: l.from, t: 'lender', rows: [['Stock in store', l.on ? `− ${q(l.qty)}` : 'No change yet', l.on ? 'out' : ''], ['Lent to ' + name(l.to), l.on ? q(x.bal) : '-'], ['Sale or income', 'None']] },
      { id: l.to, t: 'borrower', rows: [['Stock in store, marked borrowed', l.on ? `+ ${q(l.qty)}` : 'No change yet', l.on ? 'in' : ''], ['To give back to ' + name(l.from), l.on ? q(x.bal) : '-'], ['Purchase', 'None']] });
    const rets = l.rets.length ? TB.table({ dense: true, cols: [{ k: 'date', t: 'Returned', nowrap: true }, { k: 'qty', t: 'Quantity', num: true, f: q }, { k: 'lot', t: 'From lot', f: (v) => (v ? TB.tag(v) : '-') }, { k: 'note', t: 'Note', f: esc }], rows: l.rets, foot: { date: 'Total', qty: q(x.back) } }) : '';
    let form = '';
    if (l.st === 'check') { const p = l.pend, dif = (p.rate - l.cost) * p.qty; form = `<div class="gp-sec">Different quality came back</div>${G.live([['Lent', `${q(l.qty)} ${esc(l.item)}`], ['Came back on ' + p.date, `${q(p.qty)} ${esc(p.q)}`], ['From lot', TB.tag(p.lot)], ['Cost difference', `${inr(Math.abs(dif))} ${dif > 0 ? 'better for the lender' : 'worse for the lender'}`, 't']])}<p class="sm muted" style="margin-top:8px">${esc(p.note)}</p><div class="gp-act"><button type="button" class="btn primary" data-act="okdiff"${G.may('diffBy') ? '' : ' disabled'}>Accept with a difference note</button><button type="button" class="btn" data-act="nodiff"${G.may('diffBy') ? '' : ' disabled'}>Send it back</button>${G.may('diffBy') ? '' : `<span class="sm muted">Waiting for ${G.whoText('diffBy')}.</span>`}</div>`; }
    else if (l.st === 'out' && x.bal > 0) { const v = S.r.qty === '' ? nk(x.bal) : S.r.qty; form = `<div class="gp-sec">Return in kind</div><div class="form c3">${G.fld('Quantity', G.inp('r.qty', v, l.u))}${G.fld('Same material and quality?', G.sel('r.q', [['same', 'Yes, the same'], ['diff', 'No, different']], S.r.q))}${G.fld('From lot', G.inp('r.lot', S.r.lot, ''), { hint: 'A different lot is fine.' })}</div><div data-ln-ret style="margin-top:10px"></div><div class="gp-act"><button type="button" class="btn primary" data-act="ret">Record the return</button><button type="button" class="btn" data-act="inv"${G.may('invBy') ? '' : ' disabled'} title="${G.may('invBy') ? '' : 'Needs ' + G.whoText('invBy')}">Settle ${q(x.bal)} by ${G.sameGst(l.from, l.to) ? 'challan value' : 'invoice'} instead</button></div>${G.money() ? `<p class="sm muted" style="margin-top:8px">If settled: ${inr(G.loanPrice(l).p, 2)} ${G.per(l.u)}, ${inr(G.loanPrice(l).p * x.bal)} before GST. ${G.loanPrice(l).t}.</p>` : ''}`; }
    else if (l.st === 'req') form = `<div class="gp-act"><button type="button" class="btn primary" data-act="ok"${G.canLoan(l) ? '' : ' disabled'}>Approve the loan</button><button type="button" class="btn" data-act="no"${G.canLoan(l) ? '' : ' disabled'}>Refuse</button><span class="sm muted">${G.canLoan(l) ? 'Your yes is enough, whatever the value.' : 'Waiting for ' + G.whoText('loanBy') + '.'}</span></div>`;
    else if (l.st === 'ok') form = '<div class="gp-act"><button type="button" class="btn primary" data-act="move">Handed over and received</button><span class="sm muted">Both store keepers sign the slip.</span></div>';
    const trace = l.trace ? `<div class="gp-sec">Trace through the loan</div><div class="gp-tr">${l.trace.map(([a, b, c], i) => `${i ? '<i aria-hidden="true">›</i>' : ''}<span class="${c === 'loan' ? 'loan' : ''}"><b>${esc(a)}</b>${esc(b)}</span>`).join('')}</div>` : '';
    const slip = l.st === 'req' || l.st === 'no' ? '' : `<a class="btn sm" href="#/loans?print=${l.no}">Loan slip</a>`;
    return TB.card({ title: `${l.no} · ${l.item}`, sub: esc(l.why), right: G.arrow(l.from, l.to, { full: true }) + TB.pill(x.s[0], x.s[1]) + slip,
      body: `<div style="margin:4px 0">${G.chain(steps)}</div>${out}${l.next && x.bal > 0 && l.st === 'out' ? `<p class="sm" style="margin:8px 0">${esc(l.next)}</p>` : ''}${form}<div class="gp-sec">One slip, both stores</div>${books}${l.lot ? `<p class="sm" style="margin-top:8px">${TB.tag(l.lot)} keeps its code at ${name(l.to)}, with a "borrowed" mark.</p>` : ''}${l.inv ? `<div style="margin-top:10px">${G.say(`${q(l.inv.qty)} became a sale: <a href="#/inter-company?doc=${l.inv.no}">${l.inv.no}</a>.`, 'info')}</div>` : ''}${rets ? `<div class="gp-sec">Returns so far</div>${rets}` : ''}${trace}` });
  }

  function listTab() {
    const f = S.f, all = seen(), rows = all.filter((l) => (f.st === 'all' || G.ln(l).s[2] === f.st || (f.st === 'open' && G.ln(l).s[2] === 'late')) && (f.from === 'all' || l.from === f.from) && (f.to === 'all' || l.to === f.to)), cur = rows.find((l) => l.no === S.loan) || rows.find((l) => l.no === 'ML-DEC26-04') || rows[0];
    const bar = `<div class="toolbar">${G.sel('st', [['all', 'Any state'], ['ask', 'Asked or approved'], ['open', 'Open'], ['late', 'Late'], ['closed', 'Closed']], f.st, 'State')}${G.sel('from', [['all', 'Lender: any']].concat(cos().map(([k, t]) => [k, 'Lender: ' + t])), f.from, 'Lender')}${G.sel('to', [['all', 'Borrower: any']].concat(cos().map(([k, t]) => [k, 'Borrower: ' + t])), f.to, 'Borrower')}<span class="sm muted">${rows.length} of ${all.length} loans</span></div>`;
    const list = rows.map((l) => { const x = G.ln(l); return G.row({ no: l.no, on: cur === l, t: `${esc(l.item)} · ${nk(l.qty)} ${l.u}`, s: `${l.no} · ${l.on || l.ask}${x.age && x.bal ? ` · ${x.age} days old` : ''}`, ar: G.arrow(l.from, l.to), m: '', v: l.on ? `${nk(x.bal)} ${l.u}` : '-', vs: l.on ? (x.bal ? 'still open' : 'nothing open') : 'not moved', p: TB.pill(x.s[0], x.s[1]) }); }).join('');
    return `<div class="stack">${TB.card({ title: 'Loans', sub: 'Pick one to see the whole story', flush: true, body: bar + (list || '<div class="empty">Nothing matches these filters.</div>') })}${cur ? `<div data-ln-detail>${detail(cur)}</div>` : ''}</div>`;
  }

  function netTab() {
    const open = seen().filter((l) => G.ln(l).bal > 0), ids = G.all();
    if (!open.length) return G.empty('No open loans.');
    const mats = [...new Set(open.map((l) => l.item + '|' + l.u))].map((k) => { const [item, u] = k.split('|'), o = { item, u }; ids.forEach((id) => { o[id] = G.sum(open.filter((l) => l.item === item && l.u === u), (l) => (l.from === id ? G.ln(l).bal : 0) - (l.to === id ? G.ln(l).bal : 0)); }); return o; });
    const cell = (v, u) => (v > 0 ? `<b class="good">gets ${nk(v)} ${u}</b>` : v < 0 ? `<b class="badc">gives ${nk(-v)} ${u}</b>` : '<span class="muted">-</span>');
    const net = TB.table({ cols: [{ k: 'item', t: 'Material', f: (v) => `<b>${esc(v)}</b>` }].concat(ids.map((id) => ({ k: id, t: TB.coName(id), num: true, f: (v, r) => cell(v, r.u) }))), rows: mats });
    const led = TB.table({ cols: [{ k: 'to', t: 'Owes', f: (v) => TB.coTag(v, { full: true }) }, { k: 'from', t: 'To', f: (v) => TB.coTag(v, { full: true }) }, { k: 'item', t: 'Material', f: (v, l) => `<b>${esc(v)}</b><span class="sub"><a href="#/loans?loan=${l.no}">${l.no}</a></span>` }, { k: 'b', t: 'Balance', num: true, f: (v, l) => `<b>${nk(G.ln(l).bal)} ${l.u}</b>` }, { k: 'a', t: 'Age', num: true, f: (v, l) => `${G.ln(l).age} days` }, { k: 'd', t: 'Give back by', nowrap: true, f: (v, l) => { const x = G.ln(l); return x.late ? `${x.due}<span class="sub badc">${x.late} days late</span>` : x.due; } }, { k: 'v', t: 'Value at cost', num: true, f: (v, l) => inr(G.ln(l).val) }],
      rows: open.slice().sort((a, b) => G.ln(b).late - G.ln(a).late || G.ln(b).age - G.ln(a).age), foot: { to: 'Total', v: inr(G.sum(open, (l) => G.ln(l).val)) } });
    return `<div class="stack">${TB.card({ title: 'Net position per material', sub: 'Every row adds to zero', flush: true, body: net })}${TB.card({ title: 'Who owes what', sub: 'Late ones first. Value is for information, it is not in any bill.', flush: true, body: led })}</div>`;
  }

  function pickN() { const n = S.n; if (n.to === n.from) n.to = others(n.from)[0][0]; let list = G.GIVE[n.from].filter((x) => x.k === n.k); if (!list.length) { n.k = G.GIVE[n.from][0].k; list = G.GIVE[n.from].filter((x) => x.k === n.k); } if (!list[n.item]) n.item = 0; return list; }
  function newTab() {
    const n = S.n, list = pickN(), it = list[n.item], have = new Set(G.GIVE[n.from].map((x) => x.k));
    return `<div class="grid s21">${TB.card({ title: 'Ask for a loan', right: TB.pill('Draft', 'warn'), body: `<div class="form c2">
      ${G.fld('Who gives', G.sel('n.from', cos(), n.from))}${G.fld('Who borrows', G.sel('n.to', others(n.from), n.to), { hint: '<b>Outside parties: invoice only.</b> They are not in this list.' })}
      ${G.fld('Kind of material', G.sel('n.k', CATS.filter(([k]) => have.has(k)), n.k), { hint: 'Any material the lender has in stock.' })}${G.fld('Material', G.sel('n.item', list.map((x, i) => [String(i), `${x.t} · ${nk(x.q)} ${x.u} in stock`]), String(n.item)))}
      ${G.fld('Quantity', G.inp('n.qty', n.qty, it.u))}${G.fld('Give back in', G.inp('n.days', n.days, 'days'))}
      ${G.fld('Why', `<input type="text" data-g="n.why" value="${esc(n.why)}" aria-label="Why">`, { span: 2 })}
      </div><div class="gp-act"><button type="button" class="btn primary" data-act="new">Send for approval</button><span class="sm muted">Mock only. Nothing is stored.</span></div>` })}
      ${TB.card({ title: 'Check before you ask', sub: 'Changes as you type', body: '<div data-ln-live></div>' })}</div>`;
  }
  function newCalc() { const n = S.n, it = pickN()[n.item], q = G.num(n.qty), d = Math.round(G.num(n.days)), val = q * it.cost; return { it, q, d, val, bad: q <= 0 ? 'Enter a quantity.' : q > it.q ? `${TB.coName(n.from)} has only ${nk(it.q)} ${it.u}.` : d < 1 ? 'Enter the days.' : '' }; }
  function newLive() {
    const x = newCalc(), n = S.n, owed = G.sum(G.LOANS.filter((l) => l.from === n.from && l.to === n.to && l.item === x.it.t), (l) => G.ln(l).bal);
    return G.live([['Lender has', `${nk(x.it.q)} ${x.it.u}`], ['After the loan', x.bad ? '-' : `${nk(x.it.q - x.q)} ${x.it.u}`], ['Lot code', x.it.lot ? TB.tag(x.it.lot) : 'None'], ['Already owed, same material', `${nk(owed)} ${x.it.u}`], ['Owed after this', x.bad ? '-' : `${nk(owed + x.q)} ${x.it.u}`, 't'], ['Give back by', x.bad ? '-' : G.addDays(G.TODAY, x.d)], ['Value at lender\'s cost', inr(x.val)], ['Who approves', G.WHO[G.SET.loanBy], 't']]) + `<div style="margin-top:12px">${x.bad ? G.say(esc(x.bad), 'bad') : G.say('A loan slip is made, not a bill. The same material comes back.')}</div>`;
  }

  /* the approver of each step is a setting. Admin and super admin change it, others read it */
  const who = G.setPick;
  function rulesTab() {
    const rows = [
      ['Between which companies', 'Only our own sub-companies. Outside parties: invoice only.'], ['Which material', 'Any: yarn, beams, dyes, chemicals, packing, spares, grey rolls, finished towels.'],
      ['Who asks', 'Supervisor or store keeper of the borrower.'], ['Who approves', who('loanBy', 'Who approves loans')], ['What comes back', 'Same material, same count and quality. A different lot is fine. Part returns are fine.'],
      ['Different count or quality', 'It is accepted with a difference note, or it goes back. Who accepts: ' + who('diffBy', 'Who accepts a different quality')], ['Not returned in time', 'Late after the agreed days. Both companies see it.'], ['Settle by invoice', 'The balance becomes a normal sale between the two companies, at the price in the price list. Who decides: ' + who('invBy', 'Who settles by invoice')], ['Trace', 'The lender\'s lot code stays on the bags. A towel still traces to the first supplier through the slip.'], ['Rupees', 'Supervisors see quantities only.']];
    return `<div class="stack">${TB.card({ title: 'Rules', flush: true, body: TB.table({ cols: [{ k: 0, t: 'Point', nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 1, t: 'Rule' }], rows }) })}</div>`;
  }

  function slip(no) {
    const l = G.loan(no); if (!l || l.st === 'req' || l.st === 'no') return ''; const x = G.ln(l);
    return G.paper({ head: l.from, t: 'Material loan slip', no: l.no, date: l.on || G.TODAY, parties: [['Given by', l.from], ['Taken by', l.to]], kv: [['Approved by', esc(l.ap)], ['Give back by', x.due || `${l.days} days after moving`], ['Transport', 'Own tempo'], ['Reason', esc(l.why)]],
      body: TB.table({ dense: true, cols: [{ k: 'm', t: 'Material' }, { k: 'l', t: 'Lot code' }, { k: 'p', t: 'Packing' }, { k: 'q', t: 'Quantity', num: true }], rows: [{ m: esc(l.item), l: l.lot || '-', p: esc(l.pk || '-'), q: `${nk(l.qty)} ${l.u}` }] }) + '<p><b>Not a tax bill. Not a sale.</b> The same material, count and quality comes back. Tag every bag "BORROWED" with this slip number.</p>' + (l.rets.length ? TB.table({ dense: true, cols: [{ k: 'date', t: 'Returned' }, { k: 'lot', t: 'From lot', f: (v) => v || '-' }, { k: 'qty', t: 'Quantity', num: true, f: (v) => `${nk(v)} ${l.u}` }], rows: l.rets, foot: { date: 'Balance', qty: `${nk(x.bal)} ${l.u}` } }) : ''), signs: [`Store, ${name(l.from)}`, `Store, ${name(l.to)}`, 'Approved by'] });
  }

  function body() {
    if (!G.ids().length) return G.empty();
    const a = seen().map((l) => Object.assign({ l }, G.ln(l))), open = a.filter((x) => x.bal > 0), late = open.filter((x) => x.late), ask = a.filter((x) => x.l.st === 'req' || x.l.st === 'check'), kg = G.sum(open.filter((x) => x.l.u === 'kg'), (x) => x.bal);
    const kpis = `<div class="grid gp-k">${TB.kpi({ label: 'Open loans', value: open.length, sub: `${a.filter((x) => x.s[2] === 'closed').length} closed`, tone: 'brand' })}${TB.kpi({ label: 'Material still out', value: nk(kg), unit: 'kg', sub: 'yarn, beams and rolls', tone: 'brand' })}${TB.kpi({ label: 'Late', value: late.length, sub: late.length ? `oldest ${Math.max(...late.map((x) => x.late))} days late` : 'none', tone: late.length ? 'bad' : 'ok' })}${TB.kpi({ label: 'Waiting for a yes', value: ask.length, sub: 'new loans and different quality', tone: ask.length ? 'warn' : 'ok' })}${TB.kpi({ label: 'Value at cost', value: inr(G.sum(open, (x) => x.val)), sub: 'for information only' })}</div>`;
    return `<div class="stack gp">${S.msg}<div class="banner" style="margin:0">Only between our own companies. Outside parties: invoice only.</div>${kpis}${TB.tabs([{ k: 'list', t: 'Loans', cnt: a.length, html: listTab() }, { k: 'net', t: 'Who owes what', html: netTab() }, { k: 'new', t: 'Ask for a loan', html: newTab() }, { k: 'rules', t: 'Rules', html: rulesTab() }], S.tab)}
      ${TB.note('This shows record keeping only. Please confirm with your accountant whether a loan without a bill needs a delivery challan, an e-way bill or a tax invoice.')}</div>`;
  }
  const live = () => S.root && document.body.contains(S.root);
  const curLoan = () => { const c = S.root.querySelector('.pu-row.on'); return c && G.loan(c.dataset.pick); };
  function calc() {
    if (!live()) return; const b = S.root.querySelector('[data-ln-live]'); if (!b) return;
    b.innerHTML = G.mask(newLive()); S.root.querySelector('[data-act="new"]').disabled = !!newCalc().bad;
    const r = S.root.querySelector('[data-ln-ret]'), l = curLoan(); if (!r || !l) return;
    const q = G.num(S.root.querySelector('[data-g="r.qty"]').value), bal = G.ln(l).bal, over = q > bal + 1e-9 || q <= 0;
    r.innerHTML = over ? G.say(q <= 0 ? 'Enter a quantity.' : `Only ${nk(bal)} ${l.u} is open.`, 'bad') : S.r.q === 'diff' ? G.say(`A different quality waits for ${G.whoText('diffBy')}. The loan stays open until then.`, 'warn') : G.say(q < bal ? `${nk(bal - q)} ${l.u} stays open after this.` : 'This closes the loan.');
    S.root.querySelector('[data-act="ret"]').disabled = over;
  }
  function draw() { if (!live()) return; S.root.innerHTML = G.mask(body()); S.msg = ''; calc(); TB.edges(S.root); }
  function onClick(e) {
    const tab = e.target.closest('[data-tab]'); if (tab) { S.tab = tab.dataset.tab; return; }
    const pick = e.target.closest('[data-pick]'); if (pick) { S.loan = pick.dataset.pick; S.r = { qty: '', q: 'same', lot: '' }; draw(); const x = S.root.querySelector('[data-ln-detail]'); if (x) x.scrollIntoView({ block: 'nearest' }); return; }
    const act = e.target.closest('[data-act]'); if (!act || act.disabled) return;
    const k = act.dataset.act, l = curLoan(), me = isTop() ? 'Shrikant' : TB.state.role === 'admin' ? 'Meera Kulkarni' : 'Anil Dasari';
    if (l && k !== 'new') S.loan = l.no;
    if (k === 'ok') { l.st = 'ok'; l.ap = `${me}, 26 Dec`; S.msg = G.say(`${l.no} approved. The loan slip is ready to print.`); }
    if (k === 'no') { l.st = 'no'; S.msg = G.say(`${l.no} refused.`, 'warn'); }
    if (k === 'move') { l.st = 'out'; l.on = G.TODAY; S.msg = G.say(`${nk(l.qty)} ${l.u} moved from ${name(l.from)} to ${name(l.to)}, marked borrowed.`); }
    if (k === 'ret') { const q = G.num(S.root.querySelector('[data-g="r.qty"]').value), lot = S.r.lot.trim().toUpperCase();
      if (S.r.q === 'diff') { l.st = 'check'; l.pend = { date: G.TODAY, qty: q, lot: lot || 'Not given', q: l.item + ', different quality', rate: l.cost, note: `The lender checks it. Waiting for ${G.whoText('diffBy')}.` }; S.msg = G.say(`Recorded. The different quality waits for ${G.whoText('diffBy')}.`, 'warn'); }
      else { l.rets.push({ date: G.TODAY, qty: q, lot, note: 'Same material and quality.' }); S.msg = G.say(G.ln(l).bal ? `${nk(q)} ${l.u} returned. ${nk(G.ln(l).bal)} ${l.u} still open.` : `${l.no} is closed.`); }
      S.r = { qty: '', q: 'same', lot: '' }; }
    if (k === 'okdiff') { const p = l.pend; l.rets.push({ date: p.date, qty: p.qty, lot: p.lot === 'Not given' ? '' : p.lot, note: `${p.q}. Accepted with difference note DF-${l.no.slice(3)}, ${me}.` }); l.st = 'out'; delete l.pend; S.msg = G.say(`Accepted. Difference note DF-${l.no.slice(3)} is kept with the loan.`); }
    if (k === 'nodiff') { l.st = 'out'; delete l.pend; S.msg = G.say('Sent back. The loan stays open.', 'warn'); }
    if (k === 'inv') { const b = G.ln(l).bal, no = G.settle(l); S.msg = G.say(`${nk(b)} ${l.u} is now a sale: <a href="#/inter-company?doc=${no}">${no}</a>. The loan is closed.`); }
    if (k === 'new') { const x = newCalc(), n = S.n, no = 'ML-DEC26-' + String(7 + G.LOANS.filter((z) => z.fresh).length).padStart(2, '0'); G.LOANS.unshift({ no, k: n.k, item: x.it.t, lot: x.it.lot, from: n.from, to: n.to, ask: G.TODAY, qty: x.q, u: x.it.u, days: x.d, cost: x.it.cost, st: 'req', by: me, why: n.why, rets: [], fresh: true }); S.loan = no; S.tab = 'list'; S.f = { st: 'all', from: 'all', to: 'all' }; S.msg = G.say(`${no} sent. It waits for ${G.whoText('loanBy')}.`); }
    draw(); S.root.scrollIntoView({ block: 'start' });
  }
  function set(t) {
    const k = t.dataset.g; if (!k) return false; const [a, b] = k.split('.');
    if (!b) { S.f[k] = t.value; return true; }
    if (a === 'set') { G.SET[b] = t.value; S.msg = G.say('Changed. It works for loans from now on.'); return true; }
    S[a][b] = b === 'item' ? Number(t.value) : t.value; if (a === 'n' && (b === 'from' || b === 'k')) S.n.item = 0;
    return a === 'n' && t.tagName === 'SELECT';
  }

  TB.screen({
    id: 'loans', title: 'Material loans',
    sub: 'One of our companies has none, another one lends it. The same material comes back later. No bill, but always a record.',
    actions: ({ params }) => (params.print ? '' : TB.btn('Ask for a loan', 'primary', '#/loans?tab=new') + TB.btn('Who owes what', '', '#/loans?tab=net')),
    render({ params }) {
      if (params.print) return G.printPage(slip(params.print), 'loans?loan=' + encodeURIComponent(params.print));
      if (params.loan) { S.loan = params.loan; S.tab = 'list'; S.f = { st: 'all', from: 'all', to: 'all' }; S.r = { qty: '', q: 'same', lot: '' }; } if (params.tab) S.tab = params.tab;
      return `<div data-ln>${G.mask(body())}</div>`;
    },
    mount(el) {
      S.root = el.querySelector('[data-ln]'); if (!S.root) return; S.msg = '';
      S.root.addEventListener('click', onClick);
      S.root.addEventListener('change', (e) => { if (set(e.target)) draw(); else calc(); });
      S.root.addEventListener('input', (e) => { if (e.target.tagName === 'INPUT') { set(e.target); calc(); } });
      calc();
    },
  });
})();
