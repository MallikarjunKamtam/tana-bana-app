/* TFO sent out: yarn sent to outside twisters (two-for-one doubling), what is still there, and the weight that comes back. */
TB.screen({
  id: 'jw-tfo',
  title: 'TFO sent out',
  sub: 'Yarn sent to Balaji Twisters and Om Sai Doubling for doubling and twisting · outward − inward = balance · 26 Dec 2026',
  actions: () => (!TB.jw.sees() ? '' : TB.btn('Print TFO register') + TB.btn('Send yarn out', 'primary')),
  render({ db, params }) {
    const none = TB.jw.gate(`No yarn of ${TB.coName ? TB.coName(TB.co()) : 'this company'} is at an outside TFO party`, 'Yemul Industries sends the yarn for twisting. Pick it, or All companies, in the top bar.'); if (none) return none;
    const badge = (c) => [].concat(c.nb == null ? [] : c.nb).map((n) => ` <span class="nb" title="Item ${n} in the notebook">${n}</span>`).join('') + (c.add ? ' <span class="add" title="Not in the notebook. Proposed.">added</span>' : '');
    const tbl = (o) => o.cols.reduce((h, c) => (c.nb == null && !c.add ? h : h.replace(`>${TB.esc(c.t)}</th>`, `>${TB.esc(c.t)}${badge(c)}</th>`)), TB.table(o));
    const J = TB.jw, PU = TB.purchase, lr = (code) => J.lotRule(J.lot(code)), heroRule = lr('T-NOV26-09'), rule3 = lr('T-DEC26-03');
    const css = `<style>
      .tf-eq { display: flex; align-items: stretch; gap: 10px; flex-wrap: wrap; }
      .tf-eq .bx { background: var(--paper); border-radius: 9px; padding: 8px 14px; min-width: 120px; }
      .tf-eq .bx span { display: block; font-size: 11.5px; color: var(--muted); }
      .tf-eq .bx b { font-size: 20px; color: var(--head); font-variant-numeric: tabular-nums; }
      .tf-eq .bx.res { background: var(--st-tfo-bg); }
      .tf-eq .bx.res b { color: var(--st-tfo-fg); }
      .tf-eq .op { align-self: center; font-size: 20px; font-weight: 700; color: var(--muted); }
      .tf-party { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 10px; font-size: 12.5px; }
      .tf-party span { color: var(--muted); display: block; font-size: 11.5px; }
      .tf-party b { font-size: 15px; font-variant-numeric: tabular-nums; }
      .tf-sum { display: flex; flex-direction: column; gap: 12px; }
      .tf-sum .rule { font-size: 12px; color: var(--muted); }
      .tf-sum .calc { font: 600 17px var(--f-mono); color: var(--head); background: var(--paper); border-radius: 8px; padding: 8px 12px; }
      .tf-sum .calc b { color: var(--st-tfo-fg); }
      .tf-sum .calc.bad b { color: var(--bad); }
      .tf-pick td:first-child { width: 28px; }
      .tf-pick tr.on td { background: var(--brand-soft); }
      .tf-steps { margin: 0; padding-left: 18px; font-size: 13px; display: flex; flex-direction: column; gap: 6px; }
      @media (max-width: 600px) {
        .tf-party { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 8px; }
        .tf-eq .bx { flex: 1 1 120px; }
        .tf-sum .calc { font-size: 15px; overflow-wrap: anywhere; }
      }
    </style>`;

    const T = {}; db.tfoLots.forEach((t) => { T[t.code] = t; });
    const hero = T['T-NOV26-09'], t3 = T['T-DEC26-03'], t4 = T['T-DEC26-04'];

    /* lots at TFO now: two from DB plus T-DEC26-05 sent on 22 Dec */
    const atTfo = [
      { code: 'T-DEC26-05', sr: 49, dc: 'DC-342', date: '22 Dec 2026', party: 'Om Sai Doubling', count: '30s → 2/30s', color: 'Grey', mill: 'Godavari Cotspin', bags: 47, kg: 2820, days: 4, exp: '1 Jan 2027', usual: 10, inKg: 0, loss: 0 },
      { code: t4.code, sr: 48, dc: t4.dc, date: t4.date, party: t4.party, count: t4.count, color: t4.color, mill: t4.mill, bags: t4.bags, kg: t4.kg, days: t4.days, exp: '28 Dec 2026', usual: 14, inKg: 0, loss: 0 },
      { code: t3.code, sr: 47, dc: t3.dc, date: t3.date, party: t3.party, count: t3.count, color: t3.color, mill: t3.mill, bags: t3.bags, kg: t3.kg, days: t3.days, exp: '18 Dec 2026', usual: 10, inKg: t3.net, loss: t3.loss },
    ];
    const outKg = atTfo.reduce((s, r) => s + r.kg, 0), inKg = atTfo.reduce((s, r) => s + r.inKg, 0), lossKg = atTfo.reduce((s, r) => s + r.loss, 0);
    const balKg = outKg - inKg - lossKg; // 6,420

    /* lots that came back (Nov and Dec) */
    const back = [
      { code: t3.code, from: t3.from, party: t3.party, count: '2/16s', sent: 1200, sentNote: 'part of 1,800', date: t3.date, back: t3.inDate, days: 12, gross: t3.gross, cone: t3.cone, bag: t3.bag, net: t3.net, loss: t3.loss, rate: 286, jw: 14.5, part: true },
      { code: 'T-DEC26-02', from: 'Y-NOV26-15', party: 'Om Sai Doubling', count: '2/30s', sent: 4650, date: '4 Dec 2026', back: '16 Dec 2026', days: 12, gross: 4785, cone: 148, bag: 47, net: 4590, loss: 60, rate: 266, jw: 14.5 },
      { code: 'T-DEC26-01', from: 'Y-NOV26-12', party: 'Balaji Twisters', count: '2/20s', sent: 4000, date: '1 Dec 2026', back: '9 Dec 2026', days: 8, gross: 4128, cone: 128, bag: 40, net: 3960, loss: 40, rate: 247, jw: 14 },
      { code: 'T-NOV26-12', from: 'Y-NOV26-14', party: 'Balaji Twisters', count: '2/20s', sent: 2000, date: '19 Nov 2026', back: '27 Nov 2026', days: 8, gross: 2071, cone: 64, bag: 20, net: 1987, loss: 13, rate: 248, jw: 14 },
      { code: hero.code, from: hero.from, party: hero.party, count: '2/20s', sent: hero.kg, date: hero.date, back: hero.inDate, days: hero.days, gross: hero.gross, cone: hero.cone, bag: hero.bag, net: hero.net, loss: hero.loss, rate: 248, jw: 14 },
      { code: 'T-NOV26-07', from: 'Y-NOV26-08', party: 'Om Sai Doubling', count: '2/16s', sent: 2400, date: '9 Nov 2026', back: '18 Nov 2026', days: 9, gross: 2474, cone: 78, bag: 24, net: 2372, loss: 28, rate: 284, jw: 14.5 },
      { code: 'T-NOV26-05', from: 'Y-NOV26-06', party: 'Balaji Twisters', count: '2/20s', sent: 3000, date: '5 Nov 2026', back: '12 Nov 2026', days: 7, gross: 3101, cone: 97, bag: 30, net: 2974, loss: 26, rate: 247, jw: 14 },
    ];
    const decBack = back.slice(0, 3);
    const decLoss = decBack.reduce((s, r) => s + r.loss, 0), decSent = decBack.reduce((s, r) => s + r.sent, 0);
    const decLossRs = decBack.reduce((s, r) => s + r.loss * r.rate, 0), decNet = decBack.reduce((s, r) => s + r.net, 0);
    const charges = decBack.reduce((s, r) => s + r.net * r.jw, 0);

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'At TFO now', value: TB.n(balKg), unit: 'kg', sub: '3 lots · 2 parties · 1 late', tone: 'warn' })}
      ${TB.kpi({ label: 'Came back this month', value: TB.n(decNet), unit: 'kg net', sub: '3 lots · 2/16s, 2/20s, 2/30s', tone: 'ok' })}
      ${TB.kpi({ label: 'Weight loss this month', value: TB.pct((decLoss / decSent) * 100, 2), sub: `${TB.n(decLoss)} kg · ${TB.inr(decLossRs)} · 1 lot over its limit`, tone: 'ok' })}
      ${TB.kpi({ label: 'TFO charges due', value: '₹' + (charges / 1e5).toFixed(2), unit: 'L', sub: 'on net weight back in December', tone: 'brand' })}
    </div>`;

    /* ---------- tab 1: at TFO now (notebook "Jobwork TFO dashboard") ---------- */
    const party = (name) => {
      const rows = atTfo.filter((r) => r.party === name);
      const o = rows.reduce((s, r) => s + r.kg, 0), i = rows.reduce((s, r) => s + r.inKg, 0), l = rows.reduce((s, r) => s + r.loss, 0);
      const late = rows.filter((r) => r.days > r.usual).length;
      return TB.card({ title: name, sub: `${rows.length} open ${rows.length > 1 ? 'lots' : 'lot'} · due date agreed when sent`, right: late ? TB.pill(late + ' late', 'bad') : TB.pill('On time', 'ok'),
        body: `<div class="tf-party"><div><span>Sent out</span><b>${TB.n(o)}</b> kg</div><div><span>Back (net)</span><b>${TB.n(i)}</b> kg</div><div><span>Weight loss</span><b>${TB.n(l)}</b> kg</div><div><span>Still there</span><b style="color:var(--st-tfo-fg)">${TB.n(o - i - l)}</b> kg</div></div>` });
    };
    const eq = TB.card({ title: 'Jobwork balance rule from the notebook', sub: 'Outward − inward = balance. Weight loss is booked when a lot or part of it comes back.',
      body: `<div class="tf-eq"><div class="bx"><span>Outward, open lots</span><b>${TB.n(outKg)}</b> kg</div><span class="op">−</span><div class="bx"><span>Inward, net</span><b>${TB.n(inKg)}</b> kg</div><span class="op">−</span><div class="bx"><span>Weight loss booked</span><b>${TB.n(lossKg)}</b> kg</div><span class="op">=</span><div class="bx res"><span>Balance at TFO</span><b>${TB.n(balKg)}</b> kg</div></div>` });
    const nowTable = TB.card({ title: 'Yarn at TFO now', sub: 'One line per delivery that is not fully back', flush: true,
      body: tbl({ cols: [
        { k: 'code', t: 'Code', nb: 'A', f: (v, r) => TB.tag(v) + J.coTag(r) },
        { k: 'sr', t: 'Sr.', nb: 1, num: true, f: (v, r) => `${v}<span class="sub">${r.dc}</span>` },
        { k: 'party', t: 'TFO name', nb: 2, nowrap: true },
        { k: 'count', t: 'Count', nb: 3, nowrap: true },
        { k: 'color', t: 'Colour', nb: 4 },
        { k: 'mill', t: 'Mill name', nb: 5 },
        { k: 'bags', t: 'Bags', nb: 6, num: true },
        { k: 'kg', t: 'Kgs', nb: 7, num: true, f: (v) => `<b>${TB.n(v)}</b>` },
        { k: 'date', t: 'Out since', add: true, f: (v, r) => TB.meter(Math.min(100, (r.days / (r.usual * 1.5)) * 100), { tone: r.days > r.usual ? 'bad' : r.days > r.usual * 0.7 ? 'warn' : 'ok', label: r.days + ' d', mark: (1 / 1.5) * 100 }) + `<span class="sub">sent ${v} · due ${r.exp}</span>` },
        { k: 'inKg', t: 'Back', num: true, f: (v, r) => (v ? `${TB.n(v)}<span class="sub">+ ${r.loss} kg loss</span>` : '<span class="muted">-</span>') },
        { k: 'bal', t: 'Balance', num: true, f: (v, r) => `<b style="color:var(--st-tfo-fg)">${TB.n(r.kg - r.inKg - r.loss)}</b>` },
      ], rows: atTfo, foot: { code: 'Total', bags: TB.n(atTfo.reduce((s, r) => s + r.bags, 0)), kg: TB.n(outKg), inKg: TB.n(inKg), bal: TB.n(balKg) + ' kg' } }) });
    const nowHtml = `<div class="stack">
      <div class="grid g2">${party('Balaji Twisters')}${party('Om Sai Doubling')}</div>
      ${eq}
      ${nowTable}
      ${TB.note(`${TB.tag('T-DEC26-03')} is 8 days past its due date and the part that came back lost 1.8%, above its limit (${J.lim(rule3)}). The bar mark in "Out since" is the party's usual return time.`)}
    </div>`;

    /* ---------- tab 2: send yarn out (notebook "TFO outward") ---------- */
    const newRule = J.rule({ proc: 'tfo', party: 'Balaji Twisters', mat: '20s cotton', fresh: true });
    const sendForm = TB.card({ title: 'New TFO delivery', sub: 'Delivery challan DC-345 prints on save', cls: 'tf-send', right: TB.pill('Draft · not saved', 'warn'),
      body: TB.form([
        'Delivery',
        { l: 'Source yarn lot', id: 'tf-src', v: `Y-NOV26-18 · 20s carded · ${TB.n((PU.lots({ all: true }).find((l) => l.code === 'Y-NOV26-18') || { bal: 0 }).bal)} kg`, auto: true, add: true, span: 2, hint: 'Pick it in the list of lots. Oldest 20s carded lot first' },
        { l: 'Sr. no. of delivery no.', v: 'DC-345', nb: 1, auto: true },
        { l: 'Date', v: '26 Dec 2026', nb: 2, req: true },
        { l: 'Name', id: 'tf-to', type: 'select', v: 'Balaji Twisters', opts: ['Om Sai Doubling'], nb: 3, req: true },
        { l: 'Count', id: 'tf-count', v: '20s carded → 2/20s', nb: 4 },
        { l: 'Description', v: 'Two-ply doubling and twisting for pile warp, on paper cones', nb: 5, span: 2 },
        'Yarn',
        { l: 'Colour', v: 'Grey', nb: 6, auto: true },
        { l: 'Mill', id: 'tf-mill', v: 'Sri Lakshmi Spinners', nb: 7, auto: true },
        { l: 'Bags', id: 'tf-bags', v: '80', unit: 'bags', nb: 8, auto: true, hint: 'From the bag lines below' },
        { l: 'Kgs and total', id: 'tf-kgs', v: '3,997', unit: 'kg', nb: 9, auto: true, hint: 'From the bag lines below' },
        { l: 'TPI', v: '14', unit: 'twists per inch', nb: 10, req: true },
        { l: 'Through', type: 'select', v: 'Own tempo · MH 13 AB 6045', opts: ['Shivneri Roadlines', 'Bhima Cargo'], nb: 12 },
        { l: 'Code generate', v: 'T-DEC26-06', nb: 13, auto: true, hint: 'On the challan and every bag' },
        { l: 'E-way bill no.', v: '3215 8840 1172', add: true },
        'BAGLINES',
        'Charges and return',
        { l: 'Jobwork rate', id: 'tf-jr', v: '14.00', unit: '₹ per kg', add: true },
        { l: 'Expected charge', id: 'tf-chg', v: '', unit: '₹', add: true, auto: true, hint: 'On the kg expected back' },
        { l: 'Expected return date', v: '2 Jan 2027', add: true, hint: 'Balaji usually takes 7 days' },
        { l: 'Loss limit', id: 'tf-lim', v: String(newRule.limit), unit: '%', add: true, auto: true, hint: `<span id="tf-limr">Rule: ${newRule.rule}</span>` },
        { l: 'Remarks', type: 'area', v: '14 TPI as last time. Return on paper cones in the same bags.', add: true, span: 4 },
      ]).replace('<div class="form-sec">BAGLINES</div>', `<div id="tf-lines" style="display:contents">${this._lines('Y-NOV26-18')}</div>`) + `<p class="sm badc b" id="tf-msg" style="margin-top:10px"></p><div class="row" style="margin-top:14px;justify-content:flex-end">${TB.btn('Save as draft')}${TB.btn('Save and print challan', 'primary')}</div>` });
    /* the balance is the balance of the yarn lot, as on Yarn stock */
    const lotBal = (c) => (PU.lots({ all: true }).find((l) => l.code === c && l.co === 'c1') || { bal: 0 }).bal;
    const pickLots = [
      { on: true, code: 'Y-NOV26-18', count: '20s carded', mill: 'Sri Lakshmi Spinners', age: 28 },
      { code: 'Y-NOV26-16', count: '30s combed', mill: 'Godavari Cotspin', age: 32 },
      { code: 'Y-DEC26-02', count: '16s combed', mill: 'Godavari Cotspin', age: 20 },
      { code: 'Y-DEC26-03', count: '20s carded', mill: 'Sri Lakshmi Spinners', age: 14 },
      { code: 'Y-DEC26-05', count: '20s carded', mill: 'Godavari Cotspin', age: 5 },
      { code: 'Y-DEC26-01', count: '2/40s dyed maroon', mill: 'Krishna Valley Yarns', age: 24 },
    ].map((l) => Object.assign(l, { kg: lotBal(l.code) }));
    this._lots = pickLots;
    const picker = TB.card({ title: 'Pick the yarn lot', sub: 'Lots with stock. A lot on hold cannot be issued', flush: true, cls: 'tf-pick',
      body: TB.table({ dense: true, cols: [
        { k: 'on', t: '', f: (v, r) => `<input type="radio" name="tf-src" value="${r.code}" aria-label="Pick ${r.code}"${v ? ' checked' : ''}${PU.onHold(r.code) ? ' disabled' : ''}>` },
        { k: 'code', t: 'Lot', f: (v, r) => TB.tag(v) + `<span class="sub">${r.count} · ${r.mill}</span>${PU.onHold(r.code) ? `${TB.pill('On hold', 'bad')} ${PU.link(PU.onHold(r.code).id)}` : ''}` },
        { k: 'bg', t: 'Bags', nowrap: true, f: (v, r) => `<span class="sm">${PU.bagText(r.code)}</span>` },
        { k: 'kg', t: 'In store', num: true, f: (v) => TB.n(v) + ' kg' },
        { k: 'age', t: 'Age', num: true, f: (v) => v + ' d' },
      ], rows: pickLots }).replace(/<tr>(<td class=""><input type="radio"[^>]* checked>)/, '<tr class="on">$1') });
    const onSave = TB.card({ title: 'When you save', body: `<ol class="tf-steps">
        <li>Code ${TB.tag('T-DEC26-06')} is made and printed on challan DC-345 and on every bag, <b id="tf-s1">80</b> in all.</li>
        <li id="tf-s2"></li>
        <li id="tf-s3"></li>
        <li>If the yarn is not back by 2 Jan 2027, it shows as late here and on Jobwork balance.</li>
      </ol>` });
    const C = TB.calc, tS = TB.STANDARDS.tfo, ne2 = C.pliedCount(20, 2), mMin = C.tfoSpeed(tS.rpm, tS.tpi);
    const expect = TB.card({ title: 'What should come back', sub: 'Worked out from the bags on this delivery',
      body: `<div class="grid g2" style="gap:10px"><div><div class="sm muted">Expected nett</div><div class="cl-big"><span id="tf-e1"></span><small>kg</small></div></div><div><div class="sm muted">Lowest within limit</div><div class="cl-big"><span id="tf-e2"></span><small>kg</small></div></div></div>
        <div id="tf-e3"></div>
        ${C.how([[5, `${TB.n(tS.rpm)} RPM at ${tS.tpi} TPI, 20s yarn = ${TB.n(mMin, 1)} m/min, and ${TB.n(C.tfoKgHour(mMin, tS.eff, ne2), 3)} kg an hour per spindle at ${tS.eff}%`]], 'Use this to check a return date. Check it against the twister\'s machine data first.')}` });
    /* how long the 2/20s lasts at the pace of the looms. Pace from the stock rules, ready yarn as on Yarn stock: T-DEC26-01 and T-NOV26-12 */
    const y20 = TB.stock.build().mats.find((m) => m.id === 'y20'), ready = 2340 + 1192, useNote = TB.note(`The looms use about ${TB.n(Math.round(y20.use))} kg of 2/20s a day. Ready are ${TB.n(ready)} kg, and ${TB.n(t4.kg)} kg come back from Balaji on 28 Dec. That is enough for ${Math.floor((ready + t4.kg) / y20.use)} days, and a new lot takes 7 to 8 days. So the next lot should go now.`);
    const sendHtml = `<div class="stack"><div class="grid s21">${sendForm}<div class="stack">${picker}${expect}${onSave}</div></div>
      ${useNote}${TB.note('The notebook page goes from item 10 (TPI) to item 12 (through). There is no item 11, so the numbers are kept as written. TPI means twists per inch.')}</div>`;

    /* ---------- tab 3: receive yarn back (notebook "TFO inward"), example = hero lot ---------- */
    const lossPct = (hero.loss / hero.kg) * 100;
    /* formula 3 against the scale: expected nett with the standard loss */
    const tfExp = (this._exp = (s, net) => { const c = TB.calc, e = c.weightBack(s, c.std('tfo')); return `<div class="rule" style="margin-bottom:4px">Expected back with the standard ${c.std('tfo')}% loss</div>${c.chip(e, net, 'kg', heroRule.limit - heroRule.std, { side: 'low' })}${c.line(3, `${TB.n(s)} × (1 − ${c.std('tfo')}%) = ${TB.n(e)} kg`)}`; });
    const recvForm = TB.card({ title: 'Receive yarn back', sub: `Example: ${TB.tag(hero.code)} as it was entered on 21 Nov 2026`, right: TB.pill('Within loss limit', 'ok'),
      body: TB.form([
        'Which lot',
        { l: 'Code', type: 'select', v: 'T-NOV26-09 · Balaji Twisters · 3,000 kg', opts: ['T-DEC26-03 · Om Sai Doubling · 600 kg left', 'T-DEC26-04 · Balaji Twisters · 3,000 kg', 'T-DEC26-05 · Om Sai Doubling · 2,820 kg'], nb: 'A', span: 2, hint: 'Scan the challan or a bag tag. Items 1 to 12 fill in.' },
        { l: 'Received on', v: '21 Nov 2026 · 11:40', add: true },
        { l: 'Part receipt', type: 'check', v: false, text: 'More of this lot will come later', add: true },
        'Filled in from the code (same as outward)',
        { l: 'Sr. no. of delivery no.', v: hero.dc, nb: 1, auto: true },
        { l: 'Date', v: hero.date, nb: 2, auto: true },
        { l: 'Name', v: hero.party, nb: 3, auto: true },
        { l: 'Count', v: '20s carded → 2/20s', nb: 4, auto: true },
        { l: 'Description', v: 'Two-ply doubling and twisting for pile warp', nb: 5, auto: true, span: 2 },
        { l: 'Colour', v: hero.color, nb: 6, auto: true },
        { l: 'Mill', v: hero.mill, nb: 7, auto: true },
        { l: 'Bags', v: String(hero.bags), unit: 'bags', nb: 8, auto: true },
        { l: 'Kgs and total', v: TB.n(hero.kg), unit: 'kg', nb: 9, auto: true },
        { l: 'TPI', v: String(hero.tpi), nb: 10, auto: true },
        { l: 'Through', v: hero.through, nb: 12, auto: true },
        'Weighing on our scale',
        { l: 'Gross weight', id: 'tf-gross', v: TB.n(hero.gross), unit: 'kg', nb: 13, req: true },
        { l: 'Paper cone weight', id: 'tf-cone', v: String(hero.cone), unit: 'kg', nb: '14.1', req: true, hint: '6,000 cones × 16 g' },
        { l: 'Empty bag weight', id: 'tf-bag', v: String(hero.bag), unit: 'kg', nb: '14.2', req: true, hint: '60 bags × 0.5 kg' },
        { l: 'Tare weight', id: 'tf-tare', v: String(hero.cone + hero.bag), unit: 'kg', nb: 14, auto: true, hint: 'Cones + bags' },
        { l: 'Nett weight', id: 'tf-net', v: TB.n(hero.net), unit: 'kg', nb: 15, auto: true, hint: 'Gross − tare' },
        { l: 'Weight loss', id: 'tf-loss', v: `${hero.loss} · ${TB.pct(lossPct)}`, unit: 'kg', nb: 16, auto: true, hint: 'Sent − nett' },
        { l: 'Weight loss in rupees', id: 'tf-lossr', v: TB.n(hero.loss * 248), unit: '₹', nb: 17, auto: true, hint: 'At ₹248 per kg, the rate of Y-NOV26-14' },
        { l: 'Jobwork charge', v: '41,706', unit: '₹', add: true, auto: true, hint: '2,979 kg × ₹14.00' },
        { l: 'E-way bill no.', v: '3215 8822 0418', add: true },
        { l: 'Bags received', v: '60', unit: 'bags', add: true },
        { l: 'Receiver', type: 'select', v: 'Balu Shinde', opts: ['Anil Dasari'], add: true },
        { l: 'Remarks', v: 'All 60 bags back. Cones firm, no wet bags.', add: true },
      ]) + `<div class="row" style="margin-top:14px;justify-content:flex-end">${TB.btn('Save and print bag tags', 'primary')}</div>` });
    const sums = TB.card({ title: 'The sums, in plain sight', sub: 'They change as you type the weights',
      body: `<div class="tf-sum">
          <div><div class="rule">Nett = gross − paper cones − empty bags</div><div class="calc"><span id="tf-c1">${TB.n(hero.gross)} − ${hero.cone} − ${hero.bag}</span> = <b id="tf-c1r">${TB.n(hero.net)} kg</b></div></div>
          <div><div class="rule">Loss = sent − nett</div><div class="calc" id="tf-c2w"><span>${TB.n(hero.kg)} − <span id="tf-c2n">${TB.n(hero.net)}</span></span> = <b id="tf-c2r">${hero.loss} kg · ${TB.pct(lossPct)}</b></div></div>
          <div><div class="rule">Loss in rupees = loss kg × yarn rate</div><div class="calc"><span id="tf-c3">${hero.loss} × ₹248</span> = <b id="tf-c3r">${TB.inr(hero.loss * 248)}</b></div></div>
          <div><div class="rule" style="margin-bottom:4px">Loss against the ${heroRule.limit}% limit (bar mark). Rule: ${heroRule.rule}</div><div id="tf-meter">${TB.meter((lossPct / 3) * 100, { tone: 'ok', mark: (heroRule.limit / 3) * 100, label: TB.pct(lossPct) })}</div></div>
          <div id="tf-exp">${tfExp(hero.kg, hero.net)}</div>
        </div>` });
    const partCard = TB.card({ title: 'Part receipts', sub: `How ${TB.tag('T-DEC26-03')} looks after one part came back`,
      body: TB.stack100([{ t: 'Back, nett 1,178 kg', v: 1178, c: '#7a5fd0' }, { t: 'Loss 22 kg', v: 22, c: '#c2362c' }, { t: 'Still at Om Sai Doubling 600 kg', v: 600, c: 'var(--st-sale-bg)' }])
        + `<div style="margin-top:8px">${TB.legend([{ c: '#7a5fd0', t: 'Back 1,178 kg' }, { c: '#c2362c', t: 'Loss 22 kg (1.8%)' }, { c: 'var(--line-strong)', t: 'Still there 600 kg' }])}</div>
        <div class="li bad" style="padding:10px 0 0;border:0"><span class="bar"></span><div><div class="t">Loss above the ${rule3.limit}% limit</div><div class="d">22 kg on 1,200 kg settled, worth ${TB.inr(22 * 286)}. Rule: ${rule3.rule}. 4 kg is claimed in ${PU.link('RC-DEC26-05')}, ${TB.inr(1144)} under claim, inside the balance.</div></div></div>${J.acceptBox('T-DEC26-03', 1)}` });
    /* receiving check, balance and flags: shared with Jobwork control (assets/jobwork.js) */
    const jkCheck = J ? J.checkForm('tfo', hero.code, { noWeigh: true, title: 'Receiving check at the gate' }) : '';
    const jkFlags = J ? TB.card({ title: 'Flags on TFO lots', sub: 'Raised by the rules when a lot comes back', right: TB.btn('Open Jobwork control', 'sm', '#/jw-control'), flush: true, body: J.flagList(J.openFlags().filter((f) => f.proc === 'tfo').concat(J.flags('T-DEC26-03').filter((f) => f.st !== 'open'))) }) : '';
    const recvHtml = `<div class="stack"><div class="grid s21">${recvForm}<div class="stack">${sums}${partCard}</div></div>${jkCheck}${jkFlags}
      ${TB.note('Tare is weighed, not guessed: count the cones and bags, or weigh 10 empty cones once and multiply. The loss limit can differ by party and count. Change it on <a href="#/jw-control?tab=limits">Limits and rules</a>.')}</div>`;

    /* ---------- tab 4: came back (register) ---------- */
    const backTable = TB.card({ title: 'Lots that came back', sub: 'November and December · newest first', flush: true,
      body: TB.table({ cols: [
        { k: 'code', t: 'Code', f: (v, r) => TB.tag(v) + J.coTag(r) + `<span class="sub">from ${r.from}</span>` },
        { k: 'party', t: 'TFO name', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.count}</span>` },
        { k: 'sent', t: 'Sent', num: true, nowrap: true, f: (v, r) => `${TB.n(v)} kg<span class="sub">${r.sentNote || r.date}</span>` },
        { k: 'back', t: 'Back on', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.days} days${r.part ? ' · part' : ''}</span>` },
        { k: 'gross', t: 'Gross − cones − bags', num: true, nowrap: true, f: (v, r) => `<span class="mono">${TB.n(v)} − ${r.cone} − ${r.bag}</span>` },
        { k: 'net', t: 'Nett', num: true, f: (v) => `<b>${TB.n(v)}</b>` },
        { k: 'loss', t: 'Loss', num: true, f: (v) => v + ' kg' },
        { k: 'pct', t: 'Loss %', nowrap: true, f: (v, r) => { const p = (r.loss / r.sent) * 100, q = lr(r.code); return TB.pill(TB.pct(p, 2), p > q.limit ? 'bad' : p > q.limit * 0.8 ? 'warn' : 'ok') + `<span class="sub">limit ${q.limit}%, ${q.rule}</span>`; } },
        { k: 'rs', t: 'Loss ₹', num: true, f: (v, r) => TB.inr(r.loss * r.rate) + `<span class="sub">at ₹${r.rate}</span>${J.lot(r.code).claim ? `<span class="sub">claim ${PU.link(J.lot(r.code).claim)}</span>` : ''}` },
        { k: 'jw', t: 'Charge', num: true, f: (v, r) => TB.inr(r.net * v) + `<span class="sub">₹${v.toFixed(2)} per kg</span>` },
      ], rows: back }) });
    const lossChart = TB.card({ title: 'Weight loss by lot', sub: `Loss % by lot. The line is the default limit of ${J.limit('tfo')}%, 30s cotton has ${lr('T-DEC26-02').limit}%`,
      body: TB.bar({ labels: back.slice().reverse().map((r) => r.code.replace('T-', '')), series: [{ name: 'Loss %', data: back.slice().reverse().map((r) => Math.round((r.loss / r.sent) * 10000) / 100), colors: back.slice().reverse().map((r) => ((r.loss / r.sent) * 100 > lr(r.code).limit ? '#c2362c' : '#7a5fd0')) }], target: J.limit('tfo'), targetLabel: ' ', max: 2, unit: '%', h: 220, w: 760, label: 'Weight loss per TFO lot' })
        + `<div style="margin-top:6px">${TB.legend([{ c: '#7a5fd0', t: 'Within limit' }, { c: '#c2362c', t: 'Above limit' }, { c: '#1b2140', t: 'Dashed line: default limit' }])}</div>` });
    const byParty = TB.card({ title: 'Average by party', sub: 'Last 60 days',
      body: TB.hbars([
        { t: 'Balaji Twisters', v: 0.81, c: '#7a5fd0', sub: '4 lots · 7.5 days back' },
        { t: 'Om Sai Doubling', v: 1.35, c: '#e07b2e', sub: '3 lots · 11 days back' },
      ], { fmt: (v) => TB.pct(v, 2), max: 2 }) + `<p class="sm muted" style="margin-top:10px">Om Sai Doubling loses more and takes longer. Its 2/30s lot ${TB.tag('T-DEC26-02')} is within limit; ${TB.tag('T-DEC26-03')} is not.</p>` });
    const backHtml = `<div class="stack">${backTable}<div class="grid s21">${lossChart}${byParty}</div></div>`;

    const tabs = TB.tabs([
      { k: 'now', t: 'At TFO now', cnt: 3, html: nowHtml },
      { k: 'send', t: 'Send yarn out', html: sendHtml },
      { k: 'recv', t: 'Receive yarn back', html: recvHtml },
      { k: 'back', t: 'Came back', cnt: back.length, html: backHtml },
    ], ['now', 'send', 'recv', 'back'].includes(params.tab) ? params.tab : 'now');
    return PU.mask(css + `<div class="stack">${kpis}${tabs}</div>`);
  },
  /* bag lines for one lot: up to 80 bags of its main size, and its light bags, so bags of different kg sit on one challan */
  _lines(code) {
    const b = TB.purchase.BAGS[code] || [[10, 50]], l = b.filter((x) => x[2] !== 'opened'), light = l.slice(1).slice(0, 2);
    return TB.purchase.bagEditor('tfo', 'Bags going out, line by line', [[Math.min(l[0][0], 80 - light.length), l[0][1], 24, 1.2]].concat(light.map((x) => [x[0], x[1], 24, 1.2]))).replace('Bill kg a bag', 'Lot kg a bag').replace('Against bill', 'Against the lot');
  },
  /* small on-screen sums on the receive form */
  mount(el) {
    if (!el.querySelector('[id^="f-tf-to-"]')) return; // empty state: this company sends no yarn out
    this._send(el);
    const q = (p) => el.querySelector(`[id^="f-${p}-"]`);
    const g = q('tf-gross'), c = q('tf-cone'), b = q('tf-bag');
    if (!g) return;
    const num = (i) => Number(String(i.value).replace(/[^0-9.]/g, '')) || 0;
    const set = (id, t) => { const n = el.querySelector('#' + id); if (n) n.textContent = t; };
    const SENT = 3000, RATE = 248, LIM = TB.jw.lotRule(TB.jw.lot('T-NOV26-09')).limit, mk = TB.purchase.mask, money = TB.purchase.money();
    const jk = TB.jw && el.querySelector('[data-jk-form]');
    if (jk) TB.jw.mount(el);
    const ex = this._exp;
    const upd = () => {
      const tare = num(c) + num(b), net = num(g) - tare, loss = SENT - net, p = (loss / SENT) * 100;
      q('tf-tare').value = TB.n(tare); q('tf-net').value = TB.n(net); q('tf-loss').value = `${TB.n(loss)} · ${TB.pct(p)}`; if (money) q('tf-lossr').value = TB.n(loss * RATE);
      set('tf-c1', `${TB.n(num(g))} − ${TB.n(num(c))} − ${TB.n(num(b))}`); set('tf-c1r', TB.n(net) + ' kg');
      set('tf-c2n', TB.n(net)); set('tf-c2r', `${TB.n(loss)} kg · ${TB.pct(p)}`);
      set('tf-c3', mk(`${TB.n(loss)} × ₹${RATE}`)); set('tf-c3r', mk(TB.inr(loss * RATE)));
      const m = el.querySelector('#tf-meter'); if (m) m.innerHTML = TB.meter(Math.max(0, (p / 3) * 100), { tone: p > LIM ? 'bad' : 'ok', mark: (LIM / 3) * 100, label: TB.pct(p) });
      const x = el.querySelector('#tf-exp'); if (x) x.innerHTML = ex(SENT, net);
      if (jk) TB.jw.refresh(jk, net);
      const w = el.querySelector('#tf-c2w'); if (w) w.classList.toggle('bad', p > LIM);
    };
    [g, c, b].forEach((i) => i.addEventListener('input', upd));
  },
  /* send form: bag lines, lot and party decide kg, limit, charge and what is expected back */
  _send(el) {
    const P = TB.purchase, J = TB.jw, C = TB.calc, q = (p) => el.querySelector(`[id^="f-${p}-"]`), put = (id, h) => { const n = el.querySelector('#' + id); if (n) n.innerHTML = h; };
    let cur = this._lots.find((x) => x.on);
    const upd = (t) => {
      const T = t || P.bagTotals(el.querySelector('[data-bags="tfo"]')), kg = Math.round(T.n * 10) / 10, to = q('tf-to').value, ne = parseInt(cur.count, 10), r = J.rule({ proc: 'tfo', party: to, mat: ne + 's cotton', fresh: true }), exp = C.weightBack(kg, r.std);
      q('tf-bags').value = TB.n(T.b); q('tf-kgs').value = J.nk(kg); q('tf-lim').value = r.limit; put('tf-limr', 'Rule: ' + r.rule);
      if (P.money()) q('tf-chg').value = TB.n(exp * P.num(q('tf-jr').value));
      put('tf-e1', TB.n(exp)); put('tf-e2', TB.n(C.weightBack(kg, r.limit))); put('tf-e3', C.line(3, `${J.nk(kg)} × (1 − ${r.std}%), limit ${r.limit}%`) + C.line(2, `${ne}s ÷ 2 plies = ${J.nk(C.pliedCount(ne, 2))}s, written 2/${ne}s`));
      put('tf-s1', TB.n(T.b)); put('tf-s2', `${TB.tag(cur.code)} goes down from ${TB.n(cur.kg)} kg to <b>${J.nk(cur.kg - kg)} kg</b>.`);
      const bal = J.OPEN.filter((o) => o.party === to).reduce((s, o) => s + o.left, 0); put('tf-s3', `The balance at ${to} goes up from ${TB.n(bal)} kg to <b>${J.nk(bal + kg)} kg</b>.`);
      const stop = J.PARTY[to].stop, over = kg > cur.kg + 0.05 ? `The lot has only ${TB.n(cur.kg)} kg.` : ''; put('tf-msg', [over, stop ? `${to}: ${stop[0].toLowerCase() + stop.slice(1)}.` : ''].filter(Boolean).join(' '));
      el.querySelectorAll('.tf-send .btn.primary').forEach((b) => { b.disabled = !!(over || stop); });
    };
    P.mount(el, { onBags: (t) => t.tfo && upd(t.tfo) });
    [q('tf-to'), q('tf-jr')].forEach((i) => i.addEventListener('input', () => upd()));
    el.querySelectorAll('input[name="tf-src"]').forEach((i) => i.addEventListener('change', () => {
      if (P.onHold(i.value)) return;
      cur = this._lots.find((x) => x.code === i.value); const ne = parseInt(cur.count, 10);
      el.querySelectorAll('.tf-pick tr').forEach((r) => r.classList.toggle('on', r.contains(i)));
      q('tf-src').value = `${cur.code} · ${cur.count} · ${TB.n(cur.kg)} kg`; q('tf-count').value = `${cur.count} → 2/${ne}s`; q('tf-mill').value = cur.mill;
      put('tf-lines', this._lines(cur.code)); el.querySelectorAll('[data-bags] tbody tr:not(.ea)').forEach((tr) => { tr.dataset.per = 1.2; }); upd();
    }));
  },
});
