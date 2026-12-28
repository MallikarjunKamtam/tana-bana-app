/* Employee performance: ranking with a score, one weaver against the job average, and defects traced back to the person. */
TB.screen({
  id: 'performance',
  title: 'Employee performance',
  sub: 'December 2026 so far. Output against target, looms run, quality traced through lot codes, attendance and earnings in one place.',
  actions: () => TB.btn('Download PDF') + TB.btn('Set score weights', 'primary'),
  render({ state }) {
    const LS = TB.ls;
    const css = `<style>
      .pf-rank { display: inline-flex; width: 24px; height: 24px; border-radius: 50%; align-items: center; justify-content: center; font-weight: 800; font-size: 12px; background: var(--line-2); color: var(--muted); }
      .pf-rank.pf-top { background: var(--haldi); color: var(--on-haldi); }
      .pf-sc { display: inline-flex; align-items: baseline; gap: 2px; font-weight: 800; font-size: 16px; color: var(--head); font-variant-numeric: tabular-nums; }
      .pf-sc small { font-size: 11px; color: var(--muted); font-weight: 600; }
      .pf-sel td { background: #f4f6fe !important; }
      html[data-theme="dark"] .pf-sel td { background: var(--brand-soft) !important; }
      .pf-sel td:first-child { box-shadow: inset 4px 0 0 var(--brand); }
      .pf-cmp { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 4px 12px; align-items: center; font-size: 12.5px; }
      .pf-cmp .l { color: var(--muted); grid-row: span 2; }
      .pf-cmp .r { display: grid; grid-template-columns: 64px minmax(0, 1fr) 52px; gap: 8px; align-items: center; }
      .pf-cmp .r span:first-child { font-size: 11.5px; color: var(--muted); }
      .pf-cmp .r b { text-align: right; font-variant-numeric: tabular-nums; }
      .pf-cmp .gap { grid-column: 1 / -1; height: 6px; }
      .pf-bar { height: 10px; border-radius: 3px; background: var(--line-2); position: relative; overflow: hidden; }
      .pf-bar i { position: absolute; inset: 0 auto 0 0; border-radius: 3px; }
      .pf-f { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .pf-f select { height: 32px; border: 1px solid var(--line); border-radius: 7px; padding: 0 10px; background: var(--field); font-size: 13px; }
      @media (max-width: 600px) {
        .pf-f { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 6px 10px; width: 100%; }
        .pf-f select { height: 40px; width: 100%; min-width: 0; }
        .pf-cmp { grid-template-columns: 92px minmax(0, 1fr); gap: 4px 10px; }
        .pf-cmp .r { grid-template-columns: 54px minmax(0, 1fr) 46px; gap: 6px; }
      }
      /* tablet: tables keep their natural width and scroll in their own box, like on the phone */
      @media (max-width: 1100px) { .pf-page .scroll-x > table { width: max-content; min-width: 100%; } .grid.pf-pair { grid-template-columns: minmax(0, 1fr); } }
    </style>`;

    /* tm target met %, eff loom efficiency (weavers), q defects traced back %, att attendance % */
    const P = LS.WV.map((w) => ({ n: w.n, w, unit: w.unit, j: 'Weaver · ' + TB.loom(w.nos.length === 3 && w.nos[2] === 52 ? [49, 52] : [w.nos[0], w.nos[w.nos.length - 1]], { long: true, text: true }), u: TB.n(w.m) + ' m', tm: w.tm, eff: w.eff, q: w.q, att: w.att, e: w.earn, tr: w.tr })).concat([
      { n: 'Savita More', j: 'Stitcher · S-07', u: '5,681 pcs', tm: 104, q: 0.5, att: 98, e: 24639, tr: [97, 99, 100, 102, 103, 104] },
      { n: 'Shankar Mhetre', j: 'Warper · W-2', u: '43,650 m', tm: 101, q: 0.4, att: 98, e: 24444, tr: [95, 98, 97, 100, 99, 101] },
      { n: 'Farida Mulla', j: 'Checker and folder', u: '24,300 pcs', tm: 99, q: 0.3, att: 96, e: 9720, tr: [94, 96, 97, 98, 98, 99] },
      { n: 'Rekha Bhosale', j: 'Cutter', u: '30,900 pcs', tm: 103, q: 0.7, att: 96, e: 12360, tr: [99, 100, 98, 101, 102, 103] },
      { n: 'Yusuf Patel', j: 'Packer', u: '45,200 pcs', tm: 97, q: 0.2, att: 96, e: 13500, tr: [92, 94, 95, 97, 96, 97] },
      { n: 'Jyoti Kshirsagar', j: 'Stitcher · S-11', u: '4,596 pcs', tm: 91, q: 0.9, att: 90, e: 21638, tr: [95, 94, 92, 93, 90, 91] },
    ]).filter((p) => (typeof TB.coShow !== 'function' || TB.coShow(p.w ? LS.unit(p.unit).co : 'c1')) && (state.unit === 'all' || !p.w || p.unit === state.unit));
    /* proposed weights: output 40, quality 30, attendance 20, efficiency 10 (non-weavers: output again) */
    const W = { out: 40, q: 30, att: 20, eff: 10 };
    P.forEach((p) => {
      const o = Math.min(p.tm, 110) / 110;
      p.s = Math.round(W.out * o + W.q * Math.max(0, 1 - p.q / 4) + W.att * (p.att / 100) + W.eff * (p.eff ? p.eff / 100 : o));
    });
    P.sort((a, b) => b.s - a.s);

    if (!P.length) return css + `<div class="card"><div class="empty"><b>Nobody to rank yet.</b><br>The ranking starts after the first month of entries for these companies and this unit.</div></div>`;

    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Average score', value: String(Math.round(P.reduce((s, p) => s + p.s, 0) / P.length)), unit: 'of 100', delta: 1, sub: `vs November · ${P.length} people shown`, tone: 'brand' })}
      ${TB.kpi({ label: 'On or above target', value: String(P.filter((p) => p.tm >= 100).length), unit: 'of ' + P.length, sub: 'this month so far', tone: 'ok' })}
      ${TB.kpi({ label: 'Seconds traced to weaving', value: '48', unit: '%', sub: 'of all seconds found at checking', tone: 'warn' })}
      ${TB.kpi({ label: 'Attendance', value: '93.4', unit: '%', sub: 'all 124 employees', tone: 'warn' })}
    </div>`;

    const filters = `<div class="pf-f"><label class="sm muted" for="pf-unit">Unit</label><select id="pf-unit"><option>All units</option>${window.DB.units.map((u) => `<option>${TB.esc(u.name)}</option>`).join('')}</select>
      <label class="sm muted" for="pf-job">Job</label><select id="pf-job"><option>All jobs</option><option>Weaver</option><option>Warper</option><option>Cutter</option><option>Stitcher</option><option>Checker</option><option>Packer</option></select>
      <label class="sm muted" for="pf-month">Month</label><select id="pf-month"><option>December 2026 (so far)</option><option>November 2026</option><option>October 2026</option></select></div>`;

    const rank = TB.card({
      title: 'Ranking', sub: 'Score out of 100 with the proposed weights. Weavers are compared by metres for one loom and by efficiency, not by total metres.', flush: true,
      right: filters,
      body: TB.table({
        dense: true,
        cols: [
          { k: 'i', t: '#', f: (v, r) => `<span class="pf-rank${P.indexOf(r) < 3 ? ' pf-top' : ''}">${P.indexOf(r) + 1}</span>` },
          { k: 'n', t: 'Employee', f: (v, r) => TB.emp(v, r.j) + (TB.adv && LS.money() ? ' ' + TB.adv.chip(v) : '') },
          { k: 'u', t: 'Output', num: true, nowrap: true, f: (v, r) => (r.w ? `${v}<span class="sub">${r.w.nos.length} loom${r.w.nos.length > 1 ? 's' : ''}</span>` : v) },
          { k: 'w', t: 'One loom, one shift', num: true, nowrap: true, f: (w) => (w ? `<b>${TB.n(w.perLoom, 1)} m</b><span class="sub">target ${TB.n(w.tgLoom, 1)}</span>` : '<span class="muted">-</span>') },
          { k: 'tm', t: 'Target met', f: (v) => TB.meter(Math.min(v, 120) / 1.2, { tone: v >= 100 ? 'ok' : v >= 92 ? 'warn' : 'bad', mark: 100 / 1.2, label: v + '%' }) },
          { k: 'eff', t: 'Efficiency', num: true, nowrap: true, f: (v, r) => (v ? `${TB.pct(v)}<span class="sub">expected ${r.w.exp}%</span>` : '<span class="muted">-</span>') },
          { k: 'q', t: 'Defects traced', num: true, f: (v) => `<span class="${v > 2 ? 'badc' : v > 1.2 ? 'warnc' : ''}">${TB.pct(v)}</span>` },
          { k: 'att', t: 'Attendance', num: true, f: (v) => v + '%' },
          ...(LS.money() ? [{ k: 'e', t: 'Earned', num: true, f: (v) => TB.inr(v) }] : []),
          { k: 's', t: 'Score', num: true, f: (v) => `<span class="pf-sc">${v}<small>/100</small></span>` },
          { k: 'tr', t: 'Jul to Dec', f: (v) => TB.spark(v, { color: v[5] >= v[0] ? '#17845a' : '#c2362c' }) },
        ],
        rows: P,
      }),
    });

    /* Imran Shaikh against the weaver average */
    const wv = P.filter((p) => p.eff);
    const avg = (k) => wv.reduce((s, p) => s + p[k], 0) / wv.length;
    const im = P.find((p) => p.n === 'Imran Shaikh') || wv[0] || P[0], one = im.n.split(' ')[0];
    const cmpRow = (label, a, b, max, fmt, better) => `<span class="l">${label}</span>
      <div class="r"><span>${one}</span><div class="pf-bar"><i style="width:${(a / max) * 100}%;background:${better ? 'var(--ok)' : 'var(--warn)'}"></i></div><b>${fmt(a)}</b></div>
      <div class="r"><span>Average</span><div class="pf-bar"><i style="width:${(b / max) * 100}%;background:#9aa1b5"></i></div><b>${fmt(b)}</b></div><span class="gap"></span>`;
    const detail = !im.w ? '' : TB.card({
      title: im.n + ' against all weavers', sub: 'Average of ' + wv.length + ' weavers, December so far. Compared for one loom, so the number of looms does not matter.',
      right: TB.pill('Rank ' + (P.indexOf(im) + 1) + ' of ' + P.length, 'ok'),
      body: `<div class="row" style="margin-bottom:12px">${TB.emp(im.n, im.j)}</div>
        <div class="pf-cmp">
          ${cmpRow('Target met', im.tm, avg('tm'), 120, (v) => Math.round(v) + '%', im.tm >= avg('tm'))}
          ${cmpRow('Metres a loom, against target', (im.w.perLoom / im.w.tgLoom) * 100, wv.reduce((s, p) => s + (p.w.perLoom / p.w.tgLoom) * 100, 0) / wv.length, 120, (v) => Math.round(v) + '%', true)}
          ${cmpRow('Loom efficiency', im.eff, avg('eff'), 100, (v) => TB.pct(v), true)}
          ${cmpRow('Defects traced', im.q, avg('q'), 3, (v) => TB.pct(v), true)}
          ${cmpRow('Attendance', im.att, avg('att'), 100, (v) => Math.round(v) + '%', true)}
          ${cmpRow('Score', im.s, avg('s'), 100, (v) => Math.round(v), true)}
        </div>
        <div class="sm b" style="margin:12px 0 4px">Target met by month</div>
        ${TB.line({ labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], series: [{ name: im.n, data: im.tr, color: '#2c3fa8' }, { name: 'Weaver average', data: [0, 1, 2, 3, 4, 5].map((i) => Math.round(wv.reduce((s, p) => s + p.tr[i], 0) / wv.length)), color: '#9aa1b5' }], min: 80, max: 120, target: 100, targetLabel: '100%', unit: '%', w: 400, h: 170, label: 'Target met by month' })}
        ${TB.legend([{ c: '#2c3fa8', t: im.n }, { c: '#9aa1b5', t: 'Weaver average' }])}`,
    });

    const traced = TB.card({
      title: 'Quality traced back', sub: 'Seconds found at checking, tied to the step and person that caused them through the lot codes', flush: true,
      body: TB.table({
        dense: true,
        cols: [
          { k: 'lot', t: 'Lot, checked', nowrap: true, f: (v, r) => `${TB.tag(v)}<span class="sub">${r.d}</span>` },
          { k: 'def', t: 'Defect', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.n} seconds</span>` },
          { k: 'roll', t: 'Roll', f: (v) => (v ? TB.tag(v) : '<span class="muted">-</span>') },
          { k: 'who', t: 'Traced to', f: (v, r) => `${TB.stage(r.step[0], r.step[1])} <b>${v[0]}</b><span class="sub">${v[1]}</span>` },
        ],
        rows: [
          { d: '26 Dec', lot: 'D-DEC26-018', def: 'Shade variation', n: 15, roll: 'R-DEC26-186', step: ['dye', 'Dyeing'], who: ['Rangoli Dye House', 'memo DM-219'] },
          { d: '26 Dec', lot: 'D-DEC26-017', def: 'Stitch open', n: 17, roll: '', step: ['stitch', 'Stitching'], who: ['Jyoti Kshirsagar', 'S-11 · 24 Dec'] },
          { d: '25 Dec', lot: 'D-DEC26-016', def: 'Loose pile', n: 36, roll: 'R-DEC26-158', step: ['weave', 'Weaving'], who: ['Narsing Bet', TB.loom(41, { long: true }) + ' · 8 Dec · shift A'] },
          { d: '25 Dec', lot: 'D-DEC26-015', def: 'Oil stain', n: 26, roll: 'R-DEC26-152', step: ['weave', 'Weaving'], who: [TB.loom(24, { long: true, text: true }) + ' (oil leak)', 'jobber Dattatray Gaikwad'] },
          { d: '6 Dec', lot: 'D-NOV26-019', def: 'Loose pile', n: 2, roll: 'R-NOV26-142', step: ['weave', 'Weaving'], who: ['Imran Shaikh', TB.loom(27, { long: true }) + ' · 26 Nov · shift A'] },
        ],
      }) + `<div style="padding:12px 16px;border-top:1px solid var(--line-2)"><div class="sm b" style="margin-bottom:8px">Seconds this month by where they were caused</div>${TB.stack100([
        { t: 'Weaving', v: 48, c: 'var(--st-weave)' }, { t: 'Dyeing', v: 27, c: 'var(--st-dye)' }, { t: 'Stitching', v: 18, c: 'var(--st-stitch)' }, { t: 'Handling and packing', v: 7, c: 'var(--st-pack)' },
      ])}<div style="margin-top:8px">${TB.legend([{ c: 'var(--st-weave)', t: 'Weaving 48%' }, { c: 'var(--st-dye)', t: 'Dyeing 27%' }, { c: 'var(--st-stitch)', t: 'Stitching 18%' }, { c: 'var(--st-pack)', t: 'Handling and packing 7%' }])}</div></div>`,
    });

    return css + `<div class="stack pf-page">
      ${kpis}
      ${rank}
      <div class="grid g2 pf-pair">${detail}${traced}</div>
      ${TB.note(`The score weights are a proposal and should be set by the owner: output against target ${W.out}, quality ${W.q}, attendance ${W.att}, loom efficiency ${W.eff} (for jobs without a loom, output counts again). Earnings and advances are shown but do not change the score. The target of a weaver with 3 or 4 looms uses a slightly lower efficiency, from <a href="#/loom-allot?tab=rules">Loom allocation</a>.`)}
      ${TB.note('A second is charged to a person only when the lot codes lead to them: dye lot to roll, roll to loom, shift and weaver. Dye-house and machine faults are traced too, but they are not charged to a weaver.')}
    </div>`;
  },
  mount(el) {
    el.querySelectorAll('.tbl tbody tr').forEach((tr) => { if (/Imran Shaikh/.test(tr.textContent) && tr.querySelector('.pf-rank')) tr.classList.add('pf-sel'); });
  },
});
