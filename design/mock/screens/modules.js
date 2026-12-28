/* Modules: the sign-up choices again, after sign-up, as a settings page. Super admin only.
   Every switch and answer here goes through TB.applySetup, so the real menu changes. A module with open work cannot be turned off. */
(function () {
  const esc = (s) => TB.esc(s);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const MS = { tab: 'mods', msg: null, scn: 'airjet', hist: [], added: {}, root: null, co: { name: 'New Weaving Works', gstin: '27DUMMY0004A1Z4', preset: 'weaving', type: 'DR', n: 6 },
    add: { type: 'AJ', unit: 'u2', n: 8, from: '1 Jan 2027', why: 'New air jet shed ready in Unit 2' } };
  const HIST = [
    { w: '10 Nov 2026 11:20', u: 'Shrikant', what: 'Turned on Performance', why: 'Monthly review with supervisors from December' },
    { w: '1 Aug 2026 09:05', u: 'Shrikant', what: 'Turned on Floor entry on the phone', why: 'Weavers enter their own metres' },
    { w: '15 Jun 2026 16:40', u: 'Shrikant', what: 'Weaving: also for other parties', why: 'Kaveri Home Textiles gives their own yarn for the Lotus design' },
    { w: '1 Apr 2026 09:20', u: 'Shrikant', what: 'Loom types: Jacquard powerloom 40, Rapier dobby 8, Rapier jacquard 4', why: 'Same as the loom register' },
    { w: '1 Apr 2026 09:10', u: 'Shrikant', what: 'Group with 3 sub-companies: Yemul Industries, Yemul Udyog, Madhavi Udyog', why: 'All firms in one place' },
    { w: '1 Apr 2026 09:00', u: 'Shrikant', what: 'Company set up as Composite mill. TFO and dyeing sent out, everything else in our own units', why: 'Start of the year' },
  ];
  const CODE = { Y: 'Yarn lot', T: 'Twisted lot', B: 'Beam', R: 'Roll', D: 'Dye lot', P: 'Bale', L: 'Purchase lot' };
  const navTitle = (id) => { for (const g of TB.NAV || []) for (const it of g.items) if (it.id === id) return it.t; return id; };
  const time = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const keepCompany = (a) => Object.fromEntries(TB.COMPANY_FIELDS.map((f) => [f, a[f]]));
  const isSuper = () => TB.state.role === 'super';

  /* "what changes if you turn this on": f changes a copy of the answers */
  const SCN = [
    { k: 'airjet', t: 'Add 8 air jet looms', f: (a) => { a.looms.AJ = { [(a.units[1] || a.units[0]).id]: 8 }; },
      more: ['Loom numbers continue after the last loom, with the unit in front, for example U2·L53', 'Weaving entry gets an Air jet group: metres and picks per shift', 'Targets: a metres target per air jet loom and shift, apart from rapier and powerloom', 'Efficiency report and Loom floor split by loom type, Air jet joins the list', 'Weaver rate per metre for air jet must be set before the first entry', 'Add the air compressor as a machine, so its breakdown hours count'] },
    { k: 'dye', t: 'Start dyeing in our own unit', f: (a) => { a.proc.dye = 'own'; },
      more: ['Dyeing sent out stays on, closing, until its open lots come back. Then it turns read-only', 'Old dyeing jobwork stays in trace and in Jobwork balance', 'D dye lot codes continue, now made in your own unit', 'Dyeing machines and a dye master are added. Dyes and chemicals go to Packing and spares'] },
    { k: 'size', t: 'Start sizing in our own unit', f: (a) => { a.proc.size = 'own'; },
      more: ['Beams get a sizing step between warping and weaving. The beam keeps its B code', 'A sizing machine and size chemicals are added', 'There is no sizing screen in the mock yet'] },
    { k: 'trade', t: 'Start trading yarn', f: (a) => { a.trade = a.trade.includes('yarn') ? a.trade : a.trade.concat('yarn'); },
      more: ['A second lot code chain for trading: L purchase lot to sale', 'Trading margin per lot in the monthly report', 'There is no trading screen in the mock yet'] },
  ];

  const CSS = `<style>
    .md-biz .card-b { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.4fr) minmax(0, 1fr); gap: 16px 22px; align-items: start; }
    .md-bt { display: flex; gap: 12px; align-items: flex-start; }
    .md-bt .md-ico { width: 44px; height: 44px; padding: 9px; border-radius: 11px; background: var(--brand-soft); color: var(--brand); flex: none; }
    .md-bt b { display: block; font-size: 17px; color: var(--head); line-height: 1.25; }
    .md-bt span { font-size: 12.5px; color: var(--muted); }
    .md-k { display: block; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin-bottom: 5px; }
    .md-bn b { font-size: 28px; color: var(--head); font-variant-numeric: tabular-nums; line-height: 1; }
    .md-bn p { font-size: 12.5px; color: var(--muted); margin-top: 6px; }
    .md-bchg { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 8px 10px; align-items: center; padding-top: 12px; border-top: 1px dashed var(--line); font-size: 12.5px; color: var(--muted); }
    .md-bchg select { height: 36px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 8px; max-width: 100%; }
    .md-msg { display: flex; gap: 8px; align-items: flex-start; border-radius: 8px; padding: 9px 12px; font-size: 13px; margin-bottom: 12px; }
    .md-msg.bad { background: var(--bad-soft); color: var(--bad); } .md-msg.ok { background: var(--ok-soft); color: var(--ok); } .md-msg.info { background: var(--info-soft); color: var(--banner-fg); }
    .md-msg .md-ico { width: 16px; height: 16px; flex: none; margin-top: 2px; }
    .md-msg a { color: inherit; text-decoration: underline; }
    .md-grp + .md-grp { margin-top: 20px; }
    .md-gh { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 9px; }
    .md-gh i { width: 10px; height: 10px; border-radius: 3px; background: var(--gc); flex: none; }
    .md-gh b { color: var(--head); font-size: 14.5px; }
    .md-gh span { color: var(--muted); font-size: 12.5px; }
    .md-gh em { font-style: normal; margin-left: auto; font-size: 12px; color: var(--muted); font-weight: 600; }
    .md-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px; }
    .md-card { display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 11px 12px; border: 1px solid var(--line); border-left: 4px solid var(--line); border-radius: 10px; background: var(--surface); }
    .md-card.on { border-left-color: var(--gc); }
    .md-card.off { background: var(--surface-2); }
    .md-card.off .md-ch b { color: var(--muted); }
    .md-ch { display: flex; gap: 10px; align-items: flex-start; }
    .md-ch .md-ico { width: 32px; height: 32px; padding: 6px; border-radius: 8px; background: color-mix(in srgb, var(--gc) 20%, transparent); color: var(--head); flex: none; }
    .md-card.off .md-ch .md-ico { background: var(--line-2); color: var(--muted); }
    .md-ch > div { flex: 1; min-width: 0; }
    .md-ch b { display: block; color: var(--head); font-size: 13.5px; }
    .md-ch div > span { font-size: 12px; color: var(--muted); }
    .md-pills { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .md-why { font-size: 11.5px; color: var(--muted); }
    .md-auto { flex: none; font-size: 11px; font-weight: 650; color: var(--muted); border: 1px dashed var(--line-strong); border-radius: 6px; padding: 1px 6px; }
    .md-dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 4px 10px; font-size: 12px; margin: 0; padding-top: 8px; border-top: 1px solid var(--line-2); }
    .md-dl dt { color: var(--muted); }
    .md-dl dd { margin: 0; min-width: 0; }
    .md-scr { display: flex; gap: 4px; flex-wrap: wrap; }
    .md-scr a { font-size: 11.5px; padding: 0 7px; border-radius: 5px; background: var(--brand-soft); color: var(--brand); font-weight: 600; }
    .md-lock { display: flex; gap: 7px; align-items: flex-start; font-size: 12px; color: var(--warn); background: var(--warn-soft); border-radius: 7px; padding: 6px 8px; }
    .md-lock .md-ico { width: 15px; height: 15px; flex: none; margin-top: 1px; }
    .md-lt td input, .md-add input, .md-add select { height: 36px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 8px; font-size: 13px; min-width: 0; }
    .md-add { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)) max-content; gap: 10px; align-items: end; }
    .md-add label { display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: var(--muted); font-weight: 600; min-width: 0; }
    .md-add .btn { height: 36px; }
    .md-lk { display: inline-flex; gap: 5px; align-items: center; font-size: 11.5px; color: var(--muted); white-space: nowrap; }
    .md-lk .md-ico { width: 13px; height: 13px; }
    .md-cos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 10px; } .md-co { border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; align-items: flex-start; font-size: 12.5px; color: var(--muted); min-width: 0; } .md-co b { color: var(--head); font-size: 13.5px; }
    .md-scn { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .md-scn button { min-height: 40px; padding: 0 14px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); color: var(--text); font-size: 13px; cursor: pointer; }
    .md-scn button.on { background: var(--inv); color: var(--on-inv); border-color: var(--inv); font-weight: 650; }
    .md-nw { display: grid; grid-template-columns: max-content minmax(0, 1fr) minmax(0, 1fr); gap: 10px 16px; align-items: start; font-size: 13px; }
    .md-nw > b { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
    .md-nw > span.h { font-weight: 700; color: var(--head); font-size: 12px; letter-spacing: .04em; text-transform: uppercase; }
    .md-nw .same { color: var(--muted); }
    .md-chg { display: flex; flex-wrap: wrap; gap: 5px; }
    .md-chg span { font-size: 12px; padding: 2px 8px; border-radius: 6px; }
    .md-chg .md-plus { background: var(--ok-soft); color: var(--ok); } .md-chg .md-minus { background: var(--bad-soft); color: var(--bad); text-decoration: line-through; }
    .md-ul { margin: 6px 0 0; padding-left: 18px; display: grid; gap: 3px; font-size: 13px; }
    @media (max-width: 1100px) { .md-biz .card-b { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .md-add { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (max-width: 700px) {
      .md-biz .card-b { grid-template-columns: minmax(0, 1fr); }
      .md-add { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      .md-nw { grid-template-columns: minmax(0, 1fr); }
      .md-nw > span.h { display: none; }
      .md-cards { grid-template-columns: minmax(0, 1fr); }
    }
  </style>`;

  const msg = (at) => (MS.msg && MS.msg.at === at ? `<div class="md-msg ${MS.msg.tone}" role="status">${TB.modIcon(MS.msg.tone === 'bad' ? 'lock' : 'tick')}<span>${MS.msg.html}</span></div>` : '');
  const sameAnswers = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const stageChip = (m) => (!m.stage ? '<span class="muted">No lot code</span>' : m.stage[1] ? TB.stage(m.stage[0], m.stage[1] + ' · ' + CODE[m.stage[1]]) : TB.stage(m.stage[0]) + ' <span class="muted">no new code</span>');
  const adjusted = (a) => { const p = TB.preset(a.preset); if (!p) return true; const b = TB.presetAnswers(p.k, keepCompany(a)); return ['proc', 'others', 'trade', 'sells', 'raw', 'people'].some((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])) || JSON.stringify(a.looms) !== JSON.stringify(b.looms); };

  /* ---------- tabs ---------- */
  function modsTab(s) {
    const sup = isSuper();
    const card = (m) => {
      const on = !!s.on[m.key], [st, tone] = TB.modState(m.key, s), lock = on && !m.core ? TB.modLock(m.key, s) : '';
      const next = m.core ? null : TB.toggleAnswers(s.answers, m.key, !on);
      const sw = m.core ? '' : !next ? '<span class="md-auto" title="Turns on and off with your answers">Automatic</span>' : `<button type="button" class="md-sw" role="switch" aria-checked="${on}" aria-label="${esc(m.name)}" data-sw="${m.key}"${sup ? '' : ' disabled'} title="${on ? 'Turn off' : 'Turn on'}"></button>`;
      const scr = m.nav.length ? `<span class="md-scr">${m.nav.map((id) => `<a href="#/${id}">${esc(navTitle(id))}</a>`).join('')}</span>` : `<span class="muted">${esc(m.part || (m.planned ? 'No mock screen yet' : 'None'))}</span>`;
      const why = m.core ? '' : on ? s.why[m.key] : next ? '' : 'Follows your answers';
      return `<article class="md-card ${on ? 'on' : 'off'}">
        <div class="md-ch">${TB.modIcon(m.ico)}<div><b>${esc(m.name)}</b><span>${esc(m.desc)}</span></div>${sw}</div>
        <div class="md-pills">${TB.pill(st, tone)}${m.planned ? TB.pill('Planned', 'info') : ''}${why ? `<span class="md-why">${esc(why)}</span>` : ''}</div>
        <dl class="md-dl"><dt>Screens</dt><dd>${scr}</dd>${m.planned ? `<dt>Needs</dt><dd>${esc(m.planned)}</dd>` : ''}<dt>Lot code</dt><dd>${stageChip(m)}</dd><dt>Report</dt><dd>${esc(m.report || 'None')}</dd><dt>Used by</dt><dd>${esc(m.users || 'Owner')}</dd></dl>
        ${lock ? `<div class="md-lock">${TB.modIcon('lock')}<span>Cannot be turned off now. ${esc(lock)}</span></div>` : ''}
        ${msg(m.key)}
      </article>`;
    };
    return msg('mods') + TB.MODULES.map((g) => {
      const n = g.mods.filter((m) => s.on[m.key]).length;
      return `<section class="md-grp" style="--gc:${TB.groupColor(g)}"><div class="md-gh"><i></i><b>${esc(g.t)}</b><span>${esc(g.d)}</span><em>${n} of ${g.mods.length} on</em></div><div class="md-cards">${g.mods.map(card).join('')}</div></section>`;
    }).join('');
  }

  function procTab(s) {
    const dis = !isSuper();
    return TB.card({ title: 'Your answers', sub: 'The same choices as at sign-up. Each answer turns modules on or off.',
      body: `${msg('proc')}${TB.procLegend()}${TB.procRows(s.answers, { disabled: dis })}<div style="margin-top:6px">${TB.choiceChips(s.answers, { disabled: dis })}</div>` });
  }

  function loomTab(s) {
    const a = s.answers, sup = isSuper(), mock = (window.DB || {}).company === a.company;
    if (a.proc.weave !== 'own') return TB.card({ title: 'Loom types', body: `${msg('looms')}<p class="muted">${esc(TB.loomLine(a))} Turn on Looms and weaving first.</p>` });
    const types = TB.loomTypesOf(a).filter((t) => t.n > 0);
    let no = 1;
    const rows = types.map((t) => {
      const nums = [];
      a.units.forEach((u) => { const n = Number(t.per[u.id]) || 0; if (n) { nums.push(TB.loom(n > 1 ? [no, no + n - 1] : no, { unit: u.id })); no += n; } });
      const fresh = !!MS.added[t.k];
      return { t, nums, since: MS.added[t.k] || '1 Apr 2026', act: fresh || !mock ? (sup ? `<button type="button" class="btn sm ghost" data-loom-del="${t.k}">Remove</button>` : '') : `<span class="md-lk">${TB.modIcon('lock')}Has shift entries</span>` };
    });
    const tbl = TB.table({
      cols: [{ k: 'type', t: 'Loom type', nowrap: true, f: (v, r) => `<b>${esc(r.t.t)}</b>` }]
        .concat(a.units.map((u, i) => ({ k: u.id, t: (u.name || '').split(' · ')[0] || 'Unit ' + (i + 1), num: true, f: (v, r) => (Number(r.t.per[u.id]) ? TB.n(r.t.per[u.id]) : '<span class="muted">-</span>') })))
        .concat([{ k: 'n', t: 'Total', num: true, f: (v, r) => `<b>${r.t.n}</b>` }, { k: 'nums', t: 'Loom numbers', f: (v, r) => r.nums.join(' ') }, { k: 'since', t: 'Since', nowrap: true, f: (v, r) => esc(r.since) }, { k: 'act', t: '', f: (v, r) => r.act }]),
      rows,
      foot: Object.assign({ type: 'All looms', n: types.reduce((x, t) => x + t.n, 0) }, Object.fromEntries(a.units.map((u) => [u.id, TB.n(types.reduce((x, t) => x + (Number(t.per[u.id]) || 0), 0))]))),
    });
    const left = TB.LOOM_TYPES.filter((t) => !(a.looms[t.k] && TB.loomTypesOf(a).find((x) => x.k === t.k && x.n > 0)));
    if (!left.find((t) => t.k === MS.add.type) && left[0]) MS.add.type = left[0].k;
    if (!a.units.find((u) => u.id === MS.add.unit)) MS.add.unit = a.units[0].id;
    const form = sup && left.length ? `<div class="md-add" style="margin-top:14px">
        <label>Loom type<select data-add="type">${left.map((t) => `<option value="${t.k}"${t.k === MS.add.type ? ' selected' : ''}>${esc(t.t)}</option>`).join('')}</select></label>
        <label>Unit<select data-add="unit">${a.units.map((u) => `<option value="${u.id}"${u.id === MS.add.unit ? ' selected' : ''}>${esc(u.name)}</option>`).join('')}</select></label>
        <label>How many<input data-add="n" type="number" min="1" inputmode="numeric" value="${MS.add.n}"></label>
        <label>From<input data-add="from" value="${esc(MS.add.from)}"></label>
        <label>Why<input data-add="why" value="${esc(MS.add.why)}"></label>
        <button type="button" class="btn primary" data-loom-add>Add a loom type</button>
      </div>` : '';
    return TB.card({ title: 'Loom types', sub: 'The types this company has, with counts per unit. Loom type sets the fields on Weaving entry, the targets and the efficiency report.', flush: true,
      body: `<div style="padding:12px 16px 0">${msg('looms')}</div>${tbl}<div style="padding:0 16px 16px">${form}<p class="sm muted" style="margin-top:10px">${esc(TB.loomLine(a))}</p></div>` });
  }

  function chgTab(s) {
    const sc = SCN.find((x) => x.k === MS.scn) || SCN[0];
    const next = clone(s.answers); sc.f(next);
    const r = TB.checkChange(s, next), s1 = r.setup;
    const ids = TB.screenIds(), c0 = TB.screenCount(s), c1 = TB.screenCount(s1);
    const addS = ids.filter((id) => !TB.navAllowedByModules(id, s) && TB.navAllowedByModules(id, s1)), remS = ids.filter((id) => TB.navAllowedByModules(id, s) && !TB.navAllowedByModules(id, s1));
    const addM = TB.modList.filter((m) => !s.on[m.key] && s1.on[m.key]), remM = TB.modList.filter((m) => s.on[m.key] && !s1.on[m.key]);
    const diff = (a0, a1) => (a0.length || a1.length ? `<div class="md-chg">${a0.map((t) => `<span class="md-plus">${esc(t)}</span>`).join('')}${a1.map((t) => `<span class="md-minus">${esc(t)}</span>`).join('')}</div>` : '<span class="same">No change</span>');
    const newOf = (f) => f(s1).filter((x) => !f(s).includes(x));
    const already = sameAnswers(r.answers, s.answers);
    const row = (label, now, after) => `<b>${label}</b><div>${now}</div><div>${after}</div>`;
    const chainSame = JSON.stringify(s.chain) === JSON.stringify(s1.chain), loomSame = TB.loomLine(s.answers) === TB.loomLine(s1.answers);
    const body = `${msg('chg')}<div class="md-scn" role="radiogroup" aria-label="Change to preview">${SCN.map((x) => `<button type="button" role="radio" aria-checked="${x.k === sc.k}" class="${x.k === sc.k ? 'on' : ''}" data-scn="${x.k}">${esc(x.t)}</button>`).join('')}</div>
      ${already ? `<div class="md-msg ok">${TB.modIcon('tick')}<span>This is already on for ${esc(s.answers.company)}.</span></div>` : ''}
      ${r.blocked.length ? `<div class="md-msg bad">${TB.modIcon('lock')}<span>${r.blocked.map((b) => esc(b.reason)).join(' ')}</span></div>` : ''}
      <div class="md-nw"><span></span><span class="h">Now</span><span class="h">After</span>
        ${row('Screens', `${c0.on} of ${c0.total}`, `${c1.on} of ${c1.total}`)}
        ${row('Lot codes', TB.chainHtml(s), chainSame ? '<span class="same">Same chain</span>' : TB.chainHtml(s1))}
        ${row('Looms', esc(TB.loomLine(s.answers)), loomSame ? '<span class="same">Same</span>' : esc(TB.loomLine(s1.answers)))}
      </div>
      <div class="md-nw" style="margin-top:14px;grid-template-columns:max-content minmax(0,1fr)">
        <b>Menu</b>${diff(addS.map(navTitle), remS.map(navTitle))}
        <b>Modules</b>${diff(addM.map((m) => m.name + (m.planned ? ' (planned)' : '')), remM.map((m) => m.name))}
        <b>Home tiles</b>${diff(newOf(TB.tilesOf), [])}
        <b>Report</b>${diff(newOf(TB.reportsOf), [])}
        <b>Roles</b>${diff(newOf(TB.rolesOf), [])}
        <b>Also</b><ul class="md-ul">${sc.more.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>
      <div class="row" style="margin-top:16px"><button type="button" class="btn primary" data-scn-apply${already || r.blocked.length || !isSuper() ? ' disabled' : ''}>Turn it on in the mock</button><span class="sm muted">Changes the real menu. Use the banner to go back.</span></div>`;
    return TB.card({ title: 'What changes if you turn this on', sub: 'Pick a change. Nothing moves until you press the button.', body });
  }

  /* sub-companies: what each one is and which modules it uses, side by side */
  function cosTab(s) {
    const a = s.answers, g = a.group, sup = isSuper();
    if (!g) return TB.card({ title: 'Do you have more than one company?', sub: 'Turn this company into a group. It becomes the first sub-company and keeps everything it has.', body: `${msg('cos')}<ul class="md-ul"><li>Add your other firms, each with its own GSTIN</li><li>See all of them in one place</li><li>Sale, jobwork and material loans between them</li></ul><div style="margin-top:14px"><button type="button" class="btn primary" data-sw="group"${sup ? '' : ' disabled'}>Turn into a group</button></div>` });
    const mods = TB.modList.filter((m) => !m.core && m.key !== 'group' && s.on[m.key]), cnt = (c) => mods.filter((m) => TB.coMod(c, m.key)).length, loomsOf = (c) => Object.entries(c.looms || {}).map(([k, n]) => `${n} ${(TB.LOOM_TYPES.find((t) => t.k === k) || { t: 'looms' }).t.toLowerCase()}`).join(', ') || 'no looms';
    const cards = `<div class="md-cos">${g.companies.map((c) => `<div class="md-co">${TB.coTag(c.id, { full: true })}<b>${loomsOf(c)}</b><span class="mono">${esc(TB.grp.gstin(c.id))}</span><span>${cnt(c)} of ${mods.length} modules</span></div>`).join('')}</div>`;
    const cols = [{ k: 'm', t: 'Module', nowrap: true, f: (v, r) => `<b>${esc(r.m.name)}</b>` }].concat(g.companies.map((c) => ({ k: c.id, t: c.name, f: (v, r) => `<button type="button" class="md-sw" role="switch" aria-checked="${TB.coMod(c, r.m.key)}" aria-label="${esc(r.m.name)} at ${esc(c.name)}" data-cosw="${r.m.key}" data-co="${c.id}"${sup ? '' : ' disabled'}></button>` })));
    const f = MS.co, add = sup ? TB.card({ title: 'Add a sub-company', sub: 'Any time. The other companies do not change.', body: `<div class="md-add"><label>Name<input data-coadd="name" value="${esc(f.name)}"></label><label>GSTIN (dummy)<input data-coadd="gstin" value="${esc(f.gstin)}"></label><label>Business type<select data-coadd="preset">${TB.PRESETS.map((x) => `<option value="${x.k}"${x.k === f.preset ? ' selected' : ''}>${esc(x.t)}</option>`).join('')}</select></label><label>Loom type<select data-coadd="type"><option value="">No looms</option>${TB.LOOM_TYPES.map((t) => `<option value="${t.k}"${t.k === f.type ? ' selected' : ''}>${esc(t.t)}</option>`).join('')}</select></label><label>How many looms<input data-coadd="n" type="number" min="0" inputmode="numeric" value="${f.n}"></label><button type="button" class="btn primary" data-co-new>Add</button></div>` }) : '';
    return `<div class="stack">${TB.card({ title: `${g.name} · ${g.companies.length} sub-${g.companies.length === 1 ? 'company' : 'companies'}`, sub: 'Pick a company in the top bar and the menu shows only its modules', body: msg('cos') + cards })}${TB.card({ title: 'How each company works', sub: 'Chosen at registration. Change it here any time. New entries follow it, old ones stay as they are.', body: TB.grp.setTable(g.companies, !sup) })}${TB.card({ title: 'Modules per sub-company', sub: 'Only modules the group has are listed. The always-on ones are left out.', flush: true, body: TB.table({ dense: true, cols, rows: mods.map((m) => ({ m })) }) })}${add}
      ${TB.note('A module is turned on for the group first, then each sub-company uses it or not. Turning it off for one company hides its screens there. Old entries stay readable.')}</div>`;
  }

  function histTab() {
    if (!isSuper()) return TB.card({ title: 'Change history', body: '<div class="empty">Only the super admin sees the change history of modules.</div>' });
    return TB.card({ title: 'Change history', sub: 'Who changed modules, when, what and why. Super admin only.', flush: true,
      body: TB.table({ dense: true, cols: [{ k: 'w', t: 'When', nowrap: true }, { k: 'u', t: 'Who', f: (v) => TB.emp(v) }, { k: 'what', t: 'What changed', f: (v) => esc(v) }, { k: 'why', t: 'Why', f: (v) => (v === 'Trial in the mock' ? `<span class="muted">${v}</span>` : `"${esc(v)}"`) }], rows: MS.hist.concat(HIST) }) });
  }

  /* ---------- page ---------- */
  function body() {
    const s = TB.state.setup, a = s.answers, c = TB.screenCount(s), p = TB.preset(a.preset);
    const nOn = TB.modList.filter((m) => s.on[m.key]).length, planned = TB.modList.filter((m) => m.planned && s.on[m.key]);
    const locked = TB.modList.filter((m) => !m.core && s.on[m.key] && TB.modLock(m.key, s));
    const looms = TB.loomTypesOf(a).reduce((x, t) => x + t.n, 0);
    const biz = `<section class="card md-biz"><div class="card-b">
      <div class="md-bt">${TB.modIcon(p ? p.ico : 'products')}<div><span class="md-k">Business type</span><b>${esc(p ? p.t : 'Own answers')}${adjusted(a) ? ' · adjusted' : ''}</b><span>${esc(a.company)} · ${a.units.length} unit${a.units.length === 1 ? '' : 's'}${looms ? ' · ' + looms + ' looms' : ''}</span></div></div>
      <div><span class="md-k">Lot code chain</span>${TB.chainHtml(s)}</div>
      <div class="md-bn"><span class="md-k">Menu</span><b>${c.on}</b> <span class="muted">of ${c.total} screens</span><p>${esc(TB.leftOut(s))}</p></div>
      <div class="md-bchg">${msg('biz')}<label for="md-preset">Change business type</label><select id="md-preset" data-md-preset${isSuper() ? '' : ' disabled'}>${TB.PRESETS.map((x) => `<option value="${x.k}"${x.k === a.preset ? ' selected' : ''}>${esc(x.t)}</option>`).join('')}</select><button type="button" class="btn" data-md-preset-apply${isSuper() ? '' : ' disabled'}>Apply</button><span>To try another business type without these records, use <a href="#/register">Register your company</a>.</span></div>
    </div></section>`;
    const kpis = `<div class="grid g4">
      ${TB.kpi({ label: 'Modules on', value: nOn, unit: 'of ' + TB.modList.length, sub: TB.modList.filter((m) => m.core).length + ' are always on', tone: 'brand' })}
      ${TB.kpi({ label: 'Screens in the menu', value: c.on, unit: 'of ' + c.total, sub: 'for the super admin. Roles narrow it further.' })}
      ${TB.kpi({ label: 'Planned, no screen yet', value: planned.length, sub: planned.length ? esc(planned.map((m) => m.name).join(', ')) : 'Every module you use has a screen', tone: planned.length ? 'warn' : '' })}
      ${TB.kpi({ label: 'Cannot be turned off now', value: locked.length, sub: 'open lots, stock or unpaid wages', tone: locked.length ? 'bad' : 'ok' })}
    </div>`;
    const tabs = TB.tabs([
      { k: 'mods', t: 'Modules', cnt: nOn, html: modsTab(s) },
      { k: 'cos', t: 'Sub-companies', cnt: a.group ? a.group.companies.length : null, html: cosTab(s) },
      { k: 'proc', t: 'Your answers', html: procTab(s) },
      { k: 'looms', t: 'Loom types', cnt: TB.loomTypesOf(a).filter((t) => t.n > 0).length, html: loomTab(s) },
      { k: 'chg', t: 'What changes', html: chgTab(s) },
      { k: 'hist', t: 'Change history', cnt: MS.hist.length + HIST.length, html: histTab() },
    ], MS.tab);
    return `${TB.setupBanner()}${isSuper() ? '' : '<div class="banner">Only the super admin can change modules. You can look.</div>'}<div class="stack">${biz}${kpis}${tabs}
      ${TB.note('Modules are set per company, not per user. Roles then narrow what each person sees: a supervisor never sees rupees, an employee sees only the phone.')}
      ${TB.note('When a module is turned off its data is kept, never deleted. Its screens leave the menu, its lots stay readable in trace and in old reports, and nothing new can be entered. Turning it on again brings everything back.')}
      ${TB.note('A switch is locked while the module has open work, for example lots still at the dyer. Moving a process from Send out to Own unit is allowed at any time: the jobwork screen stays on, closing, until its lots come back, and the old jobwork history stays.')}
      ${TB.note('Open question for the owner: should the price depend on the modules (a base plan, then weaving, jobwork, finishing and trading as add-ons), or one price for everything? Not decided.')}
    </div>`;
  }

  /* ---------- changes ---------- */
  const live = () => MS.root && document.body.contains(MS.root);
  function draw() { if (live()) MS.root.innerHTML = body(); }
  document.addEventListener('tb:setup', () => { if (live()) draw(); });

  function change(next, what, at, why, extra) {
    if (!next || !isSuper()) return;
    const cur = TB.state.setup, r = TB.checkChange(cur, next);
    if (sameAnswers(r.answers, cur.answers)) return;
    if (r.blocked.length) {
      const list = r.blocked.slice(0, 4).map((b) => esc(b.reason)).join(' ');
      MS.msg = { at, tone: 'bad', html: `<b>Not changed.</b> ${list}${r.blocked.length > 4 ? ` And ${r.blocked.length - 4} more.` : ''}${extra || ''}` };
      return draw();
    }
    const c0 = TB.screenCount(cur), c1 = TB.screenCount(r.setup);
    const closing = r.closing.map((k) => `${esc(TB.mod(k).name)} stays on, closing, until its open lots come back. Old jobwork history stays in trace.`).join(' ');
    MS.msg = { at, tone: r.closing.length ? 'info' : 'ok', html: `<b>${esc(what)}.</b> ${closing ? closing + ' ' : ''}The menu shows ${c1.on} of ${c1.total} screens${c1.on !== c0.on ? ', was ' + c0.on : ''}.` };
    MS.hist.unshift({ w: 'Today ' + time(), u: 'Shrikant', what, why: why || 'Trial in the mock' });
    TB.applySetup(r.answers);
    draw();
  }

  function onClick(e) {
    const tab = e.target.closest('[data-tab]');
    if (tab) { MS.tab = tab.dataset.tab; return; }
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    const d = t.dataset, s = TB.state.setup, a = s.answers;
    if (d.sw) { const m = TB.mod(d.sw), on = !!s.on[d.sw]; return change(TB.toggleAnswers(a, d.sw, !on), `Turned ${on ? 'off' : 'on'} ${m.name}`, d.sw); }
    if (d.cosw) {
      const n = clone(a), c = n.group.companies.find((x) => x.id === d.co), on = TB.coMod(c, d.cosw);
      if (!c.mods) c.mods = TB.modList.filter((m) => !m.core && m.key !== 'group').map((m) => m.key);
      c.mods = on ? c.mods.filter((k) => k !== d.cosw) : c.mods.concat(d.cosw);
      if (d.cosw === 'sales') c.sellsOut = !on; // the same choice as "Sells to outside buyers"
      return change(n, `${c.name}: turned ${on ? 'off' : 'on'} ${TB.mod(d.cosw).name}`, 'cos');
    }
    if ('coNew' in d) {
      const f = MS.co, n = clone(a), cs = n.group.companies, id = (/^c/.test(cs[0].id) ? 'c' : 's') + (cs.length + 1), own = TB.buildSetup(TB.presetAnswers(f.preset)), k = n.units.length + 1, cnt = f.type && own.answers.proc.weave === 'own' ? Math.max(0, parseInt(f.n, 10) || 0) : 0;
      const nm = f.name.trim() || 'New sub-company';
      cs.push({ id, name: nm, gstin: f.gstin, addr: '', looms: cnt ? { [f.type]: cnt } : {}, ...TB.coDefaults, sellsOut: !!own.on.sales, does: TB.PROCESSES.filter((p) => own.answers.proc[p.k] === 'own').map((p) => p.k), holds: [], mods: TB.modList.filter((m) => !m.core && m.key !== 'group' && own.on[m.key]).map((m) => m.key) });
      n.units.push({ id: 'u' + k, name: `Unit ${k} · ${nm}`, does: '' });
      if (cnt) n.looms[f.type] = Object.assign({}, n.looms[f.type], { ['u' + k]: cnt });
      return change(n, `Added sub-company ${nm}${cnt ? ', ' + cnt + ' looms' : ''}`, 'cos');
    }
    if (d.proc) {
      const n = clone(a), old = n.proc[d.proc]; if (old === d.v) return;
      n.proc[d.proc] = d.v; if (d.v !== 'own') delete n.others[d.proc];
      const pn = TB.PROCESSES.find((x) => x.k === d.proc).t;
      return change(n, `${pn}: ${TB.CHOICES[old]} to ${TB.CHOICES[d.v]}`, 'proc');
    }
    if (d.arr) {
      const n = clone(a), has = n[d.arr].includes(d.v);
      n[d.arr] = has ? n[d.arr].filter((x) => x !== d.v) : n[d.arr].concat(d.v);
      const list = { trade: TB.TRADE, sells: TB.SELLS, raw: TB.RAW }[d.arr], lbl = { trade: 'Trades', sells: 'Sells', raw: 'Raw material' }[d.arr];
      return change(n, `${lbl}: ${has ? 'removed' : 'added'} ${list.find((x) => x.k === d.v).t}`, 'proc');
    }
    if ('mdPresetApply' in d) {
      const k = MS.root.querySelector('[data-md-preset]').value, p0 = TB.preset(a.preset), p1 = TB.preset(k);
      return change(TB.presetAnswers(k, keepCompany(a)), `Business type: ${p0 ? p0.t : 'own answers'} to ${p1.t}`, 'biz', '', ' To try this business type, use <a href="#/register">Register your company</a>.');
    }
    if (d.scn) { MS.scn = d.scn; return draw(); }
    if ('scnApply' in d) { const sc = SCN.find((x) => x.k === MS.scn), n = clone(a); sc.f(n); return change(n, sc.t, 'chg'); }
    if ('loomAdd' in d) {
      const f = MS.add, n = clone(a), cnt = Math.max(1, parseInt(f.n, 10) || 1), tt = TB.LOOM_TYPES.find((x) => x.k === f.type);
      const first = TB.loomTypesOf(a).reduce((x, y) => x + y.n, 0) + 1, un = (a.units.find((u) => u.id === f.unit) || a.units[0]);
      n.looms[f.type] = { [un.id]: cnt };
      MS.added[f.type] = f.from;
      return change(n, `Added loom type ${tt.t}: ${cnt} looms in ${un.name}, loom ${first} to ${first + cnt - 1}`, 'looms', f.why);
    }
    if (d.loomDel) { const n = clone(a), tt = TB.LOOM_TYPES.find((x) => x.k === d.loomDel); delete n.looms[d.loomDel]; delete MS.added[d.loomDel]; return change(n, `Removed loom type ${tt.t}`, 'looms'); }
  }
  function onChange(e) {
    const t = e.target, d = t.dataset;
    if (d.cset) {
      const n = clone(TB.state.setup.answers), L = n.group.companies, c = L.find((x) => x.id === d.csco), nm = { sellsOut: 'sells to outside buyers', buysOut: 'buys from outside suppliers', gst: 'GSTIN', yarnAt: 'yarn store', finAt: 'finished stock' }[d.cset];
      TB.grp.setCo(L, d.csco, d.cset, t.value); L.forEach((x) => { x.holds = TB.grp.holdsOf(L, x.id); });
      return change(n, `${c.name}: ${nm}, ${t.options[t.selectedIndex].text.toLowerCase() === 'yes' ? 'yes' : t.options[t.selectedIndex].text.toLowerCase() === 'no' ? 'no' : t.options[t.selectedIndex].text}`, 'cos');
    }
    if (d.coadd) { MS.co[d.coadd] = t.value; return; }
    if (d.add) { MS.add[d.add] = t.value; return; }
    if (d.oth) { const n = clone(TB.state.setup.answers); n.others[d.oth] = t.checked; const pn = TB.PROCESSES.find((x) => x.k === d.oth).t; return change(n, `${pn}: ${t.checked ? 'also' : 'no longer'} for other parties`, 'proc'); }
    if (d.f === 'tradeOther') { const n = clone(TB.state.setup.answers); n.tradeOther = t.value; return change(n, `Other material traded: ${t.value}`, 'proc'); }
  }

  TB.screen({
    id: 'modules',
    title: 'Modules',
    sub: 'Setup · super admin only · what Yemul Textiles does decides its screens, lot code steps and report sections',
    actions: () => TB.btn('Register a new company', '', '#/register'),
    render({ params }) { if (params.tab) MS.tab = params.tab; if (params.scn) MS.scn = params.scn; return TB.MOD_CSS + CSS + `<div data-md>${body()}</div>`; },
    mount(el) {
      MS.root = el.querySelector('[data-md]');
      if (!MS.root) return;
      MS.root.addEventListener('click', onClick);
      MS.root.addEventListener('change', onChange);
    },
  });
})();
