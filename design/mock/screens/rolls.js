/* Fabric rolls: grey towel fabric in roll form, waiting for dyeing or cutting. Notebook page "Towel in roll form / fabric". */
TB.screen({
  id: 'rolls',
  title: 'Fabric rolls',
  sub: 'Grey store in Unit 1, for rolls from all weaving units. A roll is doffed after several shifts. It keeps its unit, loom, weavers and beam.',
  actions: () => TB.btn('Print roll tags') + TB.btn('Download Excel') + TB.btn('Doff a new roll', 'primary', '#/weaving'),
  render({ db }) {
    const nb = (n) => `<span class="nb" title="Item ${n} in the notebook">${n}</span>`;
    const add = '<span class="add" title="Not in the notebook. Proposed.">added</span>';
    const RL = TB.ls.ROLLS, D = Object.fromEntries(db.rolls.map((r) => [r.code, r]));
    const X = (code, o) => Object.assign({ code }, D[code] || {}, o);
    const rows = [
      X('R-DEC26-390', { date: '26 Dec 2026', loom: 42, weaver: 'Narsing Bet', size: '30 × 60', quality: '450 GSM plain dobby', kg: Math.round(TB.ls.kg(42, RL['R-DEC26-390'].m)), pcs: TB.ls.pcs(42, RL['R-DEC26-390'].m), mtrs: RL['R-DEC26-390'].m, dye: true, status: 'In grey store', pts: 4, grade: 'A', days: 0 }),
      X('R-DEC26-389', { date: '26 Dec 2026', loom: 28, weaver: 'Imran Shaikh', size: '30 × 60', quality: '450 GSM plain dobby', kg: Math.round(TB.ls.kg(28, RL['R-DEC26-389'].m)), pcs: TB.ls.pcs(28, RL['R-DEC26-389'].m), mtrs: RL['R-DEC26-389'].m, dye: true, status: 'In grey store', pts: 5, grade: 'A', days: 0 }),
      X('R-DEC26-388', { pts: 4, grade: 'A', days: 1, sel: true }),
      X('R-DEC26-387', { date: '25 Dec 2026', loom: 30, weaver: 'Tukaram Chavan', size: '30 × 60', quality: '450 GSM plain dobby', kg: 94, pcs: 181, dye: true, status: 'In grey store', pts: 6, grade: 'A', days: 1, sel: true }),
      X('R-DEC26-386', { date: '25 Dec 2026', loom: 23, weaver: 'Asha Dornal', size: '16 × 24', quality: '450 GSM dobby border', kg: 44, pcs: 392, dye: true, status: 'In grey store', pts: 3, grade: 'A', days: 1 }),
      X('R-DEC26-385', { date: '25 Dec 2026', loom: 2, weaver: 'Shabbir Nadaf', size: '14 × 21', quality: '300 GSM checks napkin', kg: 35, pcs: 610, dye: false, why: 'Yarn dyed', status: 'Yarn dyed · to cutting', pts: 5, grade: 'A', days: 1 }),
      X('R-DEC26-384', { date: '24 Dec 2026', loom: 36, weaver: 'Srinivas Madur', size: '30 × 60', quality: '480 GSM Lotus (party design)', kg: 101, pcs: 182, dye: false, why: 'Party yarn', status: 'Jobwork · JW-0052', pts: 8, grade: 'A', days: 2 }),
      X('R-DEC26-381', { pts: 2, grade: 'A', days: 2 }),
      X('R-DEC26-377', { why: 'Yarn dyed', pts: 7, grade: 'A', days: 2 }),
      X('R-DEC26-362', { date: '22 Dec 2026', loom: 27, weaver: 'Rafiq Bagwan', size: '30 × 60', quality: '450 GSM plain dobby', kg: TB.acct.ROLL['R-DEC26-362'].kg, pcs: TB.acct.ROLL['R-DEC26-362'].pcs, dye: true, status: 'In grey store', pts: 5, grade: 'A', days: 4, sel: true }),
      X('R-DEC26-318', { date: '17 Dec 2026', loom: 32, weaver: 'Tukaram Chavan', size: '30 × 60', quality: '450 GSM plain dobby', kg: 97, pcs: 186, dye: true, status: 'In grey store', pts: 9, grade: 'A', days: 9 }),
      X('R-DEC26-301', { date: '16 Dec 2026', loom: 21, weaver: 'Laxman Mane', size: '16 × 24', quality: '450 GSM dobby border', kg: 45, pcs: 401, dye: false, why: 'On hold', status: 'On hold · pile missing', pts: 18, grade: 'C', days: 10 }),
      X('R-DEC26-290', { date: '15 Dec 2026', loom: 24, weaver: 'Kishor Ubale', size: '27 × 54', quality: '400 GSM plain dobby', kg: 87, pcs: 230, dye: true, status: 'At dyeing · D-DEC26-024', pts: 3, grade: 'A', days: 0 }),
      X('R-NOV26-142', { pts: 4, grade: 'A', days: 0 }),
      X('R-NOV26-139', { date: '25 Nov 2026', loom: 28, weaver: 'Imran Shaikh', size: '30 × 60', quality: '450 GSM plain dobby', kg: TB.acct.ROLL['R-NOV26-139'].kg, pcs: TB.acct.ROLL['R-NOV26-139'].pcs, dye: true, status: 'Dyed and packed', pts: 5, grade: 'A', days: 0 }),
    ];
    const sel = rows.filter((r) => r.sel);

    const css = `<style>
      .rl-bar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding: 10px 16px; background: var(--rail); color: var(--on-rail); border-radius: var(--r) var(--r) 0 0; }
      .rl-bar b { font-size: 14px; }
      .rl-bar .sm { color: var(--rail-fg); }
      .rl-bar .btn.primary { background: var(--haldi); border-color: var(--haldi); color: var(--on-haldi); }
      .rl-bar .btn.dim { background: transparent; color: var(--rail-fg); border-color: color-mix(in srgb, var(--rail-dim) 50%, var(--rail-2)); }
      .rl-tbl td, .rl-tbl th { padding: 6px 9px; }
      .rl-tbl th { white-space: normal; vertical-align: bottom; line-height: 1.5; }
      .rl-tbl tr.on td { background: color-mix(in srgb, var(--haldi-soft) 60%, var(--surface)); }
      .rl-tbl input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--brand); }
      .rl-tick { display: inline-flex; width: 20px; height: 20px; border-radius: 5px; align-items: center; justify-content: center; background: var(--ok); color: var(--surface); font-weight: 800; font-size: 12px; }
      .rl-no { font-size: 11.5px; color: var(--muted); }
      .rl-gr { display: inline-flex; width: 22px; height: 22px; border-radius: 50%; align-items: center; justify-content: center; font-weight: 800; font-size: 12px; }
      .rl-gr.A { background: var(--ok-soft); color: var(--ok); } .rl-gr.B { background: var(--warn-soft); color: var(--warn); } .rl-gr.C { background: var(--bad-soft); color: var(--bad); }
      .rl-old { color: var(--bad); font-weight: 700; }
      @media (max-width: 1100px) { .rl-tbl td:nth-child(5) { min-width: 150px; } }
      @media (max-width: 600px) { .rl-bar { padding: 10px 12px; gap: 8px 10px; } .rl-bar .right { display: none; } }
    </style>`;

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Rolls in grey store', value: '124', unit: 'rolls', sub: '9 doffed yesterday · 3 sent today', tone: 'brand', spark: [131, 128, 119, 122, 126, 121, 124] })}
      ${TB.kpi({ label: 'Grey fabric', value: TB.n(11900), unit: 'kg', sub: 'about 96 kg a roll', tone: 'brand' })}
      ${TB.kpi({ label: 'Eligible for dyeing', value: '96', unit: 'rolls', sub: TB.n(9240) + ' kg · ticked and grade A or B', tone: 'ok' })}
      ${TB.kpi({ label: 'Waiting over 7 days', value: '14', unit: 'rolls', sub: '1,310 kg · oldest 21 days', tone: 'warn' })}
    </div>`;

    const status = (s) => TB.pill(s, /store/.test(s) ? 'info' : /hold/.test(s) ? 'bad' : /packed|At dyeing/.test(s) ? 'ok' : 'warn');
    const th = (h, cls = '') => `<th class="${cls}">${h}</th>`;
    const table = `<div class="scroll-x"><table class="tbl rl-tbl">
      <thead><tr>
        ${th('<input type="checkbox" id="rl-all" aria-label="Select all rolls">')}${th('Sr. no. / Code ' + nb(1))}${th('Woven on')}${th('Size ' + nb(2))}${th('Quality name ' + nb(3))}
        ${th('Weight ' + nb(4), 'num')}${th('Pieces ' + nb(5), 'num')}${th('Eligible for<br>dyeing ' + nb(6))}${th('Grade, defect<br>points ' + add)}${th('Status')}${th('Days<br>waiting', 'num')}
      </tr></thead>
      <tbody>${rows.map((r) => `<tr class="${r.sel ? 'on' : ''}" data-kg="${r.kg}" data-pcs="${r.pcs}">
        <td><input type="checkbox" id="rl-${r.code}" aria-label="Select ${r.code}"${r.sel ? ' checked' : ''}${/store/.test(r.status) ? '' : ' disabled'}></td>
        <td class="nowrap">${TB.tag(r.code)}<span class="sub">Sr. ${r.code.split('-')[2]} · ${r.date.replace(' 2026', '')}</span></td>
        <td class="nowrap">${TB.loom(r.loom)}<span class="sub">${TB.esc(r.weaver)}${RL[r.code] ? ` · ${RL[r.code].e.length} shifts` : ''}${TB.ls.across(r.loom) > 1 ? ` · ${TB.ls.across(r.loom)} across` : ''}</span></td>
        <td class="nowrap">${r.size}</td>
        <td>${TB.esc(r.quality)}</td>
        <td class="num">${TB.n(r.kg)} kg</td>
        <td class="num">${TB.n(r.pcs)}</td>
        <td>${r.dye ? '<span class="rl-tick" title="Eligible for dyeing">✓</span>' : `<span class="rl-no">No<span class="sub">${r.why}</span></span>`}</td>
        <td class="nowrap"><span class="rl-gr ${r.grade}">${r.grade}</span> <span class="sm muted">${r.pts} pts</span></td>
        <td class="nowrap">${status(r.status.split(' · ')[0])}${r.status.split(' · ')[1] ? `<span class="sub">${r.status.split(' · ')[1]}</span>` : ''}</td>
        <td class="num ${r.days > 7 ? 'rl-old' : ''}">${r.days || '-'}</td>
      </tr>`).join('')}</tbody>
    </table></div>`;

    const selBar = `<div class="rl-bar" id="rl-bar"><b><span data-n>${sel.length}</span> rolls selected</b><span class="sm"><span data-kg>${TB.n(sel.reduce((s, r) => s + r.kg, 0))}</span> kg · <span data-pcs>${TB.n(sel.reduce((s, r) => s + r.pcs, 0))}</span> pcs · all 450 GSM plain dobby 30 × 60</span>
      <span class="right"></span>
      <a class="btn primary" href="#/jw-dye" data-go>Send ${sel.length} rolls to dyeing</a>
      <button type="button" class="btn dim" title="Only for yarn-dyed rolls such as R-DEC26-377">Send to cutting</button>
      <button type="button" class="btn dim">Clear</button></div>`;

    const register = `<section class="card">${selBar}
      <div class="toolbar"><div class="chips row" style="gap:8px"><span class="chip on">In grey store · 124</span><span class="chip">Yarn dyed · 6</span><span class="chip">Party jobwork · 4</span><span class="chip">On hold · 3</span><span class="chip">Sent on</span></div>
        <select id="rl-q" aria-label="Quality"><option>All qualities</option>${db.products.map((p) => `<option>${TB.esc(TB.wtText(p) + ' ' + p.design)}</option>`).join('')}</select>
        <span class="sm muted right">${rows.length} rolls shown · newest first</span></div>
      ${table}</section>`;

    const card = TB.card({
      title: 'Roll card', sub: 'One roll, as the supervisor checks it in the grey store',
      right: TB.tag('R-DEC26-388'),
      body: TB.form([
        'From the notebook',
        { l: 'Sr. no. / Code', v: 'R-DEC26-388', nb: 1, auto: true, hint: 'Made at doffing' },
        { l: 'Size', v: '30 × 60', unit: 'in', nb: 2, auto: true },
        { l: 'Quality name', v: '450 GSM plain dobby', nb: 3, auto: true, span: 2 },
        { l: 'Weight', id: 'rl-kg', v: '98', unit: 'kg', nb: 4, req: true },
        { l: 'Pieces', id: 'rl-pcs', v: '188', unit: 'pcs', nb: 5, req: true },
        { l: 'Metres', id: 'rl-m', v: String(D['R-DEC26-388'].mtrs), unit: 'm', auto: true, add: true, hint: 'From the shift sheet' },
        { l: 'Eligible for dyeing', v: true, type: 'check', text: 'Yes, can go to dyeing', nb: 6 },
        'Grey inspection (proposed)',
        { l: 'Defect points', v: '4', unit: 'per 100 m', add: true, hint: 'Up to 10 is grade A' },
        { l: 'Grade', v: 'A', type: 'select', opts: ['B', 'C (hold)'], add: true },
        { l: 'Checked by', v: 'Prakash Yemul', type: 'select', opts: ['Ganesh Kamble'], add: true },
        { l: 'Rack', v: 'G-04', add: true },
        'Where it came from',
        { l: 'Unit', v: 'Unit 1 · Weaving', auto: true, add: true, hint: 'Where it was woven. Stays if the loom moves later' },
        { l: 'Loom', v: 'Loom 31 · jacquard powerloom', auto: true },
        { l: 'Beam', v: 'B-DEC26-118', auto: true },
        { l: 'Towels across', v: String(TB.ls.across(31)), auto: true, add: true, hint: 'From the loom. 2 across gives 2 pieces in each length' },
        { l: 'Doffed by', v: 'Tukaram Chavan', auto: true, hint: 'Weaver of the last shift' },
        { l: 'Doffed', v: '25 Dec 2026 · shift A', auto: true },
        { l: 'Woven', v: '21 to 25 Dec · 9 shifts', auto: true, add: true, span: 2, hint: 'Tukaram Chavan in shift A, Anand Gaddam in shift B' },
      ]) + `<div style="margin-top:12px">${TB.calc.box('Expected for 290 m of this towel', '<div id="rl-exp" aria-live="polite"></div>')}</div><div class="row" style="margin-top:14px">${TB.btn('Save roll card', 'primary')}${TB.btn('Print roll tag')}${TB.btn('Trace this roll', 'ghost', '#/trace?code=R-DEC26-388')}</div>`,
    });

    const age = TB.card({
      title: 'How long rolls have waited', sub: '124 rolls in the grey store',
      body: TB.hbars([
        { t: '0 to 3 days', v: 72, c: '#3c9d63' }, { t: '4 to 7 days', v: 38, c: '#7d9c34' },
        { t: '8 to 14 days', v: 11, c: '#e9ac1c' }, { t: 'Over 14 days', v: 3, c: '#c2362c' },
      ], { fmt: (v) => v + ' rolls' })
        + `<div class="sm b" style="margin:16px 0 8px">Grey stock by quality</div>`
        + TB.hbars([
          { t: '450 GSM plain dobby', v: 5820 }, { t: '400 GSM plain dobby', v: 2410 }, { t: '450 GSM dobby border', v: 1350 },
          { t: '500 GSM jacquard', v: 1240 }, { t: '480 GSM Lotus (party)', v: 610 }, { t: '300 GSM checks', v: 470 },
        ], { fmt: (v) => TB.n(v) + ' kg', color: 'var(--st-roll)' }),
    });

    return css + `<div class="stack">
      ${kpis}
      ${register}
      ${TB.note('The tick in column 6 is the notebook\'s "Eligible for dyeing". Yarn-dyed rolls (jacquard, checks) and party rolls never get the tick: they go straight to cutting or back to the party. Only ticked rolls can be picked for a dyeing memo.')}
      <div class="grid s21">${card}<div class="stack">${age}${TB.card({ title: 'Metres of one roll, shift by shift', sub: `${TB.tag('R-NOV26-142')} · ${TB.loom(27, { long: true })} · jacquard powerloom, plain dobby towel`, flush: true, body: TB.ls.rollTable('R-NOV26-142') + '<p class="sm muted" style="padding:10px 16px;margin:0">284 m, 184 pieces, 96 kg. Doffed 26 Nov, shift A. The loom ran three shifts for the Coastal Linen order.</p>' })}</div></div>
      ${TB.note('Grey inspection is a proposal: count defects per 100 m and give a grade before a roll can be sent. Open question for the owner: who checks the rolls, the weaving supervisor or a separate checker, and is 10 points the right limit for grade A?')}
    </div>`;
  },
  mount(el) {
    /* formulas 10 and 15 on the roll card: weight, GSM and pieces against the recipe */
    const C = TB.calc, q = (p) => el.querySelector(`[id^="f-${p}-"]`), num = (i) => Number(String(i.value).replace(/[^0-9.]/g, '')) || 0;
    const kg = q('rl-kg'), pcs = q('rl-pcs'), r = TB.ls.rec(31), T = TB.STANDARDS.tol, M = num(q('rl-m'));
    const exp = () => {
      const eKg = M * r.kgm.total, ePcs = C.rollPieces(M, r.lenM, r.hemM, r.across), gsm = C.gsm(num(kg) / M, r.widM * r.across);
      el.querySelector('#rl-exp').innerHTML = `<div class="row" style="gap:6px 8px">${C.chip(eKg, num(kg), 'kg', T.weight, { d: 1 })}${C.chip(ePcs, num(pcs), 'pcs', T.pieces)}${C.chip(r.gsm, gsm, 'GSM', T.gsm, { e: 'Label', a: 'by weight' })}</div>
        ${C.line(10, `${TB.n(M)} m × ${TB.n(r.kgm.total, 3)} kg a metre = ${TB.n(eKg, 1)} kg. GSM = ${TB.n(num(kg) / M, 3)} × 1,000 ÷ ${TB.n(r.widM, 3)} m`)}${C.line(15, `${TB.n(M)} m ÷ (${TB.n(r.lenM, 3)} + ${TB.n(r.hemM, 3)}) m × ${r.across} across = ${TB.n(ePcs)} pieces, rounded down`)}`;
    };
    [kg, pcs].forEach((i) => i.addEventListener('input', exp)); exp();
    const bar = el.querySelector('#rl-bar');
    const upd = () => {
      const on = [...el.querySelectorAll('.rl-tbl tbody input:checked')].map((c) => c.closest('tr'));
      el.querySelectorAll('.rl-tbl tbody tr').forEach((tr) => tr.classList.toggle('on', on.includes(tr)));
      bar.querySelector('[data-n]').textContent = on.length;
      bar.querySelector('[data-kg]').textContent = TB.n(on.reduce((s, tr) => s + Number(tr.dataset.kg), 0));
      bar.querySelector('[data-pcs]').textContent = TB.n(on.reduce((s, tr) => s + Number(tr.dataset.pcs), 0));
      bar.querySelector('[data-go]').textContent = `Send ${on.length} roll${on.length === 1 ? '' : 's'} to dyeing`;
    };
    el.querySelector('.rl-tbl').addEventListener('change', (e) => {
      if (e.target.id === 'rl-all') el.querySelectorAll('.rl-tbl tbody input:not(:disabled)').forEach((c) => { c.checked = e.target.checked; });
      upd();
    });
  },
});
