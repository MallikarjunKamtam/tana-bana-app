/* Loom floor: live board of the 52 looms, one block per weaving unit (Unit 1: 1-40, Unit 4: 41-48, Unit 5: 49-52), with its company.
   Built from the supervisors' stoppage entries. Respects the company and unit filters of the top bar. ?view=spec colours the looms by running spec. */
TB.screen({
  id: 'looms',
  title: 'Loom floor',
  get sub() { return `52 looms in three units: 40 in Unit 1, 8 in Unit 4, 4 in Unit 5. Shift A, ${TB.calc.shiftTxt('u1', 'A')}. Board as of ${TB.ls.NOW.t}, from the supervisors' stoppage entries.`; },
  actions: () => TB.btn('Loom allocation', '', '#/loom-allot') + TB.btn('Open weaving entry', '', '#/weaving') + TB.btn('Record a stoppage', 'primary'),
  render({ db, state, params }) {
    const LS = TB.ls, GONE = LS.NOW.min, week = LS.daily('dec').slice(-7).map((x) => Math.round(x.eff * 10) / 10), yest = week[5], view = ['eff', 'beam', 'spec'].includes(params.view) ? params.view : 'status';
    const all = db.looms.map((l) => Object.assign({}, l, { left: l.no === 27 ? 310 : Math.round((l.beamLeft / 100) * 2300), leftPct: l.beamLeft }));
    const UNITS = { u1: [['JP', 1, 40]], u4: [['DR', 41, 48]], u5: [['JR', 49, 52]] };
    const pick = state.unit || 'all', show = LS.units(state);
    const uName = (u) => (db.units.find((x) => x.id === u) || {}).name || 'Unit ' + TB.unitNo(u);
    const moved = Object.fromEntries((db.loomMoves || []).map((m) => [m.no, m]));

    const css = `<style>
      .lm-strip { display: flex; gap: 8px; flex-wrap: wrap; }
      .lm-chip { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); border-left: 5px solid var(--c); border-radius: 7px; padding: 5px 10px; background: var(--surface); font-size: 12.5px; cursor: pointer; }
      .lm-chip:hover { border-color: var(--line-strong); border-left-color: var(--c); }
      .lm-chip span { color: var(--muted); }
      .lm-chip em { font-style: normal; font-weight: 700; font-variant-numeric: tabular-nums; }
      .lm-u { border: 1px solid var(--lu-b); border-radius: 10px; padding: 0 12px 12px; }
      .lm-u + .lm-u { margin-top: 16px; }
      .lm-uh { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; margin: 0 -12px 12px; padding: 9px 12px; background: var(--lu-bg); border-bottom: 1px solid var(--lu-b); border-radius: 9px 9px 0 0; }
      .lm-uh h3 { margin: 0; font-size: 15px; color: var(--lu-fg); white-space: nowrap; }
      .lm-us { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 12.5px; color: var(--muted); }
      .lm-us b { color: var(--head); font-variant-numeric: tabular-nums; }
      .lm-sec + .lm-sec { margin-top: 14px; }
      .lm-sh { display: flex; align-items: center; gap: 8px 10px; margin-bottom: 8px; flex-wrap: wrap; }
      .lm-sh h4 { margin: 0; font-size: 13px; color: var(--head); }
      .lm-sh > span { font-size: 12px; color: var(--muted); }
      .lm-mvtag { font-size: 11.5px; color: var(--lu-fg); background: var(--surface); border: 1px dashed var(--lu-b); border-radius: 5px; padding: 0 6px; }
      .lm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(124px, 1fr)); gap: 8px; }
      .lm-t { position: relative; border: 1px solid var(--line); border-left: 5px solid var(--c); border-radius: 8px; padding: 7px 8px 7px 9px; background: color-mix(in srgb, var(--c) 7%, var(--surface)); font-size: 11.5px; line-height: 1.35; min-width: 0; cursor: pointer; }
      .lm-t:hover { border-color: var(--line-strong); border-left-color: var(--c); }
      .lm-t.lm-s-idle { background: repeating-linear-gradient(135deg, var(--surface-2) 0 7px, var(--surface) 7px 12px); }
      .lm-t.sel { outline: 2.5px solid var(--inv); outline-offset: 1px; }
      .lm-h { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
      .lm-h b { font-size: 17px; color: var(--head); font-variant-numeric: tabular-nums; }
      .lm-h b small { font-size: 10px; font-weight: 700; color: var(--lu-fg); margin-right: 2px; letter-spacing: .02em; }
      .lm-h span { font-weight: 700; font-variant-numeric: tabular-nums; font-size: 12.5px; }
      .lm-w { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .lm-d { color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .lm-r { color: var(--c); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; filter: brightness(.8); }
      .lm-t .tag { font-size: 10.5px; padding: 0 5px 0 4px; gap: 4px; margin: 3px 0 4px; }
      .lm-t .tag::before { width: 5px; height: 5px; }
      .lm-bar { height: 4px; border-radius: 3px; background: var(--line); overflow: hidden; }
      .lm-bar i { display: block; height: 100%; background: var(--st-warp); }
      .lm-bar.low i { background: var(--bad); }
      .lm-left { font-size: 10.5px; color: var(--muted); margin-top: 2px; }
      .lm-p h2 { margin: 0; font-size: 26px; color: var(--head); line-height: 1; }
      .lm-mv { display: flex; gap: 8px; align-items: center; font-size: 12.5px; background: var(--lu-bg); color: var(--lu-fg); border: 1px solid var(--lu-b); border-radius: 7px; padding: 6px 10px; margin-bottom: 12px; }
      .lm-mv b { color: var(--head); }
      .lm-log { display: grid; grid-template-columns: max-content minmax(0, 1fr) max-content; gap: 6px 10px; font-size: 12.5px; align-items: center; }
      .lm-log .tm { font-variant-numeric: tabular-nums; color: var(--muted); white-space: nowrap; }
      .lm-log .rs { display: flex; align-items: center; gap: 7px; }
      .lm-log .rs i { width: 9px; height: 9px; border-radius: 2px; flex: none; }
      .lm-log .mn { font-weight: 700; font-variant-numeric: tabular-nums; text-align: right; }
      .lm-sp { border-top: 1px solid var(--line-2); padding-top: 12px; margin-top: 14px; }
      .lm-sp h4 { font-size: 12px; color: var(--muted); margin: 0 0 6px; font-weight: 650; }
      @media screen { html[data-theme="dark"] .lm-r { filter: none; } html[data-theme="dark"] .lm-t { background: color-mix(in srgb, var(--c) 11%, var(--surface)); } html[data-theme="dark"] .lm-t.lm-s-idle { background: repeating-linear-gradient(135deg, var(--surface-2) 0 7px, var(--surface) 7px 12px); } }
      @media (max-width: 1100px) { .lm-sp svg { max-width: 520px; } }
      @media (max-width: 600px) { .lm-chip { min-height: 38px; } .lm-u { padding: 0 10px 10px; } .lm-uh { margin: 0 -10px 10px; padding: 9px 10px; } }
    </style>`;

    if (!show.length) {
      return css + LS.empty();
    }

    const looms = all.filter((l) => show.includes(l.unit));
    const R = Object.fromEntries(db.lossReasons.map((r) => [r.k, r]));
    const spec = Object.fromEntries(looms.map((l) => [l.no, LS.spec(l.no)]));
    const col = (l) => (view === 'spec' ? LS.ST[spec[l.no].st][2] : view === 'eff' ? (l.eff >= 85 ? 'var(--ok)' : l.eff >= 75 ? 'var(--warn)' : 'var(--bad)') : view === 'beam' ? (l.leftPct >= 40 ? 'var(--ok)' : l.leftPct >= 20 ? 'var(--warn)' : 'var(--bad)') : l.status === 'run' ? 'var(--ok)' : l.status === 'idle' ? '#9aa1b5' : TB.tc(R[l.status].c));
    const hm = (m) => (m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m + ' min');
    const stat = (ls) => {
      const run = ls.filter((l) => l.status === 'run');
      return { n: ls.length, run: run.length, stopped: ls.filter((l) => l.status !== 'run' && l.status !== 'idle').length, idle: ls.filter((l) => l.status === 'idle').length,
        eff: ls.reduce((s, l) => s + l.eff, 0) / ls.length, m: ls.reduce((s, l) => s + l.mtrs, 0), lost: ls.reduce((s, l) => s + l.stopMin, 0) };
    };
    const S = stat(looms);
    const one = show.length === 1;

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: one ? 'Looms running in ' + uName(show[0]).split(' · ')[0] : 'Looms running', value: S.run + `<small>of ${S.n}</small>`, sub: `${S.stopped} stopped${S.idle ? ` · ${S.idle} without a beam` : ''}`, tone: 'warn' })}
      ${TB.kpi({ label: 'Shift efficiency so far', value: TB.n(S.eff, 1), unit: '%', sub: one ? 'target 85%' : `target 85% · yesterday ${TB.n(yest, 1)}%`, delta: one ? null : Math.round((S.eff - yest) * 10) / 10, tone: 'warn', spark: one ? null : week.slice(0, 6).concat(Math.round(S.eff * 10) / 10) })}
      ${TB.kpi({ label: 'Metres this shift', value: TB.n(S.m), unit: 'm', sub: 'since 07:00 · ' + (one ? 'this unit' : 'all units'), tone: 'brand' })}
      ${TB.kpi({ label: 'Loom time lost now', value: hm(S.lost).replace(' min', ''), unit: 'min', sub: `open stoppages on ${S.stopped + S.idle} looms`, tone: 'bad' })}
    </div>`;

    const stopped = looms.filter((l) => l.status !== 'run');
    const strip = TB.card({
      title: 'Stopped looms', sub: 'Longest first. Tap one to see its log.',
      body: `<div class="lm-strip">${stopped.slice().sort((a, b) => b.stopMin - a.stopMin).map((l) => `<span class="lm-chip" data-loom="${l.no}" role="button" tabindex="0" style="--c:${col(l)}">${TB.loom(l.no)}<span>${TB.esc(l.reason)}</span><em>${hm(l.stopMin)}</em></span>`).join('') || '<span class="muted">No loom is stopped now.</span>'}</div>`,
    });

    /* selected loom: from the link, else the hero loom 27, else the first stopped loom of the unit shown */
    const want = Number(params.loom);
    const sel = looms.find((l) => l.no === want) || looms.find((l) => l.no === 27) || looms[0];

    const tile = (l) => {
      const run = l.status === 'run';
      const tag = l.beam ? TB.tag(l.beam) : '<span class="tag" style="opacity:.5">no beam</span>';
      return `<div class="lm-t lm-s-${l.status} lu-${l.unit}${l.no === sel.no ? ' sel' : ''}" data-loom="${l.no}"${view === 'spec' ? ' data-spec' : ''} role="button" tabindex="0" style="--c:${col(l)}" title="${TB.loom(l.no, { long: true, text: true })} · ${TB.esc(run ? 'Running' : l.reason)}">
        <div class="lm-h"><b><small>U${TB.unitNo(l.unit)}</small>${l.no}</b>${run ? `<span style="color:var(--ok)">${l.eff}%</span>` : `<span class="lm-r">${Math.floor(l.stopMin / 60)}h ${String(l.stopMin % 60).padStart(2, '0')}m</span>`}</div>
        <div class="lm-w">${l.status === 'emp' ? 'No weaver' : TB.esc(l.weaver)}</div>
        ${view === 'spec' ? `<div class="lm-d">${TB.esc(l.design)}</div><div class="lm-r">${spec[l.no].pend ? 'Change pending' : LS.ST[spec[l.no].st][0]}</div><div class="lm-d">${spec[l.no].x ? `${TB.n(spec[l.no].j.wt)} g · ${TB.n(spec[l.no].j.gsm)} GSM` : '-'}</div>` : run ? `<div class="lm-d">${TB.esc(l.design)}</div>` : `<div class="lm-r">${TB.esc(l.status === 'idle' ? 'No beam' : R[l.status].t)} · ${l.eff}%</div>`}
        ${tag}
        <div class="lm-bar${l.leftPct < 20 && l.beam ? ' low' : ''}"><i style="width:${l.leftPct}%"></i></div>
        <div class="lm-left">${l.beam ? TB.n(l.left) + ' m left on beam' : 'New beam due 14:00'}</div>
      </div>`;
    };
    const sec = (type, from, to) => {
      const ls = looms.filter((l) => l.no >= from && l.no <= to), st = stat(ls);
      const mv = ls.some((l) => moved[l.no]) ? `<span class="lm-mvtag">${ls.filter((l) => moved[l.no]).map((l) => 'L' + l.no).join(' and ')} moved from Unit 2 on ${moved[39].date}</span>` : '';
      return `<div class="lm-sec"><div class="lm-sh"><h4>${db.loomTypes[type]}</h4>${TB.loom([from, to])}<span>${st.run} of ${st.n} running · efficiency ${TB.n(st.eff, 1)}%</span>${mv}</div><div class="lm-grid">${ls.map(tile).join('')}</div></div>`;
    };
    const block = (u) => {
      const st = stat(looms.filter((l) => l.unit === u));
      return `<div class="lm-u lu-${u}">
        <div class="lm-uh"><h3>${TB.esc(uName(u))}</h3>
          <div class="lm-us"><span><b>${TB.esc(LS.co(LS.unit(u).co).name)}</b></span><span><b>${st.run}</b> of ${st.n} looms running</span><span>shift efficiency so far <b>${TB.n(st.eff, 1)}%</b></span><span><b>${TB.n(st.m)} m</b> this shift</span><span>supervisor <b>${TB.esc(LS.SUP[u].A[0])}</b></span></div></div>
        ${UNITS[u].map(([t, a, b]) => sec(t, a, b)).join('')}
      </div>`;
    };
    const legend = view === 'spec' ? TB.legend(Object.values(LS.ST).map((x) => ({ c: x[2], t: x[0] }))) : view === 'eff' ? TB.legend([{ c: 'var(--ok)', t: '85% or more' }, { c: 'var(--warn)', t: '75 to 84%' }, { c: 'var(--bad)', t: 'Under 75%' }]) : view === 'beam' ? TB.legend([{ c: 'var(--ok)', t: '40% or more left' }, { c: 'var(--warn)', t: '20 to 39% left' }, { c: 'var(--bad)', t: 'Under 20% left' }]) : TB.legend([{ c: 'var(--ok)', t: 'Running' }].concat(db.lossReasons.map((r) => ({ c: r.c, t: r.t }))).concat([{ c: '#9aa1b5', t: 'No beam' }]));
    const board = TB.card({
      title: one ? `${uName(show[0])} · ${S.n} looms` : `All ${S.n} looms, unit by unit`, sub: { status: 'Colour = running or the stop reason. Tap a loom to see it.', eff: 'Colour = efficiency in this shift. Tap a loom to see it.', beam: 'Colour and bar = metres left on the pile beam. Tap a loom to see it.', spec: 'Colour = weight, size and picks against the standard. Tap a loom to open its spec.' }[view],
      right: `<div class="seg" data-lm-view>${[['status', 'Status'], ['eff', 'Efficiency'], ['beam', 'Beam left'], ['spec', 'Spec']].map(([k, t]) => `<button type="button" data-v="${k}" class="${k === view ? 'on' : ''}">${t}</button>`).join('')}</div>`,
      body: show.map(block).join('') + `<div style="margin-top:16px;padding-top:10px;border-top:1px solid var(--line-2)">${legend}</div>`,
    });

    /* detail panel for the selected loom */
    const shed = (l) => (l.unit !== 'u1' ? 'rapier shed' : l.no <= 20 ? 'shed 1' : 'shed 2');
    const sup = LS.SUP[sel.unit].A, load = LS.load(sel.weaver, LS.has('A', sel.weaver));
    const mv = moved[sel.no];
    const mvLine = mv ? `<div class="lm-mv lu-${sel.unit}">${TB.unitTag(mv.to)}<span><b>Moved from Unit ${TB.unitNo(mv.from)} on ${mv.date}</b> · by ${TB.esc(mv.by)} · ${TB.esc(mv.why)}. Rolls woven before the move keep Unit ${TB.unitNo(mv.from)}.</span></div>` : '';
    const isHero = sel.no === 27, C = TB.calc;
    const pad = (m) => String(m).padStart(2, '0');
    const since = (min) => { const t = C.hm(LS.NOW.t) - min; return pad(Math.floor(t / 60)) + ':' + pad(t % 60); };
    const log = isHero
      ? [['08:12 to 08:24', 'knot', 12, 'Knotting broken ends · Nagesh Konda'], ['09:50 to 10:02', 'jobber', 12, 'Waiting for jobber · take-up roller'], ['11:05 to 11:27', 'mseb', 22, 'MSEB power cut · all looms']]
      : (sel.stopMin > 65 ? [] : [['11:05 to 11:27', 'mseb', 22, 'MSEB power cut · all looms']]).concat(sel.status === 'run' ? (GONE - Math.round((GONE * sel.eff) / 100) - 22 > 0 ? [['short stops', 'knot', GONE - Math.round((GONE * sel.eff) / 100) - 22, 'Knotting broken ends']] : []) : [[since(sel.stopMin) + ' to now', sel.status, sel.stopMin, sel.reason]]);
    const dot = (k) => (R[k] ? TB.tc(R[k].c) : '#9aa1b5');
    const lostToday = log.reduce((s, x) => s + x[2], 0);
    const trend = isHero ? [82, 86, 84, 88, 83, 87, 85] : [0, 1, 2, 3, 4, 5, 6].map((i) => 74 + (sel.no % 9) + ((sel.no * 13 + i * 7) % 9) - 4);
    const pill = sel.status === 'run' ? TB.pill('Running', 'ok') : sel.status === 'idle' ? TB.pill('No beam', '') : TB.pill('Stopped · ' + (R[sel.status] ? R[sel.status].t : ''), 'bad');
    /* formula 12 for the time since 07:00, formula 13 for the time that ran, and when the pile beam runs out at this rate */
    const sku = sel.sku, across = LS.across(sel.no);
    const speed = (() => {
      const r = sku && LS.rec(sel.no), gone = GONE, sh = C.shiftSet(sel.unit).list, open = C.hm(sh[0].s), shut = open + C.dayHours(sel.unit) * 60;
      if (!sel.beam) return '';
      if (!r) return `<div class="lm-sp"><h4>Metres against loom speed</h4><p class="sm muted">No recipe for ${TB.esc(sel.design)} yet, so expected metres cannot be worked out.</p></div>`;
      const e = C.loomMetres(sel.rpm, gone / 60, sel.eff, r.ppi), hr = C.loomMetres(sel.rpm, 1, sel.eff, r.ppi), left = sel.left / (hr * r.ratio);
      let t = C.hm(LS.NOW.t), need = left * 60, day = 0; /* looms run from the first to the last shift of the setup */
      while (sel.status === 'run' && Number.isFinite(need) && need > shut - t) { need -= shut - t; t = open; day++; }
      const at = Math.round(t + need), when = `${pad(Math.floor(at / 60))}:${pad(at % 60)}` + (day ? ` on ${26 + day <= 31 ? 26 + day + ' Dec' : 26 + day - 31 + ' Jan'}` : ' today');
      return `<div class="lm-sp"><h4>Metres against loom speed</h4>${C.chip(e, sel.mtrs, 'm', TB.STANDARDS.tol.loom)}
        ${C.line(12, `${sel.rpm} RPM × ${gone} min × ${sel.eff}% ÷ (${r.ppi} picks × 39.37) = ${TB.n(e)} m since ${sh[0].s}`)}
        ${sel.status === 'run' ? `<div class="sm" style="margin-top:8px"><b>Pile beam runs out about ${when}.</b> <span class="muted">${TB.n(hr, 1)} m of fabric an hour uses ${TB.n(hr * r.ratio, 1)} m of pile warp, and ${TB.n(sel.left)} m are left. Shifts ${sh.map((x) => x.k).join(', ')}: ${sh[0].s} to ${sh[sh.length - 1].e}.</span></div>` : ''}
        ${C.how([[13, `${gone - lostToday} running min ÷ ${gone} min so far = ${TB.n(C.loomEff(gone - lostToday, gone), 1)}%`]], sel.status === 'run' ? 'The board shows ' + sel.eff + '%.' : 'This counts only the stoppages in the log below.')}</div>`;
    })();
    const panel = TB.card({
      cls: 'lm-p',
      title: TB.loom(sel.no, { long: true, text: true }), sub: `${db.loomTypes[sel.type]} · ${shed(sel)} · ${sel.rpm} RPM`, right: pill,
      body: mvLine
        + `<div class="row between" style="margin-bottom:12px"><div><h2>${sel.eff}%</h2><span class="sm muted">efficiency this shift</span></div><div style="text-align:right"><b style="font-size:18px">${sel.mtrs} m</b><br><span class="sm muted">${TB.n(LS.pcs(sel.no, sel.mtrs))} pcs${across > 1 ? `, ${across} across` : ''} · about ${TB.n(LS.kg(sel.no, sel.mtrs))} kg so far</span></div></div>`
        + TB.dl([
          ['Loom', TB.loom(sel.no, { long: true })],
          ['Weaver', sel.status === 'emp' ? `<span class="badc">Nobody.</span> Kavita Sapar went home at 08:10. <a href="#/loom-allot">Give the loom</a>` : TB.emp(sel.weaver, `runs ${load.n} loom${load.n === 1 ? '' : 's'}: ${LS.has('A', sel.weaver).join(', ')}`)],
          ['Company', TB.esc(LS.co(sel.co).name)], ['Supervisor', TB.esc(sup[0])],
          ['Pile beam', sel.beam ? `${TB.tag(sel.beam)}<div style="margin-top:6px">${TB.meter(sel.leftPct, { tone: sel.leftPct < 20 ? 'bad' : 'ok', label: TB.n(sel.left) + ' m left' })}</div>` : '<span class="muted">No beam. New beam due 14:00</span>'],
        ].concat(isHero ? [['Ground beam', TB.tag('B-NOV26-028')], ['Design', 'Plain dobby · bath towel 30 × 60 · 450 GSM'], ['Last roll', `${TB.tag('R-DEC26-362')} <span class="muted sm">22 Dec · 95 kg</span>`]] : [['Product', TB.esc(LS.pName(sel))]]).concat([['Side by side', `${across} ${across > 1 ? 'towels' : 'towel'} across the loom`], ['Spec', `${LS.pill(LS.spec(sel.no).st)} <a class="sm" href="#/loom-spec?loom=${sel.no}">Open the spec</a>`]]))
        + speed
        + `<div class="lm-sp"><h4>Stoppages today · ${lostToday} min lost</h4><div class="lm-log">${log.map(([t, k, m, d]) => `<span class="tm">${t}</span><span class="rs"><i style="background:${dot(k)}"></i>${TB.esc(d)}</span><span class="mn">${m} min</span>`).join('')}</div></div>`
        + `<div class="lm-sp"><h4>Efficiency, last 7 days · dashed line is the 85% target</h4>${TB.line({ labels: ['20 Dec', '21', '22', '23', '24', '25', '26'], series: [{ name: TB.loom(sel.no, { text: true }), data: trend, color: '#1f97a6', fill: true }], min: 60, max: 100, target: 85, targetLabel: ' ', unit: '%', w: 360, h: 150, label: TB.loom(sel.no, { long: true, text: true }) + ' efficiency, last 7 days' })}</div>`
        + `<div class="row" style="margin-top:12px">${TB.btn('Record a stoppage', 'sm')}${TB.btn('Doff roll', 'sm', '#/weaving')}${TB.btn('Who ran it', 'sm ghost', '#/loom-allot?tab=history&loom=' + sel.no)}</div>`,
    });

    return css + `<div class="stack">
      ${kpis}
      ${strip}
      <div class="grid s21">${board}<div class="stack">${panel}
        ${TB.note('Looms sit in three units of three companies, so the board has one block per unit, each with its own supervisor and totals. The page totals at the top are for every unit shown. Every loom label carries its unit: U4·L41 on a tile, "Unit 4 · Loom 41" in a sentence. Pick a unit in the top bar to see only that unit.')}
        ${TB.note('Status comes from the supervisor\'s stoppage entries on the phone: start time, reason, end time. Loom sensors (pick counters) could feed the same board later without changing this screen. The six stop colours are the six reasons from the weaving notebook.')}
      </div></div>
    </div>`;
  },
  mount(el) {
    const seg = el.querySelector('[data-lm-view]'), view = ((seg && seg.querySelector('.on')) || { dataset: {} }).dataset.v, q = () => (view && view !== 'status' ? '&view=' + view : '');
    const go = (t) => { location.hash = 'spec' in t.dataset ? '#/loom-spec?loom=' + t.dataset.loom : '#/looms?loom=' + t.dataset.loom + q(); };
    if (seg) seg.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) location.hash = '#/looms?view=' + b.dataset.v; });
    el.querySelectorAll('[data-loom]').forEach((t) => {
      t.addEventListener('click', (e) => { if (!e.target.closest('a')) go(t); });
      t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(t); } });
    });
  },
});
