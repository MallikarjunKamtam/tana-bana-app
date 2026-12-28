/* Jobwork control: flags, material balance, receiving checks, damage, theft, returnables, stock counts, scores and limits.
   Data and shared parts are in assets/jobwork.js. */
TB.screen({
  id: 'jw-control',
  title: 'Jobwork control',
  sub: 'What went out, what came back, and what is damaged, lost or missing · as on 26 Dec 2026',
  actions: () => (!TB.jw.sees() ? '' : TB.btn('New stock count', '', '#/jw-control?tab=count') + TB.btn('Receive goods back', 'primary', '#/jw-control?tab=check')),
  render({ params }) {
    const J = TB.jw, nk = J.nk, F = J.allFlags().filter(J.sees), open = F.filter((f) => f.st === 'open'), M = J.month(), X = J.missing(), C = J.claimed();
    const css = `<style>
      .jc-k { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      .jc-pt { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .jc-pt > div { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); padding: 11px 14px; font-size: 13px; min-width: 0; }
      .jc-pt b.n { display: block; color: var(--head); font-size: 14px; margin-bottom: 4px; } .jc-pt dl { margin: 0; display: grid; grid-template-columns: 1fr max-content; gap: 2px 8px; font-variant-numeric: tabular-nums; } .jc-pt dt { color: var(--muted); } .jc-pt dd { margin: 0; font-weight: 600; text-align: right; }
      .jc-pt .u { border-top: 1px solid var(--line); padding-top: 3px; margin-top: 2px; }
      .jc-two { display: grid; grid-template-columns: minmax(270px, 1fr) minmax(0, 2.4fr); gap: 16px; align-items: start; }
      .jc-cs { display: flex; flex-direction: column; } .jc-cs a { display: block; padding: 12px 16px; border-bottom: 1px solid var(--line-2); color: var(--text); border-left: 4px solid transparent; } .jc-cs a:last-child { border-bottom: 0; } .jc-cs a:hover { background: var(--row-hover); text-decoration: none; } .jc-cs a.on { border-left-color: var(--haldi); background: var(--surface-2); }
      .jc-cs b { display: block; color: var(--head); } .jc-cs span.d { display: block; color: var(--muted); font-size: 12.5px; margin: 2px 0 6px; } .jc-cs .r { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
      .jc-gate { display: grid; grid-template-columns: minmax(0, 1fr) max-content minmax(0, 1fr); gap: 12px; align-items: center; margin-bottom: 6px; } .jc-gate > div { background: var(--surface-2); border: 1px solid var(--line); border-radius: 9px; padding: 10px 12px; font-size: 13px; min-width: 0; } .jc-gate > div.bad { background: var(--bad-soft); border-color: transparent; } .jc-gate b { display: block; font-size: 18px; color: var(--head); } .jc-gate .bad b { color: var(--bad); } .jc-gate small { display: block; color: var(--muted); font-size: 12px; } .jc-gate > em { font-style: normal; font-weight: 700; color: var(--bad); text-align: center; font-size: 13px; }
      .jc-c3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px 26px; } .jc-c3 h4 { font-size: 13px; color: var(--head); margin: 14px 0 6px; }
      .jc-pf { list-style: none; margin: 0; padding: 0; font-size: 13px; } .jc-pf li { padding: 5px 0 5px 18px; border-bottom: 1px solid var(--line-2); position: relative; } .jc-pf li::before { content: ""; position: absolute; left: 0; top: 10px; width: 9px; height: 9px; border-radius: 2px; background: var(--ok); } .jc-pf .warn::before { background: var(--warn); } .jc-pf .bad::before { background: var(--bad); } .jc-pf small { display: block; color: var(--muted); font-size: 12px; }
      .jc-sc { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } .jc-top { display: flex; align-items: center; gap: 14px; } .jc-top .s { font-size: 34px; font-weight: 700; color: var(--head); line-height: 1; font-variant-numeric: tabular-nums; } .jc-top small { font-size: 13px; color: var(--muted); font-weight: 600; } .jc-top > svg { margin-left: auto; }
      .jc-m { display: grid; grid-template-columns: 96px minmax(0, 1fr) 74px; gap: 9px 12px; align-items: center; font-size: 13px; margin-top: 14px; } .jc-m > span:nth-child(3n) { text-align: right; color: var(--muted); font-size: 12px; }
      .jc-ru { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 28px; } .jc-ru label { display: flex; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--line-2); font-size: 13px; align-items: flex-start; } .jc-ru input { width: 18px; height: 18px; accent-color: var(--brand); flex: none; margin: 1px 0 0; } .jc-ru small { display: block; color: var(--muted); font-size: 12px; }
      .jc-cat details { border-bottom: 1px solid var(--line-2); } .jc-cat details:last-child { border-bottom: 0; } .jc-cat summary { cursor: pointer; padding: 11px 16px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; font-size: 13px; } .jc-cat summary::before { content: "+"; font-weight: 700; color: var(--brand); width: 12px; } .jc-cat details[open] summary::before { content: "−"; } .jc-cat summary::-webkit-details-marker { display: none; }
      .jc-g { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 24px; padding: 2px 16px 16px 38px; font-size: 13px; } .jc-g b { display: block; margin-bottom: 4px; color: var(--head); } .jc-g ul { margin: 0; padding-left: 16px; } .jc-g li { padding: 1px 0; }
      .jc-page tr.on td { background: var(--surface-2); }
      @media (max-width: 1100px) { .jc-k { grid-template-columns: repeat(3, minmax(0, 1fr)); } .jc-pt, .jc-g { grid-template-columns: repeat(2, minmax(0, 1fr)); } .jc-two, .jc-sc { grid-template-columns: minmax(0, 1fr); } .jc-c3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 600px) { .jc-k > .kpi:last-child { grid-column: 1 / -1; } .jc-pt, .jc-g, .jc-c3, .jc-ru, .jc-gate { grid-template-columns: minmax(0, 1fr); } .jc-g { padding-left: 16px; } .jc-m { grid-template-columns: 82px minmax(0, 1fr) 66px; } .jc-cat summary { padding: 13px 12px; } .jc-top > svg { max-width: 90px; } .jc-top { gap: 10px; } }
    </style>`;
    const late = J.OPEN.filter((o) => o.late), dmg = J.LOTS.filter((l) => l.dmgPcs), dmgN = dmg.reduce((s, l) => s + l.dmgPcs, 0);
    const kpis = `<div class="grid jc-k">
      ${TB.kpi({ label: 'Flags to act on', value: open.length, sub: `${F.filter((f) => f.st === 'claim').length} more have a claim running`, tone: 'bad' })}
      ${TB.kpi({ label: 'Not explained this month', value: nk(M.kg + X.kg), unit: 'kg', sub: `${TB.inr(M.val + X.val)} · ${nk(X.kg)} kg of it in ${J.CASES.filter((c) => c.open && /road|count/.test(c.kind)).length} open cases`, tone: 'bad' })}
      ${TB.kpi({ label: 'Pieces damaged by dyers', value: TB.n(dmgN), unit: 'pcs', sub: '300 came back from a buyer', tone: 'warn' })}
      ${TB.kpi({ label: 'Lots late', value: late.length, sub: `oldest ${Math.max(...late.map((o) => o.age))} days · <a href="#/jw-ledger">balance</a>`, tone: 'warn' })}
      ${TB.kpi({ label: 'Under claim', value: TB.inr(C.val), sub: `${C.n} claims · <a href="#/returns">Returns and notes</a>`, tone: 'brand' })}
    </div>`;

    /* flags */
    const groups = ['Loss', 'Damage', 'Late', 'Theft'];
    const flags = TB.card({ title: 'Flags', sub: 'Raised by the rules, worst first', flush: true,
      right: `<div class="chips row" data-single="1" data-jc-f><button type="button" class="chip on" data-f="">To act on ${open.length}</button>${groups.map((g) => `<button type="button" class="chip" data-f="${g}">${J.GN[g]} ${open.filter((f) => f.g === g).length}</button>`).join('')}<button type="button" class="chip" data-f="claim">Claim running ${F.filter((f) => f.st === 'claim').length}</button><button type="button" class="chip" data-f="closed">Closed ${F.filter((f) => f.st === 'closed').length}</button></div>`, body: J.flagList(F).replace(/data-st="(claim|closed)"/g, 'data-st="$1" hidden') })
      + TB.note('The same open flags can show on Home, on the lot and on the party. A flag closes only when the right person accepts the lot or closes the case.');

    /* material balance */
    const B = J.LOTS.map((l) => Object.assign({ b: J.balance(l) }, l)), cur = J.lot(params.lot) ? params.lot : params.lot || 'T-DEC26-03', tot = (rs, f) => rs.reduce((s, r) => s + f(r), 0);
    const parties = [...new Set(['Om Sai Doubling', 'Balaji Twisters', 'Rangoli Dye House', 'Indigo Process Works'])].map((p) => { const rs = B.filter((r) => r.party === p), u = tot(rs, (r) => r.b.un); return `<div><b class="n">${p}</b><dl><dt>Sent, ${rs.length} lots</dt><dd>${nk(tot(rs, (r) => r.sent))} kg</dd><dt>Good back</dt><dd>${nk(tot(rs, (r) => r.good))}</dd><dt>Damaged</dt><dd>${nk(tot(rs, (r) => r.dmg))}</dd><dt>Allowed loss</dt><dd>${nk(tot(rs, (r) => r.b.allowed))}</dd><dt class="u">Unexplained</dt><dd class="u ${u ? 'badc' : 'good'}">${nk(u)} kg</dd></dl></div>`; }).join('');
    const bal = `<div class="stack"><div class="jc-pt">${parties}</div>${TB.card({ title: 'One line per lot that came back', sub: 'Sent = good + damaged + waste + allowed loss + unexplained, in kg', flush: true, right: B.every((r) => r.b.closes) ? TB.pill(`All ${B.length} lines add up`, 'ok') : TB.pill('A line does not add up', 'bad'),
      body: TB.table({ cols: [
        { k: 'code', t: 'Lot', f: (v, r) => `${TB.tag(v)}${J.coTag(r)}<span class="sub">${r.item}</span>` }, { k: 'party', t: 'Party', nowrap: true, f: (v, r) => `${v}<span class="sub">back ${r.back}${r.part ? ', part' : ''}</span>` },
        { k: 'sent', t: 'Sent', num: true, f: nk }, { k: 'good', t: 'Good', num: true, f: nk }, { k: 'dmg', t: 'Damaged', num: true, f: (v) => (v ? `<b class="warnc">${nk(v)}</b>` : '0') }, { k: 'waste', t: 'Waste', num: true, f: (v, r) => { const w = J.waste(r); return `${nk(v)}${w ? `<span class="sub">of ${nk(w.exp)} expected</span>` : ''}`; } },
        { k: 'al', t: 'Allowed loss', num: true, f: (v, r) => `${nk(r.b.allowed)}<span class="sub">of ${nk(r.b.max)}</span>` }, { k: 'ru', t: 'Rule used', nowrap: true, f: (v, r) => `${r.b.limit}%<span class="sub">${r.b.rule}</span>` },
        { k: 'un', t: 'Unexplained', num: true, f: (v, r) => (r.b.un ? `<b class="badc">${nk(r.b.un)}</b><span class="sub">${r.short ? `${r.short} ${r.short > 1 ? 'pcs' : 'pc'}, ` : ''}${TB.inr(r.b.val)}</span>` : '<span class="good b">0</span>') },
        { k: 'out', t: 'Outcome', f: (v) => TB.pill(v[0], v[1]) }, { k: 'o', t: '', f: (v, r) => TB.btn('Open', 'sm', '#/jw-control?tab=bal&lot=' + r.code) },
      ], rows: B, foot: { code: `${B.length} lots`, sent: nk(tot(B, (r) => r.sent)), good: nk(tot(B, (r) => r.good)), dmg: nk(tot(B, (r) => r.dmg)), waste: nk(tot(B, (r) => r.waste)), al: nk(tot(B, (r) => r.b.allowed)), un: nk(tot(B, (r) => r.b.un)) } }) })}
      <div id="jc-lot">${J.lotCard(cur)}</div>${TB.note('A missing piece is always unexplained, even when the total kg is inside the loss limit. Otherwise a towel could hide inside the dyeing loss.')}</div>`;

    /* receiving checks */
    const PK = ['tfo', 'dye', 'stitch', 'warp', 'size', 'weave', 'pack'], EX = { tfo: 'T-DEC26-03', dye: 'D-DEC26-024', stitch: 'D-DEC26-017' }, short = { tfo: 'TFO', dye: 'Dyeing', stitch: 'Stitching', warp: 'Warping', size: 'Sizing', weave: 'Weaving', pack: 'Packing' };
    const check = `<div class="stack">${TB.tabs(PK.map((k) => ({ k: 'p-' + k, t: short[k], html: J.checkForm(k, EX[k]) })), PK.includes(params.proc) ? 'p-' + params.proc : 'p-tfo')}${TB.note('One person fills this at the gate on the phone, before the bags or rolls go inside. Change a weight or a count and the balance moves.')}</div>`;

    /* damage */
    const ty = {}; dmg.forEach((l) => J.CHECKS[l.code].bad.forEach(([t, q]) => { const k = /^Shade/.test(t) ? 'Shade off' : /^Patch/.test(t) ? 'Patches' : t; ty[k] = (ty[k] || 0) + q; }));
    const dl = (l) => { const c = J.CHECKS[l.code]; return `<div style="padding:12px 0;border-bottom:1px solid var(--line-2)"><div class="row between">${TB.tag(l.code)}${TB.pill(l.out[0], l.out[1])}</div><p class="sm" style="margin:6px 0">${l.party}. ${l.dmgPcs} of ${TB.n(l.pcs)} pieces: ${c.bad.map((b) => `${b[1]} ${b[0].toLowerCase()}`).join(', ')}.</p>${l.claim ? `<p class="sm muted">${c.led[1][1]} · ${J.claimLink(l.claim)}</p>` : J.outcome('')}${J.acceptBox(l.code)}<div style="margin-top:8px">${TB.btn('Open the lot', 'sm', '#/jw-control?tab=bal&lot=' + l.code)}</div></div>`; };
    const damage = `<div class="stack"><div class="grid g2">${TB.card({ title: 'Damage by dye houses', sub: `${TB.n(dmgN)} pieces found in December`, body: TB.hbars(Object.entries(ty).sort((a, b) => b[1] - a[1]).map(([t, v]) => ({ t, v, c: 'var(--st-dye)' })), { fmt: (v) => v + ' pcs' }) + `<div class="jk-phs" style="margin-top:16px">${J.photo('navy', 'Two navies in one lot')}${J.photo('patch', 'Patch')}${J.photo('stain', 'Rust mark')}${J.photo('hole', 'Tear at the edge')}</div>` })}
      ${TB.card({ title: 'What we do with them', sub: 'One outcome per lot', body: dmg.map(dl).join('') })}</div>
      ${TB.card({ title: 'Damage in our own stitching, 24 to 26 Dec', sub: 'Pieces by type, traced to the stitcher and the machine', flush: true, right: TB.btn('Open cutting to packing', 'sm', '#/finishing?tab=defects'), body: J.stitchTable() })}
      ${TB.note('An outside stitching party would use the same list. Then the pieces trace to the party, and the outcome can be a claim instead of a repair by our own people.')}</div>`;

    /* shortage and theft */
    const cs = J.kase(params.case) || J.CASES[0], sec = (t, b) => `<div><h4>${t}</h4>${b}</div>`;
    const cd = TB.card({ title: cs.t, sub: `${cs.id} · ${cs.party}${cs.to ? ', going to ' + cs.to : ''} · opened ${cs.on}`, right: TB.pill(cs.st[0], cs.st[1]),
      body: `${cs.gates ? `<div class="jc-gate"><div>${cs.gates[0][0]}<small>${cs.gates[0][1]}</small><b>${cs.gates[0][2]}</b>${cs.gates[0][3]}<small>${cs.gates[0][4]}</small></div><em>${cs.qty}<br>missing</em><div class="bad">${cs.gates[1][0]}<small>${cs.gates[1][1]}</small><b>${cs.gates[1][2]}</b>${cs.gates[1][3]}<small>${cs.gates[1][4]}</small></div></div>` : ''}
        ${cs.kind.includes('small') ? `<h4 class="jk-h4">Loss of the last 6 lots, limit ${J.limit('tfo')}%, for 30s cotton ${J.rule({ proc: 'tfo', party: cs.party, mat: '30s cotton' }).limit}%, normal loss ${J.std('tfo')}%</h4>${(() => { const h = J.pattern(cs.party).h; return TB.bar({ labels: h.map((x) => x.lot.slice(2)), series: [{ name: 'Loss', data: h.map((x) => Math.round(x.pct * 100) / 100), colors: h.map((x) => (x.pct > x.lim ? 'var(--bad)' : 'var(--haldi)')) }], target: J.limit('tfo'), targetLabel: ' ', max: 2, unit: '%', h: 200, w: 760, label: 'Loss per lot' }); })()}<p class="sm muted">Five lots sit just under the limit. Balaji Twisters loses ${TB.pct(J.PARTY['Balaji Twisters'].loss, 2)} on the same kind of work.</p>` : ''}
        <div class="row" style="gap:8px 26px;margin-top:10px;font-size:13px"><span class="muted">Lot</span>${TB.tag(cs.lot)}<span class="muted">Quantity</span><b>${cs.qty}${cs.kg ? `, ${nk(cs.kg)} kg` : ''}</b><span class="muted">Value</span><span><b>${TB.inr(cs.val)}</b> <span class="sm muted">${cs.how}</span></span></div>
        <div class="jc-c3">${sec('Evidence', `<ul class="jc-pf">${cs.proof.map((p) => `<li class="${p[0]}">${p[1]}<small>${p[2]}</small></li>`).join('')}</ul>`)}${sec('Steps taken', J.led(cs.steps.map((x) => [x[2], x[0] + ', ' + x[1], ''])))}${sec('Recovery and effect', J.led(cs.led))}</div>
        <h4 class="jk-h4">Payment hold and release</h4>${J.releaseBox(cs)}
        ${cs.open ? `<div class="row" style="margin-top:14px">${TB.btn('Add a step')}${TB.btn('Make a claim', '', '#/returns?tab=notes')}${TB.btn('Hold rules', '', '#/jw-control?tab=limits&sec=hold')}</div>` : ''}` });
    const theft = `<div class="stack"><div class="jc-two">${TB.card({ title: 'Cases', sub: `${J.CASES.filter((c) => c.open).length} open`, flush: true, right: TB.btn('New case', 'sm'), body: `<nav class="jc-cs" aria-label="Cases">${J.CASES.map((c) => `<a href="#/jw-control?tab=theft&case=${c.id}" class="${c === cs ? 'on' : ''}"${c === cs ? ' aria-current="true"' : ''}><b>${c.t}</b><span class="d">${c.kind} · ${c.party}</span><span class="r">${TB.pill(c.st[0], c.st[1])}<b>${TB.inr(c.val)}</b></span></a>`).join('')}</nav>` })}<div id="jc-case">${cd}</div></div>
      ${TB.note('A case is a question, not a verdict. The party is told what we found and can answer before money is taken. Until then it is only held.')}</div>`;

    /* returnables */
    const ret = `<div class="stack">${TB.card({ title: 'Cones, bags and covers at the parties', sub: 'With them = opening + sent − back. Not accounted = with them − what their open lots need', flush: true, right: TB.btn('Values and shortage allowed', 'sm', '#/jw-control?tab=limits&sec=items'), body: TB.table({ cols: [
      { k: 'party', t: 'Party', nowrap: true }, { k: 'item', t: 'Item', f: (v, r) => `${v}<span class="sub">₹${r.rate} each</span>` }, { k: 'open', t: '1 Dec', num: true, f: (v) => TB.n(v) }, { k: 'out', t: 'Sent', num: true, f: (v) => TB.n(v) }, { k: 'back', t: 'Back', num: true, f: (v) => TB.n(v) }, { k: 'has', t: 'With them', num: true, f: (v) => `<b>${TB.n(v)}</b>` },
      { k: 'need', t: 'Open lots need', num: true, f: (v, r) => `${TB.n(v)}<span class="sub">${r.w}</span>` }, { k: 'ok', t: 'Allowed', num: true, f: (v) => TB.n(v) }, { k: 'gap', t: 'Not accounted', num: true, f: (v, r) => (v ? `<b class="${r.flag ? 'badc' : ''}">${TB.n(v)}</b><span class="sub">${TB.inr(r.val)}</span>` : '<span class="good b">0</span>') },
      { k: 'flag', t: '', f: (v, r) => (v ? TB.pill('Ask for them', 'bad') : r.gap ? TB.pill('Small', 'info') : TB.pill('Matches', 'ok')) } ], rows: J.RET }) })}
      ${TB.note('Warp beams and crates use the same register. None are out now, because warping, sizing and weaving are not sent to outside parties.')}</div>`;

    /* stock counts */
    const old = J.OPEN.slice().sort((a, b) => b.age - a.age)[0];
    const count = `<div class="stack">${TB.card({ title: 'Counts done at the party', sub: 'Our man counts the goods and both sides sign', flush: true, body: TB.table({ cols: [
      { k: 'on', t: 'Date', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.id}</span>` }, { k: 'party', t: 'Party', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.met ? 'met ' + r.met : r.why}</span>` }, { k: 'by', t: 'Who went', nowrap: true },
      { k: 'bn', t: 'Book balance', num: true, f: (v, r) => (r.plan ? '-' : `${TB.n(v)} ${r.u}<span class="sub">${nk(r.bk)} kg</span>`) }, { k: 'fn', t: 'Counted', num: true, f: (v, r) => (r.plan ? '-' : `${TB.n(v)} ${r.u}<span class="sub">${nk(r.fk)} kg</span>`) },
      { k: 'dn', t: 'Difference', num: true, f: (v, r) => (r.plan ? '-' : v ? `<b class="badc">−${TB.n(-v)} ${r.u}</b><span class="sub">−${nk(-r.dk)} kg, ${TB.inr(r.val)}</span>` : '<span class="good b">0</span>') },
      { k: 'cs', t: '', f: (v, r) => (r.plan ? TB.pill('Planned', 'info') : v ? TB.btn('Open the case', 'sm', '#/jw-control?tab=theft&case=' + v) : TB.pill('Matches', 'ok')) } ], rows: J.COUNTS }) })}
      <div class="grid s21">${TB.card({ title: 'New stock count', sub: 'Filled on the phone at their place', body: TB.form([
        { l: 'Party', type: 'select', v: 'Indigo Process Works', opts: ['Rangoli Dye House', 'Balaji Twisters', 'Om Sai Doubling'], req: true }, { l: 'Date', v: '28 Dec 2026' }, { l: 'Who goes', type: 'select', v: 'Sunita Jadhav', opts: ['Anil Dasari'] }, { l: 'Met whom', v: '' },
        'Count, lot by lot',
        ...J.OPEN.filter((o) => o.party === 'Indigo Process Works').map((o) => ({ l: o.code, v: '', unit: 'pcs', hint: `Book ${TB.n(o.pcs)} pcs, ${TB.n(o.left)} kg` })),
        { l: 'Any of our goods at another place?', type: 'select', v: 'No', opts: ['Yes, with our permission', 'Yes, without our permission'], span: 2 }, { l: 'Remarks', type: 'area', v: '', span: 4 } ].map((x) => (typeof x === 'string' ? x : Object.assign({ add: true }, x)))) + `<div class="row" style="margin-top:14px;justify-content:flex-end">${TB.btn('Take photos')}${TB.btn('Save the count', 'primary')}</div>` })}
      ${TB.card({ title: 'Lying too long', body: `<div class="row between" style="margin-bottom:8px">${TB.tag(old.code)}<b>${old.age} days</b></div>${TB.meter((old.age / 365) * 100, { bare: true, tone: 'warn', mark: (270 / 365) * 100 })}<p class="sm muted" style="margin:8px 0 12px">${365 - old.age} days left of one year. We warn at 30 and at 270 days (the mark).</p><p class="sm">Under GST, inputs sent for jobwork must come back within one year, or they count as a supply. <b>Confirm this with your accountant.</b></p>` })}</div></div>`;

    /* scorecards */
    const m = (t, v, o, p) => `<span>${t}</span>${TB.meter(v, o)}<span>${p}</span>`;
    const score = `<div class="stack"><div class="jc-sc">${Object.keys(J.PARTY).map(J.score).sort((a, b) => b.s - a.s).map((p) => TB.card({ title: p.party, sub: `${TB.stage(p.proc, p.proc === 'tfo' ? 'TFO' : 'Dyeing')} ${p.open ? `${p.open} open ${p.open > 1 ? 'claims or cases' : 'claim or case'}` : 'nothing open'}`, right: TB.pill(p.rate[0], p.rate[1]),
      body: `<div class="jc-top"><span class="s">${p.s}<small> of 100</small></span>${TB.spark(p.tr, { color: p.tr[5] > p.tr[0] ? 'var(--bad)' : 'var(--ok)' })}</div>${p.stop ? `<p class="sm badc b" style="margin-top:8px">${p.stop}</p>` : ''}
        <div class="jc-m">${m('Weight loss', (p.loss / 3) * 100, { mark: (p.lim / 3) * 100, tone: p.loss > p.lim ? 'bad' : p.loss > p.lim * 0.85 ? 'warn' : 'ok', label: TB.pct(p.loss, 2) }, p.pts.loss + ' of 40')}${m('On time', p.ontime, { label: p.ontime + '%', good: 90, warn: 75 }, p.pts.time + ' of 30')}${m('Damage', p.dmg * 100, { tone: p.dmg > 0.5 ? 'bad' : 'ok', label: TB.pct(p.dmg) }, p.pts.dmg + ' of 20')}${m('Clean record', p.pts.rec * 10, { label: String(p.open), good: 90, warn: 40 }, p.pts.rec + ' of 10')}</div>
        <p class="sm muted" style="margin-top:12px">Limit ${p.words}, by lot. Line: loss % of the last 6 lots, ${p.tr[5] > p.tr[0] ? 'going up' : 'steady or going down'}. Bill ${TB.inr(p.pay)}, held ${TB.inr(J.pay(p.party).held)}, payable now ${TB.inr(J.pay(p.party).now)}.</p>` })).join('')}</div>
      ${TB.note('80 and above is Good, 55 to 79 is Watch, below 55 is Poor. An open swap case always shows Stop and check, whatever the points.')}</div>`;

    /* limits and rules: every rule can be changed here by an admin or the super admin */
    const set = (k) => `<div data-jk-set="${k}">${k === 'cutx' ? J.misc() : J.secHtml(k)}</div>`, SK = { loss: 'Loss limits', dmg: 'Damage and defects', waste: 'Waste to return', hold: 'Payment hold', acc: 'Who can accept', cut: 'Wage cut for defects', items: 'Returnables', rules: 'Flag rules' };
    const why = {
      loss: 'The most exact rule wins: party and count, then party, then count, then the default. Every flag and every balance names the rule it used.', dmg: 'The word default means every party and every count or shade without its own rule.',
      waste: 'Cones and bags are counted in Returnables. A flag comes up when less than half of the expected waste is back and it is worth the amount in the flag rule.', hold: 'When a debit note is made, the hold changes to its value. All holds of a party together are never more than the bill. The hold ends when the case closes.',
      acc: 'Over by up to: both the percent and the value must be inside. When either one is crossed, the next person must accept. The name, the time and the remark are kept on the lot.', cut: 'No cut when the machine is at fault or when the bundle has no name. Wage law asks for a notice and a chance to answer before a cut, and limits the total. Confirm this with your labour consultant.',
      items: 'Percent is counted on opening + sent. Count is a fixed number of items.', rules: 'A rule that is switched off raises no new flags. Flags that are already open stay open.',
    };
    const limits = `<div class="stack">${J.money() ? '<p class="sm">Change a value in the table. <b>A change is for new lots only.</b> Lots already sent keep their old rule.</p>' : '<p class="sm">You can read the rules. Only an admin or the super admin can change them.</p>'}
      ${TB.tabs(Object.keys(SK).map((k) => ({ k: 's-' + k, t: SK[k], html: `<div class="stack">${k === 'cut' ? set('cutx') : ''}${set(k)}${TB.note(why[k])}</div>` })).concat([
        { k: 's-log', t: 'History', html: TB.card({ title: 'Changes to the rules', sub: 'Newest first. Nobody can delete a line', body: `<div data-jk-log>${J.logHtml()}</div>` }) },
        { k: 's-cat', t: 'What can go wrong', html: TB.card({ title: 'What is measured and what can go wrong', sub: 'Tap a process', flush: true, cls: 'jc-cat', body: Object.entries(J.PROC).map(([k, p]) => `<details${k === 'tfo' ? ' open' : ''}><summary>${TB.stage(p.st, p.t)}${TB.pill(p.used, p.used === 'Sent out' ? 'info' : '')}<span class="muted">${p.bad.length + p.cheat.length} checks</span></summary><div class="jc-g">${[['Goes out', p.out], ['Comes back', p.inn], ['Damage', p.bad], ['Loss and cheating', p.cheat]].map(([t, x]) => `<div><b>${t}</b><ul>${x.map((y) => `<li>${y}</li>`).join('')}</ul></div>`).join('')}</div></details>`).join('') }) } ]), SK[params.sec] || params.sec === 'log' ? 's-' + params.sec : 's-loss')}</div>`;

    const tabs = [
      { k: 'flags', t: 'Flags to act on', cnt: open.length, html: `<div class="stack">${flags}</div>` }, { k: 'bal', t: 'Material balance', html: bal }, { k: 'check', t: 'Receiving checks', html: check }, { k: 'dmg', t: 'Damage and defects', html: damage },
      { k: 'theft', t: 'Shortage and theft', cnt: J.CASES.filter((c) => c.open).length, html: theft }, { k: 'ret', t: 'Returnables', html: ret }, { k: 'count', t: 'Stock check at party', html: count }, { k: 'score', t: 'Party scorecards', html: score }, { k: 'limits', t: 'Limits and rules', html: limits } ];
    /* no outside jobwork in the picked company: only the rules, which are the same for the whole group */
    if (!J.sees()) return J.mask(css + `<div class="stack jc-page"><section class="card"><div class="empty"><b>${TB.coName(TB.co())} sends no work to outside parties</b><br>Flags and balances are in Yemul Industries. The rules below are for the whole group.</div></section>${TB.tabs([tabs.find((t) => t.k === 'limits'), { k: 'own', t: 'Between our companies', html: J.ownCard() }], params.tab === 'limits' ? 'limits' : 'own')}</div>`);
    return J.mask(css + `<div class="stack jc-page">${kpis}${TB.tabs(tabs, tabs.some((t) => t.k === params.tab) ? params.tab : 'flags')}</div>`);
  },
  mount(el, { params }) {
    TB.jw.mount(el);
    const box = el.querySelector('[data-jc-f]');
    if (box) box.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) el.querySelectorAll('[data-panel="flags"] .jk-f').forEach((r) => { const f = b.dataset.f; r.hidden = f === 'claim' || f === 'closed' ? r.dataset.st !== f : r.dataset.st !== 'open' || (!!f && r.dataset.g !== f); }); });
    /* the open tab stays in view on a small screen, and a picked lot or case scrolls to its detail */
    el.querySelectorAll('.jc-page .tabs > .on').forEach((on) => { on.parentElement.scrollLeft = Math.max(0, on.offsetLeft - on.parentElement.offsetLeft - 60); });
    const to = params.lot && params.tab === 'bal' ? '#jc-lot' : params.case && TB.isPhone() ? '#jc-case' : '';
    if (to) setTimeout(() => { const n = el.querySelector(to); if (n) window.scrollTo(0, n.getBoundingClientRect().top + window.scrollY - 70); }, 0);
  },
});
