/* Phone screens for the shop floor: supervisors enter, employees see their own day. */
TB.screen({
  id: 'phone',
  title: 'Floor entry on the phone',
  sub: 'Most entries happen standing next to a loom or a weighing scale. These are the same registers, cut down to one job per screen with big buttons.',
  render({ db }) {
    /* plain labels are translated by assets/i18n.js after the screen is drawn. T() is only for text with a name, code or label tag inside it.
       translate="no" = typed by people, stays as entered. */
    const T = TB.t;
    const css = `<style>
      .fp-row { display: flex; gap: 22px; flex-wrap: wrap; align-items: flex-start; }
      .fp-col { display: flex; flex-direction: column; gap: 8px; width: 300px; }
      .fp-col > h3 { font-size: 14px; color: var(--head); }
      .fp-col > p { font-size: 12.5px; color: var(--muted); min-height: 54px; }
      .fp-l { font-size: 11px; color: var(--muted); font-weight: 650; text-transform: uppercase; letter-spacing: .05em; margin-bottom: 4px; display: block; }
      .fp-big { font-size: 30px; font-weight: 700; color: var(--head); font-variant-numeric: tabular-nums; line-height: 1.1; }
      .fp-rs { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .fp-rs button { height: 46px; border-radius: 9px; border: 1.5px solid var(--line); background: var(--surface); font-weight: 650; font-size: 12.5px; text-align: left; padding: 0 9px; border-left: 6px solid var(--c); line-height: 1.15; }
      .fp-rs button.on { background: var(--inv); color: var(--on-inv); border-color: var(--inv); border-left-color: var(--c); }
      .fp-timer { text-align: center; background: var(--bad-soft); color: var(--bad); border-radius: 10px; padding: 10px; }
      .fp-timer b { display: block; font: 700 30px var(--f-mono); }
      .fp-kv { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0; border-bottom: 1px dashed var(--line); }
      .fp-kv:last-child { border-bottom: 0; }
      .fp-kv b { font-variant-numeric: tabular-nums; }
      .fp-task { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; padding: 5px 0; }
      .fp-task i { width: 18px; height: 18px; border-radius: 5px; border: 2px solid var(--line); flex: none; margin-top: 1px; }
      .fp-task.done i { background: var(--ok); border-color: var(--ok); }
      .fp-task.done span { text-decoration: line-through; color: var(--muted); }
      .fp-tabs { display: grid; grid-template-columns: repeat(4, 1fr); background: var(--surface); border-top: 1px solid var(--line); font-size: 11px; text-align: center; color: var(--muted); }
      .fp-tabs span { padding: 9px 2px; font-weight: 650; }
      .fp-tabs span.on { color: var(--brand); box-shadow: inset 0 3px 0 var(--haldi); }
      .fp-lang { display: flex; gap: 5px; flex-wrap: wrap; }
      .fp-lang button { border: 0; cursor: pointer; line-height: 1.6; font-size: 11.5px; padding: 2px 8px; border-radius: 12px; background: rgba(255,255,255,.14); color: #dfe3fa; }
      .fp-lang button.on { background: var(--haldi); color: var(--on-haldi); font-weight: 700; }
      .fp-col .ph-top .lu-l > span { color: #aab0d6; }
      .fp-col .ph-top .lu-l > b { color: var(--on-rail); display: inline; font-size: inherit; }
      .fp-lp { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
      .fp-lp .lu { font-size: 14px; line-height: 32px; }
      .fp-lp .lu i { padding: 0 8px; font-size: 12px; }
      .fp-lp .lu b { flex: 1; text-align: center; }
      .fp-lp .lu.on { outline: 2px solid var(--head); outline-offset: 1px; }
      .fp-st { display: grid; grid-template-columns: 38px 34px 38px; align-items: center; text-align: center; } .fp-st button { height: 38px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); font-size: 17px; font-weight: 700; padding: 0; }
      .fp-two { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } .fp-two button { height: 40px; border-radius: 9px; border: 1px solid var(--line); background: var(--surface); font-weight: 650; font-size: 13px; } .fp-two button.on { background: var(--ok); border-color: var(--ok); color: var(--surface); }
      .fp-phs { flex-wrap: nowrap; }
      .fp-scan { height: 150px; border-radius: 10px; background: #12162b; position: relative; overflow: hidden; }
      .fp-scan::before { content: ""; position: absolute; inset: 26px 62px; border: 3px solid var(--haldi); border-radius: 10px; }
      @media (max-width: 600px) { .fp-row { justify-content: center; } .fp-col > p { min-height: 0; } }
      html:not([lang="en"]) .fp-col :is(.bigbtn, .fp-rs button, .fp-two button) { height: auto; min-height: 46px; padding-top: 5px; padding-bottom: 5px; line-height: 1.4; }
      html:not([lang="en"]) .fp-col .btn { white-space: normal; text-align: left; } html:not([lang="en"]) .fp-kv { gap: 10px; } html:not([lang="en"]) .fp-kv > b { text-align: right; flex: none; }
      .fp-scan::after { content: "${T('Point at the tag')}"; position: absolute; left: 0; right: 0; bottom: 6px; text-align: center; color: #aab0d6; font-size: 11.5px; }
    </style>`;
    const R = window.DB.lossReasons, LS = TB.ls, C = TB.calc, sup = TB.state.role === 'sup';
    /* the example loom and weaver of the picked company. Clock, metres and lost minutes are the ones of the weaving sheet (TB.ls.NOW, TB.ls.sheet) */
    const NOW = LS.NOW || { t: '12:10', min: 310 };
    const co = TB.jw.sees() ? 'c1' : TB.co(), ex = { c1: [27, 'Imran Shaikh'], c2: [42, 'Narsing Bet'], c3: [49, 'Arjun Sutar'] }[co] || [27, 'Imran Shaikh'];
    const lm = LS.loom(ex[0]), w = LS.wv(ex[1]), un = LS.unit(lm.unit).name.split(' · ')[0], prod = LS.product(lm.sku), sh = LS.sheet(lm.no), LOST = NOW.min - sh.run, soFar = (no) => LS.sheet(no).m,
      why = ['Power cut', 'Breakdown', 'Beam change', 'Employee absent', 'Knotting', 'Jobber'].map((t, i) => ({ t: T(t), v: sh.lost[i], c: R[i].c })).filter((x) => x.v);
    const m1 = soFar(lm.no), left = lm.no === 27 ? 310 : Math.round((lm.beamLeft / 100) * 2300), mine = LS.sum(w.nos, soFar), goal = Math.round(LS.load('', w.nos).m), did = Math.round((mine / goal) * 100), due = Math.round((NOW.min / (C.shiftHours ? C.shiftHours(lm.unit, 'A') * 60 : 480)) * 100);
    const pickNos = lm.no === 27 ? [26, 27, 28, 29] : db.looms.filter((l) => l.unit === lm.unit).slice(0, 4).map((l) => l.no), wl = w.nos.every((n, i) => !i || n === w.nos[i - 1] + 1) ? TB.loom([w.nos[0], w.nos[w.nos.length - 1]], { long: true, text: true }) : `${un} · ${T('Looms {n}', { n: w.nos.join(', ') })}`;
    const tabs = (on) => `<div class="fp-tabs">${['Entry', 'Scan', 'Tasks', 'Me'].map((t) => `<span class="${t === on ? 'on' : ''}">${t}</span>`).join('')}</div>`;
    const kv = (k, v) => `<div class="fp-kv"><span>${k}</span><b>${v}</b></div>`;

    const p1 = `<div class="fp-col"><h3>1. Supervisor: shift entry for one loom</h3><p>Pick the loom, the rest fills in from the beam on it. Only metres, pieces and lost minutes are typed.</p>
      <div class="phone"><div class="ph-top"><small>${un} · Weaving · shift A · 26 Dec 2026${TB.jw.coTag({ co })}</small><b>${TB.loom(lm.no, { long: true })}</b><small>${LS.type(lm)} · ${T('weaver {n}', { n: w.n })}</small><div class="fp-lang" style="margin-top:6px" translate="no">${TB.langs().map((l) => `<button type="button" data-setlang="${l.k}" class="${l.k === TB.lang() ? 'on' : ''}" aria-pressed="${l.k === TB.lang()}">${l.t}</button>`).join('')}</div></div>
        <div class="ph-body">
          <div class="pc"><span class="fp-l">Pick the loom · ${un} only</span><div class="fp-lp">${pickNos.map((n) => TB.loom(n).replace('class="lu ', `class="lu${n === lm.no ? ' on' : ''} `)).join('')}</div></div>
          <div class="pc"><span class="fp-l">On the loom</span>${TB.tag(lm.beam)}<div class="sm" style="margin-top:5px">${prod.name} ${prod.size.replace(' in', '')} · ${prod.quality}<br>${T('Weaver {n}', { n: `<b>${w.n}</b>` })} · ${T(TB.n(left) + ' m left on beam')}</div></div>
          <div class="pc"><span class="fp-l">Metres woven this shift</span><div class="stepper"><button type="button" aria-label="Less">−</button><output>${m1}</output><button type="button" aria-label="More">+</button></div></div>
          <div class="pc"><span class="fp-l">Pieces</span><div class="stepper"><button type="button" aria-label="Less">−</button><output>${LS.pcs(lm.no, m1)}</output><button type="button" aria-label="More">+</button></div></div>
          <div class="pc"><span class="fp-l">${T('Time lost so far')} · ${T('at {t}', { t: NOW.t })} · ${T(`${LOST} of ${NOW.min} min`)}</span>${TB.stack100([{ t: T('Running'), v: sh.run, c: '#17845a' }].concat(why))}<div class="sm muted" style="margin-top:5px">${why.map((x) => x.t + ' ' + x.v).join(' · ')} ${T('min')}</div></div>
          <button type="button" class="bigbtn">${T('Save {x}', { x: T(TB.loom(lm.no, { long: true, text: true })) })}</button>
          <button type="button" class="btn" style="justify-content:center">Doff roll and print tag</button>
        </div>${tabs('Entry')}</div></div>`;

    const p2 = `<div class="fp-col"><h3>2. Anyone on the floor: loom stopped</h3><p>One tap on the reason starts a clock. One tap on “Running again” stops it. This is how the six reasons add up to 100% without a paper sheet.</p>
      <div class="phone"><div class="ph-top"><small>Unit 1 · Weaving · shift A</small><b>${T('{x} stopped', { x: TB.loom(17, { long: true }) })}</b></div>
        <div class="ph-body">
          <div class="fp-timer"><span class="sm">Stopped for</span><b>06:05:12</b><span class="sm">since 06:05 · Breakdown</span></div>
          <div class="pc"><span class="fp-l">Why is it stopped?</span><div class="fp-rs">
            ${R.map((r) => `<button type="button" class="${r.k === 'breakdown' ? 'on' : ''}" style="--c:${TB.tc(r.c)}">${r.t}</button>`).join('')}
          </div></div>
          <div class="pc"><span class="fp-l">Remark</span><div class="sm" translate="no">Jacquard hook broken. Spare taken from store, issue no. 412.</div></div>
          <div class="pc"><span class="fp-l">Jobber</span>${TB.emp('Dattatray Gaikwad', 'Called 07:05 · working on it')}</div>
          <button type="button" class="bigbtn" style="background:var(--ok)">Running again</button>
        </div>${tabs('Entry')}</div></div>`;

    const p3 = `<div class="fp-col"><h3>3. Employee: my day</h3><p>An employee sees only their own target, output, earnings and tasks. No other person's numbers, no company money.</p>
      <div class="phone"><div class="ph-top"><small>Saturday 26 Dec · shift A</small><b>${w.n}</b><small>Weaver · ${wl}</small></div>
        <div class="ph-body">
          <div class="pc"><span class="fp-l">Today's target · ${w.nos.length} looms</span><div class="row between"><span class="fp-big">${mine} <small style="font-size:14px;color:var(--muted)">of ${goal} m</small></span><b class="good">${did}%</b></div><div style="margin-top:8px">${TB.meter(did, { bare: true, tone: 'ok', mark: due })}</div><div class="sm muted" style="margin-top:6px">The line shows where the shift should be by now. ${did < due ? `You are ${due - did}% behind.` : 'You are on time.'}</div></div>
          <div class="pc">${kv('Earned today', TB.inr(Math.round(mine * w.rate)))}${kv('Earned in December', TB.inr(w.earn))}${kv('Days present', w.days + ' of 26')}${kv('Seconds from my rolls', w.q + '%')}</div>
          <div class="pc"><span class="fp-l">My tasks</span>
            <div class="fp-task done"><i></i><span>${T('Clean lint under {x}', { x: T(wl) })}</span></div>
            ${co === 'c1' ? `<div class="fp-task"><i></i><span>${T('Train {n} on {x}', { n: 'Akash Waghmare', x: T(TB.loom(26, { long: true, text: true })) })}<br><small class="muted">${T('from {n}', { n: 'Prakash Yemul' })}</small></span></div>` : ''}
          </div>
          <div class="pc"><span class="fp-l">Last 6 months</span>${TB.spark(w.tr, { color: 'var(--ok)' })}<div class="sm muted">Target met this month: ${w.tm}%.</div></div>
        </div>${tabs('Me')}</div></div>`;

    const p4 = `<div class="fp-col"><h3>4. Scan a tag</h3><p>Every bag, beam, roll and bale carries a printed tag. Scanning it shows what it is and offers the next step for that item.</p>
      <div class="phone"><div class="ph-top"><small>Scan</small><b>Roll found</b></div>
        <div class="ph-body">
          <div class="fp-scan"></div>
          <div class="pc"><div class="row between">${TB.tag('R-DEC26-388')}${TB.stage('roll', 'Grey roll')}</div><div class="sm" style="margin-top:6px"><b>Bath towel 30 × 60 · 450 GSM</b><br>290 m · 188 pcs · 98 kg<br>${TB.loom(31, { long: true })} · 25 Dec 2026 · Tukaram Chavan<br>${T('Yarn lot {c}', { c: 'Y-NOV26-14' })} · ${T('beam {c}', { c: 'B-DEC26-118' })}</div></div>
          <div class="pc"><span class="fp-l">What do you want to do?</span><div class="stack" style="gap:6px">
            <button type="button" class="btn" style="justify-content:flex-start">Add to dyeing delivery DM-230</button>
            <button type="button" class="btn" style="justify-content:flex-start">Move to another rack</button>
            <button type="button" class="btn" style="justify-content:flex-start">See the full journey</button>
          </div></div>
        </div>${tabs('Scan')}</div></div>`;

    const def = (t, n) => `<div class="fp-kv" style="align-items:center"><span${n ? ' class="badc b"' : ''}>${t}</span><span class="fp-st"><button type="button" aria-label="${T('Less')} ${T(t)}">−</button><b>${n}</b><button type="button" aria-label="${T('More')} ${T(t)}">+</button></span></div>`;
    const p5 = `<div class="fp-col"><h3>5. Receiving check at the gate</h3><p>Goods come back from a dyer or twister. Count, weigh on our scale, count the damage, take photos. The office sees a flag at once.</p>
      <div class="phone"><div class="ph-top"><small>Unit 3 gate · 22 Dec 2026</small><b>Back from dyeing</b><small>Indigo Process Works · white</small></div>
        <div class="ph-body">
          <div class="pc"><div class="row between">${TB.tag('D-DEC26-024')}${TB.pill('Part', 'info')}</div>${kv('Pieces back', '1,080 of 1,080')}${kv('Our scale, WS-1226', '402 kg')}${kv('Sent for these', '405.2 kg')}</div>
          <div class="pc"><span class="fp-l">Damaged pieces</span>${def('Patches', 8)}${def('Rust or stains', 4)}${def('Holes and tears', 2)}${def('Shade off', 0)}</div>
          <div class="pc"><span class="fp-l">Against the white swatch</span><div class="fp-two"><button type="button" class="on">Match</button><button type="button">Not a match</button></div></div>
          <div class="pc"><span class="fp-l">Photos</span>${TB.jw ? `<div class="jk-phs fp-phs">${TB.jw.photo('patch', 'Patch')}${TB.jw.photo('hole', 'Tear')}</div>` : ''}</div>
          <button type="button" class="bigbtn">Save, 14 damaged</button>
        </div>${tabs('Entry')}</div><a class="sm" href="#/jw-control?tab=check&proc=dye">Open the full check</a></div>`;

    /* a stitcher sees her own defects, the cut and the reason */
    const wc = TB.jw.wageCuts('Dec 2026').find((r) => r.name === 'Jyoti Kshirsagar'), wt = TB.jw.CUTS.find((c) => c.st === 'wait' && c.name === 'Jyoti Kshirsagar');
    const p6 = `<div class="fp-col"><h3>6. Stitcher: my defects</h3><p>She sees each cut and the reason before the admin decides. She can say no.</p>
      <div class="phone"><div class="ph-top"><small>December 2026</small><b>Jyoti Kshirsagar</b><small>Stitcher · S-11</small></div>
        <div class="ph-body">
          ${wt ? `<div class="pc"><div class="row between">${TB.tag(wt.lot)}${TB.pill('Waiting', 'warn')}</div>${kv('Open seams', TB.jw.cutSum(wt).pcs)}${kv('Proposed cut', TB.inr(TB.jw.cutSum(wt).amount))}<div class="sm muted" style="margin:6px 0 10px"><span translate="no">${wt.why}.</span> ${T('Proposed by {n}.', { n: wt.by })}</div><div class="fp-two"><button type="button">I agree</button><button type="button">I do not agree</button></div></div>` : ''}
          <div class="pc"><span class="fp-l">Decided this month</span>${kv('Cut from December wage', TB.inr(wc ? wc.amount : 0))}${kv('Pieces', wc ? wc.pcs : 0)}<div class="sm muted" style="margin-top:6px" translate="no">${wc ? wc.reason : ''}.</div></div>
          <div class="pc"><span class="fp-l">Not charged to me</span>${TB.jw.CUTS.filter((c) => c.st === 'no' && c.name === 'Jyoti Kshirsagar').map((c) => `<div class="sm" style="padding:4px 0">${TB.tag(c.lot)}<br><span translate="no">${c.why}.</span></div>`).join('')}</div>
        </div>${tabs('Me')}</div></div>`;

    /* the weaver's own advance. A supervisor never sees these amounts, so he does not get the two frames */
    const ad = (view) => (TB.adv && TB.adv.phone && !sup ? TB.adv.phone(w.id, view ? { view } : {}) : '');
    const advCol = (n, t, d, h) => (h ? `<div class="fp-col"><h3>${n}. ${t}</h3><p>${d}</p><div class="ad-ph">${h}</div></div>` : '');
    const p7 = advCol(co === 'c1' ? 7 : 3, 'Employee: my advance', 'Only his own money. What is left, the next deduction and the last month.', ad()), p8 = advCol(co === 'c1' ? 8 : 4, 'Employee: ask for an advance', 'The request goes to the supervisor, then to the office.', ad('ask'));

    return css + `<div class="stack">
      ${TB.note('English is the default for everyone. Each person can pick Hindi, Marathi, Tamil or Telugu for himself, here or in the top bar. Numbers, dates, lot codes and what people type stay as they are.')}
      <div class="fp-row">${co === 'c1' ? p1 + p2 + p3 + p4 + p5 + p6 : p1 + p3.replace('<h3>3.', '<h3>2.')}${p7}${p8}</div>
      ${TB.note('Open question: do employees have their own phones for this, or is there one shared phone or tablet per shed with the supervisor? The design works both ways, but login is different: own phone number, or a 4-digit PIN on a shared device.')}
    </div>`;
  },
  mount(el) {
    el.addEventListener('click', (e) => {
      const p = e.target.closest('[data-ad-pick]'); if (p) { [...p.parentElement.children].forEach((x) => x.setAttribute('aria-pressed', x === p)); return; }
      const s = e.target.closest('[data-ad-sent]'); if (s) { s.textContent = 'Request sent'; s.disabled = true; }
    });
  },
});
