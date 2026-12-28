/* Dyeing sent out: grey rolls sent to outside dye houses, received back with shortage and shade check. */
TB.screen({
  id: 'jw-dye',
  title: 'Dyeing sent out',
  sub: 'Grey rolls sent to Rangoli Dye House and Indigo Process Works · count the pieces back, check the shade · 26 Dec 2026',
  actions: () => (!TB.jw.sees() ? '' : TB.btn('Print dyeing register') + TB.btn('Send rolls out', 'primary')),
  render({ db, params }) {
    const none = TB.jw.gate(`No rolls of ${TB.coName ? TB.coName(TB.co()) : 'this company'} are at an outside dyer`, 'Yemul Industries sends the rolls for dyeing. Pick it, or All companies, in the top bar.'); if (none) return none;
    const J = TB.jw, PU = TB.purchase, ruleOf = (r) => J.rule({ proc: 'dye', party: r.party, item: r.color, on: r.date }), heroRule = J.lotRule(J.lot('D-NOV26-019')), claimOf = (code) => { const l = J.lot(code); return l && l.claim ? l.claim : ''; };
    const css = `<style>
      .dy-sw { display: inline-block; width: 12px; height: 12px; border-radius: 3px; border: 1px solid var(--line-strong); vertical-align: -2px; margin-right: 6px; }
      .dy-pick tr.off td { color: var(--muted); background: var(--surface-2); }
      .dy-pick input { width: 16px; height: 16px; accent-color: var(--brand); }
      .dy-cmp { display: grid; grid-template-columns: 1fr max-content 1fr; gap: 6px 12px; align-items: center; }
      .dy-cmp .bx { background: var(--paper); border-radius: 8px; padding: 8px 12px; }
      .dy-cmp .bx span { display: block; font-size: 11.5px; color: var(--muted); }
      .dy-cmp .bx b { font-size: 18px; color: var(--head); font-variant-numeric: tabular-nums; }
      .dy-cmp .bx.bad { background: var(--bad-soft); } .dy-cmp .bx.bad b { color: var(--bad); }
      .dy-cmp .ar { color: var(--muted); font-weight: 700; }
      .dy-shade { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .dy-shade div { border-radius: 8px; height: 74px; position: relative; overflow: hidden; background: #1f2a5a; }
      .dy-shade div::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 2px, transparent 2px 4px), repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 2px, transparent 2px 5px); }
      .dy-shade div.lab { background: #212c5e; }
      @media screen { html[data-theme="dark"] .dy-shade div { box-shadow: 0 0 0 1px var(--line-strong); } }
      .dy-shade span { position: absolute; left: 8px; bottom: 6px; z-index: 1; color: #fff; font-size: 11.5px; font-weight: 600; }
      .dy-tot { display: flex; gap: 18px; flex-wrap: wrap; padding: 10px 16px; border-top: 1px solid var(--line); background: var(--surface-2); font-size: 13px; }
      .dy-tot b { font-variant-numeric: tabular-nums; }
    </style>`;
    const SW = { Navy: '#1f2a5a', 'Sky blue': '#8cc4ea', 'White (bleach)': '#f6f6f2', 'Bottle green': '#1e5b3a' };
    const sw = (c) => `<span class="dy-sw" style="background:${SW[c] || 'var(--line-strong)'}"></span>${c}`;
    const usual = { 'Rangoli Dye House': 7, 'Indigo Process Works': 8 };

    /* register: four lots from DB plus six more of the same two parties */
    const extra = [
      { code: 'D-DEC26-029', memo: 'DM-232', date: '24 Dec 2026', party: 'Rangoli Dye House', quality: '450 GSM plain dobby', desc: 'Bath towel 30 × 60 grey rolls', kg: 2726, pcs: 5242, color: 'Navy', transport: 'Own tempo', status: 'out', days: 2 },
      { code: 'D-DEC26-028', memo: 'DM-230', date: '23 Dec 2026', party: 'Indigo Process Works', quality: '400 GSM plain dobby', desc: 'Bath towel 27 × 54 grey rolls', kg: 2150, pcs: 5730, color: 'White (bleach)', transport: 'Shivneri Roadlines', status: 'out', days: 3 },
      { code: 'D-DEC26-026', memo: 'DM-227', date: '21 Dec 2026', party: 'Rangoli Dye House', quality: '450 GSM plain dobby', desc: 'Bath towel 30 × 60 grey rolls', kg: 2600, pcs: 5000, color: 'White (bleach)', transport: 'Own tempo', status: 'out', days: 5 },
      { code: 'D-DEC26-025', memo: 'DM-226', date: '19 Dec 2026', party: 'Indigo Process Works', quality: '450 GSM dobby border', desc: 'Hand towel 16 × 24 grey rolls', kg: 1344, pcs: 12000, color: 'White (bleach)', transport: 'Shivneri Roadlines', status: 'out', days: 7 },
    ];
    const old = [
      { code: 'D-NOV26-022', memo: 'DM-207', date: '30 Nov 2026', party: 'Indigo Process Works', quality: '400 GSM plain dobby', desc: 'Bath towel 27 × 54 grey rolls', kg: 600, pcs: 1600, color: 'White (bleach)', transport: 'Shivneri Roadlines', status: 'in', days: 8, inDate: '8 Dec 2026', inKg: 588.4, inPcs: 1598 },
      { code: 'D-NOV26-015', memo: 'DM-199', date: '26 Nov 2026', party: 'Rangoli Dye House', quality: '450 GSM plain dobby', desc: 'Bath towel 30 × 60 grey rolls', kg: 520, pcs: 1000, color: 'Navy', transport: 'Own tempo', status: 'in', days: 6, inDate: '2 Dec 2026', inKg: 511, inPcs: 1000 },
    ];
    const D = {}; db.dyeLots.forEach((d) => { D[d.code] = d; });
    const reg = extra.slice(0, 2).concat([D['D-DEC26-027']], extra.slice(2), J.DYED.filter((d) => d.code).map((d) => Object.assign({ status: 'in', date: d.sentOn, inDate: d.backOn, desc: d.item }, d)), [D['D-DEC26-024'], D['D-NOV26-019'], D['D-NOV26-011']], old)
      .sort((a, b) => { const k = (c) => (c.includes('DEC') ? 'b' : 'a') + c.slice(-3); return k(b.code).localeCompare(k(a.code)); }).map((d) => Object.assign({ inKg: 0, inPcs: 0 }, d));
    const out = reg.filter((d) => d.status !== 'in');
    const atKg = out.reduce((s, d) => s + d.kg - d.inKg, 0), atPcs = out.reduce((s, d) => s + d.pcs - d.inPcs, 0);
    const hero = D['D-NOV26-019'], C = TB.calc;

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'At dyers now', value: TB.n(atKg), unit: 'kg', sub: `${TB.n(atPcs)} pcs · ${out.length} lots · 2 parties · about 18 days of work`, tone: 'brand' })}
      ${TB.kpi({ label: 'Came back this month', value: TB.n(3861 + J.dyed().pcs), unit: 'pcs', sub: `${TB.n(Math.round(1596 + J.dyed().back))} kg · ${3 + J.dyed().lots} lots and 1 part lot`, tone: 'ok' })}
      ${TB.kpi({ label: 'Pieces short this month', value: '3', unit: 'pcs', sub: `Rangoli 1 (${PU.link('RC-DEC26-01')}), Indigo 2 (${PU.link('RC-DEC26-02')})`, tone: 'warn' })}
      ${TB.kpi({ label: 'Late lots', value: '2', sub: `${TB.tag('D-NOV26-011')} 31 days, ${TB.tag('D-DEC26-024')} 11 days`, tone: 'bad' })}
    </div>`;

    /* ---------- send rolls out (notebook "Jobwork fabric dyeing outward") ---------- */
    const rolls = db.rolls;
    const pick = [
      { on: true, code: rolls[0].code, loom: rolls[0].loom, date: rolls[0].date, q: `${rolls[0].size} · ${rolls[0].quality}`, kg: rolls[0].kg, pcs: rolls[0].pcs, weaver: rolls[0].weaver, dye: rolls[0].dye },
      { on: true, code: 'R-DEC26-382', loom: 27, date: '24 Dec 2026', q: '30 × 60 · 450 GSM plain dobby', kg: TB.acct.ROLL['R-DEC26-382'].kg, pcs: TB.acct.ROLL['R-DEC26-382'].pcs, weaver: 'Imran Shaikh', dye: true },
      { on: true, code: 'R-DEC26-383', loom: 28, date: '24 Dec 2026', q: '30 × 60 · 450 GSM plain dobby', kg: 95, pcs: 182, weaver: 'Imran Shaikh', dye: true },
      { on: true, code: 'R-DEC26-379', loom: 26, date: '24 Dec 2026', q: '30 × 60 · 450 GSM plain dobby', kg: 99, pcs: 190, weaver: 'Akash Waghmare', dye: true },
      { on: true, code: 'R-DEC26-374', loom: 30, date: '23 Dec 2026', q: '30 × 60 · 450 GSM plain dobby', kg: 96, pcs: 184, weaver: 'Tukaram Chavan', dye: true },
      { on: false, code: rolls[1].code, loom: rolls[1].loom, date: rolls[1].date, q: `${rolls[1].size} · ${rolls[1].quality}`, kg: rolls[1].kg, pcs: rolls[1].pcs, weaver: rolls[1].weaver, dye: rolls[1].dye, why: 'Other quality' },
      { on: false, code: rolls[2].code, loom: rolls[2].loom, date: rolls[2].date, q: `${rolls[2].size} · ${rolls[2].quality}`, kg: rolls[2].kg, pcs: rolls[2].pcs, weaver: rolls[2].weaver, dye: rolls[2].dye, why: 'Yarn dyed, not for dyeing' },
    ];
    const picked = pick.filter((r) => r.on), pKg = picked.reduce((s, r) => s + r.kg, 0), pPcs = picked.reduce((s, r) => s + r.pcs, 0);
    let pickTable = TB.table({ dense: true, cols: [
      { k: 'on', t: '', f: (v, r) => (r.dye ? `<input type="checkbox" aria-label="Pick ${r.code}"${v ? ' checked' : ''}>` : '') },
      { k: 'code', t: 'Grey roll', f: (v) => TB.tag(v) },
      { k: 'q', t: 'Size and quality', f: (v, r) => `${v}${r.why ? `<span class="sub">${r.why}</span>` : ''}` },
      { k: 'loom', t: 'Loom', nowrap: true, f: (v) => TB.loom(v) },
      { k: 'date', t: 'Woven', nowrap: true },
      { k: 'kg', t: 'Kg', num: true, f: (v) => TB.n(v) },
      { k: 'pcs', t: 'Pcs', num: true },
      { k: 'dye', t: 'Dyeing', f: (v) => (v ? TB.pill('Eligible', 'ok') : TB.pill('Not eligible')) },
    ], rows: pick });
    pick.forEach((r) => { if (!r.dye || !r.on) pickTable = pickTable.replace(`<tr><td class="">${r.dye ? `<input type="checkbox" aria-label="Pick ${r.code}">` : ''}</td>`, `<tr class="off"><td class="">${r.dye ? `<input type="checkbox" aria-label="Pick ${r.code}">` : ''}</td>`); });
    const pickCard = TB.card({ title: 'Pick grey rolls', sub: 'Grey store, Unit 1 · only rolls marked "eligible for dyeing" can be ticked', flush: true, cls: 'dy-pick',
      right: '<div class="seg" data-single="1"><button class="on">30 × 60 · 450 GSM</button><button>All grey rolls</button></div>',
      body: pickTable + `<div class="dy-tot"><span>Picked <b>${picked.length} rolls</b></span><span><b>${TB.n(pKg)} kg</b></span><span><b>${TB.n(pPcs)} pcs</b></span><span class="muted">Scan roll tags to tick them</span></div>` });
    const sendForm = TB.card({ title: 'New dyeing delivery', sub: 'Delivery memo DM-233 prints on save', right: TB.pill('Draft · not saved', 'warn'),
      body: TB.form([
        { l: 'Sr. no. / Code', v: 'D-DEC26-030', nb: 1, auto: true, hint: 'Made on save' },
        { l: 'Delivery memo', v: 'DM-233', nb: 2, auto: true },
        { l: 'Name', id: 'dy-to', type: 'select', v: 'Indigo Process Works', opts: ['Rangoli Dye House'], nb: 3, req: true },
        { l: 'Quality', v: '450 GSM plain dobby', nb: 4, auto: true },
        { l: 'Description', v: 'Bath towel 30 × 60 grey rolls', nb: 5, span: 2 },
        { l: 'Kgs / Pieces', v: `${TB.n(pKg)} kg · ${TB.n(pPcs)} pcs`, nb: 6, auto: true, hint: `From the rolls picked. Expected back ${TB.n(C.weightBack(pKg, C.std('dye')))} kg at ${C.std('dye')}% loss` },
        { l: 'Colour', id: 'dy-col', type: 'select', v: 'White (bleach)', opts: ['Navy', 'Sky blue', 'Bottle green'], nb: 8, req: true },
        { l: 'Remark', type: 'area', v: 'For order SO-0418, Deccan Hotel Supplies. Full bleach, soft finish, no optical brightener.', nb: 7, span: 2 },
        { l: 'Transport', type: 'select', v: 'Own tempo', opts: ['Shivneri Roadlines', 'Bhima Cargo'], nb: 9 },
        { l: 'Expected return date', v: '3 Jan 2027', nb: 10, add: true, hint: 'Item 10 is blank in the notebook. Indigo usually takes 8 days.' },
        { l: 'Dyeing rate', v: '48.00', unit: '₹ per kg', add: true },
        { l: 'Expected charge', v: TB.n(pKg * 48), unit: '₹', add: true, auto: true },
        { l: 'Loss limit', id: 'dy-lim', v: String(J.rule({ proc: 'dye', party: 'Indigo Process Works', mat: 'White', fresh: true }).limit), unit: '%', add: true, auto: true, hint: '<span id="dy-limr"></span>' },
        { l: 'E-way bill no.', v: '3215 8851 2093', add: true },
        { l: 'Sent by', type: 'select', v: 'Prakash Yemul', opts: ['Ganesh Kamble'], add: true },
      ]) + `<div class="row" style="margin-top:14px;justify-content:flex-end">${TB.btn('Save as draft')}${TB.btn('Save and print memo', 'primary')}</div>` });
    const sendHtml = `<div class="stack">${sendForm}${pickCard}
      ${TB.note('Item 10 is blank in the notebook page; we suggest the expected return date there, so a late lot shows up by itself. Rolls are ticked by scanning their tags. Yarn-dyed jacquard rolls such as R-DEC26-377 skip dyeing and go straight to cutting.')}</div>`;

    /* ---------- receive back (notebook "Fabric dyeing inward"), example = hero lot ---------- */
    const short = hero.pcs - hero.inPcs, lossKg = hero.kg - hero.inKg;
    const recvForm = TB.card({ title: 'Receive dyed rolls back', sub: `Example: ${TB.tag(hero.code)} as it was entered on 3 Dec 2026`, right: TB.pill('1 piece short', 'warn'),
      body: TB.form([
        'Which lot',
        { l: 'Sr. no. / Code', type: 'select', v: `${hero.code} · ${hero.party}`, opts: ['D-DEC26-024 · Indigo Process Works · part', 'D-NOV26-011 · Rangoli Dye House'], nb: 1, span: 2, hint: 'Scan the memo. Items 2 to 9 fill in.' },
        { l: 'Received on', v: '3 Dec 2026 · 15:10', add: true },
        { l: "Party's return challan", v: 'RDH/OUT/0871', add: true },
        'Filled in from the code (same as outward)',
        { l: 'Delivery memo', v: hero.memo, nb: 2, auto: true },
        { l: 'Name', v: hero.party, nb: 3, auto: true },
        { l: 'Quality', v: hero.quality, nb: 4, auto: true },
        { l: 'Description', v: 'Bath towel 30 × 60 grey rolls · R-NOV26-142', nb: 5, auto: true },
        { l: 'Kgs / Pieces sent', v: `${hero.kg} kg · ${hero.pcs} pcs`, nb: 6, auto: true },
        { l: 'Remark', v: 'Navy, match lab dip LD-88', nb: 7, auto: true },
        { l: 'Colour', v: hero.color, nb: 8, auto: true },
        { l: 'Transport', v: hero.transport, nb: 9, auto: true },
        'Item 10 is blank in the notebook: proposed',
        { l: 'Received kg', v: String(hero.inKg), unit: 'kg', nb: 10, add: true, req: true },
        { l: 'Received pieces', v: String(hero.inPcs), unit: 'pcs', nb: 10, add: true, req: true },
        { l: 'Shortage', v: `${short} pc · ${lossKg.toFixed(1)} kg`, nb: 10, add: true, auto: true, hint: `Pieces sent − back · weight change ${TB.pct((lossKg / hero.kg) * 100)}` },
        { l: 'Shade check', type: 'select', v: 'OK, matches lab dip', opts: ['Re-dye', 'Accept with a note'], nb: 10, add: true },
        { l: 'Dyeing charge', v: TB.n(hero.inKg * 62), unit: '₹', nb: 10, add: true, auto: true, hint: `${hero.inKg} kg × ₹62 (dark shade)` },
        { l: 'Debit for short piece', type: 'check', v: true, text: 'Raise debit note for 1 pc', add: true, hint: `DN-032, case ${PU.link('RC-DEC26-01')}, settled on 15 Dec` },
        { l: 'Receiver', type: 'select', v: 'Sunita Jadhav', opts: ['Prakash Yemul'], add: true },
        { l: 'Remarks', v: 'Dye house says 1 piece was cut for a shade test.', add: true },
      ]) + `<div class="row" style="margin-top:14px;justify-content:flex-end">${TB.btn('Save and send to cutting', 'primary')}</div>` });
    const cmp = TB.card({ title: 'Sent and back', sub: 'Outward − inward = what is missing',
      body: `<div class="dy-cmp">
          <div class="bx"><span>Sent 28 Nov</span><b>${hero.pcs}</b> pcs</div><span class="ar">to</span><div class="bx"><span>Back 3 Dec</span><b>${hero.inPcs}</b> pcs</div>
          <div class="bx"><span>Sent</span><b>${hero.kg}</b> kg</div><span class="ar">to</span><div class="bx"><span>Back</span><b>${hero.inKg}</b> kg</div>
        </div>
        <div class="dy-cmp" style="margin-top:10px;grid-template-columns:1fr 1fr">
          <div class="bx bad"><span>Pieces short</span><b>${short}</b> pc</div>
          <div class="bx"><span>Weight change</span><b>−${lossKg.toFixed(1)}</b> kg · ${TB.pct((lossKg / hero.kg) * 100)}</div>
        </div>
        <div style="margin-top:10px">${C.chip(C.weightBack(hero.kg, C.std('dye')), hero.inKg, 'kg', heroRule.limit - heroRule.std, { d: 1, side: 'low' })}${C.line(16, `${hero.kg} kg × (1 − ${C.std('dye')}%) = ${TB.n(C.weightBack(hero.kg, C.std('dye')), 1)} kg`)}</div>
        <p class="sm muted" style="margin-top:10px">Weight change of ${C.std('dye')}% is normal for scouring and dyeing. For this lot the ${J.lim(heroRule)}. Every missing piece is counted.</p>` });
    const shade = TB.card({ title: 'Shade check', sub: 'Our lab dip against the rolls that came back',
      body: `<div class="dy-shade"><div class="lab"><span>Lab dip LD-88</span></div><div><span>${hero.code}</span></div></div>
        <div class="row between" style="margin-top:10px">${TB.pill('Shade OK', 'ok')}<span class="sm muted">Checked by Sunita Jadhav under daylight lamp</span></div>
        <div class="row" style="margin-top:12px;gap:6px"><span class="sm muted">Next:</span>${TB.stage('cut')}<span class="sm">4 Dec 2026 · 183 pcs · Rekha Bhosale</span></div>` });
    /* receiving check, outcome and flags: shared with Jobwork control (assets/jobwork.js) */
    const jkCheck = J ? J.checkForm('dye', hero.code, { title: 'Receiving check at the gate' }) : '';
    const jkFlags = J ? TB.card({ title: 'Flags on dyeing lots', sub: 'Raised by the rules when a lot comes back', right: TB.btn('Open Jobwork control', 'sm', '#/jw-control'), flush: true, body: J.flagList(J.allFlags().filter((f) => f.proc === 'dye' && f.st !== 'closed').concat(J.flags(hero.code))) }) : '';
    const recvHtml = `<div class="stack"><div class="grid s21">${recvForm}<div class="stack">${cmp}${shade}</div></div>${jkCheck}${jkFlags}
      ${TB.note('A short piece is never written off quietly: the shortage shows on the lot, on the party\'s statement and as a debit note. Should a re-dye go back as a new delivery memo with the same D code, or get a new code?')}</div>`;

    /* ---------- register ---------- */
    const regTable = TB.card({ title: 'Dyeing register', sub: `Lots at the dyers, with a claim or in finishing now · ${J.dyed().lots - J.DYED.filter((d) => d.code).length} more lots back and paid are not listed`, flush: true,
      right: '<div class="seg" data-single="1"><button class="on">All</button><button>At dyer</button><button>Back</button></div>',
      body: TB.table({ cols: [
        { k: 'code', t: 'Code', f: (v, r) => TB.tag(v) + J.coTag(r) + `<span class="sub">${r.memo} · ${r.date.replace(' 2026', '')}</span>` },
        { k: 'party', t: 'Dyer', nowrap: true },
        { k: 'desc', t: 'Quality', f: (v, r) => `<div style="min-width:120px">${v.replace(' grey rolls', '')}<span class="sub">${r.quality}</span></div>` },
        { k: 'color', t: 'Colour', nowrap: true, f: (v) => sw(v) },
        { k: 'kg', t: 'Sent', num: true, nowrap: true, f: (v, r) => `${TB.n(r.pcs)} pcs<span class="sub">${TB.n(v)} kg</span>` },
        { k: 'inPcs', t: 'Back', num: true, nowrap: true, f: (v, r) => (v ? `${TB.n(v)} pcs<span class="sub">${TB.n(r.inKg, r.inKg % 1 ? 1 : 0)} kg</span>` : '<span class="muted">-</span>') },
        { k: 'exp', t: 'Weight loss', nowrap: true, f: (v, r) => { if (!r.inKg) return '<span class="muted">-</span>'; const s = r.status === 'in' ? r.kg : (r.kg * r.inPcs) / r.pcs, l = C.lossPct(s, r.inKg); const q = ruleOf(r); return TB.pill(TB.pct(l), C.lossTone(l, q.limit)) + `<span class="sub">limit ${q.limit}%</span><span class="sub">${q.rule}</span><span class="sub">expected ${TB.n(C.weightBack(s, C.std('dye')), 1)} kg</span>`; } },
        { k: 'bal', t: 'Balance', num: true, nowrap: true, f: (v, r) => (r.status === 'in' ? (r.pcs - r.inPcs ? `<span class="badc b">${r.pcs - r.inPcs} short</span>` : '<span class="good b">0</span>') : `<b>${TB.n(r.pcs - r.inPcs)} pcs</b>`) },
        { k: 'days', t: 'Days out', w: '130px', nowrap: true, f: (v, r) => (r.status === 'in' ? `<span class="sm muted">back ${r.inDate.replace(' 2026', '')} · ${v} d</span>` : TB.meter(Math.min(100, (v / (usual[r.party] * 2)) * 100), { mark: 50, tone: v > usual[r.party] ? 'bad' : v > usual[r.party] * 0.7 ? 'warn' : 'ok', label: v + ' d' })) },
        { k: 'status', t: 'Status', f: (v, r) => (v === 'in' ? TB.pill('Back', 'ok') : v === 'part' ? TB.pill('Part back', 'info') : r.days > usual[r.party] ? TB.pill('Late', 'bad') : TB.pill('At dyer', 'warn')) + (claimOf(r.code) ? `<span class="sub">${PU.chips(r.code)}</span>` : J.lot(r.code) && !J.lot(r.code).own && !J.accepted(J.lot(r.code)) ? `<span class="sub">${TB.pill('Not accepted yet', 'bad')}</span>` : '') },
      ], rows: reg, foot: { code: 'Still at dyers', kg: TB.n(atKg) + ' kg', bal: TB.n(atPcs) + ' pcs' } }) });
    const regHtml = `<div class="stack">${regTable}
      ${TB.note(`Balance = pieces sent − pieces back. ${TB.tag('D-NOV26-011')} (2,760 hand towels, bottle green) is 31 days at Rangoli Dye House against a usual 7. The bar mark is the party's usual return time. Weight loss is checked against the limit of the party and the shade, named in each line. The older lot ${TB.tag('D-OCT26-004')} has claim ${PU.link('RC-DEC26-06')} for a wrong shade, ${TB.inr(7038)} under claim, inside the balance. For a part lot, only the pieces that came back are counted.`)}</div>`;

    const tabs = TB.tabs([
      { k: 'send', t: 'Send rolls out', html: sendHtml },
      { k: 'recv', t: 'Receive back', html: recvHtml },
      { k: 'reg', t: 'Register', cnt: reg.length, html: regHtml },
    ], ['send', 'recv', 'reg'].includes(params.tab) ? params.tab : 'send');
    return PU.mask(css + `<div class="stack">${kpis}${tabs}</div>`);
  },
  mount(el) {
    if (!el.querySelector('[id^="f-dy-to-"]')) return; // empty state: this company sends no rolls out
    TB.jw.mount(el);
    const q = (p) => el.querySelector(`[id^="f-${p}-"]`), upd = () => { const r = TB.jw.rule({ proc: 'dye', party: q('dy-to').value, item: q('dy-col').value, fresh: true }); q('dy-lim').value = r.limit; el.querySelector('#dy-limr').textContent = 'Rule: ' + r.rule; };
    [q('dy-to'), q('dy-col')].forEach((i) => i.addEventListener('change', upd)); upd();
  },
});
