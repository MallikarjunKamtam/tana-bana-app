/* Weaving entry: one shift sheet per supervisor, one row per loom. Notebook page "Weaving" plus its side list of lost time. */
TB.screen({
  id: 'weaving',
  title: 'Weaving entry',
  sub: 'Shift sheet of one supervisor. Each weaver has a block with all his looms. Running time and the six stoppage reasons must add up to the time that has passed.',
  actions: () => TB.btn('Print blank sheet') + TB.btn('Save draft') + TB.btn('Send for approval', 'primary'),
  render({ db, state, params }) {
    const SHIFT = TB.ls.NOW.min; /* minutes of this shift that have passed. The full shift comes from the shift setup */
    const R = db.lossReasons; /* mseb, breakdown, beam, emp, knot, jobber: same order as the notebook */
    const nb = (n) => `<span class="nb" title="Item ${n} in the notebook">${n}</span>`;
    /* the sheet belongs to one supervisor, so the unit comes from the supervisor. Unit or company in the top bar picks another sheet */
    const LS = TB.ls, C = TB.calc, units = LS.units(state);
    if (!units.length) return LS.empty();
    const U = units[0], SHEET = { u1: { sr: 1181, groups: [[1, 20], [21, 40]] }, u4: { sr: 1221, groups: [[41, 48]] }, u5: { sr: 1229, groups: [[49, 52]] } }[U];
    const g = Number(params.g) === 1 || SHEET.groups.length === 1 ? 0 : 1; /* looms 21 to 40 first: loom 27 is in this half */
    [SHEET.from, SHEET.to] = SHEET.groups[g]; SHEET.sup = LS.SUP[U].A; SHEET.sub = `${TB.esc(LS.co(LS.unit(U).co).name)} · ${db.loomTypes[LS.loom(SHEET.from).type].toLowerCase()}`;
    const unitName = LS.unit(U).name, NOW = LS.NOW, FH = C.shiftHours(U, 'A'), FULL = FH * 60, S1 = C.shiftOf(U, 'A'), HF = C.shiftHours('u1', 'A', '2026-11-26') * 60;
    const rpmOf = (no) => LS.loom(no).rpm;
    const rows = LS.nos(SHEET.from, SHEET.to).map((no) => { const x = LS.sheet(no), l = x.l; return Object.assign(x, { sr: SHEET.sr + no - SHEET.groups[0][0], loom: no, weaver: x.w, beam: l.beam, size: x.m || l.beam ? LS.pName(l) : '', ppi: l.beam ? LS.ppi(l.sku) : 0 }); });
    const idle = rows.filter((r) => r.m === 0).length, working = rows.length - idle;

    const sum1 = LS.sum, sum = (f) => rows.reduce((s, r) => s + f(r), 0);
    const totM = sum((r) => r.m), totP = sum((r) => r.pcs), totRun = sum((r) => r.run);
    const lostBy = R.map((_, j) => sum((r) => r.lost[j]));
    const bad = rows.filter((r) => r.tot !== SHIFT);
    const effAll = (totRun / (rows.length * SHIFT)) * 100;

    const css = `<style>
      .wv-head { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)) auto; gap: 12px 18px; align-items: end; }
      .wv-head .k { font-size: 11.5px; color: var(--muted); font-weight: 600; display: flex; gap: 5px; align-items: center; }
      .wv-head .v { font-size: 15px; font-weight: 650; color: var(--head); }
      .wv-chk { display: flex; gap: 12px; align-items: center; padding: 10px 14px; border-radius: 8px; background: var(--bad-soft); color: color-mix(in srgb, var(--bad) 75%, var(--text)); font-size: 13px; border-left: 5px solid var(--bad); }
      .wv-chk b { color: color-mix(in srgb, var(--bad) 55%, var(--text)); }
      .wv-chk .ok { color: var(--ok); font-weight: 650; }
      .wv-chk.wv-ok { background: var(--ok-soft); color: color-mix(in srgb, var(--ok) 72%, var(--text)); border-left-color: var(--ok); }
      .wv-chk.wv-ok b { color: color-mix(in srgb, var(--ok) 50%, var(--text)); }
      .wv-head .v .lu-c { margin-right: 4px; }
      .wv-sheet { font-size: 12.5px; }
      .wv-sheet th { white-space: nowrap; vertical-align: bottom; line-height: 1.5; }
      .wv-sheet th.lz { text-align: center; }
      .wv-sheet .tag { font-size: 11px; padding: 0 6px 0 4px; }
      .wv-sheet thead tr.g th { background: var(--line-2); text-align: center; font-size: 10.5px; border-bottom: 1px solid var(--line); border-left: 1px solid var(--line); }
      .wv-sheet thead tr.g th:first-child { border-left: 0; }
      .wv-sheet td, .wv-sheet th { padding: 5px 4px; }
      .wv-sheet td:first-child, .wv-sheet th:first-child { padding-left: 12px; }
      .wv-sheet td.lz, .wv-sheet th.lz { background: color-mix(in srgb, var(--haldi) 7%, var(--surface)); }
      .wv-sheet thead th.lz { background: color-mix(in srgb, var(--haldi) 14%, var(--surface-2)); }
      .wv-sheet input { width: 46px; height: 28px; border: 1px solid var(--field-line); border-radius: 6px; text-align: right; padding: 0 6px; font-variant-numeric: tabular-nums; font-size: 12.5px; background: var(--field); }
      .wv-sheet input.z { color: color-mix(in srgb, var(--muted) 55%, var(--field)); }
      .wv-sheet input.rem { width: 118px; text-align: left; }
      .wv-sheet tr.bad td { background: var(--bad-soft) !important; }
      .wv-sheet tr.bad input { border-color: color-mix(in srgb, var(--bad) 50%, var(--field)); }
      .wv-sheet tr.idle td { color: var(--muted); }
      .wv-sheet .tt { font-weight: 700; font-variant-numeric: tabular-nums; text-align: right; }
      .wv-sheet .sd { font-size: 11.5px; color: var(--muted); white-space: nowrap; line-height: 1.3; }
      .wv-sheet .sd b { display: block; color: var(--text); font-weight: 600; font-size: 12px; }
      .wv-sheet tfoot td { padding: 7px 6px; }
      .wv-sheet tr.wv-w td { background: var(--surface-2); padding: 7px 12px; border-top: 2px solid var(--line); } .wv-wh { display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: center; font-size: 12.5px; color: var(--muted); } .wv-wh b { color: var(--head); } .wv-wh .av { width: 24px; height: 24px; font-size: 10px; }
      .wv-two2 { display: grid; gap: 4px; font-size: 12px; } .wv-two2 span b { color: var(--head); }
      .wv-dot { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 4px; vertical-align: 0; }
      .wv-doff { display: flex; gap: 14px; align-items: center; background: var(--st-roll-bg); color: var(--st-roll-fg); border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; }
      .wv-doff .tag { font-size: 15px; }
      @media (max-width: 1100px) { .wv-head { grid-template-columns: repeat(3, minmax(0, 1fr)); } .wv-two { grid-template-columns: minmax(0, 1fr); } }
      @media (max-width: 600px) {
        .wv-head { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 14px; }
        .wv-head > :last-child { grid-column: 1 / -1; }
        .wv-chk { flex-wrap: wrap; padding: 10px 12px; }
        .wv-chk .btn.right { margin-left: 0; }
        .wv-doff { flex-wrap: wrap; gap: 8px 14px; }
        .wv-sheet input { height: 34px; }
      }
    </style>`;

    const head = TB.card({
      title: 'Shift sheet', sub: `${TB.esc(unitName)} · ${SHEET.sub} · looms ${SHEET.from} to ${SHEET.to}`,
      right: TB.pill('Draft, shift is running', 'warn'),
      body: `<div class="wv-head">
        <div><div class="k">Date ${nb(1)}</div><div class="v">26 Dec 2026</div></div>
        <div><div class="k">Shift · ${SHIFT} of ${FULL} min gone</div><div class="v">A · ${S1.s} to ${S1.e}</div></div>
        <div><div class="k">Supervisor</div><div class="v">${TB.emp(SHEET.sup[0], SHEET.sup[1])}</div></div>
        <div><div class="k">Unit <span class="sm muted" style="font-weight:400">from the supervisor</span></div><div class="v">${TB.unitTag(U)}</div></div>
        <div><div class="k">Last saved</div><div class="v">${NOW.t} <span class="sm muted">by ${SHEET.sup[0]}</span></div></div>
        <div><div class="k">Looms ${nb(3)} <span class="sm muted" style="font-weight:400">only this unit</span></div><div class="seg" data-single="1">${SHEET.groups.map(([a, b]) => `<button type="button" data-g="${a === 1 ? 1 : 2}" class="${a === SHEET.from ? 'on' : ''}">${TB.loom([a, b], { text: true })}</button>`).join('')}</div></div>
      </div>`,
    });

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Metres this sheet', value: TB.n(totM), unit: 'm', sub: `${rows.length} looms · ${TB.esc(unitName.split(' · ')[0])} · shift A`, tone: 'brand' })}
      ${TB.kpi({ label: 'Pieces', value: TB.n(totP), unit: 'pcs', sub: rows.some((r) => r.across > 1) ? 'looms ' + rows.filter((r) => r.across > 1).map((r) => r.loom).join(' and ') + ' weave 2 across' : 'pieces on the loom, not yet cut', tone: 'brand' })}
      ${TB.kpi({ label: 'Efficiency (running time)', value: TB.n(effAll, 1), unit: '%', sub: (idle ? working + ' looms only: ' + TB.n((totRun / (working * SHIFT)) * 100, 1) + '% · ' : '') + 'target 85%', tone: 'warn' })}
      ${TB.kpi({ label: 'Rows that do not add up', value: String(bad.length), unit: 'row', sub: 'must be fixed before sending', tone: bad.length ? 'bad' : 'ok' })}
    </div>`;

    const check = bad.length
      ? `<div class="wv-chk"><div><b>Check at ${NOW.t}: running + lost = ${SHIFT} min so far, ${FULL} at ${S1.e}.</b> <span class="ok">${rows.length - bad.length} of ${rows.length} looms add up.</span> ${TB.loom(30, { long: true })} adds to <b>${bad[0].tot} min</b>: ${SHIFT - bad[0].tot} min are not entered under any reason. Ask Tukaram Chavan and fill the right reason, or correct the running time.</div><button type="button" class="btn sm right" data-go="wv-row-30">Go to ${TB.loom(30, { long: true, text: true })}</button></div>`
      : `<div class="wv-chk wv-ok"><div><b>Check at ${NOW.t}: running + lost = ${SHIFT} min so far, ${FULL} at ${S1.e}.</b> All ${rows.length} looms add up. The sheet can be sent after ${S1.e}.</div></div>`;

    const x0 = rows.find((r) => r.loom === 27) || rows[1], type0 = LS.loom(x0.loom).type;
    const speed = C.box('Check: metres against loom speed', `<div class="row" style="gap:6px 12px"><span id="wv-speed">${C.chip(sum((r) => r.exp), totM, 'm', TB.STANDARDS.tol.loom)}</span><span class="sm muted">all looms on this sheet, at the minutes they ran</span></div>
      ${C.line(12, `${TB.loom(x0.loom, { text: true })}: ${rpmOf(x0.loom)} RPM × ${x0.run} min ÷ (${x0.ppi} picks × 39.37) = ${TB.n(x0.exp)} m. Entered ${x0.m} m`)}
      ${C.line(12, `Full shift at the ${TB.STANDARDS.loom[type0].eff}% target: ${TB.n(C.loomMetres(rpmOf(x0.loom), FH, TB.STANDARDS.loom[type0].eff, x0.ppi))} m`)}${C.line(13, `${x0.run} ÷ ${SHIFT} × 100 = ${TB.n(C.loomEff(x0.run, SHIFT), 1)}%`)}`);

    const cell = (id, v, cls = '') => `<input id="${id}" type="text" inputmode="numeric" value="${v}" class="${v === 0 ? 'z ' : ''}${cls}" aria-label="${id.replace(/-/g, ' ')}">`;
    const tr = (r) => `<tr id="wv-row-${r.loom}" class="${r.tot !== SHIFT ? 'bad' : r.m === 0 ? 'idle' : ''}" data-row="${r.loom}" data-rpm="${rpmOf(r.loom)}" data-ppi="${r.ppi}" data-pm="${r.l.beam ? (LS.rec(r.loom) || { pieceM: 21 * C.M_IN + 0.01 }).pieceM : ''}" data-ac="${r.across}">
        <td class="nowrap">${TB.loom(r.loom)}<span class="sub">Sr. ${r.sr}</span></td>
        <td class="nowrap">${r.split ? `<div class="wv-two2">${r.split.map((x) => `<span><b>${TB.esc(x.w)}</b><br>${x.from} to ${x.to} · ${x.m} m</span>`).join('')}</div>` : `${TB.esc(r.weaver)}<br><button type="button" class="btn sm ghost" style="padding:0 4px;height:22px;font-size:11.5px">Share this loom</button>`}</td>
        <td>${r.beam ? TB.tag(r.beam) : '<span class="muted">no beam</span>'}</td>
        <td><div class="sd">${r.size ? `<b>${r.size.split(' · ')[0].replace(' towel', '')}</b>${TB.esc(r.size.split(' · ')[1])}${r.across > 1 ? `<br><b style="color:var(--brand)">${r.across} across</b>` : ''}` : '-'}</div></td>
        <td>${cell('wv-' + r.loom + '-m', r.m)}${r.ppi ? `<span class="sub" data-exp>exp. ${TB.n(r.exp)}</span>` : ''}</td>
        <td>${cell('wv-' + r.loom + '-pcs', r.pcs)}</td>
        <td>${cell('wv-' + r.loom + '-run', r.run)}</td>
        ${r.lost.map((x, j) => `<td class="lz">${cell('wv-' + r.loom + '-' + R[j].k, x)}</td>`).join('')}
        <td class="tt" data-tot>${r.tot}${r.tot !== SHIFT ? `<span class="sub" style="color:var(--bad);font-weight:600">${r.tot - SHIFT} min</span>` : ''}</td>
        <td class="tt" data-eff>${TB.n((r.run / SHIFT) * 100, 1)}%</td>
        <td>${cell('wv-' + r.loom + '-rem', TB.esc(r.rem), 'rem')}</td>
      </tr>`;
    /* a block per weaver. A shared loom sits in the block of the weaver who finished the shift */
    const names = [...new Set(rows.map((r) => r.weaver))];
    const blocks = names.map((w) => { const rs = rows.filter((r) => r.weaver === w), load = LS.load(w, rs.map((r) => r.loom), SHIFT / 60), m = LS.today(w); return `<tr class="wv-w"><td colspan="16"><div class="wv-wh">${TB.av(w)}<b>${TB.esc(w)}</b><span>${rs.length} loom${rs.length > 1 ? 's' : ''}</span><span><b>${TB.n(m)} m</b> his own, of ${TB.n(load.m)} m expected by ${NOW.t}</span><span>${TB.n((sum1(rs, (r) => r.run) / (rs.length * SHIFT)) * 100, 1)}% running</span>${LS.TRAINEES[w] ? TB.pill('Trainee', 'info') : load.tone === 'warn' ? TB.pill(load.n - load.def + ' above normal', 'warn') : ''}</div></td></tr>` + rs.map(tr).join(''); }).join('');
    const sheet = TB.card({
      title: TB.loom([SHEET.from, SHEET.to], { long: true, text: true }), sub: 'One block for each weaver with all his looms. Type in the white boxes. Total and efficiency work themselves out.', flush: true,
      right: `${TB.legend(R.map((r) => ({ c: r.c, t: r.t })))}`,
      body: `<div class="scroll-x"><table class="tbl wv-sheet">
        <thead>
          <tr class="g"><th colspan="4">Loom and beam</th><th colspan="2">Output</th><th>Time</th><th colspan="6" class="lz">Minutes lost (notebook side list, 1 to 6)</th><th colspan="2">Check</th><th></th></tr>
          <tr>
            <th>Sr. no. ${nb(1)}<br>Loom ${nb(3)}</th><th>Weaver ${nb(5)}</th><th>Beam code ${nb(2)}</th><th>Size ${nb(4)}, design</th>
            <th class="num">Metres</th><th class="num">Pcs</th><th class="num">Run</th>
            ${R.map((r, j) => `<th class="lz num" title="${TB.esc(r.t)}">${nb(j + 1)}<br><span class="wv-dot" style="background:${TB.tc(r.c)}"></span>${['MSEB', 'Brkdn', 'Beam', 'Emp', 'Knot', 'Jobber'][j]}</th>`).join('')}
            <th class="num">Total</th><th class="num">Eff.</th><th>Remarks</th>
          </tr>
        </thead>
        <tbody>${blocks}</tbody>
        <tfoot><tr><td colspan="4">${rows.length} looms</td><td class="num" data-sum="m">${TB.n(totM)}</td><td class="num" data-sum="pcs">${TB.n(totP)}</td><td class="num" data-sum="run">${TB.n(totRun)}</td>
          ${lostBy.map((v, j) => `<td class="num lz" data-sum="${R[j].k}">${TB.n(v)}</td>`).join('')}
          <td class="num">${TB.n(sum((r) => r.tot))}<span class="sub">of ${TB.n(rows.length * SHIFT)}</span></td><td class="num">${TB.n(effAll, 1)}%</td><td></td></tr></tfoot>
      </table></div>`,
    });

    /* hero entry: loom 27, 26 Nov 2026, the shift that made roll R-NOV26-142 */
    const hero = [{ t: 'Running', v: 403, c: '#17845a' }, { t: R[0].t, v: 19, c: R[0].c }, { t: R[1].t, v: 14, c: R[1].c }, { t: R[2].t, v: 10, c: R[2].c }, { t: R[3].t, v: 0, c: R[3].c }, { t: R[4].t, v: 24, c: R[4].c }, { t: R[5].t, v: 10, c: R[5].c }];
    const detail = TB.card({
      title: 'Unit 1 · Loom 27 · 26 Nov 2026 · shift A', sub: 'A past entry, as it looks after approval. The roll was doffed in this shift.', right: TB.pill('Approved · locked', 'ok'),
      body: `<div class="row between" style="margin-bottom:10px"><div class="row">${TB.emp('Imran Shaikh', 'Weaver · E-104')}${TB.tag('B-NOV26-031')}</div><div class="sm muted">Bath towel 30 × 60 · 450 GSM plain dobby</div></div>
        <div class="grid g4" style="gap:10px;margin-bottom:14px">
          <div><div class="sm muted">Metres, this shift</div><b style="font-size:20px">33 m</b></div>
          <div><div class="sm muted">Roll, 9 shifts</div><b style="font-size:20px">284 m</b></div>
          <div><div class="sm muted">Roll pieces, weight</div><b style="font-size:20px">184 · 96 kg</b></div>
          <div><div class="sm muted">Roll</div><div style="margin-top:4px">${TB.tag('R-NOV26-142')}</div></div>
        </div>
        <div class="sm b" style="margin-bottom:6px">Where the ${HF} minutes went: running 84%, lost 16%</div>
        ${TB.stack100(hero.filter((h) => h.v > 0))}
        <div style="margin-top:12px">${TB.hbars(hero.slice(1).map((h) => ({ t: h.t, v: h.v, c: h.c })), { max: 30, fmt: (v) => `${v} min · ${TB.pct((v / HF) * 100, 0)}` })}</div>
        <div style="margin-top:12px" class="row">${C.chip(284 * C.recipe('BT-3060-450').kgm.total, 96, 'kg', TB.STANDARDS.tol.weight, { d: 1 })}${C.chip(C.rollPieces(284, 1.524, 0.015, 1), 184, 'pcs', TB.STANDARDS.tol.pieces)}${C.chip(C.loomMetres(150, HF / 60, C.loomEff(403, HF), 47), 33, 'm', TB.STANDARDS.tol.loom, { e: 'Shift expected' })}</div>
        <div class="sm b" style="margin:14px 0 6px">How the roll grew</div>${LS.rollTable('R-NOV26-142')}
        ${C.how([[13, `403 ÷ ${HF} × 100 = 84%`], [12, '150 RPM × 403 min ÷ (47 picks × 39.37) = 33 m in this shift'], [10, '284 m × 0.338 kg a metre = 95.9 kg'], [15, '284 ÷ (1.524 + 0.015) = 184 pieces']])}
        <p class="sm muted" style="margin-top:12px">Sent by Prakash Yemul 26 Nov 15:20 · approved by Meera Kulkarni 26 Nov 17:05 · changed 27 Nov 10:12: metres 29 to 33, so the roll went from 280 to 284, reason "recount".</p>`,
    });

    const no0 = U === 'u1' ? 28 : U === 'u4' ? 42 : 50, code = { 28: 'R-DEC26-389', 42: 'R-DEC26-390' }[no0], RL = LS.ROLLS[code], l0 = LS.loom(no0), dm = RL ? RL.m : 268, sh0 = LS.sheet(no0);
    const D = { loom: no0, type: db.loomTypes[l0.type].toLowerCase(), roll: code || 'R-DEC26-391', beam: l0.beam, weaver: sh0.w, m: dm, pcs: LS.pcs(no0, dm), kg: Math.round(LS.kg(no0, dm)), at: { 28: '12:05', 42: '11:40', 50: '10:50' }[no0], n: RL ? RL.e.length : 6, rem: { 28: 'Selvedge clean. 2 short picks marked with chalk at 140 m.', 42: 'No defects marked.', 50: 'Paisley border even. No defects marked.' }[no0] };
    const doff = TB.card({
      title: 'Doff roll', sub: `Cut the woven fabric off ${TB.loom(D.loom, { long: true, text: true })} and give it a roll code`,
      body: `<div class="wv-doff"><span class="sm">New roll code</span>${TB.tag(D.roll, true)}<span class="sm">made when you save</span></div>`
        + TB.form([
          { l: 'Unit', v: unitName, auto: true, hint: 'From the supervisor' },
          { l: 'Loom', v: `Loom ${D.loom} · ${D.type}`, type: 'select', opts: rows.filter((r) => r.m > 0 && r.loom !== D.loom).map((r) => `Loom ${r.loom}`), req: true, hint: 'Only looms of this unit' },
          { l: 'Beam', v: D.beam, auto: true, hint: 'Pile beam on the loom' },
          { l: 'Doffed by', v: D.weaver, auto: true, hint: 'The other weavers of this roll are kept too' },
          { l: 'Date and shift', v: '26 Dec 2026 · A', auto: true },
          { l: 'Metres on roll', v: String(D.m), unit: 'm', auto: true, hint: `Sum of ${D.n} shifts since the last doff` },
          { l: 'Pieces', v: String(D.pcs), unit: 'pcs', req: true, hint: `${LS.across(no0)} across the loom` },
          { l: 'Weight', v: String(D.kg), unit: 'kg', req: true, hint: 'Read from the roll scale' },
          { l: 'Doffed at', v: D.at, add: true },
          { l: 'Remarks', v: D.rem, type: 'area', add: true, span: 4 },
        ], 'c2')
        + (() => { const r = LS.rec(no0), T = TB.STANDARDS.tol; return `<div style="margin-top:12px">${C.box('Expected for this roll', `<div class="row" style="gap:6px 8px">${C.chip(D.m * r.kgm.total, D.kg, 'kg', T.weight, { d: 1 })}${C.chip(C.rollPieces(D.m, r.lenM, r.hemM, r.across), D.pcs, 'pcs', T.pieces)}</div>${C.line(10, `${D.m} m × ${TB.n(r.kgm.total, 3)} kg a metre`)}${C.line(15, `${D.m} m ÷ ${TB.n(r.pieceM, 3)} m a piece`)}`)}</div>`; })()
        + (RL ? `<div class="sm b" style="margin:14px 0 6px">Shifts on this roll</div>${LS.rollTable(code)}` : '') + `<div class="row" style="margin-top:14px">${TB.btn('Doff and print roll tag', 'primary')}${TB.btn('Open fabric rolls', '', '#/rolls')}</div>`,
    });

    return css + `<div class="stack">
      ${head}
      ${kpis}
      ${check}
      ${sheet}
      ${speed}
      ${TB.note('The sheet belongs to one supervisor, so its unit comes from the supervisor and the loom list shows only that unit\'s looms. Prakash Yemul fills Unit 1 (looms 1 to 40), Ramdas Phadke Unit 4 (41 to 48), Shailesh Nandal Unit 5 (49 to 52). Pick the unit in the top bar to see that sheet.')}
      ${TB.note('The weavers and their looms come from Loom allocation, so one weaver with 2, 3 or 4 looms is one block and is filled in one go. When two weavers use a loom in the same shift, tap "Share this loom": each one gets his own time and metres, for pay and for the lot trace. See loom 34.')}
      ${TB.note(`Notebook items 1 to 5 are the first columns. The six reasons from the list beside them are the minute columns. Running plus the six reasons must equal the shift time on every loom (${FULL} min at the end, set on Units and machines), so the month always adds to 100%.`)}
      <div class="grid g2 wv-two">${detail}${doff}</div>
      ${TB.note('Approval path: the supervisor fills the sheet and taps "Send for approval". An admin checks it and approves. The entry then locks. A change after approval needs a reason and goes into the audit log, as with Unit 1 · Loom 27 on 26 Nov. Open question: should the owner see every change, or only changes above 5%?')}
    </div>`;
  },
  mount(el) {
    el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { const r = el.querySelector('#' + b.dataset.go); if (r) r.scrollIntoView({ block: 'center' }); }));
    const gs = el.querySelectorAll('[data-g]'); gs.forEach((b) => b.addEventListener('click', () => { location.hash = '#/weaving?g=' + b.dataset.g; }));
    const SHIFT = TB.ls.NOW.min, keys = ['mseb', 'breakdown', 'beam', 'emp', 'knot', 'jobber'];
    el.querySelectorAll('tr[data-row]').forEach((tr) => {
      const loom = tr.dataset.row, val = (k) => Number((el.querySelector('#wv-' + loom + '-' + k) || {}).value) || 0;
      tr.addEventListener('input', (e) => {
        /* metres typed: pieces = metres ÷ piece length, rounded down, × towels across */
        if (e.target.id === 'wv-' + loom + '-m' && Number(tr.dataset.pm)) el.querySelector('#wv-' + loom + '-pcs').value = TB.calc.rollPieces(val('m'), Number(tr.dataset.pm), 0, Number(tr.dataset.ac));
        const run = val('run'), tot = run + keys.reduce((s, k) => s + val(k), 0);
        tr.querySelector('[data-tot]').innerHTML = tot + (tot !== SHIFT ? `<span class="sub" style="color:var(--bad);font-weight:600">${tot - SHIFT} min</span>` : '');
        tr.querySelector('[data-eff]').textContent = ((run / SHIFT) * 100).toFixed(1) + '%';
        tr.classList.toggle('bad', tot !== SHIFT);
        speed();
      });
    });
    function speed() {
      let e = 0, a = 0;
      el.querySelectorAll('tr[data-row]').forEach((tr) => {
        const v = (k) => Number((el.querySelector('#wv-' + tr.dataset.row + '-' + k) || {}).value) || 0, s = tr.querySelector('[data-exp]');
        a += v('m'); if (!s) return;
        if (!Number(tr.dataset.ppi)) return; const x = TB.calc.loomMetres(Number(tr.dataset.rpm), 1, 100, Number(tr.dataset.ppi)) * (v('run') / 60); e += x; s.textContent = 'exp. ' + TB.n(x);
      });
      el.querySelector('#wv-speed').innerHTML = TB.calc.chip(e, a, 'm', TB.STANDARDS.tol.loom);
    }
  },
});
