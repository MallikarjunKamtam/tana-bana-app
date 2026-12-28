/* Sale and jobwork between our own companies. One entry writes both sets of books.
   Data and shared parts: assets/group.js. Links: ?doc=IS-DEC26-05, ?tab=list|sale|jw|left|prices|rules, ?tab=prices&view=goods|work|check|month&price=PL-06, ?print=<invoice or challan no.> */
(function () {
  const G = TB.grp, C = TB.calc, esc = TB.esc, inr = TB.inr, nk = G.nk;
  const S = { tab: 'list', doc: '', f: { kind: 'all', from: 'all', to: 'all', st: 'all' }, sale: { from: 'c1', to: 'c3', item: 0, qty: '300', rate: '', why: '' }, pv: 'goods', pl: '', np: { p: '', why: '' }, jw: { from: 'c1', to: 'c2', proc: 'weave', sku: 'BT-3060-450', qty: '2400' }, msg: '', root: null };
  const KIND = { sale: 'Sale', jw: 'Jobwork' };
  const name = (id) => esc(TB.coName(id));
  const goods = (d) => (d.kind === 'sale' ? `${nk(d.qty)} ${d.u}` : `${nk(G.jw(d).sent)} kg`);
  const billed = (d) => G.sum(d.bills, (b) => G.net(d, b));
  const seen = () => G.DOCS.filter(G.see);

  /* price list rate against billed rate, for one entry. Not for supervisors */
  const signed = (v, d = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${TB.n(Math.abs(v), d)}%`;
  function priceBox(d) {
    if (!G.money()) return '';
    const c = G.check(d), u = G.per(G.unit(d)), none = d.kind === 'jw' && !d.bills.length;
    if (!c.x) return G.say('This pair has no line in the price list yet.', 'info');
    const word = c.wait || none ? 'to bill' : 'billed';
    return `<div class="gp-sec">Price check</div>${G.live([['Price list ' + `<a href="#/inter-company?tab=prices&view=${d.kind === 'jw' ? 'work' : 'goods'}&price=${c.x.id}">${c.x.id}</a>`, `${inr(c.l.p, 2)} ${u}`], [word[0].toUpperCase() + word.slice(1), `${inr(c.b, 2)} ${u}`], ['Rule used', c.l.how], [`${name(c.x.from)}'s cost`, c.cost == null ? 'Not worked out' : `${inr(c.cost, 2)} ${u}`], ['Outside price of that month', c.mk ? `${inr(c.mk, 2)} ${u}` : 'None']])}
      <div style="margin-top:10px">${G.say(`Price list ${inr(c.l.p, 2)}, ${word} ${inr(c.b, 2)}: ${Math.abs(c.off) < 0.05 ? 'same' : signed(c.off)}.${c.gap == null ? '' : ` Against outside: ${signed(c.gap)}.`}${d.offWhy ? ' Reason: ' + esc(d.offWhy) : ''}`, c.badOff || c.badGap ? 'warn' : 'ok')}</div>`;
  }

  /* ---------- detail ---------- */
  function saleDetail(d) {
    const rate = G.rate(d), gst = G.gst(d), net = d.qty * rate, tax = (net * gst) / 100, open = G.open(d), b = d.bills[0], ok = d.step >= 5, rl = G.rule(d.cat), wait = d.step <= 1;
    const paid = b ? b.paid : 0, ng = d.nogst, bill = ng ? 'Delivery challan' : 'Tax invoice';
    const steps = [
      ['Order', d.date, 'done'], ['Price', wait ? `Waiting for ${G.whoText(G.priceKey(d))}` : G.money() ? (G.plOf(d) ? G.plAt(G.plOf(d), d.date) || G.plOf(d).h[0] : { how: G.ruleText(rl) }).how : 'Set', wait ? 'now' : 'done'],
      [bill, b ? b.no : 'After the price', b ? 'done' : 'wait'], ['Delivery', d.truck, ok ? 'done' : 'wait'],
      ['Stock moved', ok ? 'Out of one, into the other' : 'In one step', ok ? 'done' : 'wait'], ['Payment', !b ? 'Later' : open ? `${inr(open)} open` : b.how, !b ? 'wait' : open ? 'now' : 'done']];
    const m = (x) => (wait ? 'After approval' : x);
    const books = G.books(
      { id: d.from, t: 'seller\'s books', rows: [['Sale', m(inr(net))], ng ? ['Tax', 'None, same GSTIN'] : [`Output GST ${gst}%`, m(inr(tax))], ['Stock', m(`− ${nk(d.qty)} ${d.u}`), wait ? '' : 'out'], [`To receive from ${name(d.to)}`, m(inr(open))]] },
      { id: d.to, t: 'buyer\'s books', rows: [['Purchase', m(inr(net))], ng ? ['Tax', 'None, same GSTIN'] : [`Input GST ${gst}%`, m(inr(tax))], ['Stock', m(`+ ${nk(d.qty)} ${d.u}`), wait ? '' : 'in'], [`To pay to ${name(d.from)}`, m(inr(open))]] });
    const pcs = d.sku ? G.pcsOf(d.sku, d.qty / C.recipe(d.sku).kgm.total) : 0;
    const act = wait ? `<button type="button" class="btn primary" data-act="price"${G.may(G.priceKey(d)) ? '' : ' disabled'}>Approve ${G.money() ? inr(rate, 2) : 'the price'} ${G.per(d.u)}</button>${G.may(G.priceKey(d)) ? '' : `<span class="sm muted">Waiting for ${G.whoText(G.priceKey(d))}.</span>`}`
      : `<a class="btn" href="#/inter-company?print=${encodeURIComponent(b.no)}">See the ${ng ? 'challan' : 'invoice'}</a>${open ? `<button type="button" class="btn" data-act="pay"${G.money() ? '' : ' disabled'}>Mark as paid</button><button type="button" class="btn" data-act="adj"${G.money() && G.owes(d.from, d.to) >= 1 ? '' : ' disabled'} title="Uses what ${name(d.from)} owes back">Set off in the books</button>` : ''}`;
    return `${d.ask && wait ? G.say(esc(d.ask), 'warn') : ''}<div style="margin:12px 0 4px">${G.chain(steps)}</div>
      <div class="gp-sec">One entry, both books</div>${books}
      <div class="gp-sec">Goods and price</div>${TB.dl([['Goods', esc(d.item)], ['Lot codes', d.lots.length ? G.lots(d.lots) + ' <span class="sm muted">same code in both companies</span>' : '<span class="muted">No lot code</span>'], ['Quantity', `${nk(d.qty)} ${d.u}${pcs ? ` · about ${TB.n(pcs)} towels by formula 15` : ''}`],
        ['Rate', `${inr(rate, 2)} ${G.per(d.u)}`], [ng ? 'Total, no tax' : 'Total with GST', inr(net + tax)], ['Paid', b && paid ? `${inr(paid)} · ${esc(b.how)}` : 'Nothing yet']]
        .concat(d.order ? [['For order', `<a href="#/sales">${d.order}</a>`]] : []).concat(d.loan ? [['From loan', `<a href="#/loans?loan=${d.loan}">${d.loan}</a>`]] : []))}${priceBox(d)}
      <div class="gp-act">${act}</div>`;
  }
  function jwDetail(d) {
    const j = G.jw(d), u = G.unit(d), rate = G.rate(d), open = G.open(d), did = j.did, bq = G.sum(d.bills, (b) => b.qty), r = d.sku ? C.recipe(d.sku) : null, ld = j.left > 0;
    const steps = [
      ['Order', d.date, 'done'], ['Challan out', `${d.ch} · ${nk(j.sent)} kg`, 'done'],
      ['At work', d.closed ? 'Done' : `${G.JWRATE[d.proc].t}, due ${d.due}`, d.closed ? 'done' : d.recv.length ? 'done' : 'now'],
      ['Received back', d.recv.length ? `${nk(j.back)} kg in ${d.recv.length} ${d.recv.length > 1 ? 'lots' : 'lot'}` : 'Nothing yet', d.closed ? 'done' : d.recv.length ? 'now' : 'wait'],
      ['Charge bill', d.bills.length ? d.bills.map((b) => b.no).join(', ') : 'After receipt', d.bills.length ? (bq >= did - 0.5 ? 'done' : 'now') : 'wait'],
      ['Payment', !d.bills.length ? 'Later' : open ? `${inr(open)} open` : 'Paid', !d.bills.length ? 'wait' : open ? 'now' : 'done']];
    const box = `<div class="pu-out"><div><b>${nk(j.sent)} kg</b><span>Sent</span></div><div class="ok"><b>${nk(j.back)} kg</b><span>Back as output</span></div><div class="${ld ? (j.legal < 60 ? 'bad' : 'warn') : ''}"><b>${nk(j.left)} kg</b><span>${ld ? `Still there, ${j.age} days${d.closed ? '' : ', by formula'}` : 'Still there'}</span></div><div class="${j.over ? 'bad' : ''}"><b>${nk(j.loss)} kg</b><span>${d.closed ? `Loss ${TB.pct(j.pct)} · limit ${TB.pct(j.limit)}` : `Allowed loss so far, ${TB.pct(j.std)}`}</span></div></div>`;
    const recv = d.recv.length ? TB.table({ dense: true, cols: [{ k: 'date', t: 'Back on', nowrap: true }, { k: 'ch', t: 'Challan', nowrap: true }, { k: 'rolls', t: d.proc === 'warp' ? 'Beams' : 'Rolls', num: true }, { k: 'm', t: 'Metres', num: true, f: (v) => TB.n(v) }].concat(r ? [{ k: 'p', t: 'Pieces', num: true, f: (v, x) => TB.n(G.pcsOf(d.sku, x.m)) }] : []).concat([{ k: 'kg', t: 'kg', num: true, f: (v) => nk(v) }, { k: 'waste', t: 'Waste kg back', num: true }]), rows: d.recv,
      foot: Object.assign({ date: 'Total', rolls: G.sum(d.recv, (x) => x.rolls), m: TB.n(G.sum(d.recv, (x) => x.m)), kg: nk(j.back), waste: nk(j.waste) }, r ? { p: TB.n(G.sum(d.recv, (x) => G.pcsOf(d.sku, x.m))) } : {}) }) : `<p class="sm muted">Nothing back yet. ${d.proc === 'finish' ? `Expected: ${TB.n(G.pcsOf(d.sku, d.m))} towels from ${TB.n(d.m)} m (formula 15).` : ''}</p>`;
    const bill = d.bills.length ? G.sum(d.bills, (b) => G.net(d, b)) : 0;
    const books = G.books(
      { id: d.from, t: 'owns the material', rows: [['Stock with jobworker', `${nk(j.left)} kg`], ['Jobwork cost', inr(bill)], ['Input GST', d.nogst ? 'None, same GSTIN' : inr(bill * 0.05)], ['To pay', inr(open)]] },
      { id: d.to, t: 'does the work', rows: [['Material held, not own stock', `${nk(j.left)} kg`], ['Jobwork income', inr(bill)], ['Output GST', d.nogst ? 'None, same GSTIN' : inr(bill * 0.05)], ['To receive', inr(open)]] });
    const lines = d.proc === 'warp' || d.proc === 'finish' ? [[4, `(${nk(j.used)} − ${nk(j.back)}) ÷ ${nk(j.used)} = ${TB.pct(j.pct)}`]] : [[10, `${TB.n(r.kgm.total, 4)} kg in 1 m of this fabric`], [4, d.closed ? `(${nk(j.used)} − ${nk(j.back)}) ÷ ${nk(j.used)} = ${TB.pct(j.pct)}` : `Used so far = ${nk(j.back)} ÷ (1 − ${j.std} ÷ 100) = ${nk(j.used)} kg`]];
    return `${j.over ? G.say(esc(d.why || 'Loss is over the limit.'), 'bad') : ''}${ld && j.legal < 60 ? G.say(`<b>${nk(j.left)} kg must be back before 28 Jan 2027.</b> After one year GST may treat it as a sale. Ask your accountant.`, 'bad') : ''}
      <div style="margin:12px 0 4px">${G.chain(steps)}</div>${box}
      <div class="gp-sec">Material sent</div>${TB.table({ dense: true, cols: [{ k: 0, t: 'Material' }, { k: 1, t: 'Lot', f: (v) => TB.tag(v) }, { k: 2, t: 'kg', num: true, f: (v) => nk(v) }], rows: d.mats, foot: { 0: 'Total', 2: nk(j.sent) } })}
      <div class="gp-sec">Received back</div>${recv}
      ${d.closed ? `<div style="margin-top:10px">${C.chip(j.std, j.pct, '% loss', 0, { d: 1, e: 'Standard', tone: C.lossTone(j.pct, j.limit) })}</div>` : ''}${d.recv.length ? C.how(lines) : ''}
      <div class="gp-sec">Charge</div>${TB.dl([['Rate', `${inr(rate, 2)} ${G.per(u)}`], ['Work received', `${nk(did)} ${u}`], ['Billed', bill ? `${nk(bq)} ${u} · ${inr(bill)} ${d.nogst ? '' : ` + GST ${inr(bill * 0.05)}`}` : 'Not yet'], ['To bill', did - bq > 0.5 ? `${nk(did - bq)} ${u} · ${inr((did - bq) * rate)}` : 'Nothing']])}
      ${priceBox(d)}<div class="gp-sec">One entry, both books</div>${books}
      <div class="gp-act"><a class="btn" href="#/inter-company?print=${encodeURIComponent(d.ch)}">See the challan</a>${d.bills.map((b) => `<a class="btn" href="#/inter-company?print=${encodeURIComponent(b.no)}">Bill ${b.no}</a>`).join('')}${did - bq > 0.5 ? `<button type="button" class="btn" data-act="bill"${G.money() ? '' : ' disabled'}>Bill the rest</button>` : ''}${open ? `<button type="button" class="btn" data-act="pay"${G.money() && !j.over ? '' : ' disabled'}>Mark as paid</button>` : ''}</div>`;
  }
  const detail = (d) => { const [t, tn] = G.state(d); return TB.card({ title: `${d.no} · ${KIND[d.kind]}`, sub: esc(d.item), right: G.arrow(d.from, d.to, { full: true }) + TB.pill(t, tn), body: d.kind === 'sale' ? saleDetail(d) : jwDetail(d) }); };

  /* ---------- list ---------- */
  function listTab() {
    const f = S.f, all = seen(), rows = all.filter((d) => (f.kind === 'all' || d.kind === f.kind) && (f.from === 'all' || d.from === f.from) && (f.to === 'all' || d.to === f.to) && (f.st === 'all' || G.state(d)[2] === f.st));
    const cur = rows.find((d) => d.no === S.doc) || rows.find((d) => d.no === 'IS-DEC26-05') || rows[0], cs = G.all().map((id) => [id, TB.coName(id)]);
    const bar = `<div class="toolbar">${G.sel('kind', [['all', 'Sale and jobwork'], ['sale', 'Sale only'], ['jw', 'Jobwork only']], f.kind, 'Kind')}${G.sel('from', [['all', 'From: any']].concat(cs.map(([k, t]) => [k, 'From: ' + t])), f.from, 'From')}${G.sel('to', [['all', 'To: any']].concat(cs.map(([k, t]) => [k, 'To: ' + t])), f.to, 'To')}${G.sel('st', [['all', 'Any state']].concat(Object.entries(G.STATES)), f.st, 'State')}<span class="sm muted">${rows.length} of ${all.length} entries</span></div>`;
    const list = rows.map((d) => { const [t, tn] = G.state(d); return G.row({ no: d.no, on: cur && d.no === cur.no, t: `${KIND[d.kind]} · ${esc(d.item)}`, s: `${d.no} · ${d.date}`, ar: G.arrow(d.from, d.to), m: goods(d) + (G.money() && G.check(d).badOff ? ' · off list' : ''), v: billed(d) ? inr(billed(d)) : '-', vs: billed(d) ? 'before GST' : 'not billed', p: TB.pill(t, tn) }); }).join('');
    return `<div class="stack">${TB.card({ title: 'Entries', sub: 'Pick one to see both sides', flush: true, body: bar + (list || '<div class="empty">Nothing matches these filters.</div>') })}${cur ? `<div data-ic-detail>${detail(cur)}</div>` : ''}</div>`;
  }

  /* ---------- new sale ---------- */
  const cos = () => G.all().map((id) => [id, TB.coName(id)]);
  const others = (id) => cos().filter(([k]) => k !== id);
  const lineOf = (f, it) => G.plFind('sale', it.k, it.t, f.from, f.to);
  const listRate = (f, it) => { const x = lineOf(f, it); return x ? G.plNow(x).p : G.price(it.k, it.cost); };
  function saleTab() {
    const f = S.sale; if (f.to === f.from) f.to = others(f.from)[0][0];
    const list = G.GIVE[f.from], it = list[f.item] || list[0];
    return `<div class="grid s21">${TB.card({ title: 'New sale between our companies', right: TB.pill('Draft', 'warn'), body: `<div class="form c2">
      ${G.fld('Seller', G.sel('sale.from', cos(), f.from))}${G.fld('Buyer', G.sel('sale.to', others(f.from), f.to), { hint: 'Only our own companies. For an outside buyer use Orders and dispatch.' })}
      ${G.fld('What is sold', G.sel('sale.item', list.map((x, i) => [String(i), `${x.t} · ${nk(x.q)} ${x.u} in stock`]), String(f.item)), { span: 2 })}
      ${G.fld('Quantity', G.inp('sale.qty', f.qty, it.u))}${G.fld('Lot code', it.lot ? `<div class="gp-ro">${TB.tag(it.lot)}</div>` : '<div class="gp-ro muted">No lot code for this item</div>', { hint: 'The buyer keeps the same code.' })}
      ${G.money() ? G.fld('Rate', G.inp('sale.rate', f.rate === '' ? TB.n(listRate(f, it), 2) : f.rate, '₹ ' + G.per(it.u)), { hint: `From the ${lineOf(f, it) ? 'price list' : 'price rule'}. You may change it.` }) + G.fld('Why another rate', `<input type="text" data-g="sale.why" value="${esc(f.why)}" aria-label="Why another rate">`, { hint: 'Needed only when the rate is not the list price.' }) : ''}
      </div><div data-ic-books style="margin-top:14px"></div><div class="gp-act"><button type="button" class="btn primary" data-act="newsale"${G.money() ? '' : ' disabled'}>Save, make the ${G.sameGst(f.from, f.to) ? 'challan' : 'invoice'}, move the stock</button><span class="sm muted">Mock only. Nothing is stored.</span></div>` })}
      ${TB.card({ title: 'Price and tax', sub: 'Changes as you type', body: '<div data-ic-live></div>' })}</div>`;
  }
  function saleCalc() {
    const f = S.sale, it = G.GIVE[f.from][f.item] || G.GIVE[f.from][0], q = G.num(f.qty), rl = G.rule(it.k), pl = lineOf(f, it), list = listRate(f, it), rate = f.rate === '' ? list : G.num(f.rate), ng = G.sameGst(f.from, f.to), gst = ng ? 0 : rl.gst, net = q * rate, tax = (net * gst) / 100, off = list ? (rate / list - 1) * 100 : 0;
    const away = Math.abs(off) > G.SET.off + 1e-9;
    return { it, q, rl, pl, list, rate, off, away, ng, gst, net, tax, wait: rl.how === 'market' || away, bad: q <= 0 ? 'Enter a quantity.' : q > it.q ? `Only ${nk(it.q)} ${it.u} in stock.` : rate <= 0 ? 'Enter a rate.' : away && !f.why.trim() ? 'The rate is away from the price list. Write why.' : '' };
  }
  function saleLive() {
    const x = saleCalc(), f = S.sale, u = G.per(x.it.u), ref = x.pl || G.plRef('sale', x.it.k, x.it.t), mk = ref && ref.mk ? ref.mk[5] : null;
    return [(G.money() ? G.live([['Our cost', `${inr(x.it.cost, 2)} ${u}`], [x.pl ? `Price list ${x.pl.id}, ${G.plNow(x.pl).how}` : `By rule, ${G.ruleText(x.rl)}`, `${inr(x.list, 2)} ${u}`], ['Billed', `${inr(x.rate, 2)} ${u}${Math.abs(x.off) >= 0.05 ? ' · ' + signed(x.off) : ''}`], ['Outside price', mk ? `${inr(mk, 2)} ${u}` : 'None yet'], ['Stays with ' + name(f.from), inr((x.rate - x.it.cost) * x.q)], ['Before GST', inr(x.net), 't'], [x.ng ? 'GST' : `GST ${x.gst}%`, x.ng ? 'None, same GSTIN' : inr(x.tax)], ['Total', inr(x.net + x.tax), 't'], ['Paper', x.ng ? 'Delivery challan' : 'Tax invoice'], ['E-way bill', x.net + x.tax > 50000 ? 'Needed' : 'Not needed'], ['Left in stock', x.bad ? '-' : `${nk(x.it.q - x.q)} ${x.it.u}`]]) : G.live([['Left in stock', x.q > x.it.q ? '-' : `${nk(x.it.q - x.q)} ${x.it.u}`]])) + `<div style="margin-top:12px">${x.bad ? G.say(x.bad, 'bad') : x.wait ? G.say(`${x.away ? 'Away from the price list' : 'Market rate'}: ${G.whoText(x.away ? 'offBy' : 'mktBy')} approves this price first.`, 'warn') : G.say(x.pl ? 'Price follows the price list. No approval needed.' : 'First sale of this item between these two. It opens a line in the price list.')}</div>`,
      G.books({ id: f.from, t: 'seller', rows: [['Sale', inr(x.net)], ['Stock', `− ${nk(x.q)} ${x.it.u}`, 'out'], ['To receive', inr(x.net + x.tax)]] }, { id: f.to, t: 'buyer', rows: [['Purchase', inr(x.net)], ['Stock', `+ ${nk(x.q)} ${x.it.u}`, 'in'], ['To pay', inr(x.net + x.tax)]] })];
  }

  /* ---------- new jobwork ---------- */
  const PROC = { weave: 'Weaving', warp: 'Warping', finish: 'Cutting to packing' };
  const canDo = (id) => { const d = G.set1(id).does || [], a = [['weave', ['weave']], ['warp', ['warp']], ['finish', ['cut', 'stitch', 'pack']]].filter(([, need]) => Array.isArray(d) && need.every((k) => d.includes(k))).map(([k]) => k); return a.length ? a : ['weave']; };
  const skusOf = (id, p) => { const t = Object.keys(G.dbco(id).looms)[0]; return window.DB.products.filter((x) => TB.RECIPES[x.sku] && !/^KHT/.test(x.sku) && (p !== 'weave' || x.loom === t)); };
  function jwFix() { const f = S.jw; if (f.to === f.from) f.to = others(f.from)[0][0]; if (!canDo(f.to).includes(f.proc)) f.proc = 'weave'; const sk = skusOf(f.to, f.proc); if (!sk.some((x) => x.sku === f.sku)) f.sku = sk[0].sku; }
  function jwTab() {
    jwFix(); const f = S.jw;
    return `<div class="grid s21">${TB.card({ title: 'New jobwork between our companies', right: TB.pill('Draft', 'warn'), body: `<div class="form c2">
      ${G.fld('Owner of the material', G.sel('jw.from', cos(), f.from), { hint: 'Stays the owner until the goods are sold.' })}${G.fld('Who does the work', G.sel('jw.to', others(f.from), f.to), { hint: 'For an outside jobworker use the Jobwork menu.' })}
      ${G.fld('Work', G.sel('jw.proc', canDo(f.to).map((k) => [k, PROC[k]]), f.proc), { hint: `${name(f.to)} can do: ${canDo(f.to).map((k) => PROC[k].toLowerCase()).join(', ')}.` })}
      ${f.proc === 'warp' ? G.fld('Yarn', '<div class="gp-ro">2/20s twisted yarn</div>') : G.fld('Towel', G.sel('jw.sku', skusOf(f.to, f.proc).map((x) => [x.sku, `${x.name} ${x.size} · ${x.quality}`]), f.sku), { hint: f.proc === 'weave' ? 'Only towels that fit the looms there.' : '' })}
      ${G.fld(f.proc === 'warp' ? 'Yarn to send' : 'Metres of fabric', G.inp('jw.qty', f.qty, f.proc === 'warp' ? 'kg' : 'm'))}${TB.field({ l: 'Back by', v: '9 Jan 2027' })}
      </div><div class="gp-act"><button type="button" class="btn primary" data-act="newjw"${G.money() ? '' : ' disabled'}>Save and print the challan</button><span class="sm muted">Mock only. Nothing is stored.</span></div>` })}
      ${TB.card({ title: 'What to send, what comes back', sub: 'By the mill\'s formulas', body: '<div data-ic-live></div>' })}</div>`;
  }
  function jwCalc() {
    const f = S.jw, q = G.num(f.qty), type = Object.keys(G.dbco(f.to).looms)[0], key = f.proc === 'weave' ? 'weave' + type : f.proc, pw = G.plFind('jw', key, '', f.to, f.from), R = Object.assign({}, G.JWRATE[key], pw ? { rate: G.plNow(pw).p } : {}), ng = G.sameGst(f.from, f.to);
    if (f.proc === 'warp') return { q, key, R, pw, ng, mats: [['Twisted yarn 2/20s', 'T-NOV26-12', q]], back: C.weightBack(q, C.std('warp')), charge: C.weightBack(q, C.std('warp')) * R.rate, ck: 'kg' };
    const r = C.recipe(f.sku), pcs = G.pcsOf(f.sku, q);
    if (f.proc === 'finish') { const good = Math.floor(C.goodPieces(pcs * (1 - C.std('cut') / 100) * (1 - C.std('stitch') / 100), C.std('check'))); return { q, key, R, pw, ng, m: q, mats: [['Grey terry rolls', 'R-DEC26-425', G.kgOf(f.sku, q)]], pcs, good, back: G.kgOf(f.sku, q) * (1 - C.std('cut') / 100) * (1 - C.std('stitch') / 100), charge: pcs * R.rate, ck: 'pcs', cq: pcs }; }
    const k = G.mat(f.sku, q); return { q, key, R, pw, ng, m: q, r, mats: [['Pile beams', 'B-DEC26-129', k.pile], ['Ground beams', 'B-DEC26-130', k.ground], ['Weft yarn ' + r.weftT, 'Y-DEC26-04', k.weft]], pcs, back: G.kgOf(f.sku, q), charge: q * R.rate, ck: 'm' };
  }
  function jwLive() {
    const x = jwCalc(), sent = G.sum(x.mats, (m) => m[2]);
    return G.live([...x.mats.map((m) => [m[0], `${nk(m[2])} kg`]), ['To send', `${nk(sent)} kg`, 't'], ['Expected back', `${nk(x.back)} kg`]].concat(x.pcs ? [['Pieces', `${TB.n(x.pcs)} pcs`]] : []).concat(x.good ? [['Good pieces after seconds', `${TB.n(x.good)} pcs`]] : []).concat([['Allowed loss', `${nk(Math.max(0, sent - x.back))} kg`], ...(G.money() ? [[`Charge at ${inr(x.R.rate, 2)} ${G.per(x.ck)}`, inr(x.charge), 't'], ['Rate from', x.pw ? `Price list ${x.pw.id}` : 'Standard rate, new line'], ['GST', x.ng ? 'None, same GSTIN' : inr(x.charge * 0.05)]] : []), ['Must be back before', G.addDays(G.TODAY, 365)]])) + `<p class="sm muted" style="margin-top:10px">Nothing is sold here. The material stays in the owner's stock, shown as "with ${name(S.jw.to)}".</p>`;
  }

  /* ---------- pending material ---------- */
  function leftTab() {
    const rows = seen().filter((d) => d.kind === 'jw' && G.jw(d).left > 0).map((d) => Object.assign({ d }, G.jw(d))).sort((a, b) => b.age - a.age);
    if (!rows.length) return G.empty('No material is lying at another company.');
    return `<div class="stack">${TB.card({ title: 'Our material at our other companies', sub: 'Same watch as outside jobwork: oldest first', flush: true, body: TB.table({ cols: [
      { k: 'n', t: 'Entry', nowrap: true, f: (v, r) => `<a href="#/inter-company?doc=${r.d.no}"><b>${r.d.no}</b></a><span class="sub">${G.JWRATE[r.d.proc].t}</span>` }, { k: 'w', t: 'Owner, place', f: (v, r) => G.arrow(r.d.from, r.d.to) },
      { k: 'sent', t: 'Sent kg', num: true, f: nk }, { k: 'back', t: 'Back kg', num: true, f: nk }, { k: 'left', t: 'Still there kg', num: true, f: (v) => `<b>${nk(v)}</b>` }, { k: 'due', t: 'Due', nowrap: true, f: (v, r) => r.d.due },
      { k: 'age', t: 'Age, limit 365 days', w: '190px', f: (v) => TB.meter((v / 365) * 100, { tone: v > 305 ? 'bad' : v > 180 ? 'warn' : 'ok', label: v + ' days' }) }], rows, foot: { n: 'Total', sent: nk(G.sum(rows, (r) => r.sent)), back: nk(G.sum(rows, (r) => r.back)), left: nk(G.sum(rows, (r) => r.left)) } }) })}
      ${TB.note('Inputs sent for jobwork should come back within one year (GST section 143). The warning turns red 60 days before. The rule is the same between two of our own GSTINs. Please confirm with your accountant.')}</div>`;
  }

  /* ---------- price rules ---------- */
  function rulesTab() {
    const own = G.canSet(), sets = [['Who approves a changed list price', G.setPick('chgBy', 'Who approves a changed list price')], ['Who approves a bill away from the price list', G.setPick('offBy', 'Who approves a bill away from the price list')], ['Who approves a market rate price', G.setPick('mktBy', 'Who approves a market rate price')],
      ['Warn when a bill is away from the price list by more than', G.setLim('off', 'Limit from the price list, %')], ['Warn when a price is away from the outside price by more than', G.setLim('gap', 'Limit from the outside price, %')]].map(([t, c]) => ({ t, c }));
    const card = TB.card({ title: 'Approval and warnings', sub: own ? 'Admin and super admin can change these' : 'Read only. An admin changes these.', flush: true, body: TB.table({ cols: [{ k: 't', t: 'Setting', f: (v) => `<b>${v}</b>` }, { k: 'c', t: 'Value', nowrap: true }], rows: sets }) });
    if (!own) return card; // supervisors see who decides, no prices
    return `<div class="stack">${TB.card({ title: 'Goods', sub: 'The rule gives the price. The price list keeps it, with its history.', flush: true, body: TB.table({ cols: [
      { k: 't', t: 'Item', nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 'how', t: 'Rule', f: (v, r) => (own ? G.sel('rule.' + r.k, [['cost', 'At cost'], ['plus', 'Cost plus %'], ['market', 'Market rate']], v, 'Rule for ' + r.t) : G.ruleText(r)) },
      { k: 'p', t: 'Plus %', num: true, f: (v, r) => (r.how !== 'plus' ? '-' : own ? `<input data-g="pct.${r.k}" class="ic-p" inputmode="decimal" value="${v}" aria-label="Plus % for ${r.t}">` : v + '%') }, { k: 'note', t: 'What cost means' }, { k: 'gst', t: 'GST', num: true, f: (v) => v + '%' }, { k: 'hsn', t: 'HSN' }], rows: G.RULES }) })}
      ${card}
      ${TB.note('A changed rule does not change the price list by itself. The Prices tab shows the new price by rule, and one press makes it the list price from that day. Bills already made keep their rate. Jobwork rates are agreed, they have no rule and are kept in the Prices tab. GST and HSN here are examples. The accountant should confirm them, and that prices between related companies are fair value.')}</div>`;
  }

  /* ---------- papers ---------- */
  function paper(no) {
    const d = G.DOCS.find((x) => x.ch === no || x.bills.some((b) => b.no === no)); if (!d) return '';
    const b = d.bills.find((x) => x.no === no);
    if (!b) { const j = G.jw(d); return G.paper({ head: d.from, t: 'Jobwork challan', no, date: d.date, parties: [['Owner of the material', d.from], ['Sent for work to', d.to]], kv: [['Entry', d.no], ['Work', G.JWRATE[d.proc].t], ['Back by', d.due], ['Transport', 'Own tempo']],
      body: TB.table({ dense: true, cols: [{ k: 0, t: 'Material' }, { k: 1, t: 'Lot code' }, { k: 2, t: 'kg nett', num: true, f: nk }], rows: d.mats, foot: { 0: 'Total', 2: nk(j.sent) } }) + `<p><b>${esc(d.item)}.</b>${d.m ? ` ${TB.n(d.m)} m.` : ''} Allowed loss ${TB.pct(j.std)}. Expected back about ${nk(j.exp)} kg.</p><p class="sm">Not a sale. The material stays the property of ${name(d.from)}. To be returned within one year.</p>`, signs: [`Store, ${name(d.from)}`, 'Driver', `Received, ${name(d.to)}`] }); }
    const seller = G.biller(d), buyer = G.payer(d), u = G.unit(d), net = G.net(d, b), g = G.gst(d);
    return G.paper({ head: seller, t: d.nogst ? (d.kind === 'sale' ? 'Delivery challan' : 'Jobwork charge note') : d.kind === 'sale' ? 'Tax invoice' : 'Jobwork bill', no: b.no, date: b.date, parties: [['Bill from', seller], ['Bill to', buyer]], kv: [['Entry', d.no], [d.kind === 'sale' ? 'Transport' : 'Against challan', d.kind === 'sale' ? esc(d.truck) : d.ch], ['E-way bill', d.kind === 'jw' || d.loan ? 'Not needed' : net * (1 + g / 100) > 50000 ? 'Made with this bill' : 'Not needed'], ['Place of supply', 'Maharashtra (27)']],
      body: TB.table({ dense: true, cols: [{ k: 't', t: 'What' }, { k: 'h', t: d.kind === 'sale' ? 'HSN' : 'SAC' }, { k: 'q', t: 'Quantity', num: true }, { k: 'r', t: 'Rate', num: true }, { k: 'a', t: 'Amount', num: true }], rows: [{ t: esc(d.item) + (d.lots && d.lots.length ? `<span class="sub">Lot ${d.lots.join(', ')}</span>` : ''), h: d.kind === 'sale' ? G.rule(d.cat).hsn : '9988', q: `${nk(b.qty)} ${u}`, r: inr(G.rate(d), 2), a: inr(net, 2) }] }) + G.taxLines(net, g) + (d.nogst ? '<p>Same GSTIN on both sides. Not a sale, no tax.</p>' : '') + (d.loan ? `<p>Against material loan ${d.loan}. The goods moved earlier.</p>` : ''), signs: ['Prepared by', 'Checked by', `For ${name(seller)}`] });
  }

  /* ---------- prices ---------- */
  const pls = (kind) => G.PL.filter((x) => x.kind === kind && G.plSee(x));
  const pc = (a, b) => (b ? (a / b - 1) * 100 : 0);
  function priceDetail(x) {
    const n = G.plNow(x), mk = x.mk ? x.mk[5] : null, u = G.per(x.u), by = G.byRule(x), gap = mk ? pc(n.p, mk) : null, far = gap != null && Math.abs(gap) > G.SET.gap, L = window.DB.months, ends = ['31 Jul 2026', '31 Aug 2026', '30 Sep 2026', '31 Oct 2026', '30 Nov 2026', G.TODAY], first = ends.findIndex((e) => G.plAt(x, e)), nu = by != null && Math.abs(by - n.p) >= 0.01;
    const ser = first >= 0 && x.mk ? { labels: L.slice(first), list: ends.slice(first).map((e) => G.plAt(x, e).p), mk: x.mk.slice(first) } : null, all = ser ? ser.list.concat(ser.mk) : [], lo = Math.min(...all), hi = Math.max(...all), stp = [0.5, 1, 2, 5, 10, 20, 50, 100, 200].find((k) => (hi - lo) / k <= 4) || 500;
    const mine = G.DOCS.filter((d) => G.plOf(d) === x && G.see(d));
    const hist = x.h.slice().reverse().map((h, i, a) => Object.assign({ old: a[i + 1] ? a[i + 1].p : null }, h));
    const v = S.np.p === '' ? TB.n(by != null ? by : n.p, 2) : S.np.p;
    return TB.card({ title: `${x.id} · ${esc(x.it)}`, sub: `${name(x.from)} bills ${name(x.to)}`, right: G.arrow(x.from, x.to, { full: true }) + (far ? TB.pill('Far from outside price', 'warn') : TB.pill('In range', 'ok')), body: `
      <div class="pu-out"><div><b>${x.cost == null ? '-' : inr(x.cost, 2)}</b><span>${name(x.from)}'s cost. ${esc(x.basis)}${x.lot ? ', ' + x.lot : ''}</span></div><div><b>${inr(n.p, 2)}</b><span>Price list ${u}, ${n.how}, from ${n.d}</span></div><div class="${far ? 'warn' : ''}"><b>${mk ? inr(mk, 2) : '-'}</b><span>Outside price. ${esc(x.src)}</span></div>${x.cost == null ? '' : `<div class="${n.p >= x.cost ? 'ok' : 'bad'}"><b>${inr(n.p - x.cost, 2)}</b><span>Stays with ${name(x.from)}, ${TB.n(pc(n.p, x.cost), 1)}% on cost</span></div>`}</div>
      ${gap != null ? `<p class="sm" style="margin-top:10px">${Math.abs(gap) < 0.05 ? 'Same as the outside price.' : `${TB.n(Math.abs(gap), 1)}% ${gap < 0 ? 'cheaper' : 'dearer'} than outside.`} Warning limit ${G.SET.gap}%.</p>` : ''}
      <div class="grid g2" style="margin-top:6px"><div><div class="gp-sec">Price ${u}</div>${ser ? TB.line({ labels: ser.labels, series: [{ name: 'Price list', data: ser.list, color: TB.coColor(x.from) }, { name: 'Outside', data: ser.mk, color: '#7f889b' }], min: Math.floor(lo / stp) * stp - stp, max: Math.floor(lo / stp) * stp - stp + 6 * stp, h: 190, label: 'Price list and outside price per month' }) + `<div style="margin-top:6px">${TB.legend([{ t: 'Price list', c: TB.coColor(x.from) }, { t: 'Outside', c: '#7f889b' }])}</div>` : '<p class="sm muted">The chart starts when there is an outside price.</p>'}</div>
      <div><div class="gp-sec">Set a new price</div>${nu ? G.say(`The rule gives ${inr(by, 2)} today, the list has ${inr(n.p, 2)}.`, 'warn') : ''}<div class="form c2" style="margin-top:8px">${G.fld('New price', G.inp('np.p', v, '₹ ' + u))}${G.fld('Reason', `<input type="text" data-g="np.why" value="${esc(S.np.why)}" aria-label="Reason">`)}</div><div class="gp-act"><button type="button" class="btn primary" data-act="setprice">${G.may('chgBy') ? 'Use from today' : 'Send for approval'}</button><span class="sm muted">Old bills keep their rate.</span></div>
      ${x.ask ? `<div style="margin-top:10px">${G.say(`${inr(x.ask.p, 2)} asked by ${esc(x.ask.by)}: ${esc(x.ask.why)}`, 'warn')}<div class="gp-act"><button type="button" class="btn" data-act="okprice"${G.may('chgBy') ? '' : ' disabled'}>Approve ${inr(x.ask.p, 2)}</button><button type="button" class="btn" data-act="noprice"${G.may('chgBy') ? '' : ' disabled'}>Refuse</button></div></div>` : ''}</div></div>
      <div class="gp-sec">Price history</div>${TB.table({ dense: true, cols: [{ k: 'd', t: 'Valid from', nowrap: true }, { k: 'old', t: 'Old', num: true, f: (y) => (y == null ? '-' : inr(y, 2)) }, { k: 'p', t: 'New', num: true, f: (y) => `<b>${inr(y, 2)}</b>` }, { k: 'c', t: 'Change', num: true, f: (y, h) => (h.old == null ? '-' : signed(pc(h.p, h.old))) }, { k: 'how', t: 'Rule' }, { k: 'why', t: 'Reason', f: esc }, { k: 'by', t: 'Set by', f: esc }, { k: 'ap', t: 'Approved by', f: esc }], rows: hist })}
      <p class="sm" style="margin-top:10px">Entries: ${mine.length ? mine.map((d) => `<a href="#/inter-company?doc=${d.no}">${d.no}</a>`).join(', ') : 'none yet'}</p>` });
  }
  function priceList(kind) {
    const rows = pls(kind), cur = rows.find((x) => x.id === S.pl) || rows.find((x) => x.id === 'PL-06') || rows[0];
    if (!cur) return G.empty('No price between these companies yet.');
    return `<div class="stack">${TB.card({ title: kind === 'sale' ? 'Price list, goods' : 'Price list, jobwork rates', sub: kind === 'sale' ? 'One line per item and pair. Pick one to see cost, outside price and history.' : 'Who works bills who owns the material. Next to what outside jobworkers charge.', flush: true, body: rows.map((x) => { const n = G.plNow(x), mk = x.mk ? x.mk[5] : null, g = mk ? pc(n.p, mk) : null; return G.row({ no: x.id, on: x === cur, t: esc(x.it), s: `${x.id} · ${n.how} · from ${n.d}`, ar: G.arrow(x.from, x.to), m: mk ? `outside ${inr(mk, 2)}` : 'no outside price', v: inr(n.p, 2), vs: G.per(x.u), p: x.ask ? TB.pill('Change asked', 'warn') : g == null ? TB.pill('No reference', '') : Math.abs(g) > G.SET.gap ? TB.pill(`${signed(g)}, far`, 'warn') : TB.pill(Math.abs(g) < 0.05 ? 'Same as outside' : signed(g), 'ok') }); }).join('') })}<div data-ic-price>${priceDetail(cur)}</div></div>`;
  }
  function checkView() {
    const rows = seen().map((d) => Object.assign({ d }, G.check(d))).filter((r) => r.x), flag = (r) => (r.badOff ? TB.pill('Away from the list', 'warn') : '') + (r.badGap ? ' ' + TB.pill('Far from outside', 'warn') : '') || TB.pill('Fine', 'ok');
    rows.sort((a, b) => (b.badOff || b.badGap ? 1 : 0) - (a.badOff || a.badGap ? 1 : 0));
    const bad = rows.filter((r) => r.badOff || r.badGap).length;
    return TB.card({ title: 'Billed against the price list and the outside price', sub: `${bad} of ${rows.length} entries to look at. The flags follow the limits.`, flush: true, body: `<div class="toolbar"><label class="sm">From the price list ${G.setLim('off', 'Limit from the price list, %')}</label><label class="sm">From the outside price ${G.setLim('gap', 'Limit from the outside price, %')}</label></div>` + TB.table({ dense: true, cols: [
      { k: 'n', t: 'Entry', nowrap: true, f: (v, r) => `<a href="#/inter-company?doc=${r.d.no}"><b>${r.d.no}</b></a><span class="sub">${esc(r.x.it)}</span>` }, { k: 'w', t: 'Bills, pays', f: (v, r) => G.arrow(r.x.from, r.x.to) }, { k: 'cost', t: 'Cost', num: true, f: (v) => (v == null ? '-' : inr(v, 2)) }, { k: 'l', t: 'Price list', num: true, f: (v) => `${inr(v.p, 2)}<span class="sub">${v.how}</span>` },
      { k: 'b', t: 'Billed', num: true, f: (v, r) => `<b>${inr(v, 2)}</b><span class="sub">${r.wait || !r.d.bills.length ? 'not billed yet' : G.per(r.x.u)}</span>` }, { k: 'off', t: 'From list', num: true, f: (v) => (Math.abs(v) < 0.05 ? 'same' : signed(v)) }, { k: 'mk', t: 'Outside', num: true, f: (v) => (v ? inr(v, 2) : '-') }, { k: 'gap', t: 'From outside', num: true, f: (v) => (v == null ? '-' : Math.abs(v) < 0.05 ? 'same' : signed(v)) },
      { k: 'm', t: 'Kept by seller', num: true, f: (v, r) => (r.cost == null ? '-' : TB.n(pc(r.b, r.cost), 1) + '%') }, { k: 'f', t: 'Check', f: (v, r) => flag(r) }], rows }) });
  }
  /* December: what moved at the billed price and at cost, per company that billed */
  function monthView() {
    const ids = G.ids(), DEC = (b) => / Dec 2026$/.test(b.date);
    const rows = ids.map((id) => { const o = { id, g: 0, gc: 0, j: 0, jc: 0, mk: 0 }; G.DOCS.filter((d) => G.biller(d) === id && G.see(d)).forEach((d) => { const c = G.check(d), q = G.sum(d.bills.filter(DEC), (b) => b.qty), k = d.kind === 'sale' ? ['g', 'gc'] : ['j', 'jc'], cost = c.cost != null ? c.cost : d.cost || 0; o[k[0]] += q * c.b; o[k[1]] += q * cost; o.mk += q * (c.mk || c.b); }); o.b = o.g + o.j; o.c = o.gc + o.jc; o.m = o.b - o.c; return o; });
    const T = (k) => G.sum(rows, (x) => x[k]), M = Math.max(1, ...rows.map((x) => Math.abs(x.m)));
    return TB.card({ title: 'Value moved between our companies, December', sub: 'At the billed price and at cost. The difference is the profit that sits in the company that billed.', flush: true, body: TB.table({ cols: [
      { k: 'id', t: 'Company that billed', f: (v) => TB.coTag(v, { full: true }) }, { k: 'g', t: 'Goods', num: true, f: (v) => inr(v) }, { k: 'j', t: 'Jobwork', num: true, f: (v) => inr(v) }, { k: 'b', t: 'Billed', num: true, f: (v) => `<b>${inr(v)}</b>` }, { k: 'c', t: 'At cost', num: true, f: (v) => inr(v) },
      { k: 'm', t: 'Profit kept', num: true, f: (v, x) => `<b>${inr(v)}</b><span class="sub">${x.c ? TB.n((v / x.c) * 100, 1) + '% on cost' : 'nothing billed'}</span>` }, { k: 'bar', t: '', w: '120px', f: (v, x) => TB.meter((Math.max(0, x.m) / M) * 100, { bare: true, tone: 'ok' }) }, { k: 'mk', t: 'At outside price', num: true, f: (v) => inr(v) }], rows, foot: { id: 'Total', g: inr(T('g')), j: inr(T('j')), b: inr(T('b')), c: inr(T('c')), m: inr(T('m')), mk: inr(T('mk')) } })
      + `<div class="sm muted" style="padding:12px 16px">Before GST. For the group this profit is not extra money: it only moves from one company to another. Goods still in stock carry it until a buyer outside pays. Loans are not here, they have no price.${ids.length < G.all().length ? ' Only the companies you picked are shown.' : ''}</div>` });
  }
  function pricesTab() {
    const V = [['goods', 'Goods'], ['work', 'Jobwork rates'], ['check', 'Check bills'], ['month', 'Month summary']];
    return `<div class="stack"><div class="scroll-x"><div class="seg" role="group" aria-label="Prices view">${V.map(([k, t]) => `<button type="button" class="${S.pv === k ? 'on' : ''}" aria-pressed="${S.pv === k}" data-pv="${k}" style="white-space:nowrap;min-height:34px">${t}</button>`).join('')}</div></div>${{ goods: () => priceList('sale'), work: () => priceList('jw'), check: checkView, month: monthView }[S.pv]()}
      ${TB.note('Outside prices come from the last bill or a typed quote. In the real product a purchase bill updates them by itself. Related companies should bill at a fair price: ask your accountant which method to keep on file.')}</div>`;
  }

  /* ---------- page ---------- */
  function body() {
    if (!G.ids().length) return G.empty();
    const docs = seen(), dec = (k) => G.month((d) => d.kind === k && G.see(d)), openAmt = G.sum(docs, G.open), left = docs.filter((d) => d.kind === 'jw').map(G.jw), leftKg = G.sum(left, (j) => j.left), near = left.filter((j) => j.left > 0 && j.legal < 60).length, price = docs.filter((d) => G.state(d)[2] === 'price').length;
    const kpis = `<div class="grid gp-k">${TB.kpi({ label: 'Sold to each other, December', value: inr(dec('sale')), sub: 'before GST', tone: 'brand' })}${TB.kpi({ label: 'Jobwork charges, December', value: inr(dec('jw')), sub: 'before GST', tone: 'brand' })}${TB.kpi({ label: 'Still to settle', value: inr(openAmt), sub: 'with GST, all months', tone: 'warn' })}
      ${TB.kpi({ label: 'Material at the other company', value: nk(leftKg), unit: 'kg', sub: near ? `${near} near the one year limit` : 'none near the limit', tone: near ? 'bad' : '' })}${TB.kpi({ label: 'Prices to approve', value: price, sub: 'market rate items', tone: price ? 'warn' : 'ok' })}</div>`;
    if (!G.money() && S.tab === 'prices') S.tab = 'list';
    const tabs = TB.tabs([{ k: 'list', t: 'All entries', cnt: docs.length, html: listTab() }, { k: 'sale', t: 'New sale', html: saleTab() }, { k: 'jw', t: 'New jobwork', html: jwTab() }, { k: 'left', t: 'Material lying', html: leftTab() }, ...(G.money() ? [{ k: 'prices', t: 'Prices', html: pricesTab() }] : []), { k: 'rules', t: G.money() ? 'Price rules' : 'Who approves', html: rulesTab() }], S.tab);
    return `<div class="stack gp">${S.msg}${kpis}${tabs}${TB.note(`${G.all().some((a) => G.all().some((b) => a !== b && G.sameGst(a, b))) ? 'Some of these companies share a GSTIN. New entries between those go on a delivery challan, without tax. The others need a tax invoice.' : 'Each of these companies has its own GSTIN, so a sale between them needs a tax invoice, and jobwork goes on a jobwork challan.'} The GSTIN choice is in Modules, Sub-companies. Please confirm with your accountant.`)}</div>`;
  }
  const live = () => S.root && document.body.contains(S.root);
  function calc() {
    if (!live()) return;
    const p = (k) => S.root.querySelector(`[data-panel="${k}"]`), s = p('sale'), j = p('jw'); if (!s) return;
    const [a, b] = saleLive(); s.querySelector('[data-ic-live]').innerHTML = G.mask(a); s.querySelector('[data-ic-books]').innerHTML = G.mask(b); j.querySelector('[data-ic-live]').innerHTML = G.mask(jwLive());
    const sb = s.querySelector('[data-act]'), jb = j.querySelector('[data-act]'); sb.disabled = !G.money() || !!saleCalc().bad; jb.disabled = !G.money() || jwCalc().q <= 0;
  }
  function draw() { if (!live()) return; S.root.innerHTML = G.mask(body()); S.msg = ''; calc(); TB.edges(S.root); }

  function onClick(e) {
    const tab = e.target.closest('[data-tab]'); if (tab) { S.tab = tab.dataset.tab; return; }
    const pv = e.target.closest('[data-pv]'); if (pv) { S.pv = pv.dataset.pv; S.np = { p: '', why: '' }; draw(); return; }
    const pp = e.target.closest('[data-panel="prices"] [data-pick]'); if (pp) { S.pl = pp.dataset.pick; S.np = { p: '', why: '' }; draw(); const x = S.root.querySelector('[data-ic-price]'); if (x) x.scrollIntoView({ block: 'nearest' }); return; }
    const pick = e.target.closest('[data-pick]'); if (pick) { S.doc = pick.dataset.pick; draw(); const x = S.root.querySelector('[data-ic-detail]'); if (x) x.scrollIntoView({ block: 'nearest' }); return; }
    const act = e.target.closest('[data-act]'); if (!act || act.disabled) return;
    const card = S.root.querySelector('[data-panel="list"] .pu-row.on'), d = card && G.doc(card.dataset.pick), k = act.dataset.act, fresh = G.DOCS.filter((x) => x.fresh).length;
    if (/price$/.test(k) && k !== 'price') {
      const row = S.root.querySelector('[data-panel="prices"] .pu-row.on'), x = row && G.pl(row.dataset.pick), n = G.plNow(x), me = TB.state.role === 'super' ? 'Shrikant' : 'Meera Kulkarni';
      const add = (p, why, by, ap) => { const how = x.kind === 'jw' ? 'Agreed rate' : Math.abs(p - G.byRule(x)) < 0.01 ? G.ruleText(G.rule(x.k)) : 'Typed price'; if (n.d === G.TODAY) x.h.pop(); x.h.push({ d: G.TODAY, p, how, why, by, ap }); S.msg = G.say(`${x.id}: ${inr(p, 2)} ${G.per(x.u)} from today. It was ${inr(n.p, 2)}.`); };
      if (k === 'setprice') { const p = G.num(S.root.querySelector('[data-g="np.p"]').value), why = S.np.why.trim();
        if (p <= 0) S.msg = G.say('Enter a price.', 'bad'); else if (Math.abs(p - n.p) < 0.005) S.msg = G.say('This is already the list price.', 'info'); else if (!why) S.msg = G.say('Write a reason. It stays in the history.', 'bad'); else if (G.may('chgBy')) add(p, why, me, me); else { x.ask = { p, why, by: me }; S.msg = G.say(`Sent to ${G.whoText('chgBy')}. The old price works until then.`, 'warn'); }
        if (p > 0 && why) S.np = { p: '', why: '' }; else S.np.p = p > 0 ? String(p) : ''; }
      if (k === 'okprice') { add(x.ask.p, x.ask.why, x.ask.by, me); delete x.ask; }
      if (k === 'noprice') { delete x.ask; S.msg = G.say('Refused. The old price stays.', 'warn'); }
    }
    if (k === 'price') { const inv = `${G.dbco(d.from).short}/${d.nogst ? 'DC' : 'IC'}/0${{ YI: 45, YU: 19, MU: 12 }[G.dbco(d.from).short] + fresh}`; d.rate = G.rate(d); d.step = 5; d.bills = [{ no: inv, date: G.TODAY, qty: d.qty, paid: 0 }]; S.msg = G.say(`Price approved. ${d.nogst ? 'Challan' : 'Invoice'} ${inv} made, ${nk(d.qty)} ${d.u} moved to ${name(d.to)}.`); }
    if (k === 'pay') { d.bills.forEach((b) => { b.paid = G.full(d, b); b.how = 'Bank, 26 Dec'; }); S.msg = G.say(`${d.no} is paid. Both books are closed for this entry.`); }
    if (k === 'adj') { /* use what the seller owes the buyer, oldest first */
      let v = Math.min(G.open(d), G.owes(d.from, d.to)); const tot = v; const put = (x, amt) => x.bills.forEach((b) => { const t = Math.min(amt, G.full(x, b) - b.paid); if (t > 0) { b.paid += t; b.how = 'Set off, BA-DEC26-02'; amt -= t; } });
      put(d, v); G.DOCS.filter((x) => G.payer(x) === d.from && G.biller(x) === d.to).reverse().forEach((x) => { const t = Math.min(v, G.open(x)); put(x, t); v -= t; });
      S.msg = G.say(`${inr(tot)} set off against what ${name(d.from)} owes back. No bank payment.`); }
    if (k === 'bill') { const j = G.jw(d), q = j.did - G.sum(d.bills, (b) => b.qty), pre = G.dbco(d.to).short; d.bills.push({ no: `${pre}/JB/0${{ YI: 32, YU: 20, MU: 13 }[pre]}`, date: G.TODAY, qty: q, paid: 0 }); S.msg = G.say(`Bill made for ${nk(q)} ${G.unit(d)}.`); }
    if (k === 'newsale') { const x = saleCalc(), f = S.sale, no = 'IS-DEC26-' + String(8 + fresh).padStart(2, '0'), mk = x.wait, inv = `${G.dbco(f.from).short}/${x.ng ? 'DC' : 'IC'}/0${42 + fresh}`; if (!x.pl) G.plOpen({ kind: 'sale', k: x.it.k, it: x.it.t, from: f.from, to: f.to, u: x.it.u, cost: x.it.cost, lot: x.it.lot, p: x.list, how: G.ruleText(x.rl) }); G.DOCS.unshift({ no, kind: 'sale', cat: x.it.k, it: x.it.t, rate: x.rate, nogst: x.ng, away: x.away, offWhy: x.away ? f.why : '', from: f.from, to: f.to, date: G.TODAY, item: x.it.t, lots: x.it.lot ? [x.it.lot] : [], qty: x.q, u: x.it.u, cost: x.it.cost, step: mk ? 1 : 5, truck: 'Own tempo', fresh: true, ask: x.away ? `The rate is ${signed(x.off)} from the price list. ${f.why}` : 'Market rate item. The price needs a yes.', bills: mk ? [] : [{ no: inv, date: G.TODAY, qty: x.q, paid: 0 }] }); if (!mk) x.it.q -= x.q; S.sale.rate = ''; S.sale.why = ''; S.doc = no; S.tab = 'list'; S.f = { kind: 'all', from: 'all', to: 'all', st: 'all' }; S.msg = G.say(mk ? `${no} saved. The price waits for ${G.whoText(x.away ? 'offBy' : 'mktBy')}.` : `${no} saved. ${x.ng ? 'Challan' : 'Invoice'} ${inv} made and the stock moved in one step.`); }
    if (k === 'newjw') { const x = jwCalc(), f = S.jw, no = 'JI-DEC26-' + String(6 + fresh).padStart(2, '0'); if (!x.pw) G.plOpen({ kind: 'jw', k: x.key, it: x.R.t, from: f.to, to: f.from, u: x.R.u, cost: null, p: x.R.rate, how: 'Standard rate' }); G.DOCS.unshift({ no, kind: 'jw', proc: x.key, rate: x.R.rate, nogst: x.ng, from: f.from, to: f.to, date: G.TODAY, due: '9 Jan 2027', item: `${G.JWRATE[x.key].t}${x.m ? ', ' + TB.n(x.m) + ' m' : ''}`, sku: f.proc === 'warp' ? undefined : f.sku, m: x.m || 0, ch: `${G.dbco(f.from).short}/JC/0${40 + fresh}`, mats: x.mats, recv: [], bills: [], step: 2, fresh: true }); S.doc = no; S.tab = 'list'; S.f = { kind: 'all', from: 'all', to: 'all', st: 'all' }; S.msg = G.say(`${no} saved. The material is now "with ${name(f.to)}".`); }
    draw(); if (S.root) S.root.scrollIntoView({ block: 'start' });
  }
  function set(t) {
    const k = t.dataset.g; if (!k) return false; const [a, b] = k.split('.');
    if (a === 'set') { G.SET[b] = t.value; return true; }
    if (a === 'lim') { G.SET[b] = G.num(t.value); return false; }
    if (a === 'rule') { G.rule(b).how = t.value; if (t.value === 'plus' && !G.rule(b).p) G.rule(b).p = 3; return true; }
    if (a === 'pct') { G.rule(b).p = G.num(t.value); return false; }
    if (b) { S[a][b] = b === 'item' ? Number(t.value) : t.value; if (a === 'sale' && b === 'from') S.sale.item = 0; if (a === 'sale' && ['from', 'to', 'item'].includes(b)) { S.sale.rate = ''; S.sale.why = ''; } return t.tagName === 'SELECT'; }
    S.f[k] = t.value; return true;
  }

  TB.screen({
    id: 'inter-company', title: 'Sale and jobwork between our companies',
    sub: 'One entry makes both sides: a sale here is a purchase there. Jobwork keeps the material with its owner.',
    actions: ({ params }) => (params.print ? '' : TB.btn('New sale', 'primary', '#/inter-company?tab=sale') + TB.btn('New jobwork', '', '#/inter-company?tab=jw') + TB.btn('Material loans', '', '#/loans')),
    render({ params }) {
      if (params.print) return G.printPage(paper(params.print), 'inter-company');
      if (params.doc) { S.doc = params.doc; S.tab = 'list'; S.f = { kind: 'all', from: 'all', to: 'all', st: 'all' }; } if (params.tab) S.tab = params.tab; if (params.view) S.pv = ['goods', 'work', 'check', 'month'].includes(params.view) ? params.view : 'goods'; if (params.price) { S.pl = params.price; S.np = { p: '', why: '' }; }
      return `<style>.ic-p { width: 62px; height: 32px; text-align: right; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); padding: 0 8px; }</style><div data-ic>${G.mask(body())}</div>`;
    },
    mount(el) {
      S.root = el.querySelector('[data-ic]'); if (!S.root) return; S.msg = '';
      S.root.addEventListener('click', onClick);
      S.root.addEventListener('change', (e) => { if (set(e.target) || /^lim\.|^pct\./.test(e.target.dataset.g || '')) draw(); });
      S.root.addEventListener('input', (e) => { if (e.target.tagName === 'INPUT') { set(e.target); calc(); } });
      calc();
    },
  });
})();
