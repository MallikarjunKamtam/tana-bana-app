/* Register your company: a sign-up wizard. The answers decide the modules, menu screens and lot code steps a company gets.
   In the real product this is a full page before login. Here it sits inside the mock shell so the menu change can be seen.
   The demo company is a second, invented one (Sai Rapier Weaves) so it can be compared with Yemul Textiles. */
(function () {
  const esc = (s) => TB.esc(s);
  const ONE = ['Company', 'What you do', 'Processes', 'Machines and units', 'People and phone', 'Review'];
  const GROUP = ['Parent company', 'Sub-companies', 'Stores and sharing', 'People and phone', 'Review'];
  const steps = () => (S.mode === 'group' ? GROUP : ONE);
  const STATES = ['Maharashtra', 'Karnataka', 'Telangana', 'Andhra Pradesh', 'Tamil Nadu', 'Gujarat', 'Madhya Pradesh', 'Uttar Pradesh'];
  const LANGS = ['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu'];
  const PEOPLE = ['employees', 'wages', 'targets', 'performance', 'phone'];
  const S = { step: 1, done: false, otp: 'idle', d: null, root: null, mode: 'one', g: null, ed: 0, one: null };
  const demo = () => TB.presetAnswers('rapier-jw', { company: 'Sai Rapier Weaves', owner: 'Ganesh Vanga', mobile: '+91 90000 10071', gstin: '27DUMMY0071A1Z1', city: 'Solapur', state: 'Maharashtra', lang: 'English' });
  const keepCompany = (a) => Object.fromEntries(TB.COMPANY_FIELDS.map((f) => [f, a[f]]));
  const setup = () => TB.buildSetup(S.mode === 'group' ? whole() : S.d);

  /* ---------- group: one parent, each sub-company has its own answers (c.a) ---------- */
  /* own GSTIN, own stores and selling outside are the default. Settings and their table: assets/group.js */
  const SHARE = [['parties', 'Buyers and suppliers'], ['products', 'Products and designs'], ['employees', 'Employees']];
  const newCo = (id, name, preset, o = {}) => Object.assign({ id, name, gstin: '', addr: '', a: TB.presetAnswers(preset), off: [] }, TB.coDefaults, o);
  const setLooms = (a, counts) => { a.looms = Object.fromEntries(Object.entries(counts).map(([k, n]) => [k, { [a.units[0].id]: n }])); };
  const demoGroup = () => ({ name: 'Sai Textile Group', gstin: '', shared: ['parties', 'products'], access: { admin: ['s1', 's2', 's3'], sup: ['s1'] }, n: 3, companies: [
    newCo('s1', 'Sai Rapier Weaves', 'rapier-jw', { gstin: '27DUMMY0071A1Z1', addr: 'MIDC, Solapur', sellsOut: false, yarnAt: 's2', finAt: 's3' }), newCo('s2', 'Sai Warping Works', 'warping', { gstin: '27DUMMY0081A1Z1', addr: 'MIDC, Solapur', sellsOut: false, finAt: 's3' }), newCo('s3', 'Sai Home Linen', 'stitching', { gstin: '27DUMMY0082A1Z2', addr: 'Hotgi Road, Solapur', yarnAt: 's2' })] });
  const yemulGroup = () => { const g = TB.groupDefault(); return { name: g.name, gstin: '', shared: g.shared, access: g.access, n: 3, companies: g.companies.map((c) => { const x = newCo(c.id, c.name, c.id === 'c1' ? 'composite' : 'rapier-jw', Object.assign({ short: c.short, gstin: c.gstin, addr: c.addr }, Object.fromEntries(Object.keys(TB.coDefaults).map((k) => [k, c[k]])))); setLooms(x.a, c.looms); return x; }) }; };
  const loomN = (a) => TB.loomTypesOf(a).reduce((x, t) => x + t.n, 0);
  const coSetup = (c) => TB.buildSetup(c.a);
  const coMods = (c) => { const s = coSetup(c); return TB.modList.filter((m) => !m.core && m.key !== 'group' && s.on[m.key] && !c.off.includes(m.key)); };
  const modKeys = (c) => coMods(c).map((m) => m.key).filter((k) => k !== 'sales').concat(c.sellsOut ? ['sales'] : []);
  /* the answers of the whole group: a process counts as own when any sub-company does it */
  function whole() {
    const g = S.g, cs = g.companies, rank = { own: 2, out: 1, no: 0 }, un = (k) => [...new Set(cs.flatMap((c) => c.a[k]))], a = TB.presetAnswers(cs[0].a.preset, keepCompany(S.d));
    a.preset = ''; a.company = g.name; a.gstin = ''; a.proc = {}; a.others = {}; a.looms = {}; a.mach = {}; a.units = []; a.people = S.d.people; a.users = S.d.users;
    TB.PROCESSES.forEach((p) => { a.proc[p.k] = cs.map((c) => c.a.proc[p.k]).sort((x, y) => rank[y] - rank[x])[0]; if (cs.some((c) => c.a.others[p.k] && c.a.proc[p.k] === 'own')) a.others[p.k] = true; });
    ['trade', 'sells', 'raw'].forEach((k) => { a[k] = un(k); });
    cs.forEach((c, i) => { const u = 'u' + (i + 1); a.units.push({ id: u, name: `Unit ${i + 1} · ${c.name}`, does: '' }); TB.loomTypesOf(c.a).filter((t) => t.n && c.a.proc.weave === 'own').forEach((t) => { a.looms[t.k] = Object.assign({}, a.looms[t.k], { [u]: t.n }); }); TB.OTHER_MACHINES.forEach((m) => { const v = c.a.mach[m.k]; if (v && c.a.proc[m.p] === 'own') a.mach[m.k] = { n: (a.mach[m.k] ? a.mach[m.k].n : 0) + (Number(v.n) || 0), u: a.mach[m.k] ? a.mach[m.k].u : u }; }); });
    if (!a.sells.length && cs.some((c) => c.sellsOut)) a.sells = [a.proc.pack === 'own' ? 'finished' : 'fabric'];
    if (!a.raw.includes('local') && cs.some((c) => c.buysOut)) a.raw.push('local');
    a.group = { name: g.name, gstin: g.gstin, shared: g.shared, access: g.access, companies: cs.map((c) => ({ id: c.id, name: c.name, short: c.short, gstin: c.gstin, addr: c.addr, looms: c.a.proc.weave === 'own' ? Object.fromEntries(TB.loomTypesOf(c.a).filter((t) => t.n).map((t) => [t.k, t.n])) : {}, does: TB.PROCESSES.filter((p) => c.a.proc[p.k] === 'own').map((p) => p.k), holds: TB.grp.holdsOf(cs, c.id), sellsOut: c.sellsOut, buysOut: c.buysOut, gst: c.gst, yarnAt: c.yarnAt, finAt: c.finAt, mods: modKeys(c) })) };
    return a;
  }
  const plural = (n, one, many) => (Number(n) || 0) + ' ' + (Number(n) === 1 ? one : many);

  const CSS = `<style>
    .rg-steps { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; margin-bottom: 14px; }
    .rg-st { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 6px 10px; border: 1px solid var(--line); border-radius: 9px; background: var(--surface); color: var(--muted); cursor: pointer; text-align: left; font-size: 12.5px; font-weight: 600; line-height: 1.25; }
    .rg-st i { font-style: normal; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: var(--line-2); color: var(--muted); font-size: 12px; font-weight: 700; flex: none; }
    .rg-st.done i { background: var(--ok-soft); color: var(--ok); }
    .rg-st.on { border-color: var(--brand); color: var(--head); box-shadow: inset 0 -3px 0 var(--brand); }
    .rg-st.on i { background: var(--brand); color: var(--on-brand); }
    .rg-wrap { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 16px; align-items: start; }
    .rg-side { position: sticky; top: 68px; max-height: calc(100vh - 84px); overflow-y: auto; border-radius: var(--r); }
    .rg-k { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; }
    .rg-card .card-h h3 { font-size: 17px; }
    .rg-foot { display: flex; gap: 8px; align-items: center; padding: 12px 16px; border-top: 1px solid var(--line-2); flex-wrap: wrap; }
    .rg-foot .sp { flex: 1; }
    .rg-foot .btn { height: 40px; padding: 0 16px; }
    .rg-sec { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); font-weight: 700; margin: 16px 0 8px; }
    .rg-sec:first-child { margin-top: 0; }
    .rg-msg { font-size: 12.5px; padding: 8px 10px; border-radius: 8px; background: var(--surface-2); color: var(--muted); margin-top: 10px; }

    .rg-otp { display: flex; gap: 8px; }
    .rg-otp input { flex: 1; min-width: 0; }
    .rg-otp .btn { height: 36px; flex: none; }
    .rg-code { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 6px; font-size: 12px; color: var(--muted); }
    .rg-code input { width: 38px; height: 40px; text-align: center; font-size: 17px; font-weight: 700; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0; }
    .rg-dummy { font-size: 10px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--warn); background: var(--warn-soft); border-radius: 4px; padding: 0 4px; }

    .rg-pres { display: grid; grid-template-columns: repeat(auto-fill, minmax(205px, 1fr)); gap: 10px; }
    .rg-pre { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; text-align: left; padding: 12px; min-height: 132px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--text); cursor: pointer; }
    .rg-pre:hover { border-color: var(--line-strong); }
    .rg-pre .md-ico { width: 36px; height: 36px; padding: 7px; border-radius: 9px; background: var(--brand-soft); color: var(--brand); margin-bottom: 4px; }
    .rg-pre b { font-size: 14px; color: var(--head); }
    .rg-pre span { font-size: 12.5px; color: var(--muted); }
    .rg-pre small { margin-top: auto; padding-top: 6px; font-size: 11.5px; color: var(--muted); }
    .rg-pre.on { border-color: var(--brand); box-shadow: 0 0 0 2px var(--brand); }
    .rg-pre.on .md-ico { background: var(--brand); color: var(--on-brand); }

    .rg-units { display: flex; flex-direction: column; gap: 8px; }
    .rg-unit { display: grid; grid-template-columns: 30px minmax(0, 1fr) minmax(0, 1.4fr) max-content; gap: 8px; align-items: center; }
    .rg-unit > b { width: 26px; height: 26px; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; background: var(--brand-soft); color: var(--brand); }
    .rg-in { height: 38px; border: 1px solid var(--field-line); border-radius: 7px; padding: 0 10px; background: var(--field); color: var(--text); font-size: 13.5px; width: 100%; min-width: 0; }
    .rg-in.num { width: 74px; text-align: right; font-variant-numeric: tabular-nums; }
    .rg-lt td, .rg-lt th { vertical-align: middle; }
    .rg-adds { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 10px; font-size: 12.5px; color: var(--muted); }
    .rg-adds .btn { height: 36px; }
    .rg-mach { display: grid; grid-template-columns: minmax(0, 1fr) max-content minmax(0, 1fr); gap: 8px 10px; align-items: center; font-size: 13px; }
    .rg-mach select { height: 38px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 8px; min-width: 0; }
    .rg-line { font-size: 12.5px; color: var(--muted); background: var(--surface-2); border-radius: 8px; padding: 8px 10px; }

    .rg-pp { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
    .rg-pc { display: flex; gap: 10px; align-items: flex-start; border: 1px solid var(--line); border-radius: 10px; padding: 11px 12px; background: var(--surface); }
    .rg-pc .md-ico { width: 32px; height: 32px; padding: 6px; border-radius: 8px; background: var(--surface-2); color: var(--head); flex: none; }
    .rg-pc div { flex: 1; min-width: 0; }
    .rg-pc b { display: block; color: var(--head); font-size: 13.5px; }
    .rg-pc span { font-size: 12px; color: var(--muted); }
    .rg-pc.dis { opacity: .55; }
    .rg-users { display: grid; grid-template-columns: minmax(0, 1fr) max-content; gap: 8px 14px; align-items: center; font-size: 13px; max-width: 560px; }
    .rg-users small { display: block; color: var(--muted); font-size: 11.5px; }

    .rg-rev { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .rg-box { border: 1px solid var(--line); border-radius: 10px; padding: 11px 13px; background: var(--surface); min-width: 0; }
    .rg-box h4 { margin: 0 0 8px; font-size: 13px; color: var(--head); }
    .rg-box.wide { grid-column: 1 / -1; }
    .rg-pl { display: grid; grid-template-columns: minmax(0, 1fr) max-content; gap: 4px 10px; font-size: 12.5px; align-items: center; }
    .rg-ml { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }
    .rg-ml span { font-size: 12px; padding: 2px 8px; border-radius: 6px; background: var(--surface-2); border: 1px solid var(--line-2); }
    .rg-ml span.pl { border-style: dashed; color: var(--muted); }
    .rg-ml b { width: 100%; font-size: 11.5px; color: var(--muted); font-weight: 650; }
    .rg-cta { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; }
    .rg-cta .btn { height: 40px; padding: 0 16px; }
    .rg-done { text-align: center; padding: 18px 10px 8px; }
    .rg-done .md-ico { width: 54px; height: 54px; padding: 12px; border-radius: 50%; background: var(--ok-soft); color: var(--ok); margin: 0 auto 10px; stroke-width: 2.4; }
    .rg-done h3 { font-size: 19px; color: var(--head); }
    .rg-done ol { text-align: left; max-width: 460px; margin: 14px auto 0; padding-left: 20px; font-size: 13px; display: grid; gap: 4px; }

    .rg-kind { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 16px; }
    .rg-kind .rg-pre { min-height: 0; }
    .rg-co { border: 1px solid var(--line); border-radius: 10px; background: var(--surface); min-width: 0; } .rg-co + .rg-co { margin-top: 10px; } .rg-co.on { border-color: var(--brand); }
    .rg-coh { display: flex; gap: 12px; align-items: center; width: 100%; text-align: left; border: 0; background: transparent; padding: 11px 13px; cursor: pointer; color: var(--text); } .rg-coh > b { width: 28px; height: 28px; flex: none; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; background: var(--brand-soft); color: var(--brand); } .rg-coh span { min-width: 0; flex: 1; font-size: 12.5px; color: var(--muted); } .rg-coh span b { display: block; font-size: 14px; color: var(--head); } .rg-coh em { font-style: normal; font-size: 12.5px; font-weight: 650; color: var(--brand); }
    .rg-cob { padding: 4px 13px 14px; border-top: 1px solid var(--line-2); }
    .rg-procs { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr)); gap: 8px 14px; } .rg-procs label { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12.5px; min-width: 0; } .rg-procs select, .rg-procs input, .rg-tb select { height: 34px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 6px; font-size: 12.5px; } .rg-procs select { width: 106px; flex: none; } .rg-procs input { width: 64px; text-align: right; flex: none; }
    .rg-tb td label { display: inline-flex; gap: 6px; align-items: center; min-height: 30px; } .rg-tb input[type="checkbox"] { width: 18px; height: 18px; accent-color: var(--brand); }
    .rg-panel .card-b { padding: 12px 14px 14px; }
    .rg-count { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
    .rg-count b { font-size: 30px; line-height: 1; color: var(--head); font-variant-numeric: tabular-nums; }
    .rg-count span { color: var(--muted); font-size: 13px; }
    .rg-left { font-size: 12.5px; background: var(--surface-2); border-radius: 8px; padding: 8px 10px; margin-top: 8px; }
    .rg-tl { display: flex; flex-wrap: wrap; gap: 5px; }
    .rg-tl span { font-size: 11.5px; padding: 2px 8px; border-radius: 6px; background: var(--surface-2); border: 1px solid var(--line-2); }
    .rg-panel .rg-try { width: 100%; justify-content: center; height: 40px; margin-top: 14px; }

    @media (max-width: 1000px) {
      .rg-wrap { grid-template-columns: minmax(0, 1fr); }
      .rg-side { position: static; max-height: none; overflow: visible; }
    }
    .rg-steps.five { grid-template-columns: repeat(5, minmax(0, 1fr)); }
    @media (max-width: 760px) { .rg-steps, .rg-steps.five { grid-template-columns: repeat(3, minmax(0, 1fr)); } .rg-rev { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 600px) {
      .rg-kind { grid-template-columns: minmax(0, 1fr); }
      .rg-steps, .rg-steps.five { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .rg-unit { grid-template-columns: 30px minmax(0, 1fr); }
      .rg-in.num { width: 58px; }
      .rg-unit > .rg-in:nth-of-type(2) { grid-column: 2; }
      .rg-unit > .btn { grid-column: 2; justify-self: start; }
      .rg-mach { grid-template-columns: minmax(0, 1fr) max-content; }
      .rg-mach select { grid-column: 1 / -1; }
      .rg-foot .sp { display: none; }
      .rg-foot .btn { flex: 1 1 auto; justify-content: center; }
    }
  </style>`;

  /* ---------- small parts ---------- */
  const fld = (label, f, o = {}) => `<div class="f${o.span ? ' span' + o.span : ''}"><label for="rg-${f}">${esc(label)}${o.req ? '<span class="req">*</span>' : ''}${o.tag || ''}</label>${o.ctl || `<input id="rg-${f}" type="text" data-f="${f}" value="${esc(S.d[f])}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}>`}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</div>`;
  const sel = (f, opts) => `<select id="rg-${f}" data-f="${f}">${opts.map((x) => `<option${x === S.d[f] ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  const sw = (on, attrs, dis) => `<button type="button" class="md-sw" role="switch" aria-checked="${!!on}" ${attrs}${dis ? ' disabled' : ''}></button>`;
  const unitName = (id) => { const i = S.d.units.findIndex((u) => u.id === id); return i < 0 ? id : (S.d.units[i].name || 'Unit ' + (i + 1)); };
  const unitShort = (u, i) => (u.name || '').split(' · ')[0] || 'Unit ' + (i + 1);

  /* ---------- steps ---------- */
  function st1() {
    const otp = S.otp === 'ok' ? `<span class="hint">${TB.pill('Mobile verified', 'ok')}</span>`
      : S.otp === 'sent' ? `<div class="rg-code"><span>Code sent to ${esc(S.d.mobile)}. Enter it:</span>${[1, 2, 3, 4].map((i) => `<input aria-label="Code digit ${i}" maxlength="1" inputmode="numeric" value="${'4719'[i - 1]}">`).join('')}<button type="button" class="btn sm primary" data-otp="ok">Verify</button></div>`
        : '<span class="hint">We send a one-time code. No password to remember.</span>';
    const gm = S.mode === 'group', kind = (k, ico, t, d) => `<button type="button" class="rg-pre${S.mode === k ? ' on' : ''}" aria-pressed="${S.mode === k}" data-mode="${k}">${TB.modIcon(ico)}<b>${t}</b><span>${d}</span></button>`;
    const pick = `<div class="rg-kind">${kind('one', 'machines', 'One company', 'One firm, one GSTIN. It can become a group later.')}${kind('group', 'group', 'Group with sub-companies', 'One owner, several firms. All of them in one place.')}</div>`;
    return `${pick}<div class="form c2">
      ${gm ? `<div class="f"><label for="rg-gname">Parent name<span class="req">*</span></label><input id="rg-gname" type="text" data-gf="name" value="${esc(S.g.name)}"><span class="hint">Any name you like. Shown at the top of the menu.</span></div>` : fld('Company name', 'company', { req: true })}
      ${fld('Owner name', 'owner', { req: true })}
      ${fld('Mobile number', 'mobile', { req: true, ctl: `<div class="rg-otp"><input id="rg-mobile" type="text" data-f="mobile" value="${esc(S.d.mobile)}" inputmode="tel"><button type="button" class="btn" data-otp="send">${S.otp === 'idle' ? 'Send code' : 'Send again'}</button></div>${otp}` })}
      ${gm ? `<div class="f"><label for="rg-ggst">Parent GSTIN</label><input id="rg-ggst" type="text" data-gf="gstin" value="${esc(S.g.gstin)}" placeholder="Leave empty"><span class="hint">Only if a sub-company uses it. Usually each one has its own, on the next step.</span></div>` : fld('GSTIN', 'gstin', { tag: ' <span class="rg-dummy">dummy</span>', hint: 'Optional now. Needed before your first bill.' })}
      ${fld('City', 'city')}
      ${fld('State', 'state', { ctl: sel('state', STATES) })}
      ${fld('Language', 'lang', { ctl: sel('lang', LANGS), hint: 'English is the default. Each user can pick another language later.' })}
    </div>
    ${gm ? '<div class="rg-adds"><button type="button" class="btn sm" data-yemul>Fill with the Yemul Textiles example</button><span>3 firms: 40, 8 and 4 looms. Any other mix works too.</span></div>' : ''}
    ${TB.note('In the real product this is a full page before login, on the phone or the computer. It sits inside the mock here so you can watch the menu on the right change as you answer. The mobile number and GSTIN are dummies in the same style as the Parties screen.')}`;
  }

  function st2() {
    const cards = TB.PRESETS.map((p) => {
      const c = TB.screenCount(TB.buildSetup(TB.presetAnswers(p.k)));
      const on = S.d.preset === p.k;
      return `<button type="button" class="rg-pre${on ? ' on' : ''}" aria-pressed="${on}" data-preset="${p.k}">${TB.modIcon(p.ico)}<b>${esc(p.t)}</b><span>${esc(p.line)}</span><small>${c.on} of ${c.total} screens</small></button>`;
    }).join('');
    return `<div class="rg-pres">${cards}</div>
      <p class="rg-msg">One tap fills the answers on the next steps. You can still change any of them. Yemul Textiles is a <b>Composite mill</b>.</p>
      ${TB.note('A business type is only a starting point. What decides the menu is the answers on the next step, so a weaving unit that later starts its own dyeing just changes one answer.')}`;
  }

  function st3() {
    return `${TB.procLegend()}${TB.procRows(S.d)}
      <div class="rg-sec">Trading, selling and raw material</div>
      ${TB.choiceChips(S.d)}
      ${TB.note('Weaving and stitching on jobwork are common, so "Send out" is allowed for them. The mock has no screen yet for weaving sent out, stitching sent out, warping sent out or sizing sent out. Each would reuse the TFO sent out screen: send with a challan, get it back, see the loss. Cutting, checking and packing have no "Send out" for now.')}`;
  }

  function st4() {
    const a = S.d;
    const units = `<div class="rg-units">${a.units.map((u, i) => `<div class="rg-unit"><b>${i + 1}</b><input class="rg-in" aria-label="Unit ${i + 1} name" data-unit="${i}" data-uf="name" value="${esc(u.name)}"><input class="rg-in" aria-label="What happens in unit ${i + 1}" data-unit="${i}" data-uf="does" value="${esc(u.does)}">${a.units.length > 1 ? `<button type="button" class="btn sm ghost" data-unit-del="${i}">Remove</button>` : '<span></span>'}</div>`).join('')}</div>
      <div class="rg-adds"><button type="button" class="btn sm" data-unit-add>Add a unit</button><span>A unit is a building with its own gate and people. A godown counts as a unit.</span></div>`;
    let looms;
    if (a.proc.weave !== 'own') looms = `<p class="rg-line">${esc(TB.loomLine(a))}</p>`;
    else {
      const types = TB.loomTypesOf(a);
      const left = TB.LOOM_TYPES.filter((t) => !a.looms[t.k]);
      const tbl = types.length ? `<div class="scroll-x"><table class="tbl dense rg-lt"><thead><tr><th>Loom type</th>${a.units.map((u, i) => `<th class="num" title="${esc(u.name)}">${esc(unitShort(u, i))}</th>`).join('')}<th class="num">Total</th><th></th></tr></thead><tbody>${types.map((t) => `<tr><td class="nowrap"><b>${esc(t.t)}</b></td>${a.units.map((u, i) => `<td class="num"><input class="rg-in num" type="number" min="0" inputmode="numeric" aria-label="${esc(t.t)} looms in ${esc(unitShort(u, i))}" data-loom="${t.k}" data-lu="${u.id}" value="${Number(t.per[u.id]) || 0}"></td>`).join('')}<td class="num b" data-lt-total="${t.k}">${t.n}</td><td><button type="button" class="btn sm ghost" data-loom-del="${t.k}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="rg-line">No loom types yet. Add the ones you have.</p>';
      looms = `${tbl}${a.looms.OT ? `<input class="md-in" data-f="otherLoom" value="${esc(a.otherLoom)}" placeholder="Name the other loom type, e.g. shuttle loom" aria-label="Other loom type">` : ''}
        ${left.length ? `<div class="rg-adds"><span>Add a loom type:</span>${left.map((t) => `<button type="button" class="btn sm" data-loom-add="${t.k}">${esc(t.t)}</button>`).join('')}</div>` : ''}
        <p class="rg-line" style="margin-top:10px" data-loom-line>${esc(TB.loomLine(a))}</p>`;
    }
    const mach = TB.OTHER_MACHINES.filter((m) => a.proc[m.p] === 'own');
    const machHtml = mach.length ? `<div class="rg-mach">${mach.map((m) => { const v = a.mach[m.k] || { n: 0, u: a.units[0].id }; return `<span>${esc(m.t)}</span><input class="rg-in num" type="number" min="0" inputmode="numeric" aria-label="${esc(m.t)}" data-mach="${m.k}" data-mf="n" value="${Number(v.n) || 0}"><select aria-label="Unit for ${esc(m.t)}" data-mach="${m.k}" data-mf="u">${a.units.map((u) => `<option value="${u.id}"${u.id === v.u ? ' selected' : ''}>${esc(u.name)}</option>`).join('')}</select>`; }).join('')}</div>`
      : '<p class="rg-line">No other machines: nothing else is done in your own unit.</p>';
    return `<div class="rg-sec">Units</div>${units}
      <div class="rg-sec">Looms</div>${looms}
      <div class="rg-sec">Other machines</div>${machHtml}
      ${TB.note('Rows appear only for processes you do in your own unit. Loom type decides the fields on Weaving entry, the targets in metres and the efficiency report. A company with only rapier looms never sees a powerloom or air jet field.')}`;
  }

  function st5() {
    const s = setup();
    const ownAny = TB.PROCESSES.some((p) => s.answers.proc[p.k] === 'own');
    const cards = PEOPLE.map((k) => {
      const m = TB.mod(k), dis = (k !== 'employees' && !S.d.people.employees) || (k === 'phone' && !ownAny);
      const why = k === 'phone' && !ownAny ? 'Needs some work done in your own unit' : k !== 'employees' && !S.d.people.employees ? 'Needs Employees and attendance' : m.desc;
      return `<div class="rg-pc${dis ? ' dis' : ''}">${TB.modIcon(m.ico)}<div><b>${esc(m.name)}</b><span>${esc(why)}</span></div>${sw(s.on[k], `data-people="${k}" aria-label="${esc(m.name)}"`, dis)}</div>`;
    }).join('');
    const row = (k, t, sub) => `<span>${t}<small>${sub}</small></span><input class="rg-in num" type="number" min="0" inputmode="numeric" aria-label="${t}" data-user="${k}" value="${Number(S.d.users[k]) || 0}">`;
    return `<div class="rg-pp">${cards}</div>
      <div class="rg-sec">Logins to start with</div>
      <div class="rg-users">
        <span>Super admin<small>${esc(S.d.owner || 'Owner')}, sees and changes everything</small></span><b class="num">1</b>
        ${row('admin', 'Admins', 'Accounts and approvals, sees rupees')}
        ${row('sup', 'Supervisors', 'One per unit and shift is usual')}
        ${row('emp', 'Employees with a phone login', s.on.phone ? 'Enter their own output on the phone' : 'Turn on floor entry on the phone to use these')}
      </div>
      ${TB.note('Logins can be added any time. Everyone logs in with their mobile number and a one-time code.')}`;
  }

  /* ---------- steps only a group has ---------- */
  function gs2() {
    const g = S.g;
    const one = (c, i) => {
      const s = coSetup(c), n = loomN(c.a), p = TB.preset(c.a.preset), on = S.ed === i, own = c.a.proc.weave === 'own';
      const head = `<button type="button" class="rg-coh" data-ed="${i}" aria-expanded="${on}"><b>${i + 1}</b><span><b>${esc(c.name || 'New sub-company')}</b>${esc(p ? p.t : 'Own answers')}${own && n ? ' · ' + esc(TB.loomTypesOf(c.a).filter((t) => t.n).map((t) => t.n + ' ' + t.t.toLowerCase()).join(', ')) : ''} · ${modKeys(c).length} modules</span><em>${on ? 'Close' : 'Change'}</em></button>`;
      if (!on) return `<div class="rg-co">${head}</div>`;
      const inp = (l, k, h) => `<div class="f"><label for="rg-c-${k}">${l}</label><input id="rg-c-${k}" type="text" data-cf="${k}" value="${esc(c[k])}">${h ? `<span class="hint">${h}</span>` : ''}</div>`;
      const procs = `<div class="rg-procs">${TB.PROCESSES.map((x) => `<label>${esc(x.t)}<select data-cp="${x.k}" aria-label="${esc(x.t)}">${['own', 'out', 'no'].filter((v) => v !== 'out' || x.out).map((v) => `<option value="${v}"${c.a.proc[x.k] === v ? ' selected' : ''}>${TB.CHOICES[v]}</option>`).join('')}</select></label>`).join('')}</div>`;
      const looms = own ? `<div class="rg-sec">Looms by type</div><div class="rg-procs">${TB.LOOM_TYPES.map((t) => `<label>${esc(t.t)}<input type="number" min="0" inputmode="numeric" data-cl="${t.k}" value="${(TB.loomTypesOf(c.a).find((x) => x.k === t.k) || { n: 0 }).n}" aria-label="${esc(t.t)}"></label>`).join('')}</div>` : '';
      const mods = TB.modList.filter((m) => !m.core && m.key !== 'group' && m.key !== 'sales' && s.on[m.key]);
      return `<div class="rg-co on">${head}<div class="rg-cob"><div class="form c2" style="margin-top:10px">${inp('Name', 'name')}${(c.gst === 'own' ? inp('GSTIN (dummy)', 'gstin', 'Its own number. Its bills carry it.') : '<div class="f"><label>GSTIN</label><span class="hint">Shared. Change it on the next step.</span></div>')}${inp('Address', 'addr')}<div class="f"><label for="rg-c-type">Business type</label><select id="rg-c-type" data-ctype>${c.a.preset ? '' : '<option value="" selected>Own answers</option>'}${TB.PRESETS.map((x) => `<option value="${x.k}"${x.k === c.a.preset ? ' selected' : ''}>${esc(x.t)}</option>`).join('')}</select><span class="hint">Fills the answers below. Change any of them.</span></div></div>
        ${looms}<div class="rg-sec">Processes</div>${procs}<div class="rg-sec">Modules it uses</div><div class="md-chips">${mods.map((m) => `<button type="button" class="md-chip${c.off.includes(m.key) ? '' : ' on'}" aria-pressed="${!c.off.includes(m.key)}" data-cm="${m.key}">${esc(m.name)}</button>`).join('')}</div>
        ${g.companies.length > 1 ? `<div style="margin-top:12px"><button type="button" class="btn sm ghost" data-codel="${i}">Remove this sub-company</button></div>` : ''}</div></div>`;
    };
    return `${g.companies.map(one).join('')}<div class="rg-adds"><button type="button" class="btn" data-coadd>Add a sub-company</button><span>You can also add one later, from Modules.</span></div>
      ${TB.note('Each sub-company answers the same questions as a single company, so any mix works: a weaving firm with a trading firm, two weaving firms, or one mill split into five.')}`;
  }
  function gs3() {
    const g = S.g, cs = g.companies, tick = (on, at, l) => `<label><input type="checkbox"${on ? ' checked' : ''} ${at} aria-label="${esc(l)}"></label>`;
    return `<div class="rg-sec">How each company works</div>${TB.grp.setTable(cs)}
      <div class="rg-sec">Lists</div><div class="scroll-x"><table class="tbl dense rg-tb"><thead><tr><th>List</th><th>One list for all</th><th>What it means</th></tr></thead><tbody>${SHARE.map(([k, t]) => `<tr><td class="nowrap"><b>${t}</b></td><td>${tick(g.shared.includes(k), `data-share="${k}"`, t + ' shared')}</td><td>${g.shared.includes(k) ? (k === 'employees' ? 'A person can work for two companies' : 'Add once, use in every company') : 'Each company has its own list'}</td></tr>`).join('')}</tbody></table></div>
      <div class="rg-sec">Who sees which company</div><div class="scroll-x"><table class="tbl dense rg-tb"><thead><tr><th>Role</th>${cs.map((c) => `<th>${esc(c.name)}</th>`).join('')}</tr></thead><tbody><tr><td><b>Owner</b></td>${cs.map(() => '<td>Yes</td>').join('')}</tr>${[['admin', 'Admin'], ['sup', 'Supervisor']].map(([r, t]) => `<tr><td><b>${t}</b></td>${cs.map((c) => `<td>${tick(g.access[r].includes(c.id), `data-acc="${r}" data-co="${c.id}"`, t + ' sees ' + c.name)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="rg-msg">Your companies can sell to each other, do jobwork for each other and lend material to each other. Outside parties: invoice only.</p>
      ${TB.note('Access is shown per role here to keep it short. In the real product it is set per person on Users and roles.')}`;
  }
  function gs5() {
    const s = setup(), a = s.answers, g = a.group, c = TB.screenCount(s), nm = (id) => (g.companies.find((x) => x.id === id) || {}).name;
    if (S.done) return `<div class="rg-done">${TB.modIcon('tick')}<h3>${esc(g.name)} is ready</h3><p class="muted">${plural(g.companies.length, 'sub-company', 'sub-companies')}, ${c.on} of ${c.total} screens. Mock only, nothing is saved.</p><ol><li>Check the GSTIN of each sub-company.</li><li>Set the price rule for sales between your companies.</li><li>Number the looms, company by company.</li><li>Invite the admins and supervisors.</li></ol><div class="rg-cta" style="justify-content:center"><button type="button" class="btn primary" data-try>Try this set-up in the mock</button><button type="button" class="btn" data-restart>Register another company</button></div></div>`;
    const t = TB.table({ cols: [{ k: 'name', t: 'Sub-company', nowrap: true, f: (v, x) => `<b>${esc(v)}</b><span class="sub mono">${x.gst === 'own' ? esc(x.gstin || 'GSTIN later') : 'GSTIN of ' + (x.gst === 'parent' ? 'the parent' : esc(nm(x.gst)))}</span>` }, { k: 'looms', t: 'Looms', f: (v) => Object.entries(v).map(([k, n]) => `${n} ${esc(TB.LOOM_TYPES.find((y) => y.k === k).t.toLowerCase())}`).join(', ') || 'None' }, { k: 'does', t: 'Does itself', f: (v) => v.map((k) => TB.PROCESSES.find((p) => p.k === k).short).join(', ') || 'Trading only' }, { k: 'sellsOut', t: 'Trades outside', f: (v, x) => (v && x.buysOut ? 'Sells and buys' : v ? 'Sells' : x.buysOut ? 'Buys' : 'No') }, { k: 'yarnAt', t: 'Yarn store', f: (v) => (v === 'own' ? 'Own' : esc(nm(v))) }, { k: 'finAt', t: 'Finished stock', f: (v) => (v === 'own' ? 'Own' : esc(nm(v))) }, { k: 'mods', t: 'Modules', num: true, f: (v) => v.length }], rows: g.companies });
    const who = (r) => (g.access[r].map(nm).filter(Boolean).join(', ') || 'None');
    return `<div class="rg-rev"><div class="rg-box"><h4>Parent</h4>${TB.dl([['Name', esc(g.name)], ['Owner', esc(a.owner)], ['Mobile', `<span class="mono">${esc(a.mobile)}</span> ${S.otp === 'ok' ? TB.pill('verified', 'ok') : TB.pill('not verified', 'warn')}`], ['Place', esc([a.city, a.state].filter(Boolean).join(', '))]])}</div>
      <div class="rg-box"><h4>Sharing and access</h4>${TB.dl([['One list for all', esc(SHARE.filter(([k]) => g.shared.includes(k)).map((x) => x[1]).join(', ') || 'None')], ['Admin sees', esc(who('admin'))], ['Supervisor sees', esc(who('sup'))], ['Between them', 'Sale, jobwork and material loans']])}</div>
      <div class="rg-box wide"><h4>${plural(g.companies.length, 'sub-company', 'sub-companies')} · ${TB.loomTypesOf(a).reduce((x, y) => x + y.n, 0)} looms</h4>${t}</div>
      <div class="rg-box wide"><h4>Lot code chain of the group · ${c.on} of ${c.total} screens</h4>${TB.chainHtml(s)}</div></div>
      <div class="rg-cta"><button type="button" class="btn primary" data-create>Create the group</button><button type="button" class="btn" data-try>Try this set-up in the mock</button></div>`;
  }

  function st6() {
    const s = setup(), a = S.d, c = TB.screenCount(s), p = TB.preset(a.preset);
    if (S.done) {
      return `<div class="rg-done">${TB.modIcon('tick')}<h3>${esc(a.company || 'Your company')} is ready</h3><p class="muted">${c.on} of ${c.total} screens, ${TB.modList.filter((m) => s.on[m.key]).length} modules. Mock only, nothing is saved.</p>
        <ol><li>Add your buyers and suppliers.</li><li>${a.proc.weave === 'own' ? 'Number your looms, unit by unit.' : 'Add your machines, unit by unit.'}</li><li>Invite your supervisors by mobile number.</li><li>Make the first entry: ${esc(s.chain[0] ? s.chain[0].c[0][2].toLowerCase() : 'a purchase')}.</li></ol>
        <div class="rg-cta" style="justify-content:center"><button type="button" class="btn primary" data-try>Try this set-up in the mock</button><button type="button" class="btn" data-restart>Register another company</button></div></div>`;
    }
    const pl = TB.PROCESSES.map((x) => `<span>${esc(x.t)}${a.others[x.k] && a.proc[x.k] === 'own' ? ' <small class="muted">· also for others</small>' : ''}</span>${TB.pill(TB.CHOICES[a.proc[x.k]], { own: 'ok', out: 'warn', no: '' }[a.proc[x.k]])}`).join('');
    const nm = (list, arr) => (arr.length ? arr.map((k) => (k === 'other' && a.tradeOther ? a.tradeOther : list.find((x) => x.k === k).t)).join(', ') : 'Nothing');
    const mods = TB.MODULES.map((g) => { const on = g.mods.filter((m) => s.on[m.key]); return on.length ? `<div class="rg-ml"><b>${esc(g.t)}</b>${on.map((m) => `<span class="${m.planned ? 'pl' : ''}">${esc(m.name)}${m.planned ? ' · planned' : ''}</span>`).join('')}</div>` : ''; }).join('');
    const machs = TB.OTHER_MACHINES.filter((m) => a.proc[m.p] === 'own' && a.mach[m.k] && Number(a.mach[m.k].n)).map((m) => `${a.mach[m.k].n} ${m.t.toLowerCase()}`);
    return `<div class="rg-rev">
      <div class="rg-box"><h4>Company</h4>${TB.dl([['Name', esc(a.company)], ['Owner', esc(a.owner)], ['Mobile', `<span class="mono">${esc(a.mobile)}</span> ${S.otp === 'ok' ? TB.pill('verified', 'ok') : TB.pill('not verified', 'warn')}`], ['GSTIN', a.gstin ? `<span class="mono">${esc(a.gstin)}</span> <span class="rg-dummy">dummy</span>` : 'Later'], ['Place', esc([a.city, a.state].filter(Boolean).join(', '))], ['Language', esc(a.lang)]])}</div>
      <div class="rg-box"><h4>Business type</h4><p style="margin-bottom:8px"><b>${esc(p ? p.t : 'Your own answers')}</b></p><div class="rg-sec" style="margin-top:0">Lot code chain</div>${TB.chainHtml(s)}</div>
      <div class="rg-box"><h4>Processes</h4><div class="rg-pl">${pl}</div></div>
      <div class="rg-box"><h4>Buying, selling and machines</h4>${TB.dl([['Trades', esc(nm(TB.TRADE, a.trade))], ['Sells', esc(nm(TB.SELLS, a.sells))], ['Raw material', esc(nm(TB.RAW, a.raw))], ['Units', esc(a.units.map((u) => u.name).join(', '))], ['Looms', esc(TB.loomTypesOf(a).filter((t) => t.n).map((t) => t.t + ' ' + t.n).join(', ') || 'None')], ['Other machines', esc(machs.join(', ') || 'None')], ['Logins', `1 super admin, ${plural(a.users.admin, 'admin', 'admins')}, ${plural(a.users.sup, 'supervisor', 'supervisors')}, ${plural(s.on.phone ? a.users.emp : 0, 'employee', 'employees')}`]])}</div>
      <div class="rg-box wide"><h4>Modules you get · ${c.on} of ${c.total} screens</h4>${mods}<p class="sm muted">${esc(TB.leftOut(s))}</p></div>
    </div>
    <p class="rg-msg">Do you start a second firm later? Turn this company into a group from Modules. Nothing is entered again.</p>
    <div class="rg-cta"><button type="button" class="btn primary" data-create>Create company</button><button type="button" class="btn" data-try>Try this set-up in the mock</button></div>`;
  }

  /* ---------- live preview ---------- */
  function side() {
    const s = setup(), c = TB.screenCount(s), p = S.mode === 'group' ? null : TB.preset(S.d.preset);
    return `<section class="card rg-panel"><div class="card-h"><div><h3>Your portal</h3><div class="sub">Changes as you answer${p ? ' · ' + esc(p.t) : ''}</div></div></div><div class="card-b">
      <div class="rg-count"><b>${c.on}</b><span>of ${c.total} screens</span></div>
      <p class="rg-left">${esc(TB.leftOut(s))}</p>
      ${S.mode === 'group' ? `<div class="rg-sec">Companies</div><div class="rg-tl">${S.g.companies.map((x) => `<span>${esc(x.name || 'New')}</span>`).join('')}</div>` : ''}
      <div class="rg-sec">Lot code chain</div>${TB.chainHtml(s)}
      <div class="rg-sec">Menu</div>${TB.railHtml(s)}
      <div class="rg-sec">Home tiles</div><div class="rg-tl">${TB.tilesOf(s).map((t) => `<span>${esc(t)}</span>`).join('') || '<span>Summary only</span>'}</div>
      <div class="rg-sec">Roles</div><div class="rg-tl">${TB.rolesOf(s).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
      <button type="button" class="btn primary rg-try" data-try>Try this set-up in the mock</button>
    </div></section>`;
  }

  function body() {
    const gm = S.mode === 'group', STEPS = steps(), N = STEPS.length;
    const nav = `<nav class="rg-steps${gm ? ' five' : ''}" aria-label="Sign-up steps">${STEPS.map((t, i) => `<button type="button" class="rg-st${S.step === i + 1 ? ' on' : ''}${S.step > i + 1 || (S.done && i < 5) ? ' done' : ''}" data-step="${i + 1}"${S.step === i + 1 ? ' aria-current="step"' : ''}><i>${S.step > i + 1 || (S.done && i < 5) ? '✓' : i + 1}</i><span>${t}</span></button>`).join('')}</nav>`;
    const subs = gm ? ['The owner and the name of the group.', 'Add each firm, with its looms, processes and modules.', 'How each firm trades, its GSTIN and stores, what is shared, who sees what.', 'Which people parts you want, and who logs in.', 'Check and create.'] : ['Who you are. You can fill the rest later.', 'Pick the business type closest to yours.', 'For each process: own unit, send out, or not done.', 'Your units, loom types and other machines.', 'Which people parts you want, and who logs in.', 'Check and create.'];
    const fn = (gm ? [st1, gs2, gs3, st5, gs5] : [st1, st2, st3, st4, st5, st6])[S.step - 1];
    const foot = `<div class="rg-foot">${S.step > 1 ? '<button type="button" class="btn" data-back>Back</button>' : ''}<span class="sp"></span><span class="sm muted">Step ${S.step} of ${N}</span>${S.step < N ? '<button type="button" class="btn primary" data-next>Next</button>' : ''}</div>`;
    return `${TB.setupBanner()}${nav}<div class="rg-wrap"><section class="card rg-card"><div class="card-h"><div><div class="rg-k">Step ${S.step} of ${N}</div><h3>${STEPS[S.step - 1]}</h3><div class="sub">${subs[S.step - 1]}</div></div></div><div class="card-b" data-rg-main>${fn()}</div>${foot}</section><aside class="rg-side" data-rg-side>${side()}</aside></div>`;
  }

  /* ---------- redraw ---------- */
  const live = () => S.root && document.body.contains(S.root);
  function draw() { if (live()) S.root.innerHTML = body(); }
  function drawSide() { if (live()) { const x = S.root.querySelector('[data-rg-side]'); if (x) x.innerHTML = side(); } }
  function go(n) { S.step = Math.max(1, Math.min(steps().length, n)); if (S.step < steps().length) S.done = false; draw(); S.root.scrollIntoView({ block: 'start' }); }
  document.addEventListener('tb:setup', () => { if (live()) draw(); });

  function onClick(e) {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    const d = t.dataset, a = S.d;
    if (d.mode) { S.mode = d.mode; if (!S.g) S.g = demoGroup(); S.done = false; return draw(); }
    if ('yemul' in d) { S.g = yemulGroup(); S.ed = 0; Object.assign(S.d, { owner: 'Shrikant', mobile: '+91 90000 10001' }); return draw(); }
    if (d.ed) { S.ed = S.ed === Number(d.ed) ? -1 : Number(d.ed); return draw(); }
    if ('coadd' in d) { S.g.companies.push(newCo('s' + (S.g.n += 1), 'New sub-company', 'weaving')); S.ed = S.g.companies.length - 1; return draw(); }
    if (d.codel) { const c = S.g.companies.splice(Number(d.codel), 1)[0], g = S.g; TB.grp.dropCo(g.companies, c.id); ['admin', 'sup'].forEach((r) => { g.access[r] = g.access[r].filter((x) => x !== c.id); }); S.ed = 0; return draw(); }
    if (d.cm) { const c = S.g.companies[S.ed]; c.off = c.off.includes(d.cm) ? c.off.filter((x) => x !== d.cm) : c.off.concat(d.cm); return draw(); }
    if (d.step) return go(Number(d.step));
    if ('next' in d) return go(S.step + 1);
    if ('back' in d) return go(S.step - 1);
    if (d.otp) { S.otp = d.otp === 'send' ? 'sent' : 'ok'; return draw(); }
    if (d.preset) { S.d = TB.presetAnswers(d.preset, keepCompany(a)); return draw(); }
    if (d.proc) { a.proc[d.proc] = d.v; if (d.v !== 'own') delete a.others[d.proc]; return draw(); }
    if (d.arr) { const arr = a[d.arr]; a[d.arr] = arr.includes(d.v) ? arr.filter((x) => x !== d.v) : arr.concat(d.v); return draw(); }
    if ('unitAdd' in d) { const n = a.units.length + 1; let id = 'u' + n; while (a.units.some((u) => u.id === id)) id += 'b'; a.units.push({ id, name: 'Unit ' + n, does: '' }); return draw(); }
    if (d.unitDel) { const u = a.units.splice(Number(d.unitDel), 1)[0]; Object.values(a.looms).forEach((per) => delete per[u.id]); Object.values(a.mach).forEach((m) => { if (m.u === u.id) m.u = a.units[0].id; }); return draw(); }
    if (d.loomAdd) { a.looms[d.loomAdd] = { [a.units[0].id]: 0 }; return draw(); }
    if (d.loomDel) { delete a.looms[d.loomDel]; return draw(); }
    if (d.people) { const k = d.people, on = t.getAttribute('aria-checked') !== 'true'; a.people[k] = on; return draw(); }
    if ('try' in d) { TB.applySetup(S.mode === 'group' ? whole() : a); return; }
    if ('create' in d) { S.done = true; return draw(); }
    if ('restart' in d) { S.d = demo(); S.g = demoGroup(); S.ed = 0; S.step = 1; S.done = false; S.otp = 'idle'; return draw(); }
  }
  function onInput(e) {
    const t = e.target, d = t.dataset, a = S.d;
    if (d.gf) { S.g[d.gf] = t.value; return drawSide(); }
    if (d.cf) { S.g.companies[S.ed][d.cf] = t.value; return drawSide(); }
    if (d.cl) { const x = S.g.companies[S.ed].a, n = Math.max(0, parseInt(t.value, 10) || 0); if (n) x.looms[d.cl] = { [x.units[0].id]: n }; else delete x.looms[d.cl]; return drawSide(); }
    if (d.f && t.tagName !== 'SELECT') { a[d.f] = t.value; return drawSide(); }
    if (d.unit != null && d.uf) { a.units[Number(d.unit)][d.uf] = t.value; return drawSide(); }
    if (d.loom) {
      a.looms[d.loom][d.lu] = Math.max(0, parseInt(t.value, 10) || 0);
      const cell = S.root.querySelector(`[data-lt-total="${d.loom}"]`);
      if (cell) cell.textContent = Object.values(a.looms[d.loom]).reduce((x, y) => x + (Number(y) || 0), 0);
      const line = S.root.querySelector('[data-loom-line]');
      if (line) line.textContent = TB.loomLine(a);
      return drawSide();
    }
    if (d.mach && d.mf === 'n') { a.mach[d.mach] = Object.assign({ u: a.units[0].id }, a.mach[d.mach], { n: Math.max(0, parseInt(t.value, 10) || 0) }); return drawSide(); }
    if (d.user) { a.users[d.user] = Math.max(0, parseInt(t.value, 10) || 0); return drawSide(); }
  }
  function onChange(e) {
    const t = e.target, d = t.dataset, a = S.d;
    if (d.cp) { const x = S.g.companies[S.ed].a; x.proc[d.cp] = t.value; if (t.value !== 'own') delete x.others[d.cp]; return draw(); }
    if ('ctype' in d) { const c = S.g.companies[S.ed]; if (t.value) c.a = TB.presetAnswers(t.value); c.off = []; return draw(); }
    if (d.cset) { TB.grp.setCo(S.g.companies, d.csco, d.cset, t.value); return draw(); }
    if (d.share) { S.g.shared = t.checked ? S.g.shared.concat(d.share) : S.g.shared.filter((x) => x !== d.share); return draw(); }
    if (d.acc) { const a0 = S.g.access; a0[d.acc] = t.checked ? a0[d.acc].concat(d.co) : a0[d.acc].filter((x) => x !== d.co); return drawSide(); }
    if (t.tagName === 'SELECT' && d.f) { a[d.f] = t.value; return drawSide(); }
    if (d.mach && d.mf === 'u') { a.mach[d.mach] = Object.assign({ n: 0 }, a.mach[d.mach], { u: t.value }); return drawSide(); }
    if (d.oth) { a.others[d.oth] = t.checked; return draw(); }
  }

  TB.screen({
    id: 'register',
    title: 'Register your company',
    sub: 'One company or a group with sub-companies. Say what you do and get only the screens you need. The demo is a second company, so you can compare it with Yemul Textiles.',
    render({ params }) {
      if (!S.d) S.d = demo();
      /* #/register?step=3&preset=trader opens a step with a business type, handy for screenshots */
      if (params.preset && TB.preset(params.preset) && S.d.preset !== params.preset) S.d = TB.presetAnswers(params.preset, keepCompany(S.d));
      if (params.kind) { S.mode = params.kind === 'group' ? 'group' : 'one'; if (!S.g) S.g = demoGroup(); }
      if (params.step) { S.step = Math.max(1, Math.min(steps().length, Number(params.step) || 1)); S.done = false; }
      return TB.MOD_CSS + CSS + `<div class="rg" data-rg>${body()}</div>`;
    },
    mount(el) {
      S.root = el.querySelector('[data-rg]');
      if (!S.root) return;
      S.root.addEventListener('click', onClick);
      S.root.addEventListener('input', onInput);
      S.root.addEventListener('change', onChange);
    },
  });
})();
