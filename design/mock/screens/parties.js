/* Parties: mills and suppliers, jobworkers, customers and transporters, with one party's profile. */
TB.screen({
  id: 'parties',
  title: 'Parties',
  sub: 'Everyone we buy from, send work to, sell to or ship with · phone numbers and GSTINs here are dummies',
  actions: () => TB.btn('Export list') + TB.btn('Add party', 'primary'),
  render({ db, params }) {
    const P = TB.purchase, co = P.co(), main = P.show('c1'), money = P.money();
    const css = `<style>
      .pt-prof { align-self: start; }
      .pt-gst { font-family: var(--f-mono); font-size: 12px; }
      .pt-gst small { font-family: var(--f-ui); font-size: 10px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--warn); background: var(--warn-soft); border-radius: 4px; padding: 0 4px; margin-left: 4px; }
      .pt-tbl tr.sel td { background: var(--brand-soft); }
      .pt-tbl tr.sel td:first-child { box-shadow: inset 3px 0 0 var(--brand); }
      .pt-head { display: flex; gap: 12px; align-items: center; }
      .pt-logo { width: 46px; height: 46px; border-radius: 10px; background: var(--st-dye-bg); color: var(--st-dye-fg); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; flex: none; }
      .pt-sec { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin: 14px 0 6px; padding-top: 10px; border-top: 1px dashed var(--line); }
      .pt-rates { display: grid; grid-template-columns: 1fr max-content; gap: 4px 12px; font-size: 13px; }
      .pt-rates b { text-align: right; font-variant-numeric: tabular-nums; }
      .pt-mini { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
      .pt-mini div { background: var(--paper); border-radius: 8px; padding: 7px 10px; }
      .pt-mini span { display: block; font-size: 11px; color: var(--muted); }
      .pt-mini b { font-size: 16px; font-variant-numeric: tabular-nums; color: var(--head); }
      .pt-ag { grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); }
      .pt-ag .dl { margin: 0; }
      .pt-two:has([data-panel="agents"].on), .pt-two:has([data-panel="commission"].on), .pt-two:has([data-panel="own"].on) { grid-template-columns: minmax(0, 1fr); }
      .pt-two:has([data-panel="agents"].on) .pt-prof, .pt-two:has([data-panel="commission"].on) .pt-prof, .pt-two:has([data-panel="own"].on) .pt-prof { display: none; }
    </style>`;
    const gst = (g) => `<span class="pt-gst">${g}<small>dummy</small></span>`;
    const bal = (v, side) => (v == null ? '<span class="muted">-</span>' : `<b>${TB.inr(v)}</b><span class="sub ${side === 'get' ? 'good' : ''}">${side === 'get' ? 'they owe us' : 'we owe'}</span>`);
    const claim = (r) => { const c = P.claim(r.n), v = r.side === 'get' ? c.booked + c.gst : c.booked; return v ? `<span class="sub warnc">${P.rs(v)} under claim</span>` : ''; };
    const hold = (r) => { const p = r.jw && P.pay(r.n); return p && p.held ? `<span class="sub warnc">${TB.inr(p.held)} held,<br>pay ${TB.inr(p.now)}</span>` : ''; };
    const cols = [
      { k: 'n', t: 'Name', nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.city}</span>${P.multi() ? `<span class="sub">deals with ${P.tags(r.cos)}</span>` : ''}` },
      { k: 'c', t: 'Contact and GSTIN', nowrap: true, f: (v, r) => `${v}<span class="sub mono">${r.ph}</span><span class="sub">${gst(r.g)}</span>` },
      { k: 'w', t: 'What we do with them', f: (v, r) => `${v}${r.flag ? ' ' + TB.pill(r.flag[0], r.flag[1]) : ''}${main && P.agentOf(r.n) ? `<span class="sub">some lots through ${P.agentOf(r.n).n}</span>` : ''}` },
      { k: 'b', t: 'Open balance', num: true, nowrap: true, f: (v, r) => bal(v, r.side) + claim(r) + hold(r) },
    ];
    const ph = (n) => '+91 90000 ' + String(n).padStart(5, '0');
    const [m1, m2, m3] = db.parties.mills, [t1, t2] = db.parties.tfo, [d1, d2] = db.parties.dyers, cu = db.parties.customers, tr = db.parties.transport;

    /* each of our companies has its own account. by = the part of Yemul Udyog and Madhavi Udyog, the rest is Yemul Industries. Same figures as on Suppliers */
    const mine = (r) => { const by = r.by || {}, ids = r.only ? [r.only] : (r.none ? [] : ['c1']).concat(Object.keys(by)), see = ids.filter(P.show); if (!see.length) return null; const rest = (r.b || 0) - Object.values(by).reduce((s, v) => s + v, 0); const b = r.b == null ? null : r.only ? r.b : see.reduce((s, id) => s + (id === 'c1' ? rest : by[id]), 0); return Object.assign({}, r, { cos: ids.sort(), b, flag: see[0] === 'c1' ? r.flag : null }); };
    const mills = [
      { n: m1, city: 'Coimbatore', c: 'R. Senthil Kumar', ph: ph(10011), g: '33DUMMY0011A1Z1', w: 'Yarn: 20s carded grey, 100 bag lots', b: 2140000, side: 'pay' },
      { n: m2, city: 'Aurangabad', c: 'Sanjay Deshmukh', ph: ph(10012), g: '27DUMMY0012A1Z2', w: 'Yarn: 16s, 20s and 30s, combed and carded', b: 1490000, side: 'pay', by: { c2: 310000, c3: 105840 } },
      { n: m3, city: 'Sangli', c: 'Vinod Patil', ph: ph(10013), g: '27DUMMY0013A1Z3', w: 'Yarn: 10s OE weft, dyed border yarn', b: 1230000, side: 'pay', by: { c3: 0 }, flag: ['Order 10s OE now', 'warn'] },
      { n: 'Shree Ganesh Packaging', city: 'Solapur', c: 'Ganesh Bhandari', ph: ph(10021), g: '27DUMMY0021A1Z4', w: 'Poly bags, labels, strapping, stickers', b: 68400, side: 'pay' },
      { n: 'Mahalaxmi Corrugators', city: 'Solapur', c: 'Suresh Kale', ph: ph(10022), g: '27DUMMY0022A1Z5', w: 'Cartons for export orders', b: 30400, side: 'pay' },
      { n: 'Siddheshwar Bale Cloth', city: 'Solapur', c: 'Mallinath Swami', ph: ph(10023), g: '27DUMMY0023A1Z6', w: 'Bale cloth for domestic bales', b: null },
      { n: 'Sangam Loom Spares', city: 'Ichalkaranji', c: 'Ajit Magdum', ph: ph(10031), g: '27DUMMY0031A1Z7', w: 'Shuttles, pickers, heald wire, hooks, reeds', b: 23580, side: 'pay' },
      { n: 'Precision Rapier Parts', city: 'Surat', c: 'Hitesh Patel', ph: ph(10032), g: '24DUMMY0032A1Z8', w: 'Rapier tapes and grippers', b: 17100, side: 'pay', none: true, by: { c2: 17100, c3: 0 } },
      { n: 'Jai Bearing House', city: 'Solapur', c: 'Prakash Jain', ph: ph(10033), g: '27DUMMY0033A1Z9', w: 'Bearings, V-belts, sewing needles', b: 6600, side: 'pay', by: { c2: 0 } },
    ].map(mine).filter(Boolean);
    const jobbers = [
      { n: t1, city: 'Ichalkaranji', c: 'Balaji Kolekar', ph: ph(10041), g: '27DUMMY0041A1Z1', w: 'TFO doubling and twisting, 2/20s', b: 55440, side: 'pay' },
      { n: t2, city: 'Solapur', c: 'Sainath Gurram', ph: ph(10042), g: '27DUMMY0042A1Z2', w: 'TFO doubling, 2/16s and 2/30s', b: 83636, side: 'pay', flag: ['1 late lot', 'bad'] },
      { n: d1, city: 'Solapur', c: 'Raju Kotgonde', ph: ph(10043), g: '27DUMMY0043A1Z3', w: 'Dyeing and bleaching of grey rolls', b: 37547, side: 'pay', flag: ['1 lot 31 days', 'bad'], sel: true },
      { n: d2, city: 'Ichalkaranji', c: 'Abhijit Mane', ph: ph(10044), g: '27DUMMY0044A1Z4', w: 'Bleaching and dyeing, mainly white', b: 47539, side: 'pay', flag: ['1 late lot', 'bad'] },
    ].map((r) => Object.assign(r, { jw: true })).map(mine).filter(Boolean);
    const custs = [
      { n: cu[0], city: 'Mumbai', c: 'Farhan Merchant', ph: ph(10051), g: '27DUMMY0051A1Z5', w: 'Buys bath, hand and face towels in bulk', b: P.owes(cu[0]).open, side: 'get', flag: [TB.cr(P.owes(cu[0]).od) + ' overdue', 'warn'] },
      { n: cu[1], city: 'Hyderabad', c: 'Srinivas Reddy', ph: ph(10052), g: '36DUMMY0052A1Z6', w: 'White towels for hotels; their crest design (JW-0049)', b: P.owes(cu[1]).open, side: 'get', flag: [TB.cr(P.owes(cu[1]).od) + ' overdue', 'bad'] },
      { n: cu[2], city: 'Tiruppur', c: 'Karthik Rajan', ph: ph(10053), g: '33DUMMY0053A1Z7', w: 'Jacquard towels for export', b: P.owes(cu[2]).open, side: 'get', flag: [TB.cr(P.owes(cu[2]).od) + ' overdue', 'warn'] },
      { n: cu[3], city: 'Bengaluru', c: 'Nandini Rao', ph: ph(10054), g: '29DUMMY0054A1Z8', w: 'Jobwork: their Lotus design and yarn (JW-0052)', b: P.owes(cu[3]).open, side: 'get' },
      { n: cu[4], city: 'Ichalkaranji', c: 'Rohit Chougule', ph: ph(10055), g: '27DUMMY0055A1Z9', w: 'Buys warp beams and surplus yarn', b: P.owes(cu[4]).open, side: 'get' },
      { only: 'c2', n: 'Annapurna Cloth Stores', city: 'Solapur', c: 'Basavraj Hiremath', ph: ph(10057), g: '27DUMMY0057A1Z2', w: 'Seconds and face towels, cash on pickup', b: P.owes('Annapurna Cloth Stores').open, side: 'get' },
    ].map(mine).filter(Boolean);
    const trans = [
      { n: tr[0], city: 'Solapur', c: 'Dnyaneshwar Shinde', ph: ph(10061), g: '27DUMMY0061A1Z1', w: 'Yarn in from mills, towels out to Mumbai and Hyderabad', b: 42300, side: 'pay' },
      { n: tr[1], city: 'Pune', c: 'Amol Jagtap', ph: ph(10062), g: '27DUMMY0062A1Z2', w: 'Yarn from Aurangabad and Sangli, towels to Tiruppur', b: 18600, side: 'pay', by: { c2: 0 } },
      { n: tr[2], city: 'Our vehicle MH 13 AB 6045', c: 'Sadashiv Kamble (driver)', ph: ph(10063), g: '-', w: 'Short runs to TFO, dye houses and Sahyadri Weaves', b: null },
    ].map(mine).filter(Boolean);
    const table = (rows) => { let h = TB.table({ cols, rows }); rows.forEach((r) => { if (r.sel) h = h.replace(`<tr><td class=" nowrap"><b>${r.n}</b>`, `<tr class="sel"><td class=" nowrap"><b>${r.n}</b>`); }); return h.replace(/<span class="pt-gst">-<small>dummy<\/small><\/span>/, '<span class="muted">-</span>'); };
    const sumB = (rows, side) => rows.filter((r) => r.side === side).reduce((s, r) => s + r.b, 0);
    const tabCard = (title, rows, sub, why) => !rows.length ? P.none(title.toLowerCase(), why) : TB.card({ title, sub, flush: true, cls: 'pt-tbl', right: '<input type="search" placeholder="Search name, city or GSTIN" aria-label="Search parties" style="height:32px;border:1px solid var(--line);border-radius:7px;padding:0 10px;width:210px;max-width:100%;background:var(--field)">', body: table(rows) });

    const pay = sumB(mills, 'pay') + sumB(jobbers, 'pay') + sumB(trans, 'pay'), get = P.monthNow('dec').receivable || 0, yarnOwe = sumB(mills.slice(0, 3).filter((r) => [m1, m2, m3].includes(r.n)), 'pay'), own = P.firms().filter((c) => c.id !== co);
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Active parties', value: mills.length + jobbers.length + custs.length + trans.length + (main ? TB.AGENTS.length : 0), sub: main ? 'plus 8 smaller buyers · <a href="#/buyers">all buyers</a>' : 'outside parties of ' + P.whose(), tone: 'brand' })}
      ${TB.kpi({ label: 'We owe', value: TB.cr(pay), sub: main ? `mills ${TB.cr(yarnOwe)} · jobworkers ${TB.cr(sumB(jobbers, 'pay'))} · agents ${P.rs(P.agentBal('AG-01').now)} more` : `mills ${TB.cr(yarnOwe)} · own companies are not counted`, tone: 'warn' })}
      ${TB.kpi({ label: 'They owe us', value: TB.cr(get), sub: main ? `<span class="badc b">${TB.cr(P.owes().od)} overdue</span> from ${P.owes().odN} buyers` : 'nothing open from outside buyers', tone: main ? 'bad' : '' })}
      ${TB.kpi({ label: 'GSTIN not checked', value: main ? '2' : '0', sub: 'check on the GST portal before the next bill' })}
    </div>`;

    /* agents: who they bring, what they cost, how good their deals are */
    const A = TB.AGENTS, sup = (a) => TB.CASES.filter((c) => c.agent === a.id && c.open);
    const agentCard = (a) => { const b = P.agentBal(a.id), pct = (a.year.back / a.year.kg) * 100; return TB.card({ title: a.n, sub: `${a.kind} · ${a.city}`, right: a.pays === 'we' ? TB.pill('We pay him', 'warn') : TB.pill('Supplier pays him', 'info'), body: TB.dl([
      ['Contact', `${a.c} · <span class="mono">${ph(a.p)}</span>`], ['GSTIN', gst(a.g)], ['PAN', `<span class="pt-gst">${a.pan}<small>dummy</small></span>`], ['Brings', a.sup.join(', ')],
      ['Commission', `${P.rateText(a)}${a.inPrice ? ', inside the dollar price' : ''}`], ['Paid', a.due + (a.days ? `, ${a.days} days credit` : '')],
      ['Bought, this year', `<b>${TB.cr(a.year.val)}</b> · ${a.year.bills} bills`], ['Rejected or sent back', `<b class="${pct > 5 ? 'badc' : pct ? 'warnc' : 'good'}">${TB.pct(pct)}</b> · ${P.nk(a.year.back)} of ${P.nk(a.year.kg)} kg`],
      ['Late deliveries', `${a.year.late} of ${a.year.bills}`], ['Claims he follows', sup(a).map((c) => P.link(c.id)).join(' ') || 'None open'], ['Rate against direct', a.cmp],
      ['To pay him', a.pays === 'we' ? `<b>${P.rs(b.now)}</b> now, ${P.rs(b.after)} when today's truck is saved` : 'Nothing from us'],
    ]) }); };
    const agentsHtml = !main ? P.none('agents', 'It buys direct. Yemul Industries buys through the agents.') : `<div class="stack"><div class="grid pt-ag">${A.map(agentCard).join('')}</div>
      ${TB.note('An agent brings the mill and takes a commission. The goods bill always stays with the mill. On 10s OE this month the agent lot cost ₹165 plus ₹1.65 commission, and the direct lot cost ₹164, so direct was ₹2.65 per kg cheaper.')}</div>`;
    let run = 0; const lines = TB.AGENT_LINES.filter((l) => l.ag === 'AG-01').map((l) => Object.assign({ bal: (run += l.amt) }, l));
    const amtIf = (k) => (v, l) => (l.k === k ? P.rs(Math.abs(l.amt)) : '');
    const bal1 = P.agentBal('AG-01');
    const commHtml = !main ? P.none('agent commission', 'It buys direct. Yemul Industries buys through the agents.') : `<div class="stack">${TB.card({ title: 'Statement · Mehta Yarn Agency', sub: `To pay ${P.rs(bal1.now)} now · ${P.rs(bal1.after)} after today's inward is saved · not part of the "We owe" total above`, flush: true, right: TB.btn('Print statement', 'sm') + TB.btn('Pay commission', 'sm'), body: TB.table({ cols: [
        { k: 'd', t: 'Date', nowrap: true }, { k: 'what', t: 'What', f: (v, l) => `${v}<span class="sub">${l.ref}${l.cs ? ' · ' + P.link(l.cs) : ''}${l.soon ? ' · when the inward is saved' : ''}</span>` }, { k: 'id', t: 'Lot', f: (v) => (v ? TB.tag(v) : '') },
        { k: 'e', t: 'Earned', num: true, f: amtIf('earned') }, { k: 'o', t: 'Taken off', num: true, f: amtIf('off') }, { k: 'p', t: 'Paid', num: true, f: amtIf('paid') }, { k: 'bal', t: 'To pay him', num: true, f: (v) => `<b>${P.rs(v)}</b>` },
      ], rows: lines }) })}
      <div class="grid g2">${TB.card({ title: 'Kale Cotton Brokers', sub: 'Paid by Godavari Cotspin, shown only for information', body: TB.dl([['GC/2164', `15,000 kg × ₹1 = ${P.rs(P.fee('Y-NOV26-16').net)}`], ['GC/2207', `${P.rs(P.fee('GC/2207').net)}. The truck was refused, so no commission. ${P.link('RC-DEC26-04')}`]]) })}
      ${TB.card({ title: 'Kapadia Indenting Agency', sub: 'Import, 2% inside the dollar price, paid by Nilecot', body: TB.dl([['NFY-EX-0418', '4,536 kg × $4.60 = $20,865.60'], ['2% of it', `$417.31, about ${P.rs(Math.round(P.fee('Y-OCT26-07').net))} at ₹88 to a dollar`], ['Lot', TB.tag('Y-OCT26-07')]]) })}</div>
      ${TB.note('Commission is counted only on goods we keep. When bags are rejected or sent back, the same share comes off by itself. GST on the agent\'s bill and TDS on commission are not worked out here. Confirm both with your accountant.')}</div>`;

    const tabs = TB.tabs([
      { k: 'mills', t: 'Mills and suppliers', cnt: mills.length, html: tabCard('Mills and suppliers', mills, 'Yarn mills, packing material and spare parts') },
      { k: 'jobbers', t: 'Jobworkers (TFO, dyeing)', cnt: jobbers.length, html: tabCard('Jobworkers', jobbers, 'Outside parties who twist or dye our material', 'Yemul Industries sends yarn for twisting and rolls for dyeing. Jobwork between our companies is on <a href="#/inter-company">Sale and jobwork</a>.') },
      { k: 'custs', t: 'Customers', cnt: custs.length, html: tabCard('Customers', custs, 'Towels in bulk, warp beams, yarn and jobwork', 'It sells only to our own companies. See the tab Own companies.') },
      { k: 'trans', t: 'Transporters', cnt: trans.length, html: tabCard('Transporters', trans, 'L.R. numbers and freight come from these') },
      { k: 'agents', t: 'Agents', cnt: main ? TB.AGENTS.length : 0, html: agentsHtml },
      { k: 'commission', t: 'Agent commission', html: commHtml },
    ].concat(P.firms().length > 1 ? [{ k: 'own', t: 'Own companies', cnt: P.firms().length, html: `<div class="stack">
        ${TB.card({ title: 'Own companies', sub: 'They sell to each other and work for each other, but they are not outside parties', flush: true, right: TB.pill('Own company', 'info'), body: TB.table({ cols: [
          { k: 'name', t: 'Company', nowrap: true, f: (v, r) => `${TB.coTag(r.id)} <b>${TB.esc(v)}</b>` }, { k: 'gstin', t: 'GSTIN', nowrap: true, f: (v) => gst(v) }, { k: 'addr', t: 'Address' }, { k: 'does', t: 'Work' },
        ], rows: P.firms().map((c) => P.firm(c.id)) }) })}
        ${co === 'all' ? P.ownCard('sell') : P.ownCard('sell') + P.ownCard('buy')}</div>` }] : []), ['mills', 'jobbers', 'custs', 'trans', 'agents', 'commission', 'own'].includes(params.tab) ? params.tab : main ? 'jobbers' : 'mills');

    /* profile panel: Rangoli Dye House */
    /* the limit of each lot comes from the jobwork rules: party and shade (Jobwork control) */
    const lim = (item) => { try { return TB.jw.rule({ proc: 'dye', party: d1, item }).limit; } catch (e) { return TB.STANDARDS.loss.dye.limit; } };
    const hist = [{ l: 'D-…021', v: 1.6, s: 0, i: 'white' }, { l: 'D-…027', v: 2.1, s: 2, i: 'navy' }, { l: 'D-…004', v: 1.4, s: 0, i: 'navy' }, { l: 'D-…009', v: 1.8, s: 1, i: 'white' }, { l: 'D-…015', v: 1.7, s: 0, i: 'sky blue' }, { l: 'D-…019', v: 1.5, s: 1, i: 'navy' }].map((h) => Object.assign(h, { lim: lim(h.i) }));
    const jp = P.pay(d1);
    const profile = TB.card({ title: 'Party profile', cls: 'pt-prof', right: TB.btn('Edit', 'sm'),
      body: `<div class="pt-head"><span class="pt-logo">RD</span><div><b style="font-size:16px;color:var(--head)">${d1}</b><div class="sm muted">Dyeing jobworker · Solapur · since 2019</div></div></div>
        <div style="margin-top:12px">${TB.dl([
          ['Contact', 'Raju Kotgonde · <span class="mono">' + ph(10043) + '</span>'],
          ['GSTIN', gst('27DUMMY0043A1Z3')],
          ['Address', 'Plot 14, MIDC, Solapur'],
          ['Pays by', 'Bank transfer, 30 days'],
        ])}</div>
        <div class="pt-sec">Now</div>
        <div class="pt-mini"><div><span>Open lots</span><b>4</b></div><div><span>Our material there</span><b>6,118</b> kg</div><div><span>We owe</span><b>${TB.inr(37547)}</b></div></div>
        ${jp && jp.held && money ? `<div class="li info" style="padding:10px 0 0;border:0"><span class="bar"></span><div><div class="t">${TB.inr(jp.held)} held, ${TB.inr(jp.now)} to pay on ${jp.due}</div><div class="d">Claim and open flags. The rules are in <a href="#/jw-control">Jobwork control</a>.</div></div></div>` : ''}
        <div class="li warn" style="padding:10px 0 0;border:0"><span class="bar"></span><div><div class="t">Wrong navy shade, ${P.rs(7038)} under claim</div><div class="d">${TB.tag('D-OCT26-004')} ${P.link('RC-DEC26-06')}</div></div></div>
        <div class="li bad" style="padding:10px 0 0;border:0"><span class="bar"></span><div><div class="t">${TB.tag('D-NOV26-011')} is 31 days out</div><div class="d">2,760 hand towels, bottle green. Agreed return is 7 days.</div></div></div>
        <div class="pt-sec">Rates agreed</div>
        <div class="pt-rates"><span>Light shades</span><b>₹54 per kg</b><span>Dark shades (navy, bottle green)</span><b>₹62 per kg</b><span>Bleach white</span><b>₹46 per kg</b><span>Re-dye</span><b>₹30 per kg</b></div>
        <div class="pt-sec">Return days</div>
        ${TB.dl([['Agreed', '7 days'], ['Average, last 10 lots', '6.4 days, without D-NOV26-011'], ['On time', TB.meter(78, { tone: 'warn', label: '78%' })]])}
        <div class="pt-sec">Loss history, last 6 lots back</div>
        ${TB.bar({ labels: hist.map((h) => h.l), series: [{ name: 'Weight loss', data: hist.map((h) => h.v), colors: hist.map((h) => (h.v > h.lim ? '#c2362c' : '#d04a78')) }, { name: 'Limit', data: hist.map((h) => h.lim), color: '#9aa1bd', colors: hist.map(() => '#9aa1bd') }], max: 4, unit: '%', h: 170, w: 380, label: 'Weight loss per lot at Rangoli Dye House' })}
        ${TB.legend([{ c: '#d04a78', t: 'Loss' }, { c: '#9aa1bd', t: 'Limit of that lot' }])}
        <p class="sm muted" style="margin-top:6px">Limit from the jobwork rules: dark shades ${TB.pct(lim('navy'))}, other shades ${TB.pct(lim('white'))}. Lots D-OCT26-021 to D-NOV26-019. Pieces short in these 6 lots: ${hist.reduce((s, h) => s + h.s, 0)}. Shade OK on the first try: 23 of 24 lots this year.</p>` });

    return P.mask(css + `<div class="stack">
      ${kpis}
      <div class="${main ? 'grid s21 pt-two' : ''}"><div class="stack">${tabs}
        ${TB.note('One party can be more than one kind: Sahyadri Weaves buys beams and yarn, and Kaveri Home Textiles is both a buyer and a jobwork party. The party is kept once and tagged with every role, so its balance is one number.')}
        ${TB.note('This screen is the master list for setup. The full working lists with sales, purchases and balances are on <a href="#/buyers">Buyers</a> (all 14) and <a href="#/suppliers">Suppliers</a> (all 21).')}
        ${TB.note('All phone numbers and GSTINs on these screens are dummies. The real system would check each GSTIN on the GST portal when a party is added.')}
      </div>${main ? profile : ''}</div>
    </div>`);
  },
  mount(el) { TB.purchase.showTab(el); },
});
