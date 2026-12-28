/* Tasks and targets: daily targets by job, today's progress per person, and a task board for non-production work. */
TB.screen({
  id: 'targets',
  title: 'Tasks and targets',
  sub: 'Targets are set by job, not by person · progress fills in from the production entries · tasks reach people on their phone',
  actions: () => TB.btn('Print today\'s progress') + TB.btn('Assign a task', 'primary'),
  render({ db, state }) {
    const LS = TB.ls;
    const css = `<style>
      .tg-in { width: 84px; height: 30px; border: 1px solid var(--field-line); border-radius: 6px; padding: 0 8px; text-align: right; font-variant-numeric: tabular-nums; font-weight: 650; background: var(--field); }
      .tg-sec td { background: var(--surface-2) !important; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); font-weight: 700; }
      .tg-board { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) 300px; gap: 12px; align-items: start; }
      .tg-col { background: var(--paper); border-radius: 10px; padding: 10px; min-width: 0; }
      .tg-col h4 { margin: 0 0 10px; font-size: 13px; color: var(--head); display: flex; justify-content: space-between; }
      .tg-col h4 span { color: var(--muted); font-weight: 600; }
      .tg-t { background: var(--surface); border: 1px solid var(--line); border-left: 4px solid var(--c, var(--line)); border-radius: 8px; padding: 9px 10px; margin-bottom: 8px; font-size: 12.5px; }
      .tg-t b { display: block; font-size: 13px; margin-bottom: 6px; color: var(--text); }
      .tg-t .m { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 7px; color: var(--muted); font-size: 11.5px; }
      .tg-t .emp .av { width: 22px; height: 22px; font-size: 9.5px; }
      .tg-t.done { opacity: .75; } .tg-t.done b { text-decoration: line-through; text-decoration-color: #9aa1b5; }
      .tg-ph .ph-body { min-height: 0; }
      .tg-ph .pc b { display: block; font-size: 13.5px; }
      .tg-ph .pc span { font-size: 11.5px; color: var(--muted); }
      .tg-ph .pc .row { margin-top: 8px; }
      .tg-ph .pc button { flex: 1; height: 36px; border-radius: 8px; border: 1px solid var(--line); background: var(--surface); font-weight: 650; font-size: 13px; }
      .tg-ph .pc button.go { background: var(--brand); color: var(--on-brand); border-color: var(--brand); }
      @media (max-width: 1100px) {
        .tg-board { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .tg-phw { grid-column: 1 / -1; max-width: 320px; }
      }
      @media (max-width: 600px) {
        .tg-board { grid-template-columns: minmax(0, 1fr); }
        .tg-phw { max-width: 100%; }
        .tg-ph .pc button { height: 40px; }
      }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .tg-page .scroll-x > table { width: max-content; min-width: 100%; } }
    </style>`;

    /* weavers: metres of the shift sheet, target = his looms at the expected efficiency. A shared loom counts for his part */
    /* share of a shift that has passed at the time of the board, so the target is a target so far */
    const C = TB.calc, S = TB.STANDARDS, at = C.hm(LS.NOW.t), part = (u, k) => { const x = C.shiftOf(u, k); return Math.min(1, Math.max(0, at - C.hm(x.s)) / C.shiftMin(x)); }, far = (day, u, k) => Math.round(day * part(u, k));
    const wp = (n, st) => { const w = LS.wv(n), run = LS.has('A', n), ld = LS.load(n, w.s === 'A' ? run : w.nos), t = LS.today(n), per = w.m / w.days, tg = Math.round(ld.m * part(w.unit, w.s)); return { n, j: `Weaver · ${ld.n} loom${ld.n > 1 ? 's' : ''}, ${(w.s === 'A' ? run : w.nos).join(', ')}`, t, tg, u: 'm', w: Math.round(per * 5) + t, mo: w.m, loom: true, nl: ld.n, st: st || ['Running', t >= tg ? 'ok' : 'warn'] }; };
    const lak = wp('Lakshmi Bolli', ['Starts ' + C.shiftOf('u1', 'B').s, 'info']); lak.later = lak.t === 0;
    /* day targets by job, used in both tables. They fit the month: about 2,00,000 m warped, 94,690 pcs cut, 94,220 stitched and checked, 92,520 packed
       (TB.day.packedMonth), shared by 5 warpers, 3 cutters, the sewing machines, 4 checkers and 2 packers. The same month output is on Performance */
    const DAY = TB.STANDARDS.personDay;
    const prog = ['Imran Shaikh', 'Ramesh Pawar', 'Sidram Gajul', 'Asha Dornal', 'Tukaram Chavan', 'Narsing Bet', 'Arjun Sutar', 'Vishal Takle'].map((n) => wp(n)).concat([lak,
      { n: 'Shankar Mhetre', j: 'Warper · W-2', t: 892, tg: far(DAY.warp, 'u2', 'G'), u: 'm', w: 9452, mo: 43650, st: ['Working', 'info'] },
      { n: 'Nagesh Konda', j: 'Knotter', t: 1, tg: far(DAY.knot, 'u1', 'A'), u: 'beams', w: 10, mo: 46, st: [TB.loom(29, { long: true, text: true }) + ' next', 'info'] },
      { n: 'Rekha Bhosale', j: 'Cutter', t: 480, tg: far(DAY.cut, 'u3', 'G'), u: 'pcs', w: 6660, mo: 30900, st: ['Working', 'info'] },
      { n: 'Savita More', j: 'Stitcher · S-07', t: 88, tg: far(DAY.stitch, 'u3', 'G'), u: 'pcs', w: 1203, mo: 5681, st: ['Working', 'ok'] },
      { n: 'Jyoti Kshirsagar', j: 'Stitcher · S-11', t: 78, tg: far(DAY.stitch, 'u3', 'G'), u: 'pcs', w: 1058, mo: 4596, st: ['Working', 'info'] },
      { n: 'Farida Mulla', j: 'Checker and folder', t: 380, tg: far(DAY.check, 'u3', 'G'), u: 'pcs', w: 5240, mo: 24300, st: ['Working', 'info'] },
      { n: 'Yusuf Patel', j: 'Packer', t: 690, tg: far(DAY.pack, 'u3', 'G'), u: 'pcs', w: 9915, mo: 45200, st: ['Working', 'info'] },
    ]);

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'On or above target so far', value: String(prog.filter((r) => !r.later && r.t >= r.tg).length), unit: `of ${prog.filter((r) => !r.later).length} at work`, sub: `as of ${LS.NOW.t}, the shifts are still running`, tone: 'warn' })}
      ${TB.kpi({ label: 'Weavers this month', value: TB.n(LS.sum(LS.WV, (w) => w.tm) / LS.WV.length), unit: '% of target', delta: 1, sub: `vs November · ${LS.WV.length} weavers`, tone: 'warn', spark: [94, 95, 96, 96, 97, 96, 97] })}
      ${TB.kpi({ label: 'Loom efficiency', value: TB.n(LS.month('dec').eff, 1), unit: '%', sub: 'December so far · limit 85%, not met', tone: 'bad' })}
      ${TB.kpi({ label: 'Open tasks', value: '7', sub: '1 overdue · 3 due today', tone: 'warn' })}
    </div>`;

    /* weaver targets: formula 12 for metres, formula 15 for pieces. Looms per weaver is an input, extra looms lower the efficiency */
    const base = { JP: 'JT-3060-500', DR: 'BT-3060-450', JR: 'JT-3060-500P' }, tgt1 = (k, sku) => C.shiftMetres(sku || base[k], k);
    const derived = TB.card({
      title: 'Weaver target by number of looms', sub: 'From loom speed, picks and expected efficiency. Nobody types it.', flush: true,
      right: `<label class="sm" for="tg-lpw">Looms for one weaver <input class="tg-in" style="width:56px" id="tg-lpw" type="text" inputmode="numeric" value="${S.loomsPerWeaver}"></label>`,
      body: TB.table({ dense: true, cols: [
        { k: 'r', t: 'Loom and product', nowrap: true, f: (r) => `<b>${r.t}</b><span class="sub">${r.d}</span>` },
        { k: 'm', t: 'One loom, normal load', num: true, nowrap: true, f: (v, x) => `<b>${TB.n(v, 1)} m</b><span class="sub">${C.rollPieces(v, x.c.lenM, x.c.hemM, x.c.across)} pcs a shift, ${x.c.across} across</span>` },
        { k: 'w', t: 'One weaver', num: true, nowrap: true, f: (v, x) => `<span data-lpw="${LS.RULES.indexOf(x.r)}"></span>` },
        { k: 'f', t: 'How', f: (v, x) => C.line(12, `${S.loom[x.r.type].rpm} × 60 × ${C.hTxt(C.shiftHours(S.loom[x.r.type].unit))} h × 85% ÷ (${x.c.ppi} × 39.37)`) + C.line(15, `${TB.n(x.m, 1)} m ÷ ${TB.n(x.c.pieceM, 3)} m × ${x.c.across}`) },
      ], rows: LS.RULES.filter((r) => r.base).map((r) => ({ r, c: C.recipe(r.base, { type: r.type }), m: tgt1(r.type, r.base) })) }),
    });

    /* targets by job: editable-looking boxes */
    const inp = (id, v) => `<input class="tg-in" id="tg-${id}" type="text" value="${v}" aria-label="Target ${id.replace(/-/g, ' ')}"${/^wv/.test(id) ? ' readonly title="Worked out from RPM, picks and 85% efficiency" style="background:var(--field-auto);color:var(--field-auto-fg)"' : ''}>`;
    const T = [
      ['sec', 'Output per person'],
      ['wv-jp', 'Weaver', 'Jacquard powerloom, 50 picks', TB.n(tgt1('JP')), 'm per loom per shift', TB.loom([1, 40]), '1 Nov 2026'],
      ['wv-dr', 'Weaver', 'Dobby rapier, 47 picks', TB.n(tgt1('DR')), 'm per loom per shift', TB.loom([41, 48]), '1 Nov 2026'],
      ['wv-jr', 'Weaver', 'Jacquard rapier, 50 picks', TB.n(tgt1('JR')), 'm per loom per shift', TB.loom([49, 52]), '1 Nov 2026'],
      ['warp', 'Warper', 'Warping machine', TB.n(DAY.warp), 'm per day', 'W-1 to W-3', '15 Oct 2026'],
      ['knot', 'Knotter', 'Beam knotting and gaiting', TB.n(DAY.knot), 'beams per day', 'Unit 1', '15 Oct 2026'],
      ['cut', 'Cutter', 'All towel sizes', TB.n(DAY.cut), 'pcs per day', 'Unit 3', '1 Dec 2026'],
      ['stitch', 'Stitcher', 'Hemming and cleaning', TB.n(DAY.stitch), 'pcs per day', 'S-01 to S-28', '1 Dec 2026'],
      ['check', 'Checker', 'Checking and folding', TB.n(DAY.check), 'pcs per day', 'Unit 3', '1 Dec 2026'],
      ['pack', 'Packer', 'Packing into bales', TB.n(DAY.pack), 'pcs per day', 'Unit 3', '1 Dec 2026'],
      ['sec', 'Limits'],
      ['sec2', 'Seconds at checking', 'Seconds and rejects ÷ pieces checked', '2', '% at most', 'All finished towels', '1 Jul 2026'],
      ['eff', 'Loom efficiency', 'Running time ÷ shift time', '85', '% at least', 'All looms', '1 Jul 2026'],
      ['tfo', 'TFO weight loss', 'Yarn sent minus yarn back', '1.5', '% at most', 'Every TFO lot', '1 Jul 2026'],
      ['waste', 'Cutting waste', 'Waste kg ÷ kg cut', '1', '% at most', 'Unit 3', '1 Dec 2026'],
    ];
    const tgt = TB.card({
      title: 'Targets by job', sub: 'Change a box and save. A new target counts from the next day. The three weaver targets come from the formula.', flush: true,
      right: TB.btn('Save targets', 'sm primary') + TB.btn('History', 'sm ghost'),
      body: `<div class="scroll-x"><table class="tbl dense"><thead><tr><th>Job</th><th>What is counted</th><th class="num">Target</th><th>Counted in</th><th>Applies to</th><th>Since</th></tr></thead><tbody>
        ${T.map((r) => (r[0] === 'sec' ? `<tr class="tg-sec"><td colspan="6">${r[1]}</td></tr>` : `<tr><td><b>${r[1]}</b></td><td>${r[2]}</td><td class="num">${inp(r[0], r[3])}</td><td class="muted">${r[4]}</td><td>${r[5]}</td><td class="nowrap muted">${r[6]}</td></tr>`)).join('')}
      </tbody></table></div>`,
    });

    const progress = TB.card({
      title: 'Today\'s progress', sub: '26 Dec 2026, as of ' + LS.NOW.t + '. The target is for the time that has passed. This month counts today as a full day.', flush: true,
      right: `<div class="seg" data-single="1"><button class="on">All jobs</button><button>Weaving</button><button>Warping</button><button>Finishing</button></div>`,
      body: TB.table({
        dense: true,
        cols: [
          { k: 'n', t: 'Employee', f: (v, r) => TB.emp(v, r.j) },
          { k: 't', t: 'Today', num: true, nowrap: true, f: (v, r) => r.later ? '<span class="muted">-</span>' : `<b>${TB.n(v)}</b> ${r.u}${r.loom ? `<span class="sub">${TB.n(v / r.nl, 1)} a loom</span>` : ''}` },
          { k: 'tg', t: 'Target so far', num: true, nowrap: true, f: (v, r) => r.later ? '<span class="muted">-</span>' : `${TB.n(v)} ${r.u}` },
          { k: 'p', t: 'Against target', f: (v, r) => r.later ? '<span class="muted">not started</span>' : TB.meter((r.t / r.tg) * 100, { good: 100, warn: 90, label: Math.round((r.t / r.tg) * 100) + '%' }) },
          { k: 'w', t: 'This week', num: true, f: (v, r) => `${TB.n(v)} ${r.u}` },
          { k: 'mo', t: 'This month', num: true, f: (v, r) => `${TB.n(v)} ${r.u}` },
          { k: 'st', t: 'Now', f: (v) => TB.pill(v[0], v[1]) },
        ],
        rows: prog,
      }),
    });

    /* task board */
    const task = (t, who, due, by, c, extra = '', done) => `<div class="tg-t${done ? ' done' : ''}" style="--c:${c}"><b>${t}</b>${TB.emp(who)}<div class="m"><span>${due}</span><span>by ${by}</span></div>${extra}</div>`;
    const board = TB.card({
      title: 'Task board', sub: 'Work that is not production. Supervisors assign it; the person sees it on the phone and taps Start and Done.',
      right: `<div class="seg" data-single="1"><button class="on">All units</button><button>Unit 1</button><button>Unit 2</button><button>Unit 3</button><button>Unit 4</button><button>Unit 5</button></div>`,
      body: `<div class="tg-board">
        <div class="tg-col"><h4>To do <span>4</span></h4>
          ${task('Fit beam B-DEC26-119 on ' + TB.loom(29, { long: true }), 'Nagesh Konda', 'Due today 11:30', 'Prakash Yemul', 'var(--bad)', `<div class="m">${TB.pill('Overdue', 'bad')}</div>`)}
          ${task('Clean lint, Unit 1 shed 2', 'Nagesh Konda', 'Due 27 Dec', 'Ganesh Kamble', 'var(--st-weave)')}
          ${task('Count yarn store stock', 'Balu Shinde', 'Due 31 Dec', 'Anil Dasari', 'var(--st-yarn)')}
          ${task('Re-label rack R-3 after the stock count', 'Yusuf Patel', 'Due 30 Dec', 'Sunita Jadhav', 'var(--st-pack)')}
        </div>
        <div class="tg-col"><h4>Doing <span>3</span></h4>
          ${task('Repair jacquard hook, ' + TB.loom(17, { long: true }), 'Dattatray Gaikwad', 'Due today', 'Prakash Yemul', 'var(--st-weave)', `<div class="m"><span>Started 08:10</span>${TB.pill('Loom stopped 6 h', 'warn')}</div>`)}
          ${task('Fix shuttle box, ' + TB.loom(6, { long: true }), 'Dattatray Gaikwad', 'Due today', 'Prakash Yemul', 'var(--st-weave)', '<div class="m"><span>Waiting for spare part</span></div>')}
          ${task('Train Akash Waghmare on ' + TB.loom(26, { long: true }), 'Imran Shaikh', 'Due 15 Jan 2027', 'Prakash Yemul', 'var(--brand)', `<div style="margin-top:6px">${TB.meter(60, { tone: 'ok', label: '3 of 5 weeks' })}</div>`)}
        </div>
        <div class="tg-col"><h4>Done <span>this week 9</span></h4>
          ${task('Oil sewing machines S-01 to S-14', 'Jyoti Kshirsagar', 'Done 24 Dec', 'Sunita Jadhav', 'var(--ok)', '', true)}
          ${task('Service warping machine W-1', 'Vithal Kore', 'Done 23 Dec', 'Anil Dasari', 'var(--ok)', '', true)}
          ${task('Weigh empty cone bags from T-DEC26-03', 'Balu Shinde', 'Done 21 Dec', 'Anil Dasari', 'var(--ok)', '', true)}
        </div>
        <div class="tg-phw"><div class="phone tg-ph" style="width:100%"><div class="ph-top"><b>My tasks</b><small>Dattatray Gaikwad · jobber</small></div><div class="ph-body">
          <div class="pc"><b>Repair jacquard hook, ${TB.loom(17, { long: true, text: true })}</b><span>From Prakash Yemul · due today</span><div class="row"><button type="button">Add photo</button><button type="button" class="go">Mark done</button></div></div>
          <div class="pc"><b>Fix shuttle box, ${TB.loom(6, { long: true, text: true })}</b><span>From Prakash Yemul · due today</span><div class="row"><button type="button">Need a part</button><button type="button" class="go">Mark done</button></div></div>
          <div class="pc" style="opacity:.7"><b>Check temple on ${TB.loom(28, { long: true, text: true })}</b><span>Tomorrow · from Ganesh Kamble</span></div>
        </div></div></div>
      </div>`,
    });

    return css + `<div class="stack tg-page">
      ${kpis}
      <div class="grid s32">${tgt}<div class="stack">${TB.card({ title: 'Weavers against target this month', sub: 'Metres for one loom in one shift, against the target for his number of looms', body: TB.hbars(LS.WV.slice().sort((a, b) => b.tm - a.tm).map((w) => ({ t: `${w.n}<br><span class="sub">${w.nos.length} loom${w.nos.length > 1 ? 's' : ''} · ${TB.n(w.perLoom, 1)} m a loom</span>`, v: w.tm, c: w.tm >= 100 ? 'var(--ok)' : w.tm >= 92 ? 'var(--warn)' : 'var(--bad)' })), { max: 120, fmt: (v) => v + '%' }) })}
        ${TB.note('The target of a weaver is the sum of his looms. When he runs more looms than normal, the expected efficiency goes down a little, so his target stays fair. The number of looms comes from Loom allocation.')}</div></div>
      ${derived}
      ${TB.note('Heavier towels have more picks in an inch, so their target in metres is lower without anyone changing it. The speed per loom type is set on Units and machines, the picks on Products and designs.')}
      ${progress}
      ${board}
      ${TB.note('Tasks are kept apart from production on purpose: they have no metres or pieces, only who, what, by when and done or not. A breakdown task closes the loom stoppage on the loom floor when the jobber marks it done.')}
    </div>`;
  },
  mount(el) {
    const i = el.querySelector('#tg-lpw'); if (!i) return;
    const upd = () => el.querySelectorAll('[data-lpw]').forEach((s) => { const r = TB.ls.RULES[s.dataset.lpw], n = Math.min(12, Math.max(0, Math.floor(Number(i.value)) || 0)), e = Math.max(30, 85 - Math.max(0, n - r.def) * r.pts), m = TB.calc.shiftMetres(r.base, r.type, { eff: e }); s.innerHTML = `<b>${TB.n(m * n)} m</b><span class="sub${n > r.max ? ' badc' : ''}">${n > r.max ? 'over, the most is ' + r.max : `${n} loom${n === 1 ? '' : 's'} at ${e}%`}</span>`; });
    i.addEventListener('input', upd); upd();
  },
});
