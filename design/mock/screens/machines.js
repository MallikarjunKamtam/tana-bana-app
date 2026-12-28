/* Units and machines: the five units of the three companies, every loom, warping machine and sewing machine, with service and breakdown hours. */
TB.screen({
  id: 'machines',
  title: 'Units and machines',
  sub: 'Setup. 5 units in 3 companies: 52 looms, 3 warping machines, 28 sewing machines. Loom type decides targets, designs and rates.',
  actions: () => TB.btn('Shift setup', '', '#/machines?tab=shift') + TB.btn('Service plan') + TB.btn('Move loom to another unit') + TB.btn('Add machine', 'primary'),
  render({ db, params, state }) {
    const css = `<style>
      .mc-u { display: flex; flex-direction: column; gap: 8px; }
      .mc-u h3 { margin: 0; font-size: 15px; color: var(--head); display: flex; gap: 8px; align-items: center; }
      .mc-u .d { font-size: 12.5px; color: var(--muted); }
      .mc-u .n { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 4px; }
      .mc-u .n div { background: var(--paper); border-radius: 8px; padding: 7px 9px; }
      .mc-u .n b { display: block; font-size: 17px; color: var(--head); font-variant-numeric: tabular-nums; }
      .mc-u .n span { font-size: 11px; color: var(--muted); }
      .mc-ml { display: grid; grid-template-columns: minmax(0, 1fr) max-content max-content; gap: 5px 10px; align-items: center; font-size: 12.5px; border-top: 1px solid var(--line-2); padding-top: 8px; }
      .mc-ml b { font-variant-numeric: tabular-nums; text-align: right; }
      .mc-ml .mono { color: var(--muted); }
      .mc-due { color: var(--bad); font-weight: 650; }
      .mc-gh { display: flex; align-items: center; gap: 10px; padding: 8px 16px; background: var(--lu-bg); border-top: 1px solid var(--lu-b); border-bottom: 1px solid var(--lu-b); font-size: 12.5px; color: var(--lu-fg); }
      .mc-gh b { font-size: 13px; }
      .mc-grp:first-child .mc-gh { border-top: 0; }
      .mc-grp.off { display: none; }
      .mc-sh { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; } .mc-shr label > span { display: none; } .mc-shr { display: grid; grid-template-columns: 28px minmax(0, 1fr) 112px 112px 58px 48px 30px; gap: 7px; align-items: center; font-size: 13px; } .mc-shr.hd { font-size: 11.5px; color: var(--muted); font-weight: 600; }
      .mc-sh input, .mc-sh select { width: 100%; min-width: 0; height: 34px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 8px; font-size: 13px; font-variant-numeric: tabular-nums; } html[data-theme="dark"] .mc-sh input { color-scheme: dark; }
      .mc-shr b { font-variant-numeric: tabular-nums; } .mc-shr .k { display: inline-flex; width: 28px; height: 28px; border-radius: 7px; align-items: center; justify-content: center; background: var(--brand-soft); color: var(--brand); font-weight: 700; } .mc-shr .x { height: 32px; border: 1px solid var(--line); border-radius: 7px; background: var(--surface); color: var(--muted); cursor: pointer; font-size: 15px; }
      .mc-days { display: flex; flex-wrap: wrap; gap: 6px; } .mc-days button, .mc-days span { height: 32px; min-width: 46px; padding: 0 8px; border-radius: 7px; border: 1px solid var(--line); background: var(--surface); color: var(--muted); font-weight: 600; font-size: 12.5px; display: inline-flex; align-items: center; justify-content: center; } .mc-days button { cursor: pointer; } .mc-days .on { background: var(--ok-soft); color: var(--ok); border-color: transparent; }
      .mc-shf { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px; } .mc-shf label { display: grid; gap: 4px; font-size: 12px; color: var(--muted); font-weight: 600; }
      .mc-tot { background: var(--surface-2); border: 1px solid var(--line); border-radius: 8px; padding: 9px 12px; font-size: 13px; } .mc-tot small { display: block; color: var(--muted); font-size: 12px; margin-top: 3px; }
      @media (max-width: 600px) { .mc-shr { grid-template-columns: 30px minmax(0, 1fr) minmax(0, 1fr) 38px; border-top: 1px solid var(--line-2); padding-top: 10px; } .mc-shr.hd { display: none; } .mc-shr { align-items: end; } .mc-shr label > span { display: block; font-size: 11.5px; color: var(--muted); font-weight: 600; margin-bottom: 3px; } .mc-shr .k { height: 42px; } .mc-shr b[data-h] { line-height: 42px; } .mc-shr > :nth-child(2) { grid-column: 2 / 4; } .mc-shr > :nth-child(7) { grid-column: 4; grid-row: 1; } .mc-shr > :nth-child(3) { grid-column: 1 / 3; } .mc-shr > :nth-child(4) { grid-column: 3 / 5; } .mc-shr > :nth-child(5) { grid-column: 1 / 3; } .mc-shr > :nth-child(6) { grid-column: 3 / 5; } .mc-sh input, .mc-sh select, .mc-shr .x { height: 42px; } .mc-days button { height: 40px; } .mc-days { gap: 5px; } .mc-days button, .mc-days span { min-width: 42px; padding: 0 6px; } .mc-shf { grid-template-columns: minmax(0, 1fr); } }
      .mc-mv { font-size: 12.5px; background: var(--paper); border-radius: 8px; padding: 9px 12px; margin: 12px 16px 14px; }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .mc-page .scroll-x > table { width: max-content; min-width: 100%; } .grid.mc-pair { grid-template-columns: minmax(0, 1fr); } }
    </style>`;

    const R = Object.fromEntries(db.lossReasons.map((r) => [r.k, r]));
    const mline = (rows) => `<div class="mc-ml">${rows.map(([t, which, n]) => `<span>${t}</span><span>${which}</span><b>${n}</b>`).join('')}</div>`;
    const ucard = (u, nums, list, extra) => `<section class="card"><div class="card-b mc-u"><h3>${TB.unitTag(u.id)}${TB.esc(u.name.split(' · ')[1] || u.name)}</h3><div class="d"><b>${TB.esc(TB.ls.co(u.co).name)}</b> · ${TB.esc(u.does.replace(/, 2 shifts/, ''))} · ${(() => { const n = TB.calc.shiftSet(u.id).list.length; return n + (n > 1 ? ' shifts' : ' shift'); })()} · ${u.staff} people</div><div class="n">${nums.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>${mline(list)}${extra}</div></section>`;
    const LS = TB.ls, coOk = (id) => typeof TB.coShow !== 'function' || TB.coShow(id), of = (u) => db.looms.filter((l) => l.unit === u), runs = (u) => of(u).filter((l) => l.status === 'run').length;
    const loomMeter = (u) => TB.meter((runs(u) / of(u).length) * 100, { label: `${runs(u)} of ${of(u).length} looms`, tone: runs(u) / of(u).length > 0.9 ? 'ok' : 'warn' });
    const UC = {
      u1: [[['40', 'looms'], [runs('u1'), 'running now'], ['60 h', 'breakdown this month']], [['Jacquard powerloom', TB.loom([1, 40]), 40]], loomMeter('u1')],
      u2: [[['3', 'warping machines'], ['3', 'working'], ['4 h', 'breakdown this month']], [['Warping machines', '<span class="mono">W-1 to W-3</span>', 3]], TB.meter(100, { label: '3 of 3 warping', tone: 'ok' })],
      u3: [[['28', 'sewing machines'], ['26', 'working'], ['14 h', 'breakdown this month']], [['Sewing machines', '<span class="mono">S-01 to S-28</span>', 28]], TB.meter(93, { label: '26 of 28', tone: 'ok' })],
      u4: [[['8', 'looms'], [runs('u4'), 'running now'], ['9 h', 'breakdown this month']], [['Dobby rapier', TB.loom([41, 48]), 8]], loomMeter('u4')],
      u5: [[['4', 'looms'], [runs('u5'), 'running now'], ['2 h', 'breakdown this month']], [['Jacquard rapier', TB.loom([49, 52]), 4]], loomMeter('u5')],
    };
    const units = `<div class="grid g3">${db.units.filter((u) => coOk(u.co)).map((u) => ucard(u, ...UC[u.id])).join('')}</div>`;

    /* ---------- Looms ---------- */
    const TYPES = {
      JP: { make: 'Powerloom, jacquard 1,344 hooks', w: TB.STANDARDS.loom.JP.space, yr: [2009, 2014], svc: 60 },
      DR: { make: 'Rapier 190 cm, electronic dobby', w: TB.STANDARDS.loom.DR.space, yr: [2018, 2021], svc: 90 },
      JR: { make: 'Rapier 230 cm, electronic jacquard', w: TB.STANDARDS.loom.JR.space, yr: [2022, 2024], svc: 90 },
    };
    const place = (l) => (l.unit !== 'u1' ? 'Rapier shed' : l.no <= 20 ? 'Shed 1' : 'Shed 2');
    const wu0 = LS.units({ unit: 'all' });
    const sum = TB.table({
      cols: [
        { k: 'u', t: 'Company, unit', nowrap: true, f: (v) => `${TB.esc(LS.co(LS.unit(v).co).name)}<span class="sub">${TB.unitTag(v)}</span>` },
        { k: 't', t: 'Loom type', nowrap: true, f: (v, r) => `<b>${v}</b><span class="sub">${r.no}</span>` }, { k: 'n', t: 'Looms', num: true },
        { k: 'w', t: 'Reed space', num: true, f: (v) => v + ' cm' }, { k: 'rpm', t: 'RPM', num: true }, { k: 'shed', t: 'Place', nowrap: true },
        { k: 'run', t: 'Running now', f: (v, r) => TB.meter((v / r.n) * 100, { label: v + ' of ' + r.n }) },
        { k: 'eff', t: 'Efficiency, Dec', num: true, f: (v) => `<span class="${v < 80 ? 'badc' : v < 85 ? 'warnc' : 'good'}">${TB.pct(v)}</span>` }, { k: 'bd', t: 'Breakdown h', num: true },
      ],
      rows: [
        { u: 'u1', t: 'Jacquard powerloom', no: TB.loom([1, 40]) + '<br>39 and 40 moved here 1 Oct 2026', n: 40, w: TYPES.JP.w, rpm: '150 to 160', shed: 'Sheds 1 and 2', eff: LS.month('dec', { unit: 'u1' }).eff, bd: 60 },
        { u: 'u4', t: 'Dobby rapier', no: TB.loom([41, 48]), n: 8, w: TYPES.DR.w, rpm: '230 to 260', shed: 'Rapier shed', eff: LS.month('dec', { unit: 'u4' }).eff, bd: 9 },
        { u: 'u5', t: 'Jacquard rapier', no: TB.loom([49, 52]), n: 4, w: TYPES.JR.w, rpm: '210 to 230', shed: 'Rapier shed', eff: LS.month('dec', { unit: 'u5' }).eff, bd: 2 },
      ].filter((r) => wu0.includes(r.u)).map((r) => Object.assign(r, { run: runs(r.u) })),
      foot: wu0.length === 3 ? { u: 'All', t: 'All looms', n: 52, run: `${LS.sum(LS.WEAVE, runs)} of 52`, eff: TB.pct(LS.month('dec').eff), bd: 71 } : null,
    });
    /* standards that feed formula 12: one line per loom type */
    const C = TB.calc, SL = TB.STANDARDS.loom, base = { JP: 'JT-3060-500', DR: 'BT-3060-450', JR: 'JT-3060-500P' };
    const speed = TB.card({ title: 'Standard speed per loom type', sub: 'Used for expected metres on weaving, loom floor, targets and orders', flush: true,
      body: TB.table({ dense: true, cols: [
        { k: 't', t: 'Loom type', nowrap: true, f: (v) => `<b>${v}</b>` }, { k: 'rpm', t: 'Standard RPM', num: true }, { k: 'eff', t: 'Standard efficiency', num: true, f: (v) => v + '%' }, { k: 'ppi', t: 'Picks per inch', num: true, f: (v, r) => `${v}<span class="sub">${r.k === 'DR' ? 'bath towel 450 GSM' : 'jacquard 500 GSM'}</span>` },
        { k: 'm', t: 'Metres a shift', num: true, f: (v) => `<b>${TB.n(v)} m</b>` }, { k: 'h', t: 'How', f: (v, r) => C.line(12, `${r.rpm} × 60 × ${C.hTxt(C.shiftHours(r.unit))} h × ${r.eff}% ÷ (${r.ppi} × 39.37)`) },
      ], rows: ['JP', 'DR', 'JR'].map((k) => Object.assign({ k, ppi: C.recipe(base[k]).ppi, m: C.shiftMetres(base[k], k) }, SL[k])) }) });
    const pick = { u1: [1, 6, 13, 17, 20, 22, 27, 29, 33, 38, 39, 40], u4: [41, 42, 44, 47], u5: [49, 50, 51, 52] };
    const bdH = { 1: 0, 6: 18, 13: 3, 17: 22, 20: 1, 22: 0, 24: 2, 27: 1.5, 29: 0, 31: 0, 33: 0, 38: 2, 39: 0, 40: 1, 41: 6, 42: 1, 44: 0, 47: 0.5, 49: 0, 50: 1.5, 51: 0, 52: 0.5 };
    const due = { 1: '12 Jan', 6: 'Overdue · 20 Dec', 13: '3 Jan', 17: 'Overdue · 15 Dec', 20: '28 Jan', 22: '9 Feb', 24: '30 Dec', 27: '18 Jan', 29: '2 Feb', 31: '27 Dec', 33: '10 Jan', 38: '21 Jan', 39: '14 Jan', 40: '14 Jan', 41: '4 Jan', 42: '16 Jan', 44: '25 Feb', 47: '8 Feb', 49: '19 Feb', 50: '19 Feb', 51: '3 Mar', 52: '3 Mar' };
    const moved = Object.fromEntries((db.loomMoves || []).map((m) => [m.no, m]));
    const stPill = (l) => (l.status === 'run' ? TB.pill('Running', 'ok') : l.status === 'idle' ? TB.pill('No beam', '') : `<span class="pill" style="background:color-mix(in srgb, ${TB.tc(R[l.status].c)} 14%, var(--surface));color:${TB.tc(R[l.status].c)}">${TB.esc(l.reason)}</span>`);
    const loomTbl = (nos) => TB.table({
      dense: true,
      cols: [
        { k: 'no', t: 'Loom', nowrap: true, f: (v) => TB.loom(v) + (moved[v] ? `<span class="sub">moved here ${moved[v].date}</span>` : '') }, { k: 'type', t: 'Type', nowrap: true }, { k: 'make', t: 'Make' }, { k: 'w', t: 'Width', num: true, f: (v) => v + ' cm' },
        { k: 'rpm', t: 'RPM', num: true }, { k: 'shed', t: 'Place', nowrap: true }, { k: 'yr', t: 'Installed', num: true }, { k: 'st', t: 'Status now', f: stPill },
        { k: 'due', t: 'Next service', nowrap: true, f: (v) => (/Overdue/.test(v) ? `<span class="mc-due">${v}</span>` : v) }, { k: 'bd', t: 'Breakdown h, Dec', num: true, f: (v) => (v ? TB.n(v, v % 1 ? 1 : 0) : '<span class="muted">0</span>') },
      ],
      rows: nos.map((no) => {
        const l = db.looms[no - 1], T = TYPES[l.type];
        return { no, type: db.loomTypes[l.type], make: T.make, w: T.w, rpm: l.rpm, shed: place(l), yr: T.yr[0] + (no % (T.yr[1] - T.yr[0] + 1)), st: l, due: due[no], bd: bdH[no] };
      }),
    });
    const wu = LS.units(state), only = wu.length === 1 ? wu[0] : 'all';
    const grp = (u, n) => `<div class="mc-grp${only !== 'all' && only !== u ? ' off' : ''}" data-mc-u="${u}"><div class="mc-gh lu-${u}">${TB.unitTag(u)}<b>${TB.esc(LS.co(LS.unit(u).co).name)}</b><span>${pick[u].length} of ${n} looms shown</span></div>${loomTbl(pick[u])}</div>`;
    const seg = `<div class="seg" data-single="1" data-mc-seg>${[['all', 'All units']].concat(wu.map((u) => [u, 'Unit ' + TB.unitNo(u)])).map(([k, t]) => `<button type="button" data-u="${k}" class="${k === only ? 'on' : ''}">${t}</button>`).join('')}</div>`;

    const mv = db.loomMoves || [];
    const moves = TB.card({
      title: 'Loom moves', sub: 'A loom is in one unit at a time. Every move is kept here.', flush: true,
      body: TB.table({
        dense: true,
        cols: [{ k: 'no', t: 'Loom today', f: (v) => TB.loom(v) }, { k: 'from', t: 'From', f: (v) => TB.unitTag(v) }, { k: 'to', t: 'To', f: (v) => TB.unitTag(v) }, { k: 'date', t: 'Date', nowrap: true }, { k: 'by', t: 'By', nowrap: true }, { k: 'why', t: 'Reason' }],
        rows: mv,
      }) + `<div class="mc-mv">Old rolls keep the unit they were woven in. ${TB.tag('R-SEP26-207')} was woven on 28 Sep 2026, before the move, so it still reads ${TB.loom(39, { long: true, unit: 'u2' })}.</div>`,
    });
    const moveForm = TB.card({
      title: 'Move loom to another unit', sub: 'Mock form. Nothing is saved.',
      body: TB.form([
        { l: 'Loom', v: 'Unit 1 · Loom 40 · jacquard powerloom', type: 'select', opts: ['Unit 1 · Loom 39 · jacquard powerloom', 'Unit 4 · Loom 48 · dobby rapier', 'Unit 5 · Loom 52 · jacquard rapier'], req: true },
        { l: 'From unit', v: 'Unit 1 · Weaving', auto: true, hint: 'Where the loom is today' },
        { l: 'To unit', v: 'Unit 2 · Warping', type: 'select', opts: ['Unit 3 · Cutting, stitching, packing', 'Unit 4 · Dobby rapier shed (Yemul Udyog)', 'Unit 5 · Jacquard rapier shed (Madhavi Udyog)'], req: true },
        { l: 'Date of move', v: '2 Jan 2027', req: true },
        { l: 'Reason', v: 'Space free next to the beam store', type: 'area', span: 2, req: true },
      ], 'c2') + `<p class="sm muted" style="margin-top:10px">The loom keeps its number, its beam and its history. From the move date it shows as ${TB.loom(40, { unit: 'u2' })} on every screen. Rolls already woven keep ${TB.loom(40)}. A move to a unit of another company also needs a sale or a hire paper between the two companies.</p>`
        + `<div class="row" style="margin-top:12px">${TB.btn('Move loom', 'primary')}${TB.btn('Cancel', 'ghost')}</div>`,
    });

    const loomsTab = `<div class="stack">${TB.card({ title: 'Looms by unit and type', sub: 'Each loom type is in one company today. Efficiency is for December so far.', flush: true, body: sum })}${TB.card({ title: 'Loom list', sub: `${LS.sum(wu, (u) => pick[u].length)} of ${LS.sum(wu, (u) => of(u).length)} shown, including every loom that is stopped now`, flush: true, right: seg, body: wu.map((u) => grp(u, of(u).length)).join('') || '<div class="empty">No looms in this unit.</div>' })}${speed}${TB.note('RPM is the middle of the range in the table above. A loom with its own RPM uses that one. TFO machines are not in this list because twisting is sent out. If the company buys one, spindle RPM, twists per inch and efficiency are added here for formula 5 (kg an hour per spindle), and the result must be checked against the machine data.')}<div class="grid g2 mc-pair">${moves}${moveForm}</div>
      ${TB.note('A loom belongs to one unit at a time. A move keeps its history, and old rolls keep the unit where they were woven. Each loom number is used once in the group, 1 to 52, so a loom keeps its number when it moves.')}</div>`;

    /* ---------- Warping machines ---------- */
    const warpTbl = TB.table({
      cols: [
        { k: 'm', t: 'Machine', f: (v) => `<b>${v}</b>` }, { k: 'make', t: 'Make' }, { k: 'creel', t: 'Creel', num: true }, { k: 'sp', t: 'Speed', num: true },
        { k: 'ops', t: 'Warpers', f: (v) => v.join('<br>') }, { k: 'b', t: 'Beams, Dec', num: true }, { k: 'mt', t: 'Metres, Dec', num: true, f: (v) => TB.n(v) },
        { k: 'st', t: 'Status', f: (v) => TB.pill(v[0], v[1]) }, { k: 'due', t: 'Next service', nowrap: true }, { k: 'bd', t: 'Breakdown h', num: true },
      ],
      rows: [
        { m: 'W-1', make: 'Sectional warper, 2,200 mm', creel: '640 cones', sp: '600 m/min', ops: ['Vithal Kore · shift 1', 'Mohan Gavade · shift 2'], b: 33, mt: 79440, st: ['Working', 'ok'], due: '23 Mar 2027 · done 23 Dec', bd: 2.5 },
        { m: 'W-2', make: 'Sectional warper, 2,200 mm', creel: '640 cones', sp: '600 m/min', ops: ['Shankar Mhetre · general'], b: 19, mt: 43650, st: ['Working · B-DEC26-119', 'ok'], due: '8 Jan 2027', bd: 0 },
        { m: 'W-3', make: 'Direct warper, 1,800 mm', creel: '480 cones', sp: '700 m/min', ops: ['Sachin Lavate · shift 1', 'Dnyaneshwar Shelke · shift 2'], b: 33, mt: 76810, st: ['Working', 'ok'], due: '2 Feb 2027', bd: 1.5 },
      ],
      foot: { m: '3 machines', b: 85, mt: TB.n(199900), bd: 4 },
    });
    const warpTab = TB.card({ title: 'Warping machines', sub: 'Unit 2 · beams and metres match the warping register', flush: true, body: warpTbl });

    /* ---------- Sewing machines ---------- */
    const sewSum = TB.table({
      dense: true,
      cols: [{ k: 'k', t: 'Kind', f: (v) => `<b>${v}</b>` }, { k: 'no', t: 'Numbers' }, { k: 'n', t: 'Count', num: true }, { k: 'use', t: 'Used for' }, { k: 'w', t: 'Working', f: (v, r) => TB.meter((v / r.n) * 100, { label: v + ' of ' + r.n }) }],
      rows: [
        { k: 'Single needle, hemming', no: 'S-01 to S-16', n: 16, use: 'Bath and hand towel hems', w: 15 },
        { k: 'Overlock, 3 thread', no: 'S-17 to S-20', n: 4, use: 'Side edges, napkins', w: 3 },
        { k: 'Single needle, face towel line', no: 'S-21 to S-26', n: 6, use: 'Face towels 12 × 12', w: 6 },
        { k: 'Label attaching', no: 'S-27, S-28', n: 2, use: 'Brand and care labels', w: 2 },
      ],
      foot: { k: 'All sewing machines', n: 28, w: '26 of 28' },
    });
    const sewTbl = TB.table({
      dense: true,
      cols: [{ k: 'm', t: 'Machine', f: (v) => `<b>${v}</b>` }, { k: 'k', t: 'Kind' }, { k: 'op', t: 'Operator', nowrap: true }, { k: 'pcs', t: 'Pcs, Dec', num: true, f: (v) => (v ? TB.n(v) : '-') },
        { k: 'st', t: 'Status', f: (v) => TB.pill(v[0], v[1]) }, { k: 'due', t: 'Next service', nowrap: true }, { k: 'bd', t: 'Breakdown h', num: true }],
      rows: [
        { m: 'S-01', k: 'Single needle, hemming', op: 'Kalpana Shinde', pcs: 4640, st: ['Working', 'ok'], due: '31 Jan', bd: 0 },
        { m: 'S-04', k: 'Single needle, hemming', op: 'Manisha Pawar', pcs: 4570, st: ['Working', 'ok'], due: '31 Jan', bd: 0.5 },
        { m: 'S-07', k: 'Single needle, hemming', op: 'Savita More', pcs: 5681, st: ['Working', 'ok'], due: '31 Jan', bd: 0 },
        { m: 'S-09', k: 'Single needle, hemming', op: '-', pcs: 2850, st: ['Under repair · motor', 'bad'], due: 'After repair', bd: 6 },
        { m: 'S-11', k: 'Single needle, hemming', op: 'Jyoti Kshirsagar', pcs: 4596, st: ['Working', 'ok'], due: '31 Jan', bd: 1 },
        { m: 'S-14', k: 'Single needle, hemming', op: 'Rupali Gore', pcs: 4300, st: ['Working', 'ok'], due: '31 Jan', bd: 0 },
        { m: 'S-17', k: 'Overlock, 3 thread', op: 'Shabnam Shaikh', pcs: 2400, st: ['Working', 'ok'], due: '15 Jan', bd: 0 },
        { m: 'S-19', k: 'Overlock, 3 thread', op: '-', pcs: 1060, st: ['Under repair · looper', 'bad'], due: 'After repair', bd: 8 },
        { m: 'S-21', k: 'Face towel line', op: 'Line 3 (6 machines)', pcs: 17960, st: ['Working', 'ok'], due: '15 Jan', bd: 0 },
        { m: 'S-27', k: 'Label attaching', op: 'Pooja Kamble', pcs: 52400, st: ['Working', 'ok'], due: '28 Feb', bd: 0 },
      ],
    });
    const sewTab = `<div class="stack">${TB.card({ title: 'Sewing machines by kind', flush: true, body: sewSum })}${TB.card({ title: 'Sewing machine list', sub: '10 of 28 shown, including both under repair', flush: true, body: sewTbl })}</div>`;

    const maint = TB.card({
      title: 'Breakdown hours this month', sub: 'Worst six machines · from stoppage and repair entries',
      body: TB.hbars([
        { t: TB.loom(17) + ' jacquard hook', v: 22, c: '#e07b2e' }, { t: TB.loom(6) + ' shuttle box', v: 18, c: '#e07b2e' }, { t: 'Sewing S-19 · looper', v: 8, c: '#b655a8' },
        { t: 'Sewing S-09 · motor', v: 6, c: '#b655a8' }, { t: TB.loom(41) + ' take-up roller', v: 6, c: '#e07b2e' }, { t: TB.loom(13) + ' let-off', v: 3, c: '#e07b2e' },
      ], { fmt: (v) => v + ' h' })
        + `<div class="li bad" style="padding:10px 0 0;margin-top:12px;border-top:1px solid var(--line-2)"><span class="bar"></span><div><div class="t">2 looms are past their service date</div><div class="d">${TB.loom(17, { long: true })} (due 15 Dec) and ${TB.loom(6, { long: true })} (due 20 Dec). Both are also the two longest breakdowns.</div></div></div>`,
    });

    const add = TB.card({
      title: 'Add machine', sub: 'Every machine is added to one unit. A new loom gets the next free loom number.',
      body: TB.form([
        { l: 'Unit', v: 'Unit 5 · Jacquard rapier shed', type: 'select', opts: ['Unit 1 · Weaving', 'Unit 2 · Warping', 'Unit 3 · Cutting, stitching, packing', 'Unit 4 · Dobby rapier shed'], req: true },
        { l: 'Kind', v: 'Loom · jacquard rapier', type: 'select', opts: ['Loom · dobby rapier', 'Loom · jacquard powerloom', 'Warping machine', 'Sewing machine'], req: true },
        { l: 'Number', v: 'Loom 53', auto: true, hint: 'Shows as Unit 5 · Loom 53' },
        { l: 'Make', v: 'Rapier 230 cm, electronic jacquard', span: 2 },
        { l: 'Width', v: '230', unit: 'cm' },
        { l: 'Speed', v: '220', unit: 'RPM' },
        { l: 'Installed', v: 'Jan 2027' },
        { l: 'Place', v: 'Rapier shed' },
        { l: 'Service every', v: '90', unit: 'days' },
      ], 'c2') + `<div class="row" style="margin-top:14px">${TB.btn('Save machine', 'primary')}${TB.btn('Cancel', 'ghost')}</div>`,
    });

    /* ---------- Shifts: admin and super admin change them, everyone else only reads ---------- */
    const edit = LS.money(), DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], dT = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}`; };
    const inUnits = db.units.filter((u) => coOk(u.co) && (!state.unit || state.unit === 'all' || state.unit === u.id));
    const rowE = (x) => `<div class="mc-shr" data-sr="${x.k}"><span class="k">${x.k}</span><label><span>Name</span><input type="text" data-i="n" value="${TB.esc(x.n)}" aria-label="Name of shift ${x.k}"></label><label><span>Start</span><input type="time" data-i="s" value="${x.s}" aria-label="Start of shift ${x.k}"></label><label><span>End</span><input type="time" data-i="e" value="${x.e}" aria-label="End of shift ${x.k}"></label><label><span>Break, min</span><input type="text" inputmode="numeric" data-i="br" value="${x.br}" aria-label="Break minutes of shift ${x.k}"></label><b data-h>${C.hTxt(C.shiftMin(x) / 60)} h</b><button type="button" class="x" data-del aria-label="Remove shift ${x.k}">×</button></div>`;
    this._row = rowE;
    const shCard = (u) => {
      const all = TB.SHIFTS[u.id], st = C.shiftSet(u.id), next = all.filter((x) => x.from > C.TODAY), hist = all.map((x) => `from ${dT(x.from)}: ${x.list.map((y) => `${y.k} ${y.s} to ${y.e}`).join(', ')}, by ${TB.esc(x.by)}`).join('<br>');
      const later = next.length ? `<div style="margin-top:4px">${TB.pill('Changes on ' + dT(next[0].from), 'info')}</div>` : '';
      const tot = `<div class="mc-tot"><b data-tot></b><small data-eff></small></div>`;
      const body = edit ? `<div class="mc-sh" data-su="${u.id}"><div class="mc-shr hd"><span></span><span>Name</span><span>Start</span><span>End</span><span>Break</span><span>Runs</span><span></span></div><div data-list class="mc-sh">${st.list.map(rowE).join('')}</div>
          <div><button type="button" class="btn sm" data-add>Add a shift</button></div>
          <div><div class="sm muted" style="margin-bottom:5px;font-weight:600">Days the unit runs</div><div class="mc-days" data-days>${DAY.map((d, i) => `<button type="button" class="${st.days[i] ? 'on' : ''}" aria-pressed="${!!st.days[i]}">${d}</button>`).join('')}</div></div>
          <div class="mc-shf"><label>Weekly off of the people<select data-off>${[st.off].concat(['By turn, one a week', 'Sunday for all', 'Tuesday for all', 'No weekly off'].filter((x) => x !== st.off)).map((x) => `<option>${x}</option>`).join('')}</select></label><label>Applies from<input type="date" data-from min="${C.TODAY}" value="2027-01-01"></label></div>
          ${tot}<div class="row"><button type="button" class="btn primary sm" data-save>Save shifts</button><span class="sm" data-say role="status">${(this._said || {})[u.id] || ''}</span></div>
          <details class="cl-how"><summary>History</summary><div class="cl-f"><span>${hist}</span></div></details></div>`
        : `<div class="mc-sh">${TB.table({ dense: true, cols: [{ k: 'k', t: 'Shift', f: (v, x) => `<b>${v}</b> · ${TB.esc(x.n)}`, nowrap: true }, { k: 's', t: 'Time', nowrap: true, f: (v, x) => `${v} to ${x.e}` }, { k: 'br', t: 'Break', num: true, f: (v) => v + ' min' }, { k: 'h', t: 'Runs', num: true, f: (v, x) => C.hTxt(C.shiftMin(x) / 60) + ' h' }], rows: st.list })}<div class="mc-days">${DAY.map((d, i) => `<span class="${st.days[i] ? 'on' : ''}">${d}</span>`).join('')}</div><div class="sm muted">Weekly off of the people: ${st.off.toLowerCase()}. Since ${dT(st.from)}.</div></div>`;
      return `<section class="card" data-unit="${u.id}"><div class="card-h"><div><h3>${TB.esc(u.name)}</h3><div class="sub">${TB.esc(LS.co(u.co).name)} · in use since ${dT(st.from)}</div>${later}</div></div><div class="card-b">${body}</div></section>`;
    };
    const shiftTab = `<div class="stack">${TB.note(edit ? 'Set the shifts of each unit here. Every expected metre, target, allocation board, shift sheet and production total reads these hours. A change counts from its date, so old days keep the hours they had.' : 'Only an admin or super admin can change the shifts. You see the hours in use now.')}
      <div class="grid g2 mc-pair">${inUnits.map(shCard).join('')}</div>
      ${TB.note(`Break minutes are for a break in which the machines stop. In the weaving units it is 0, because the weavers take tea and lunch by turn and the looms keep running. ${TB.CLOSED.t} holiday this year: looms closed 8 to 11 November. An order may still run one extra shift on its own looms, as loom 27 did from 23 to 25 November and looms 35 to 38 from 12 to 19 December.`)}</div>`;

    return css + `<div class="stack mc-page">
      ${units}
      ${TB.tabs([
        { k: 'looms', t: 'Looms', cnt: LS.sum(wu, (u) => of(u).length), html: loomsTab },
        { k: 'warp', t: 'Warping machines', cnt: 3, html: warpTab },
        { k: 'sew', t: 'Sewing machines', cnt: 28, html: sewTab },
        { k: 'shift', t: 'Shifts', html: shiftTab },
      ], params.tab)}
      ${TB.note('Make is a plain description on purpose, not a brand. Loom type is what matters: it sets the target in metres, the designs a loom can weave and the weaver\'s rate.')}
      <div class="grid g2 mc-pair">${maint}${add}</div>
      ${TB.note('Open question for the owner: should a repair also record the spare part used and its cost, so the breakdown report shows rupees as well as hours?')}
    </div>`;
  },
  mount(el) {
    const C = TB.calc, LS = TB.ls, self = this, hmT = (x) => C.hm(x.s);
    el.querySelectorAll('[data-su]').forEach((box) => {
      const u = box.dataset.su, list = box.querySelector('[data-list]'), say = box.querySelector('[data-say]'), loomUnit = LS.WEAVE.includes(u);
      const read = () => [...list.querySelectorAll('[data-sr]')].map((r) => { const v = (k) => r.querySelector(`[data-i="${k}"]`).value; return { k: r.dataset.sr, n: v('n').trim() || 'Shift ' + r.dataset.sr, s: v('s'), e: v('e'), br: Math.max(0, parseInt(v('br'), 10) || 0) }; });
      const bad = (a) => {
        if (!a.length) return 'Keep at least one shift.'; if (a.some((x) => !x.s || !x.e)) return 'Fill the start and the end of every shift.'; if (a.some((x) => C.shiftMin(x) < 60)) return 'A shift must run at least 1 hour after the break.';
        if (loomUnit) { const o = a.slice().sort((x, y) => hmT(x) - hmT(y)), end = (x) => hmT(x) + ((C.hm(x.e) - hmT(x) + 1440) % 1440 || 1440); if (o.some((x, i) => (i < o.length - 1 ? end(x) > hmT(o[i + 1]) : end(x) > hmT(o[0]) + 1440))) return 'Two shifts overlap. A loom can be in one shift at a time.'; }
        return box.querySelector('[data-days] .on') ? '' : 'Pick at least one day.';
      };
      const show = () => {
        const a = read(), full = (x) => x.s && x.e; a.forEach((x) => { list.querySelector(`[data-sr="${x.k}"] [data-h]`).textContent = full(x) ? C.hTxt(C.shiftMin(x) / 60) + ' h' : '-'; });
        const h = a.filter(full).reduce((s, x) => s + C.shiftMin(x), 0) / 60, d = box.querySelectorAll('[data-days] .on').length, l = window.DB.looms.filter((x) => x.unit === u);
        box.querySelector('[data-tot]').textContent = `${a.length} shift${a.length === 1 ? '' : 's'}, ${loomUnit ? C.hTxt(h) + ' loom hours a day' : C.hTxt(h) + ' hours in all'}, ${d} days a week`;
        box.querySelector('[data-eff]').textContent = loomUnit ? `Expected from ${l.length} looms at 85%: ${TB.n(LS.sum(l, (x) => LS.metres(x.no, 85, h)))} m a day` : 'Used for the targets of the people in this unit';
        const w = bad(a); if (w || say.dataset.w) { say.textContent = w; say.dataset.w = w; say.className = 'sm badc'; }
      };
      box.addEventListener('input', show);
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if ('add' in b.dataset) { const a = read(), k = 'ABCDEF'.split('').find((x) => !a.some((y) => y.k === x)), last = a.filter((x) => x.k !== 'G').pop() || a[a.length - 1]; if (a.length >= 4 || !k) return; const s = (last && last.e) || '07:00', t = (C.hm(s) + 480) % 1440; list.insertAdjacentHTML('beforeend', self._row({ k, n: k === 'C' ? 'Night' : 'Shift ' + k, s, e: String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'), br: 0 })); show(); }
        else if ('del' in b.dataset) { b.closest('[data-sr]').remove(); show(); }
        else if (b.parentNode.matches('[data-days]')) { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); show(); }
        else if ('save' in b.dataset) {
          const a = read(), from = box.querySelector('[data-from]').value, w = bad(a) || (!from ? 'Pick the date it applies from.' : from < C.TODAY ? 'Pick today or a later day. Past days keep their hours.' : '');
          if (w) { say.textContent = w; say.className = 'sm badc'; return; }
          const st = TB.SHIFTS[u].filter((x) => x.from !== from); st.push({ from, by: LS.me(), list: a, days: [...box.querySelectorAll('[data-days] button')].map((x) => (x.classList.contains('on') ? 1 : 0)), off: box.querySelector('[data-off]').value }); st.sort((x, y) => (x.from < y.from ? -1 : 1));
          TB.SHIFTS[u] = st; C.ver++; self._said = { [u]: `Saved. ${from === C.TODAY ? 'In use from today.' : 'In use from ' + from.split('-').reverse().join('-') + '.'} Mock: gone when the page is loaded again.` };
          const y = window.scrollY; history.replaceState(null, '', '#/machines?tab=shift'); window.dispatchEvent(new HashChangeEvent('hashchange')); window.scrollTo(0, y); self._said = {};
        }
      });
      show();
    });
    const seg = el.querySelector('[data-mc-seg]');
    if (seg) seg.addEventListener('click', (e) => {
      const b = e.target.closest('[data-u]'); if (!b) return;
      el.querySelectorAll('[data-mc-u]').forEach((g) => g.classList.toggle('off', b.dataset.u !== 'all' && g.dataset.mcU !== b.dataset.u));
    });
  },
});
