/* Loom allocation: who runs which loom in a shift. Mostly 2 looms for one weaver, but any number is allowed inside the rules.
   Data and rules: assets/loomspec.js. Links: ?shift=B, ?tab=rules|week|history|pay, ?loom=27 (history). */
TB.screen({
  id: 'loom-allot',
  title: 'Loom allocation',
  sub: 'Who runs which loom in each shift. Normal is 2 looms for one weaver. The number can change by loom type, person, shift and day.',
  actions: () => TB.btn('Print the list') + TB.btn('Send for the shift', 'primary'),
  render({ db, state, params }) {
    const L = TB.ls, C = TB.calc, units = L.units(state);
    if (!units.length) return L.empty();
    const V = L.ui || (L.ui = { shift: 'A', pick: 0 });
    const keys = L.keys(units); if (keys.includes(params.shift)) V.shift = params.shift; if (!keys.includes(V.shift)) V.shift = keys[0];
    const css = `<style>
      .la-u { border: 1px solid var(--lu-b); border-radius: 10px; margin-top: 14px; overflow: hidden; }
      .la-uh { display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: center; background: var(--lu-bg); padding: 9px 12px; font-size: 12.5px; color: var(--muted); } .la-uh h4 { margin: 0; font-size: 14px; color: var(--lu-fg); } .la-uh b { color: var(--head); }
      .la-g { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(236px, 100%), 1fr)); gap: 10px; padding: 12px; }
      .la-c { border: 1px solid var(--line); border-left: 4px solid var(--c); border-radius: 9px; padding: 9px 10px; min-width: 0; background: var(--surface); display: flex; flex-direction: column; gap: 7px; }
      .la-c .h { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; }
      .la-l { display: flex; flex-wrap: wrap; gap: 5px; min-height: 28px; align-items: center; }
      .la-l button, .la-tray button { border: 1px solid var(--lu-b, var(--line)); background: var(--surface); color: var(--head); border-radius: 6px; height: 28px; padding: 0 8px; font-weight: 700; font-size: 12.5px; cursor: pointer; font-variant-numeric: tabular-nums; }
      .la-l button small, .la-tray button small { font-weight: 500; color: var(--muted); margin-left: 4px; }
      .la-l button.on, .la-tray button.on { background: var(--inv); color: var(--on-inv); border-color: var(--inv); } .la-l button.on small, .la-tray button.on small { color: inherit; }
      .la-c .f { font-size: 12px; color: var(--muted); display: flex; flex-direction: row; justify-content: space-between; gap: 8px; } .la-c .f b { color: var(--head); }
      .la-c .w { font-size: 12px; color: var(--warn); } .la-c .w.bad { color: var(--bad); font-weight: 650; }
      .la-put { height: 32px; border: 1px dashed var(--brand); border-radius: 7px; background: var(--brand-soft); color: var(--brand); font-weight: 650; font-size: 12.5px; cursor: pointer; }
      .la-tray { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 10px 12px; border: 1px dashed var(--line-strong); border-radius: 9px; background: var(--surface-2); font-size: 13px; }
      .la-ab { display: grid; grid-template-columns: minmax(150px, 1fr) minmax(0, 1.4fr) max-content; gap: 8px 14px; align-items: center; padding: 10px 0; border-top: 1px solid var(--line-2); font-size: 13px; } .la-ab:first-child { border-top: 0; padding-top: 0; } .la-ab .row { gap: 6px; }
      .la-crew { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 8px 16px; } .la-crew div { display: flex; justify-content: space-between; gap: 10px; align-items: center; border-bottom: 1px solid var(--line-2); padding-bottom: 6px; }
      .la-wk { border-collapse: collapse; font-size: 12.5px; width: 100%; } .la-wk th, .la-wk td { padding: 6px 8px; border-bottom: 1px solid var(--line-2); text-align: left; white-space: nowrap; } .la-wk th { font-size: 11.5px; color: var(--muted); }
      .la-d { display: inline-block; min-width: 58px; text-align: center; border-radius: 6px; padding: 2px 7px; font-weight: 650; font-variant-numeric: tabular-nums; } .la-d.A { background: var(--info-soft); color: var(--info); } .la-d.B { background: var(--haldi-soft); color: var(--haldi-fg); } .la-d.off { background: var(--line-2); color: var(--muted); }
      @media (max-width: 820px) { .la-ab { grid-template-columns: minmax(0, 1fr); gap: 6px; } }
      @media (max-width: 600px) { .la-l button, .la-tray button { height: 38px; padding: 0 11px; } .la-put { height: 40px; } .la-g { padding: 10px; } }
    </style>`;

    /* ---------- rules ---------- */
    const step = (k, i, v) => `<span class="ls-st" data-rule="${i}" data-f="${k}"><button type="button" aria-label="Less">−</button><b>${v}</b><button type="button" aria-label="More">+</button></span>`;
    const rules = TB.card({ title: 'Looms for one weaver, by loom type', sub: 'The hardest design among his looms decides. A number above the most is allowed only with a warning.', flush: true, body: TB.table({ cols: [
      { k: 't', t: 'Loom and design', nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.d}</span>` }, { k: 'def', t: 'Normal', f: (v, r) => step('def', L.RULES.indexOf(r), v) }, { k: 'max', t: 'Most', f: (v, r) => step('max', L.RULES.indexOf(r), v) },
      { k: 'pts', t: 'Each extra loom costs', num: true, nowrap: true, f: (v) => `${v} points<span class="sub">efficiency, on all his looms</span>` }, { k: 'k', t: 'Today in the group', nowrap: true, f: (v) => { const n = db.looms.filter((l) => L.ruleOf(l.no).k === v).length; return n ? n + (n > 1 ? ' looms' : ' loom') : '<span class="muted">none</span>'; } },
    ], rows: L.RULES }) });
    const eff = TB.card({ title: 'What more looms do to output', sub: 'Metres of one weaver in one shift, standard speed. Shift hours come from the setup', flush: true, body: TB.table({ dense: true, cols: [{ k: 't', t: 'Looms' , nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.d}</span>` }].concat([1, 2, 3, 4].map((n) => ({ k: 'n' + n, t: n + (n > 1 ? ' looms' : ' loom'), num: true, nowrap: true, f: (v, r) => { const e = 85 - Math.max(0, n - r.def) * r.pts, m = C.shiftMetres(r.base, r.type, { eff: e }); return n > r.max ? '<span class="muted">over</span>' : `<b>${TB.n(m * n)} m</b><span class="sub">${e}% · ${TB.n(m, 1)} m a loom</span>`; } }))), rows: L.RULES.filter((r) => r.base) })
      + `<div style="padding:4px 16px 14px">${C.line(12, `Dobby rapier, 2 looms: 2 × ${TB.STANDARDS.loom.DR.rpm} × 60 × ${C.hTxt(C.shiftHours('u4'))} h × 85% ÷ (47 × 39.37) = ${TB.n(2 * C.shiftMetres('BT-3060-450', 'DR'))} m`)}</div>` });
    const own = TB.card({ title: 'Set for one person', sub: 'Beats the loom type rule', flush: true, body: TB.table({ dense: true, cols: [{ k: 'w', t: 'Weaver', f: (v) => TB.emp(v) }, { k: 'n', t: 'Most looms', num: true }, { k: 'why', t: 'Why' }], rows: Object.keys(L.TRAINEES).map((w) => ({ w, n: 1, why: 'Trainee, learns with ' + L.TRAINEES[w] + '. Expected 70%' })).concat(Object.keys(L.over).map((w) => ({ w, n: L.over[w].n, why: L.over[w].why }))) })
      + `<div style="padding:12px 16px">${TB.form([{ l: 'Weaver', type: 'select', v: 'Ramesh Pawar', opts: ['Sidram Gajul', 'Narsing Bet', 'Lakshmi Bolli'] }, { l: 'Most looms', v: '3' }, { l: 'For', type: 'select', v: 'Today, shift A', opts: ['This week', 'Always'] }, { l: 'Why', v: 'Loom 6 is stopped' }], 'c2')}<div class="ls-go">${TB.btn('Add', 'primary')}</div></div>` });
    const rulesHtml = `<div class="stack">${rules}<div class="grid g2">${eff}${own}</div>${TB.note('The normal and most numbers, and the efficiency points, are sample values. The mill should set them from its own three months of records. A plain powerloom is in the table because it can run 4 to 6 looms for one weaver, if the group buys such looms.')}</div>`;

    /* ---------- week and rotation ---------- */
    const days = [['Mon', '28 Dec'], ['Tue', '29'], ['Wed', '30'], ['Thu', '31'], ['Fri', '1 Jan'], ['Sat', '2'], ['Sun', '3']];
    const nosT = (a) => (a.length > 1 && a[a.length - 1] - a[0] === a.length - 1 ? a[0] + '-' + a[a.length - 1] : a.join(', '));
    const wkRows = ['A', 'B'].flatMap((s) => L.PLAN[s].filter(([, nos]) => units.includes(L.loom(nos[0]).unit)).map(([w, nos], i) => ({ s, w, nos, off: (i * 3 + (s === 'B' ? 1 : 0)) % 7 })));
    const other = { A: 'B', B: 'A' };
    const week = TB.card({ title: 'Week from 28 December', sub: 'Weekly pattern. Shifts change over on 1 January: A goes to B, B goes to A.', flush: true, right: TB.btn('Copy last week', 'sm') + TB.btn('Save the pattern', 'sm primary'), body: `<div class="scroll-x"><table class="la-wk"><thead><tr><th>Weaver</th><th>Looms</th>${days.map((d) => `<th>${d[0]}<br>${d[1]}</th>`).join('')}</tr></thead><tbody>${wkRows.map((r) => `<tr><td><b>${r.w}</b></td><td>${TB.unitTag(L.loom(r.nos[0]).unit, 'U' + TB.unitNo(L.loom(r.nos[0]).unit))} ${nosT(r.nos)}</td>${days.map((d, i) => { const s = i >= 4 ? other[r.s] : r.s; return `<td>${i === r.off ? '<span class="la-d off">Off</span>' : `<span class="la-d ${s}">${s} · ${r.nos.length}</span>`}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div><p class="sm muted" style="padding:10px 16px;margin:0">A · 2 means shift A with 2 looms. On a weekly off the reliever or the neighbours take the looms.</p>` });
    const rot = TB.card({ title: 'Shift change-over', body: TB.form([{ l: 'Change shifts', type: 'select', v: 'On the 1st of every month', opts: ['Every Monday', 'Every 15 days', 'Never, fixed shifts'] }, { l: 'Next change', v: '1 Jan 2027', auto: true }, { l: 'Weavers keep the same looms', type: 'check', v: true, text: 'Yes' }, { l: 'Weekly off', type: 'select', v: 'By turn, one a week', opts: ['Sunday for all'] }], 'c2') });
    const weekHtml = `<div class="stack">${week}${rot}</div>`;

    /* ---------- history ---------- */
    const hNo = Math.min(52, Math.max(1, Number(params.loom) || 27)), hl = L.loom(hNo), hist = [];
    const A = L.PLAN.A.find(([, n]) => n.includes(hNo))[0], B = L.PLAN.B.find(([, n]) => n.includes(hNo))[0], today = L.sheet(hNo);
    hist.push({ d: '26 Dec', s: 'A so far', w: today.split ? today.split.map((x) => `${x.w} (${x.from} to ${x.to}, ${x.m} m)`).join('<br>') : today.w, m: today.m, eff: (today.run / L.NOW.min) * 100, note: today.w !== A && !today.split ? 'In place of ' + A : today.split ? 'Two weavers in one shift' : 'So far, at ' + L.NOW.t });
    for (let k = 1; k < 10; k++) { const s = k % 2 ? 'B' : 'A', d = 26 - Math.floor((k + 1) / 2), w = s === 'A' ? A : B, e = 78 + ((hNo * 7 + k * 5) % 11), off = (hNo + k) % 9 === 0; hist.push({ d: d + ' Dec', s, w: off ? 'Gopal Rathod' : w, m: Math.round(L.metres(hNo, e)), eff: e, note: off ? 'Reliever, weekly off of ' + w : '' }); }
    const histCard = TB.card({ title: 'Who ran ' + TB.loom(hNo, { long: true, text: true }), sub: `Last 10 shifts. Today is up to ${L.NOW.t}. The lot trace and the pay sheet read this list.`, flush: true, right: `<select class="ls-sel" data-hist aria-label="Loom">${db.looms.filter((l) => units.includes(l.unit)).map((l) => `<option value="${l.no}"${l.no === hNo ? ' selected' : ''}>${TB.loom(l.no, { long: true, text: true })}</option>`).join('')}</select>`,
      body: TB.table({ dense: true, cols: [{ k: 'd', t: 'Shift', nowrap: true, f: (v, r) => `<b>${v}</b> · ${r.s}` }, { k: 'w', t: 'Weaver', nowrap: true }, { k: 'm', t: 'Metres', num: true }, { k: 'eff', t: 'Efficiency', num: true, f: (v) => TB.pct(v, 0) }, { k: 'note', t: 'Note', f: (v) => `<span class="muted">${v}</span>` }], rows: hist, foot: { d: '10 shifts', m: TB.n(L.sum(hist, (x) => x.m)) } }) });
    const heroCard = TB.card({ title: 'Example: one roll, nine shifts, three weavers', sub: `${TB.tag('R-NOV26-142')} on ${TB.loom(27, { long: true })}, 23 to 26 November`, flush: true, body: L.rollTable('R-NOV26-142') + `<p class="sm muted" style="padding:10px 16px;margin:0">Imran Shaikh doffed it, so his name is on the roll tag. Each weaver is paid for his own metres. The loom ran a third shift (C, 23:00 to 07:00) for this order only.</p>` });
    const histHtml = `<div class="grid g2">${histCard}${heroCard}</div>`;

    /* ---------- fair comparison and pay ---------- */
    const money = L.money(), wv = L.WV.filter((w) => units.includes(w.unit)).slice().sort((a, b) => b.tm - a.tm);
    const fair = TB.card({ title: 'Compare weavers fairly', sub: 'December so far. Total metres go up with more looms, so look at metres for one loom and the efficiency expected for that many looms.', flush: true, body: TB.table({ cols: [
      { k: 'n', t: 'Weaver', f: (v, r) => TB.emp(v, r.id + ' · ' + db.loomTypes[r.type]) }, { k: 'nos', t: 'Looms', f: (v) => `<b>${v.length}</b><span class="sub">${nosT(v)}</span>` }, { k: 'm', t: 'Total metres', num: true, f: (v) => TB.n(v) },
      { k: 'perLoom', t: 'One loom, one shift', num: true, nowrap: true, f: (v, r) => `<b>${TB.n(v, 1)} m</b><span class="sub">target ${TB.n(r.tgLoom, 1)} m</span>` }, { k: 'eff', t: 'Efficiency', num: true, nowrap: true, f: (v, r) => `<b>${TB.pct(v)}</b><span class="sub">expected ${r.exp}%</span>` },
      { k: 'tm', t: 'Against target', f: (v) => TB.meter(v, { good: 100, warn: 92, label: v + '%' }) },
    ].concat(money ? [{ k: 'earn', t: 'Pay so far', num: true, nowrap: true, f: (v, r) => `<b>${TB.inr(v)}</b><span class="sub">${TB.inr(r.rate, 2)} a metre</span>` }] : []), rows: wv }) });
    const P = L.PAY;
    const pay = money ? TB.card({ title: 'Weaver rate', sub: 'Rate for a metre = pick rate × picks per inch × factor for the number of looms', body: `<div class="grid g2"><div>${TB.table({ dense: true, cols: [{ k: 't', t: 'Loom type', nowrap: true }, { k: 'p', t: 'Pick rate', num: true, f: (v) => TB.n(v * 100) + ' paise' }, { k: 'a', t: 'Bath, 47 picks', num: true, f: (v) => (v ? TB.inr(v, 2) : '-') }, { k: 'b', t: 'Jacquard, 50 picks', num: true, f: (v) => (v ? TB.inr(v, 2) : '-') }], rows: ['JP', 'DR', 'JR'].map((k) => ({ t: db.loomTypes[k], p: P.pick[k], a: k === 'JR' ? 0 : P.pick[k] * 47, b: k === 'DR' ? 0 : P.pick[k] * 50 })) })}</div>
        <div>${TB.table({ dense: true, cols: [{ k: 'n', t: 'Looms he runs' }, { k: 'f', t: 'Factor on the rate', num: true, f: (v) => '× ' + TB.n(v, 2) }, { k: 'x', t: 'Pay against 2 looms', num: true, f: (v, r) => TB.pct((r.n * r.f) / 2 * 100, 0) }], rows: [1, 2, 3, 4, 5, 6].map((n) => ({ n, f: P.by[n] })) })}</div></div>
        <p class="sm muted" style="margin:10px 0 0">A weaver put on 1 loom by the mill still earns about 80% of a 2 loom day. A weaver with 4 looms earns more for the day, but less for each metre.</p>` }) : '';
    const payHtml = `<div class="stack">${fair}${pay}${TB.note('Pick rates and factors are sample values. Question for the owner: is the weaver paid by the metre, by picks, or by the loom-shift, and does the rate drop when he runs 3 or 4 looms?')}</div>`;

    return css + `<div class="stack ls-page">${TB.tabs([
      { k: 'board', t: 'Allocation board', html: '<div id="la-board"></div>' },
      { k: 'rules', t: 'How many looms', html: rulesHtml },
      { k: 'week', t: 'Week and shifts', html: weekHtml },
      { k: 'history', t: 'Who ran which loom', html: histHtml },
      { k: 'pay', t: money ? 'Fair comparison and pay' : 'Fair comparison', html: payHtml },
    ], params.loom && !params.tab ? 'history' : params.tab)}</div>`;
  },

  mount(el, { state }) {
    const L = TB.ls, box = el.querySelector('#la-board'), db = window.DB; if (!box) return;
    const V = L.ui, C = TB.calc, us0 = L.units(state), sup = () => `shift ${V.shift}, ${C.shiftTxt(us0.find((u) => L.hasShift(u, V.shift)) || us0[0], V.shift)}`;
    const draw = () => {
      const s = V.shift, units = L.units(state).filter((u) => L.hasShift(u, s)), B = L.board[s], mine = db.looms.filter((l) => units.includes(l.unit)), free = mine.filter((l) => !B[l.no]);
      const list = units.flatMap((u) => L.weavers(s, u).map((w) => ({ u, w, nos: L.has(s, w) }))), on = list.filter((x) => x.nos.length), load = list.map((x) => Object.assign(x, L.load(x.w, x.nos)));
      const given = mine.length - free.length, bad = load.filter((x) => x.tone === 'bad'), exp = L.sum(load, (x) => x.m), abs = L.ABSENT[s].filter((a) => units.includes(a.u));
      const card = (x) => {
        const over = x.tone === 'bad' ? `<div class="w bad">${x.n} looms, the most is ${x.max}${x.why ? ' (' + x.why + ')' : ''}. Give one to another weaver.</div>` : x.tone === 'warn' ? `<div class="w">${x.n - x.def} above normal. Expected efficiency ${x.eff}%.</div>` : '';
        const role = L.TRAINEES[x.w] ? 'Trainee, with ' + L.TRAINEES[x.w] : (L.RELIEVERS[x.u] || []).includes(x.w) ? 'Reliever' : 'Weaver';
        return `<div class="la-c lu-${x.u}" style="--c:var(--${x.n ? x.tone : 'line-strong'})"><div class="h">${TB.emp(x.w, role)}${TB.pill(x.n ? x.n + (x.n > 1 ? ' looms' : ' loom') : 'Free', x.n ? x.tone : '')}</div>
          <div class="la-l">${x.nos.map((no) => `<button type="button" data-no="${no}" class="${V.pick === no ? 'on' : ''}" title="${TB.esc(L.pName(L.loom(no)))}" aria-pressed="${V.pick === no}">L${no}<small>${TB.esc(L.loom(no).design.split(' ')[0])}</small></button>`).join('') || '<span class="sm muted">No loom</span>'}</div>
          <div class="f"><span>Expected</span><b>${x.n ? TB.n(x.m) + ' m' : '-'}</b></div>${over}
          ${V.pick && !x.nos.includes(V.pick) && L.loom(V.pick).unit === x.u ? `<button type="button" class="la-put" data-put="${TB.esc(x.w)}">Give L${V.pick} here</button>` : ''}</div>`;
      };
      const unitBox = (u) => {
        const ls = mine.filter((l) => l.unit === u), c = L.unit(u).co, xs = load.filter((x) => x.u === u);
        return `<div class="la-u lu-${u}"><div class="la-uh"><h4>Unit ${TB.unitNo(u)} · ${L.uName(u)}</h4><span>${TB.esc(L.co(c).name)}</span><span><b>${ls.filter((l) => B[l.no]).length}</b> of ${ls.length} looms given</span><span><b>${TB.n(ls.length / Math.max(1, xs.filter((x) => x.n).length), 1)}</b> looms a weaver</span><span>supervisor <b>${L.SUP[u][s][0]}</b></span></div><div class="la-g">${xs.map(card).join('')}</div></div>`;
      };
      const absent = abs.length ? TB.card({ title: 'Absent today', sub: 'Call a reliever or spread the looms to the neighbours', body: abs.map((a) => { const left = a.nos.filter((n) => !B[n]); return `<div class="la-ab"><span>${TB.emp(a.w, a.why)}</span><span>${a.nos.map((n) => TB.loom(n)).join(' ')} <span class="sm muted">${left.length ? 'Waiting: loom ' + left.join(', ') : a.nos.map((n) => `${n} to ${B[n]}`).join(', ')}</span></span><span class="row"><button type="button" class="btn sm" data-rel="${TB.esc(a.w)}">Call reliever</button><button type="button" class="btn sm" data-spread="${TB.esc(a.w)}">Spread to neighbours</button></span></div>`; }).join('') + `<p class="sm muted" id="la-say" style="margin:10px 0 0">${V.say || 'A neighbour with more looms loses some efficiency on all of them. The cards below show how much.'}</p>` }) : '';
      const crew = TB.card({ title: 'Jobbers, knotters and helpers', sub: 'By loom group, ' + sup(), body: `<div class="la-crew">${units.flatMap((u) => L.CREW[u][s]).map(([r, n, [a, b]]) => `<div>${TB.emp(n, r)}${TB.loom([a, b])}</div>`).join('')}</div>` });
      box.innerHTML = `<div class="stack">
        <div class="ls-f"><div class="seg" data-la-shift>${L.keys(us0).map((k) => `<button type="button" data-s="${k}" class="${k === s ? 'on' : ''}">Shift ${k}</button>`).join('')}</div><b>Saturday 26 Dec 2026</b><span class="muted">${s === L.NOW.shift ? `running now, as at ${L.NOW.t}` : `plan, starts at ${C.shiftOf(units[0], s).s}`} · <a href="#/machines?tab=shift">shift setup</a></span>
          <button type="button" class="btn sm" data-act="copy">Copy yesterday</button><button type="button" class="btn sm" data-act="two">Fill with normal numbers</button><button type="button" class="btn sm ghost" data-act="reset">Undo changes</button></div>
        <div class="grid g4">
          ${TB.kpi({ label: 'Looms given to a weaver', value: given, unit: 'of ' + mine.length, sub: free.length ? free.length + ' waiting' : 'none waiting', tone: free.length ? 'warn' : 'ok' })}
          ${TB.kpi({ label: 'Weavers working', value: on.length, sub: `${TB.n(given / Math.max(1, on.length), 1)} looms each on average`, tone: 'brand' })}
          ${TB.kpi({ label: 'Expected this shift', value: TB.n(exp), unit: 'm', sub: 'if no loom stops', tone: 'brand' })}
          ${TB.kpi({ label: 'Over the limit', value: bad.length, unit: bad.length === 1 ? 'weaver' : 'weavers', sub: load.filter((x) => x.tone === 'warn').length + ' more above normal', tone: bad.length ? 'bad' : 'ok' })}
        </div>
        ${absent}
        ${TB.card({ title: 'Looms and weavers', sub: 'Tap a loom, then tap "Give here" on a weaver. One loom has one weaver at a time.', body: `<div class="la-tray"><b>Looms without a weaver</b>${free.map((l) => `<button type="button" data-no="${l.no}" class="${V.pick === l.no ? 'on' : ''}">L${l.no}<small>${TB.esc(l.design)}</small></button>`).join('') || '<span class="muted">None</span>'}<span class="sp"></span>${V.pick ? `<span>Loom <b>${V.pick}</b> is picked${B[V.pick] ? ', now with ' + TB.esc(B[V.pick]) : ''}.</span>${B[V.pick] ? '<button type="button" data-act="take">Take it away</button>' : ''}<button type="button" data-act="none">Cancel</button>` : ''}</div>${units.map(unitBox).join('')}` })}
        ${crew}
        ${TB.note('Expected metres are the sum of his looms by formula 12: RPM of each loom, picks of the product on it, and 85% less the points for extra looms. This list feeds the weaving entry, the target on the phone, the pay sheet and the lot trace. If two weavers share a loom in one shift, both names and times are kept.')}
      </div>`;
      TB.edges(box);
    };
    const near = (s, u, no, skip) => L.weavers(s, u).filter((w) => w !== skip && !L.TRAINEES[w] && L.has(s, w).length).map((w) => { const nos = L.has(s, w), after = L.load(w, nos.concat(no)); return { w, d: Math.min(...nos.map((n) => Math.abs(n - no))) + (after.tone === 'bad' ? 100 : 0) + after.n * 1.5 }; }).sort((a, b) => a.d - b.d)[0];
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; const s = V.shift, B = L.board[s], d = b.dataset;
      if (d.s) { V.shift = d.s; V.pick = 0; V.say = ''; }
      else if (d.no) V.pick = V.pick === Number(d.no) ? 0 : Number(d.no);
      else if (d.put) { B[V.pick] = d.put; V.pick = 0; }
      else if (d.rel || d.spread) {
        const a = L.ABSENT[s].find((x) => x.w === (d.rel || d.spread)), rel = (L.RELIEVERS[a.u] || [])[0];
        if (d.rel) { if (!rel) V.say = `Unit ${TB.unitNo(a.u)} has no reliever. Spread the looms, or ask Unit 1 for one.`; else { a.nos.forEach((n) => { B[n] = rel; }); const x = L.load(rel, L.has(s, rel)); V.say = `${rel} now has ${x.n} looms: ${TB.n(x.m)} m expected at ${x.eff}%.${x.tone === 'bad' ? ' That is over his limit.' : ''}`; } }
        else { const to = []; a.nos.forEach((n) => { B[n] = ''; }); a.nos.forEach((n) => { const c = near(s, a.u, n, a.w); if (c) { B[n] = c.w; const x = L.load(c.w, L.has(s, c.w)); to.push(`loom ${n} to ${c.w} (${x.n} looms, ${x.eff}%)`); } }); V.say = 'Spread: ' + to.join(', ') + '.'; }
        V.pick = 0;
      }
      else if (d.act === 'take') { B[V.pick] = ''; V.pick = 0; } else if (d.act === 'none') V.pick = 0;
      else if (d.act === 'reset') { L.board[s] = L.fresh(s); V.pick = 0; V.say = ''; }
      else if (d.act === 'copy' || d.act === 'two') { /* yesterday = the standing plan; an absent weaver's looms stay free */
        const o = {}, abs = L.ABSENT[s].map((a) => a.w); L.PLAN[s].forEach(([w, nos]) => nos.forEach((n) => { o[n] = abs.includes(w) ? '' : w; }));
        if (d.act === 'two') L.PLAN[s].forEach(([w, nos]) => { if (abs.includes(w)) return; const def = L.load(w, nos).def; nos.slice(L.TRAINEES[w] ? 1 : def).forEach((n) => { o[n] = ''; }); });
        L.board[s] = o; V.pick = 0; V.say = d.act === 'copy' ? 'Copied from 25 December. Looms of absent weavers are free.' : 'Every weaver has the normal number. The other looms are free.';
      } else return;
      const y = window.scrollY; draw(); window.scrollTo(0, y);
    });
    draw();
    /* rule steppers change the rule for this visit, the board follows */
    el.querySelectorAll('[data-rule]').forEach((q) => q.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const r = L.RULES[q.dataset.rule], f = q.dataset.f, o = b === q.firstElementChild ? -1 : 1; r[f] = Math.min(8, Math.max(1, r[f] + o)); if (r.max < r.def) r[f === 'def' ? 'max' : 'def'] = r[f]; q.closest('tr').querySelectorAll('[data-rule]').forEach((z) => { z.querySelector('b').textContent = r[z.dataset.f]; }); draw(); }));
    const h = el.querySelector('[data-hist]'); if (h) h.addEventListener('change', () => { location.hash = '#/loom-allot?tab=history&loom=' + h.value; });
  },
});
