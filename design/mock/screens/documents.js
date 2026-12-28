/* Documents: every paper kept with a record, what is missing, and the download for the auditor.
   Data comes from TB.DOCS and TB.docs in assets/purchase.js. Links: ?doc=doc12, ?tab=missing|audit, ?q=Y-DEC26-01. */
TB.screen({
  id: 'documents',
  title: 'Documents',
  sub: 'Bills, e-way bills, test reports, photos and notes, each kept with its record. Search by party, lot, bill or type.',
  actions: () => TB.btn('Add a document', 'primary'),
  render({ params, state }) {
    const P = TB.purchase, D = TB.docs, esc = TB.esc;
    const css = `<style>
      .dc-2 { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 16px; align-items: start; }
      .dc-tools { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--line-2); } .dc-tools .q { display: flex; gap: 8px; } .dc-tools input, .dc-tools select { height: 36px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); padding: 0 10px; min-width: 0; } .dc-tools input { flex: 1; }
      .dc-list { max-height: 900px; overflow-y: auto; }
      .dc-row { display: grid; grid-template-columns: 38px minmax(0, 1.3fr) minmax(0, 1fr) 118px; gap: 14px; align-items: center; width: 100%; border: 0; border-bottom: 1px solid var(--line-2); background: transparent; text-align: left; padding: 8px 16px; cursor: pointer; font-size: 13px; } .dc-row[hidden] { display: none; } .dc-row:hover { background: var(--row-hover); } .dc-row.on { background: var(--brand-soft); box-shadow: inset 3px 0 0 var(--brand); }
      .dc-row small { display: block; color: var(--muted); font-size: 12px; } .dc-row span { min-width: 0; overflow-wrap: anywhere; } .dc-row .pu-th { width: 32px; }
      .dc-pv { position: sticky; top: 76px; } .dc-pv .pic { display: flex; justify-content: center; background: var(--surface-2); border-radius: 9px; padding: 18px; margin-bottom: 14px; }
      .dc-links { display: flex; flex-wrap: wrap; gap: 5px 10px; align-items: center; }
      @media (max-width: 1100px) { .dc-2 { grid-template-columns: minmax(0, 1fr); } .dc-pv { position: static; } .dc-list { max-height: 520px; } }
      @media (max-width: 600px) { .dc-tools { padding: 10px 12px; } .dc-tools .q { flex-wrap: wrap; } .dc-tools input, .dc-tools select { height: 40px; } .dc-tools input { flex: 1 1 100%; } .dc-tools select { flex: 1; } .dc-row { grid-template-columns: 34px minmax(0, 1fr) max-content; padding: 9px 12px; gap: 3px 10px; } .dc-row .pu-th { grid-row: 1 / 3; } .dc-row .p { grid-column: 2 / -1; } .dc-row .w { grid-column: 3; grid-row: 1; text-align: right; } }
    </style>`;
    const byUnit = (d) => state.unit === 'all' || !d.unit || d.unit === state.unit;
    const mon = (d) => d.date.split(' ').slice(1).join(' '), day = (d) => Date.parse(d.date);
    const mine = TB.DOCS.filter((d) => P.show(d.co)); if (!mine.length) return css + `<div class="stack">${P.none('documents')}</div>`;
    const docs = mine.filter((d) => D.visible(d) && byUnit(d)).sort((a, b) => day(b) - day(a)), hidden = mine.filter((d) => byUnit(d) && !D.visible(d)).length;
    const recs = D.RECORDS.filter((r) => P.show(r.co)).filter((r) => state.unit === 'all' || D.of(r.id).some((d) => d.unit === state.unit)).map((r) => Object.assign({ chk: D.check(r.type, r.id) }, r)), gaps = D.gaps(recs), waits = recs.flatMap((r) => r.chk.filter((c) => c.st === 'wait').map((c) => ({ r, c })));
    const recLink = (id) => (P.get(id) ? P.link(id) : /^[YTBRDP]-/.test(id) ? TB.tag(id) : `<span class="mono sm">${esc(id)}</span>`);
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Documents', value: docs.length, sub: `${docs.filter((d) => mon(d) === 'Dec 2026').length} in December`, tone: 'brand' })}
      ${TB.kpi({ label: 'Missing', value: gaps.length, sub: `on ${new Set(gaps.map((g) => g.r.id)).size} records`, tone: 'bad' })}
      ${TB.kpi({ label: 'Will come later', value: waits.length, sub: 'credit notes, receipts, payments', tone: 'warn' })}
      ${TB.kpi({ label: 'Records with all papers', value: recs.filter((r) => r.chk.every((c) => c.st === 'have' || c.st === 'na')).length, sub: `of ${recs.length} with a checklist`, tone: 'ok' })}
    </div>`;
    const lockd = P.money() ? '' : `<div class="banner">A supervisor sees the papers of the own unit. ${hidden} papers with rupee amounts (bills, notes, payments) are for admins.</div>`;

    const GROUP = [['all', 'All'], ['bill', 'Bills'], ['ewb', 'E-way bills'], ['lr', 'Transport'], ['test', 'Tests and checks'], ['photo', 'Photos'], ['wb', 'Weight slips'], ['note', 'Notes'], ['ch', 'Challans'], ['oth', 'Orders and letters']];
    const G = { inv: 'bill', sinv: 'bill', boe: 'bill', comm: 'bill', can: 'bill', ewb: 'ewb', lr: 'lr', test: 'test', insp: 'test', photo: 'photo', wb: 'wb', dn: 'note', cn: 'note', sdn: 'note', scn: 'note', bdn: 'note', odn: 'note', rj: 'note', slip: 'ch', rc: 'ch', out: 'ch', pch: 'ch', bch: 'ch' };
    const grp = (d) => G[d.type] || 'oth', months = [...new Set(docs.map(mon))];
    const cur = docs.find((d) => d.id === params.doc) || docs.find((d) => d.name === 'Wash test TR-DEC26-09') || docs[0];
    const list = docs.map((d) => `<button type="button" class="dc-row${d === cur ? ' on' : ''}" data-doc="${d.id}" data-g="${grp(d)}" data-m="${mon(d)}" data-q="${esc([D.TYPES[d.type][0], d.name, d.party, d.date, P.firm(d.co).name].concat(d.recs).join(' ').toLowerCase())}">${D.thumb(d.type, '', d.name)}<span><b>${esc(D.TYPES[d.type][0])}</b><small>${esc(d.name)}</small></span><span class="p">${esc(d.party)} ${P.tag(d.co)}<small>${esc(d.recs.slice(0, 2).join(' · '))}</small></span><span class="w">${d.date.replace(' 2026', '')}<small>${esc(d.by.split(' ')[0])}</small></span></button>`).join('');
    const lib = `<div class="dc-2">${TB.card({ title: 'All papers', sub: '<span id="dc-n"></span>', flush: true, body: `<div class="dc-tools"><div class="q"><input type="search" id="dc-q" value="${esc(params.q || '')}" placeholder="Party, lot code, bill no. or type" aria-label="Search documents"><select id="dc-m" aria-label="Month"><option value="">All months</option>${months.map((m) => `<option>${m}</option>`).join('')}</select></div><div class="chips row" data-single="1">${GROUP.map(([k, t], i) => `<button type="button" class="chip${i ? '' : ' on'}" data-g="${k}">${t}</button>`).join('')}</div></div><div class="dc-list">${list}</div><div class="empty" id="dc-e" hidden>No paper matches. Clear the search or pick All.</div>` })}<div class="dc-pv" id="dc-pv">${cur ? this.preview(cur) : ''}</div></div>
      <div style="margin-top:16px">${TB.note('Papers are pictures or PDFs kept with the company\'s own data. The pictures here are drawings, there are no real files in this mock. Papers the system makes itself open as a print preview.')}</div>`;

    const age = (r) => Math.round((Date.parse('26 Dec 2026') - Date.parse(r.date)) / 864e5);
    const gapT = (rows, tone, word) => TB.table({ cols: [
      { k: 'c', t: 'Paper', f: (c) => `<b>${c.t}</b><span class="sub">${c.st === 'missing' ? 'Not added yet' : c.why}</span>` },
      { k: 'r', t: 'Record', nowrap: true, f: (r, x) => recLink(r.id) + `<span class="sub">${D.RECTYPE[r.type]}${x.also ? ' · also ' + P.link(x.also) : ''}</span>` }, { k: 'p', t: 'Party', nowrap: true, f: (v, x) => `${x.r.party} ${P.tag(x.r.co)}` },
      { k: 'd', t: 'Record is', num: true, nowrap: true, f: (v, x) => (age(x.r) ? age(x.r) + (age(x.r) === 1 ? ' day old' : ' days old') : 'from today') }, { k: 's', t: '', f: (v, x) => TB.pill(x.c.st === 'late' ? 'Late' : word, tone) },
      { k: 'a', t: '', f: (v, x) => (tone === 'bad' ? `<button type="button" class="btn sm" data-dc-add>${x.c.st === 'late' ? 'Remind' : 'Add'}</button>` : '') },
    ], rows });
    const miss = `<div class="stack">${TB.card({ title: 'Missing or late', sub: 'Add them now, the GST and audit work needs them', flush: true, body: gapT(gaps, 'bad', 'Missing') })}</div>`, later = `<div class="stack">${TB.card({ title: 'Will come later', sub: 'Nothing to do yet', flush: true, body: gapT(waits, 'info', 'Will come') })}</div>`;
    const audit = `<div class="stack">${TB.card({ title: 'Download for the auditor', sub: `One folder for each firm and month, sorted by record · ${P.whose()}`, flush: true, body: TB.table({ cols: [{ k: 'm', t: 'Month', nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 'b', t: 'Bills', num: true }, { k: 'e', t: 'E-way bills', num: true }, { k: 'n', t: 'Notes', num: true }, { k: 'o', t: 'Other', num: true }, { k: 't', t: 'All', num: true, f: (v) => `<b>${v}</b>` }, { k: 'x', t: '', f: () => TB.btn('Download all', 'sm') }],
      rows: months.map((m) => { const a = docs.filter((d) => mon(d) === m), c = (g) => a.filter((d) => grp(d) === g).length; return { m, b: c('bill'), e: c('ewb'), n: c('note'), o: a.length - c('bill') - c('ewb') - c('note'), t: a.length }; }), foot: Object.assign({ m: 'Total', t: docs.length }, ...[['b', 'bill'], ['e', 'ewb'], ['n', 'note']].map(([k, g]) => ({ [k]: docs.filter((d) => grp(d) === g).length })), { o: docs.filter((d) => !['bill', 'ewb', 'note'].includes(grp(d))).length }) }) })}
      ${TB.card({ title: 'Who sees what', body: TB.dl([['Supervisor', 'Adds and sees papers of the own unit, without rupee papers'], ['Admin', 'Sees all papers'], ['Super admin', 'Sees all papers and can remove one, with a reason'], ['Kept for', 'As long as the company keeps its data here']]) })}</div>`;
    const tab = ['lib', 'missing', 'later', 'audit'].includes(params.tab) ? params.tab : 'lib';
    return css + `<div class="stack">${lockd}${kpis}${TB.tabs([{ k: 'lib', t: 'All documents', cnt: docs.length, html: lib }, { k: 'missing', t: 'Missing documents', cnt: gaps.length, html: miss }, { k: 'later', t: 'Will come later', cnt: waits.length, html: later }, { k: 'audit', t: 'For the auditor', html: audit }], tab)}</div>`;
  },
  preview(d) {
    const P = TB.purchase, D = TB.docs, esc = TB.esc, own = D.printNo(d), cases = d.recs.filter((r) => P.get(r)), codes = d.recs.filter((r) => /^[YTBRDP]-/.test(r));
    return TB.card({ title: D.TYPES[d.type][0], sub: esc(d.name), body: `<div class="pic">${D.thumb(d.type, 'big', d.name)}</div>${TB.dl([['Our firm', esc(P.firm(d.co).name)], ['Party', esc(d.party)], ['Added by', esc(d.by)], ['Date', d.date], ['Unit', d.unit ? P.unitName(d.unit) : 'Office'], ['Seen by', D.isMoney(d) ? 'Admins only' : 'Supervisors and admins']])}
      <div class="pu-sec">Used in</div><div class="dc-links">${cases.map(P.link).join('')}${codes.map((c) => TB.tag(c)).join('')}</div>${cases.map((c) => `<p class="sm muted" style="margin-top:6px">${esc(P.get(c).title)}</p>`).join('')}
      <div class="row" style="margin-top:14px">${own ? `<a class="btn primary" href="${D.href(d)}">Print preview</a>` : TB.btn('Open', 'primary')}${TB.btn('Download')}</div>` });
  },
  mount(page) {
    const el = page.querySelector('.stack'); /* the page element stays when the screen changes, this box does not */
    if (!el || !el.querySelector('#dc-q')) return;
    TB.purchase.showTab(el);
    const q = el.querySelector('#dc-q'), m = el.querySelector('#dc-m'), rows = [...el.querySelectorAll('.dc-row')]; let g = 'all';
    const apply = () => { const s = q.value.trim().toLowerCase(); let n = 0; rows.forEach((r) => { const ok = (g === 'all' || r.dataset.g === g) && (!m.value || r.dataset.m === m.value) && (!s || r.dataset.q.includes(s)); r.hidden = !ok; if (ok) n++; }); el.querySelector('#dc-n').textContent = `Showing ${n} of ${rows.length}, newest first`; el.querySelector('#dc-e').hidden = n > 0; };
    q.addEventListener('input', apply); m.addEventListener('change', apply);
    el.querySelectorAll('.dc-tools .chip').forEach((c) => c.addEventListener('click', () => { g = c.dataset.g; apply(); }));
    el.addEventListener('click', (e) => {
      const r = e.target.closest('.dc-row'), a = e.target.closest('[data-dc-add]');
      if (a) { a.textContent = 'Opens camera or files'; a.disabled = true; return; }
      if (!r) return;
      rows.forEach((x) => x.classList.toggle('on', x === r));
      const pv = el.querySelector('#dc-pv'); pv.innerHTML = this.preview(TB.DOCS.find((d) => d.id === r.dataset.doc));
      if (pv.getBoundingClientRect().top > innerHeight * 0.6) pv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    apply();
  },
});
