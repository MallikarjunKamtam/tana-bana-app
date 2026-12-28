/* Employees: directory with a profile, attendance grid and the December wage sheet. */
TB.screen({
  id: 'employees',
  title: 'Employees',
  sub: '124 people in 5 units of 3 companies. Who they are, when they came, what they earned. Wages come from approved production entries.',
  actions: () => TB.btn('Download wage sheet') + TB.btn('Mark today\'s attendance') + TB.btn('Add employee', 'primary'),
  render({ db, params, state }) {
    const LS = TB.ls, AD = TB.adv, money = LS.money(), here = db.employees.filter((e) => !e.left);
    const css = `<style>
      .em-sel td { background: #f4f6fe !important; }
      html[data-theme="dark"] .em-sel td { background: var(--brand-soft) !important; }
      .em-sel td:first-child { box-shadow: inset 4px 0 0 var(--brand); }
      .em-prof .av { width: 52px; height: 52px; font-size: 18px; }
      .em-h { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
      .em-h h2 { margin: 0; font-size: 18px; color: var(--head); }
      .em-strip { display: grid; grid-template-columns: repeat(13, 1fr); gap: 3px; }
      .em-strip span { height: 24px; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: var(--surface); font-variant-numeric: tabular-nums; }
      .em-P { background: var(--ok); } .em-A { background: var(--bad); } .em-H { background: linear-gradient(135deg, var(--ok) 50%, var(--haldi) 50%); }
      .em-sec { border-top: 1px solid var(--line-2); padding-top: 12px; margin-top: 12px; }
      .em-sec h4 { margin: 0 0 8px; font-size: 12px; color: var(--muted); font-weight: 650; }
      .em-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
      .em-3 div { background: var(--paper); border-radius: 8px; padding: 8px 10px; }
      .em-3 b { display: block; font-size: 17px; color: var(--head); font-variant-numeric: tabular-nums; }
      .em-3 span { font-size: 11.5px; color: var(--muted); }
      .em-chips { display: flex; gap: 6px; flex-wrap: wrap; }
      .em-chips span { border: 1px solid var(--line); border-radius: 14px; padding: 2px 10px; font-size: 12px; background: var(--surface); }
      .em-lt { display: grid; grid-template-columns: minmax(0, 1fr) max-content; gap: 6px 10px; font-size: 12.5px; }
      .em-att { border-collapse: separate; border-spacing: 2px; font-size: 11px; }
      .em-att th { font-size: 10px; color: var(--muted); font-weight: 650; text-align: center; padding: 2px 0; min-width: 22px; }
      .em-att th.w { color: var(--bad); }
      .em-att td { text-align: center; padding: 0; }
      .em-att td.nm { text-align: left; padding: 3px 10px 3px 0; white-space: nowrap; font-size: 12.5px; }
      .em-att td.nm small { color: var(--muted); display: block; font-size: 11px; }
      .em-att td.c span { display: flex; width: 22px; height: 22px; border-radius: 4px; align-items: center; justify-content: center; font-weight: 700; color: var(--surface); font-size: 10.5px; }
      .em-att td.c .em-P { background: color-mix(in srgb, var(--ok) 20%, var(--surface)); color: var(--ok); }
      .em-att td.c .em-H { background: var(--haldi-soft); color: color-mix(in srgb, var(--haldi-fg) 75%, var(--haldi)); border: 1px solid var(--tag-line); }
      .em-att td.c .em-A { background: var(--bad); }
      .em-att td.t { font-weight: 700; font-variant-numeric: tabular-nums; padding: 0 6px; text-align: right; font-size: 12.5px; }
      .em-att tfoot td { font-size: 10.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
      .em-tools input[type="search"] { width: 240px; }
      .em-dir .scroll-x { max-height: 1020px; overflow-y: auto; }
      @media (max-width: 600px) {
        .em-dir .scroll-x { max-height: 560px; }
        .em-tools { flex-wrap: wrap; overflow-x: visible; }
        .em-tools input[type="search"] { flex: 1 1 100%; width: auto; height: 40px; }
        .em-3 { grid-template-columns: minmax(0, 1fr); }
        .em-3 div { display: flex; align-items: baseline; gap: 8px; }
        .em-3 b { display: inline; }
      }
    </style>`;

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Employees', value: '124', sub: db.units.map((u) => 'U' + TB.unitNo(u.id) + ': ' + u.staff).join(' · '), tone: 'brand' })}
      ${TB.kpi({ label: 'Present today', value: '112', unit: 'of 124', sub: '9 absent · 3 on half day', tone: 'ok', spark: [114, 117, 115, 111, 116, 118, 112] })}
      ${TB.kpi({ label: 'Attendance this month', value: '93.4', unit: '%', delta: -0.8, sub: 'vs November', tone: 'warn' })}
      ${money ? TB.kpi({ label: 'Wages earned so far', value: '₹21.6', unit: 'L', sub: 'piece rate ₹14.2 L · salary ₹7.4 L', tone: 'brand' }) : TB.kpi({ label: 'Weavers', value: '47', sub: '25 in shift A · 22 in shift B, and 1 reliever', tone: 'brand' })}
    </div>`;

    /* ---------- Directory ---------- */
    const roleTone = { 'Super admin': 'bad', Admin: 'warn', Supervisor: 'info', Employee: '' };
    const dir = TB.card({
      cls: 'em-dir', title: 'Directory', sub: `<span id="em-n">${here.length}</span> of 124 people. The rest are stitchers, helpers and trainees in Units 2 and 3.`, flush: true,
      body: `<div class="toolbar em-tools" data-single="1"><input type="search" id="em-q" placeholder="Search name, job or machine" aria-label="Search employees">${['All', 'Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5'].map((u) => `<button type="button" class="chip${(state.unit === 'all' ? 'All' : 'Unit ' + TB.unitNo(state.unit)) === u ? ' on' : ''}" data-em-u="${u}">${u}</button>`).join('')}</div>`
        + TB.table({
          dense: true,
          cols: [
            { k: 'name', t: 'Name', f: (v, r) => TB.emp(v, r.id) },
            { k: 'job', t: 'Job', f: (v, r) => v + (r.left ? `<span class="sub">Left on ${r.left}</span>` : '') }, { k: 'unit', t: 'Unit', nowrap: true, f: (v) => { const u = db.units.find((x) => x.name.startsWith(v + ' ')); return u ? `${v}<span class="sub">${TB.esc(LS.co(u.co).name)}</span>` : v; } }, { k: 'shift', t: 'Shift' },
            { k: 'machine', t: 'Machine', nowrap: true, f: (v) => (!v ? '<span class="muted">-</span>' : /^Looms? \d/.test(v) ? TB.loom(v) : TB.esc(v.replace('Sewing machine ', '').replace('Warping machine ', ''))) },
            { k: 'pay', t: 'Pay type', nowrap: true },
            { k: 'role', t: 'Role in the app', f: (v) => TB.pill(v, roleTone[v]) },
          ],
          rows: db.employees,
        }),
    });

    const im = LS.wv('Imran Shaikh');
    const imranDays = Array.from({ length: 26 }, (_, i) => (i === 19 ? 'H' : 'P'));
    const prof = TB.card({
      cls: 'em-prof', title: 'Profile', right: TB.btn('Edit', 'sm') + TB.btn('Print ID card', 'sm'),
      body: `<div class="em-h">${TB.av('Imran Shaikh')}<div><h2>Imran Shaikh</h2><div class="sm muted">E-104 · weaver · shift A · ${TB.loom([27, 28], { long: true })}</div><div class="row" style="margin-top:4px">${TB.pill('Employee', '')}${TB.pill('Phone login', 'ok')}${AD.chip('E-104')}</div></div></div>`
        + TB.dl([['Company', LS.co('c1').name], ['Pay', money ? `Per metre · ${TB.inr(im.rate, 2)} for 47 picks on 2 looms` : 'Per metre'], ['Looms allowed', '2 is normal, up to 3 · <a href="#/loom-allot">Loom allocation</a>'], ['Joined', '14 Jun 2019 · 7 years'], ['Phone', '98xxx x4417'], ['Supervisor', 'Prakash Yemul']])
        + `<div class="em-sec"><h4>Attendance, 1 to 26 December · 25.5 of 26 days</h4><div class="em-strip">${imranDays.map((d, i) => `<span class="em-${d}" title="${i + 1} Dec · ${d === 'P' ? 'present' : 'half day'}">${i + 1}</span>`).join('')}</div>
          <div style="margin-top:6px">${TB.legend([{ c: 'var(--ok)', t: 'Present' }, { c: 'var(--haldi)', t: 'Half day' }, { c: 'var(--bad)', t: 'Absent' }])}</div></div>`
        + `<div class="em-sec"><h4>This month</h4><div class="em-3"><div><b>${TB.n(im.m)} m</b><span>woven on 2 looms · ${im.tm}% of target</span></div><div><b>${TB.pct(im.eff)}</b><span>loom efficiency</span></div>${money ? `<div><b>${TB.inr(im.earn)}</b><span>earned so far</span></div>` : `<div><b>${TB.n(im.perLoom, 1)} m</b><span>one loom, one shift</span></div>`}</div></div>`
        + `<div class="em-sec"><h4>Skills</h4><div class="em-chips"><span>Plain dobby</span><span>Border designs</span><span>Knotting</span><span>Beam gaiting</span><span>Doffing and weighing</span></div></div>`
        + `<div class="em-sec"><h4>Loom types he can run</h4><div class="em-lt">
            <span>Jacquard powerloom, plain and dobby</span>${TB.pill('Up to 3 looms', 'ok')}
            <span>Jacquard powerloom, jacquard design</span>${TB.pill('2 looms', 'ok')}
            <span>Dobby rapier</span>${TB.pill('Learning · 3 weeks left', 'warn')}
          </div></div>`,
    });
    const dirTab = `<div class="grid s21">${dir}<div class="stack">${prof}${TB.note('One person, one record: the same name appears on loom tiles, shift sheets, rolls and the wage sheet. Skills and loom types tell the supervisor who can cover a loom when a weaver is absent.')}</div></div>`;

    /* ---------- Attendance grid ---------- */
    const people = [
      ['Imran Shaikh', 'Weaver · A', [], [20]], ['Ramesh Pawar', 'Weaver · A', [13], [6]], ['Lakshmi Bolli', 'Weaver · B', [20], []],
      ['Sidram Gajul', 'Weaver · A', [6, 20], [13]], ['Asha Dornal', 'Weaver · A', [], [19]], ['Tukaram Chavan', 'Weaver · A', [12, 13], []],
      ['Narsing Bet', 'Weaver · A', [19], [20]], ['Dattatray Gaikwad', 'Jobber · A', [], []], ['Nagesh Konda', 'Knotter · A', [20], []],
      ['Shankar Mhetre', 'Warper · W-2', [], [13]], ['Balu Shinde', 'Store keeper', [25], []], ['Rekha Bhosale', 'Cutter', [6], []],
      ['Savita More', 'Stitcher · S-07', [], [20]], ['Jyoti Kshirsagar', 'Stitcher · S-11', [13, 14], [6]], ['Farida Mulla', 'Checker', [20], []], ['Yusuf Patel', 'Packer', [10], []],
    ];
    const dow = ['T', 'W', 'T', 'F', 'S', 'S', 'M'];
    const grid = people.map(([n, j, abs, half]) => ({ n, j, d: Array.from({ length: 26 }, (_, i) => (abs.includes(i + 1) ? 'A' : half.includes(i + 1) ? 'H' : 'P')) }));
    const dayTot = Array.from({ length: 26 }, (_, i) => grid.filter((g) => g.d[i] !== 'A').length);
    const att = TB.card({
      title: 'Attendance, December 2026', sub: '16 of 124 shown · P present, H half day, A absent', flush: true,
      right: `<div class="seg" data-single="1"><button class="on">All</button><button>Unit 1</button><button>Unit 2</button><button>Unit 3</button><button>Unit 4</button></div>${TB.btn('Download Excel', 'sm')}`,
      body: `<div class="scroll-x" style="padding:10px 14px"><table class="em-att"><thead><tr><th style="text-align:left">Employee</th>${dayTot.map((_, i) => `<th class="${dow[i % 7] === 'S' && i % 7 === 5 ? 'w' : ''}">${i + 1}<br>${dow[i % 7]}</th>`).join('')}<th>Days</th><th>H</th><th>A</th><th>%</th></tr></thead>
        <tbody>${grid.map((g) => {
          const a = g.d.filter((x) => x === 'A').length, h = g.d.filter((x) => x === 'H').length, p = 26 - a - h / 2;
          return `<tr><td class="nm">${TB.esc(g.n)}<small>${TB.esc(g.j)}</small></td>${g.d.map((x, i) => `<td class="c"><span class="em-${x}" title="${i + 1} Dec">${x}</span></td>`).join('')}<td class="t">${TB.n(p, p % 1 ? 1 : 0)}</td><td class="t">${h}</td><td class="t" style="color:${a ? 'var(--bad)' : 'inherit'}">${a}</td><td class="t">${Math.round((p / 26) * 100)}%</td></tr>`;
        }).join('')}</tbody>
        <tfoot><tr><td class="nm">Present that day</td>${dayTot.map((t) => `<td>${t}</td>`).join('')}<td colspan="4"></td></tr></tfoot></table></div>`,
    });
    const attTab = `<div class="stack">${att}${TB.note('Sundays (S in red) are working days here: the looms run all week and each person has a weekly off by rotation. Open question for the owner: should a weekly off show as its own letter, so it is not counted as absent?')}</div>`;

    /* ---------- Wages ---------- */
    const piece = LS.WV.map((w) => ({ n: w.n, wv: 1, j: `Weaver · ${w.nos.length} loom${w.nos.length > 1 ? 's' : ''} · ${db.loomTypes[w.type].toLowerCase()}`, u: 'm', o: w.m, r: w.rate })).concat([
      { n: 'Shankar Mhetre', j: 'Warper', u: 'm', o: 43650, r: 0.56 },
      { n: 'Nagesh Konda', j: 'Knotter and beam gaiter', u: 'beams', o: 46, r: 220 },
      { n: 'Rekha Bhosale', j: 'Cutter', u: 'pcs', o: 30900, r: 0.4 },
      { n: 'Savita More', j: 'Stitcher', u: 'pcs', o: 5681, r: 1.24, mix: true, dw: 690 },
      { n: 'Jyoti Kshirsagar', j: 'Stitcher', u: 'pcs', o: 4596, r: 1.18, mix: true, dw: 690 },
      { n: 'Farida Mulla', j: 'Checker and folder', u: 'pcs', o: 24300, r: 0.4 },
      { n: 'Yusuf Patel', j: 'Packer', dw: 540 },
    ]).map((x) => {
      /* dw = day wage. The days come from the attendance grid, so the two tabs always agree */
      const g = x.dw && grid.find((y) => y.n === x.n), days = g ? g.d.reduce((s, y) => s + (y === 'P' ? 1 : y === 'H' ? 0.5 : 0), 0) : 0, dp = days * (x.dw || 0);
      return Object.assign(x, { days, dp, e: Math.round(dp + (x.o || 0) * (x.r || 0)), w: AD.runRow(x.n) });
    });
    const pTot = piece.reduce((s, x) => s + x.e, 0), tot = (l, k) => l.reduce((s, x) => s + x.w[k], 0);
    /* defect deduction, advance and kharchi are the lines of the December run in Advances and deductions, so net pay is the same there */
    const less = (v) => (v ? '− ' + TB.inr(v) : '<span class="muted">-</span>');
    const cuts = [{ k: 'def', t: 'Defect deduction', num: true, f: (v, r) => less(r.w.def) }, { k: 'take', t: 'Advance', num: true, f: (v, r) => less(r.w.take) }, { k: 'kh', t: 'Kharchi', num: true, f: (v, r) => less(r.w.kh) }];
    const foot = (l) => ({ def: less(tot(l, 'def')), take: less(tot(l, 'take')), kh: less(tot(l, 'kh')), net: TB.inr(tot(l, 'net')) });
    const of = (f) => piece.filter(f).reduce((s, x) => s + x.e, 0);
    const wages = TB.card({
      title: 'Piece-rate and day-wage sheet · 1 to 26 December', sub: 'Output from approved entries × rate, plus days present × day wage for those who have one = earned. The weaver rate for a metre follows the picks, the loom type and how many looms he runs.', flush: true,
      right: TB.btn('December run', 'sm', '#/advances?tab=run') + (AD.S.confirmed ? TB.pill('Deductions confirmed', 'ok') : TB.pill('Draft until 31 Dec', 'warn')),
      body: TB.table({
        cols: [
          { k: 'n', t: 'Employee', f: (v, r) => TB.emp(v, r.j) },
          { k: 'o', t: 'Output', num: true, f: (v, r) => (v ? `${TB.n(v)} ${r.u}` : '<span class="muted">-</span>') },
          { k: 'r', t: 'Rate', num: true, f: (v, r) => (v ? `${TB.inr(v, v % 1 ? 2 : 0)}${r.mix ? '<span class="sub">average, rate by size</span>' : ''}` : '<span class="muted">-</span>') },
          { k: 'dp', t: 'Day wage', num: true, f: (v, r) => (v ? `${TB.inr(v)}<span class="sub">${TB.n(r.days, r.days % 1 ? 1 : 0)} days × ${TB.inr(r.dw)}</span>` : '<span class="muted">-</span>') },
          { k: 'e', t: 'Earned', num: true, f: (v) => `<b>${TB.inr(v)}</b>` },
          ...cuts,
          { k: 'net', t: 'Net payable', num: true, f: (v, r) => `<b>${TB.inr(r.w.net)}</b>` },
        ],
        rows: piece,
        foot: Object.assign({ n: piece.length + ' people shown', dp: TB.inr(piece.reduce((s, x) => s + x.dp, 0)), e: TB.inr(pTot) }, foot(piece)),
      }),
    });
    const sal = [
      { n: 'Meera Kulkarni', j: 'Accounts and admin', m: 38000, d: 26 }, { n: 'Prakash Yemul', j: 'Weaving supervisor', m: 32000, d: 25 },
      { n: 'Ganesh Kamble', j: 'Weaving supervisor', m: 30000, d: 26 }, { n: 'Anil Dasari', j: 'Store and warping supervisor', m: 30000, d: 24.5 },
      { n: 'Sunita Jadhav', j: 'Finishing supervisor', m: 28000, d: 26 }, { n: 'Dattatray Gaikwad', j: 'Jobber (loom fitter)', m: 24000, d: 26 },
      { n: 'Balu Shinde', j: 'Store keeper', m: 18000, d: 25 },
      { n: 'Ramdas Phadke', j: 'Weaving supervisor, Unit 4', m: 27000, d: 26 }, { n: 'Shailesh Nandal', j: 'Weaving supervisor, Unit 5', m: 26000, d: 26 },
    ].map((x) => Object.assign(x, { e: Math.round((x.m * x.d) / 31), w: AD.runRow(x.n) }));
    const salary = TB.card({
      title: 'Salary staff, shown apart', sub: 'Paid by the month. Earned so far = salary × days present ÷ 31.', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'n', t: 'Employee', f: (v, r) => `<b>${v}</b><span class="sub">${r.j}</span>` }, { k: 'm', t: 'Monthly salary', num: true, f: (v) => TB.inr(v) },
          { k: 'd', t: 'Days present', num: true, f: (v) => TB.n(v, v % 1 ? 1 : 0) }, { k: 'e', t: 'Earned so far', num: true, f: (v) => TB.inr(v) },
          ...cuts.slice(1), { k: 'net', t: 'Payable 31 Dec', num: true, f: (v, r) => `<b>${TB.inr(r.w.net)}</b>` }],
        rows: sal, foot: { n: sal.length + ' people', m: TB.inr(sal.reduce((s, x) => s + x.m, 0)), e: TB.inr(sal.reduce((s, x) => s + x.e, 0)), take: foot(sal).take, kh: foot(sal).kh, net: foot(sal).net },
      }),
    });
    const wageTab = `<div class="stack">${wages}<div class="grid s21">${salary}<div class="stack">${TB.card({ title: 'Earned by job', sub: 'Piece rate and day wage, December so far', body: TB.donut([
      { t: 'Weavers', v: of((x) => x.wv), c: '#1f97a6' }, { t: 'Warping and knotting', v: of((x) => /^Warper|^Knotter/.test(x.j)), c: '#3f78d8' },
      { t: 'Cutting and stitching', v: of((x) => /^Cutter|^Stitcher/.test(x.j)), c: '#b655a8' }, { t: 'Checking and packing', v: of((x) => /^Checker|^Packer/.test(x.j)), c: '#7d9c34' },
    ], { center: TB.cr(pTot), centerSub: piece.length + ' people', fmt: (v) => TB.inr(v), size: 130 }) })}
      ${TB.note('A weaver is paid for his own metres only, also when two weavers share a loom in one shift. The list of who ran which loom comes from Loom allocation.')}
      ${TB.note('Supervisors see output but not rupees. Open question for the owner: are piece-rate wages paid weekly or at month end?')}</div></div></div>`;

    return css + `<div class="stack">
      ${kpis}
      ${TB.tabs([
        { k: 'dir', t: 'Directory', cnt: 124, html: dirTab },
        { k: 'att', t: 'Attendance', html: attTab },
      ].concat(money ? [{ k: 'wages', t: 'Wages', html: wageTab }] : []), params.tab === 'wages' && !money ? 'dir' : params.tab)}
    </div>`;
  },
  mount(el, { db }) {
    /* search and unit chips of the directory */
    const box = el.querySelector('.em-dir'), q = box.querySelector('#em-q'), trs = [...box.querySelectorAll('tbody tr')];
    let unit = box.querySelector('[data-em-u].on').dataset.emU;
    const show = () => { const t = q.value.trim().toLowerCase(); let n = 0; trs.forEach((tr, i) => { const e = db.employees[i], u = (db.units.find((x) => x.name.startsWith(e.unit + ' ')) || {}).co; const ok = (unit === 'All' || e.unit === unit) && (!u || typeof TB.coShow !== 'function' || TB.coShow(u)) && (!t || (tr.textContent + (' ' + (e.machine || ''))).toLowerCase().includes(t)); tr.hidden = !ok; if (ok && !e.left) n++; }); box.querySelector('#em-n').textContent = n; };
    q.addEventListener('input', show); box.querySelectorAll('[data-em-u]').forEach((b) => b.addEventListener('click', () => { unit = b.dataset.emU; show(); })); show();
    /* highlight Imran Shaikh's row, whose profile is open */
    el.querySelectorAll('.tbl tbody tr').forEach((tr) => { if (tr.textContent.indexOf('E-104') >= 0) tr.classList.add('em-sel'); });
  },
});
