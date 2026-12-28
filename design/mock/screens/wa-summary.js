/* WhatsApp summary: daily, weekly and month end schedules, who may get them, the message layout and the send log.
   Data, message text and the "send now" dialog are in assets/notify.js. Links: ?tab=plan|who|layout|log, ?new=1 opens the form. CSS prefix: ws-. */
(function () {
  const T = { tab: 'plan', edit: null, lay: null, who: 'E-001', len: 'long', log: 'all', said: '', otp: '', hash: '', role: '' };
  const esc = TB.esc, W = () => TB.waSummary, person = (id) => W().PEOPLE.find((p) => p.id === id), isSup = () => TB.state.role === 'sup';
  /* a supervisor (only when the owner allows it) sees the own number, own schedules and own log */
  const people = () => (isSup() ? [W().me()] : W().PEOPLE), plans = () => W().PLANS.filter((p) => !isSup() || (p.to.length === 1 && p.to[0] === W().me().id)), log = () => W().LOG.filter((x) => !isSup() || x.pid === W().me().id).slice(0, 30);
  const css = `<style>
    .ws-sw { position: relative; display: inline-flex; align-items: center; cursor: pointer; } .ws-sw input { position: absolute; opacity: 0; inset: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; } .ws-sw i { width: 40px; height: 22px; border-radius: 12px; background: var(--field-line); position: relative; flex: none; transition: background .15s; } .ws-sw i::after { content: ""; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: var(--surface); transition: left .15s; } .ws-sw input:checked + i { background: var(--ok); } .ws-sw input:checked + i::after { left: 21px; } .ws-sw input:focus-visible + i { outline: 2px solid var(--brand); outline-offset: 2px; } .ws-sw input:disabled { cursor: not-allowed; } .ws-sw input:disabled + i { opacity: .45; }
    .ws-plan { display: grid; grid-template-columns: 84px minmax(0, 1.6fr) minmax(0, 1.1fr) minmax(0, 1fr) max-content; gap: 6px 18px; padding: 13px 16px; border-bottom: 1px solid var(--line-2); align-items: center; font-size: 13px; } .ws-plan:last-child { border: 0; } .ws-plan.off .m { opacity: .65; } .ws-plan > div { min-width: 0; } .ws-plan small { display: block; color: var(--muted); font-size: 12px; } .ws-plan .at { font-size: 16px; font-weight: 700; color: var(--head); font-variant-numeric: tabular-nums; white-space: nowrap; } .ws-plan .act { display: flex; gap: 8px; align-items: center; justify-content: flex-end; }
    .ws-two { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 16px; align-items: start; }
    .ws-days { display: flex; gap: 6px; flex-wrap: wrap; } .ws-days label { cursor: pointer; position: relative; } .ws-days input { position: absolute; opacity: 0; inset: 0; } .ws-days span { display: grid; place-items: center; min-width: 46px; height: 36px; border: 1px solid var(--field-line); border-radius: 8px; font-size: 13px; background: var(--field); color: var(--text); font-weight: 400; } .ws-days :checked + span { background: var(--inv); color: var(--on-inv); border-color: var(--inv); font-weight: 650; } .ws-days :focus-visible + span { outline: 2px solid var(--brand); outline-offset: 2px; }
    .ws-ppl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; } .ws-ppl label { display: flex; gap: 9px; border: 1px solid var(--line); border-radius: 8px; padding: 7px 10px; font-size: 13px; cursor: pointer; } .ws-ppl label:has(:checked) { border-color: var(--brand); background: var(--brand-soft); } .ws-ppl label.no { color: var(--muted); border-style: dashed; cursor: not-allowed; } .ws-ppl input { width: 16px; height: 16px; margin: 2px 0 0; accent-color: var(--brand); flex: none; } .ws-ppl small { display: block; color: var(--muted); font-size: 11.5px; }
    .ws-form .wa-secs { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ws-blk { margin-top: 14px; } .ws-lab { font-size: 12px; color: var(--muted); font-weight: 600; margin-bottom: 4px; }
    .ws-go { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; align-items: center; margin-top: 16px; } .ws-go .err { margin-right: auto; color: var(--bad); font-size: 13px; font-weight: 600; }
    .ws-ord > div { display: grid; grid-template-columns: max-content minmax(0, 1fr) max-content; gap: 12px; align-items: center; padding: 9px 16px; border-bottom: 1px solid var(--line-2); font-size: 13px; } .ws-ord > div:last-child { border: 0; } .ws-ord small { display: block; color: var(--muted); font-size: 12px; } .ws-ord input { width: 17px; height: 17px; accent-color: var(--brand); } .ws-ord .mv { display: flex; gap: 5px; } .ws-ord .mv .btn { width: 34px; padding: 0; justify-content: center; } .ws-ord .mv svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
    .ws-otp { display: flex; gap: 6px; align-items: center; } .ws-otp input { width: 84px; height: 32px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 9px; letter-spacing: .15em; } .ws-otp input[aria-invalid] { border-color: var(--bad); }
    .ws-real { margin: 0; padding-left: 18px; display: grid; gap: 7px; font-size: 13px; } .ws-ok { padding: 9px 14px; border-radius: 8px; background: var(--ok-soft); color: var(--ok); font-weight: 600; font-size: 13px; }
    @media (max-width: 1180px) { .ws-two { grid-template-columns: minmax(0, 1fr); } .ws-plan { grid-template-columns: 84px minmax(0, 1fr) max-content; } .ws-plan .to, .ws-plan .nx { grid-column: 2 / -1; } .ws-plan .act { grid-column: 3; grid-row: 1; } }
    @media (max-width: 600px) { .ws-plan { grid-template-columns: minmax(0, 1fr) max-content; padding: 13px 12px; } .ws-plan .m, .ws-plan .to, .ws-plan .nx { grid-column: 1 / -1; } .ws-plan .act { grid-column: 2; grid-row: 1; } .ws-form .wa-secs, .ws-ppl { grid-template-columns: minmax(0, 1fr); } .ws-days { gap: 4px; } .ws-days span { min-width: 40px; height: 40px; } .ws-go .btn { flex: 1 1 auto; justify-content: center; } .ws-go .err { flex: 1 1 100%; } .ws-ord > div { padding: 9px 12px; } .ws-ord .mv .btn { width: 40px; } .ws-otp input { height: 40px; } }
  </style>`;
  const sw = (attr, on, label, dis) => `<label class="ws-sw"><input type="checkbox" role="switch" aria-label="${esc(label)}" ${attr}${on ? ' checked' : ''}${dis ? ' disabled' : ''}><i aria-hidden="true"></i></label>`;
  const names = (ids) => ids.map((id) => person(id).name).join(', ') || 'Nobody yet';
  /* a message with a supervisor on it: that person gets the own unit without rupees. The preview shows the highest role on the list */
  const top = (ids) => ids.map(person).find((p) => p.role !== 'sup') || person(ids[0]) || W().me() || W().PEOPLE[0];
  const planText = (p) => { const x = top(p.to); return W().text({ role: x.role, scope: x.role === 'sup' ? x.scope : p.scope, secs: p.secs, len: p.len, about: p.about }); };
  const planScope = (p) => { const x = top(p.to); return x.role === 'sup' ? x.scope : p.scope; };

  /* ---------- tab 1: schedules ---------- */
  const fresh = () => { const me = W().me() || W().PEOPLE[0]; return { id: 0, name: '', every: 'day', days: [1, 2, 3, 4, 5, 6], at: '20:00', about: 'today', to: [me.id], scope: W().scopes(me)[0][0], secs: (T.lay ? T.lay.filter((x) => x.on).map((x) => x.k) : W().SECS.map((s) => s[0])).filter((k) => W().allowedSecs(me.role).some((s) => s[0] === k)), len: 'long', lang: 'English', on: true }; };
  const planRow = (p) => `<div class="ws-plan${p.on ? '' : ' off'}"><div class="at">${W().time(p.at)}</div><div class="m"><b>${esc(p.name)}</b><small>${W().when(p)}, about ${W().ABOUT[p.about].toLowerCase()}, ${esc(W().scopeName(planScope(p)))}</small><small>${p.secs.length} parts, ${p.len === 'long' ? 'full' : 'short'}, ${p.lang}</small></div>
    <div class="m to">${esc(names(p.to))}<small>${p.to.map((id) => person(id).phone).join(', ')}${p.to.every((id) => person(id).ok) ? ' · verified' : ''}</small></div><div class="m nx"><b>${W().next(p)}</b>${p.on ? '<small>next message</small>' : ''}</div>
    <div class="act"><button type="button" class="btn sm" data-ws-now="${p.id}">Send now</button><button type="button" class="btn sm" data-ws-edit="${p.id}">Change</button>${sw(`data-ws-on="${p.id}"`, p.on, p.name + ', on or off')}</div></div>`;
  const form = (p) => {
    const f = (l, ctl, span, hint) => `<div class="f${span ? ' span' + span : ''}"><label>${l}</label>${ctl}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`, sel = (k, l, opts) => f(l, `<select data-wf="${k}" aria-label="${l}">${opts.map(([a, t]) => `<option value="${a}"${a === p[k] ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`);
    const sups = p.to.map(person).filter((x) => x.role === 'sup'), day = (d) => `<label><input type="${p.every === 'week' ? 'radio' : 'checkbox'}" name="wsd" data-ws-day="${d}" aria-label="${W().DAYS[d]}"${p.days.includes(d) ? ' checked' : ''}><span>${W().DAYS[d]}</span></label>`;
    return `<div class="ws-two ws-form">${TB.card({ title: p.id ? 'Change schedule' : 'New schedule', right: TB.pill('Not saved yet', 'warn'), body: `<div class="form">
      ${f('Name', `<input type="text" data-wf="name" value="${esc(p.name)}" placeholder="Evening summary" aria-label="Name">`, 2)}
      ${sel('every', 'How often', [['day', 'On chosen days'], ['week', 'Once a week'], ['month', 'Month end']])}
      ${f('Time', `<input type="time" data-wf="at" value="${p.at}" aria-label="Time">`)}
      ${p.every === 'month' ? '' : `<div class="f span4"><label>${p.every === 'week' ? 'Day of the week' : 'Days'}</label><div class="ws-days">${[1, 2, 3, 4, 5, 6, 0].map(day).join('')}</div></div>`}
      ${sel('about', 'The message is about', Object.entries(W().ABOUT))}${sel('scope', 'Company or unit', W().scopes(W().me()))}${sel('len', 'Length', [['long', 'Full'], ['short', 'Short']])}${sel('lang', 'Language', W().LANGS.map((l) => [l, l]))}
      </div>${p.lang === 'English' ? '' : `<p class="sm muted" style="margin-top:7px">The preview stays in English. The ${p.lang} text is written with you when we build it.</p>`}
      <div class="ws-blk"><div class="ws-lab">Who gets it</div><div class="ws-ppl">${people().map((x) => { const ok = W().ready(x); return `<label class="${ok ? '' : 'no'}"><input type="checkbox" data-ws-to="${x.id}"${p.to.includes(x.id) ? ' checked' : ''}${ok ? '' : ' disabled'}><span>${esc(x.name)}<small>${ok ? `${TB.ROLES[x.role]} · ${x.phone}` : x.ok ? 'Has not agreed to messages' : 'Number not verified'}</small></span></label>`; }).join('')}</div>
      ${sups.length ? `<p class="sm muted" style="margin-top:7px">${sups.map((x) => `${esc(x.name)} gets only ${esc(W().scopeName(x.scope))}`).join('. ')}. No rupee amounts for a supervisor.</p>` : ''}</div>
      <div class="ws-blk"><div class="ws-lab">Parts in the message</div>${W().secBoxes(top(p.to).role, p.secs)}</div>
      <div class="ws-go"><span class="err" role="alert"></span><button type="button" class="btn" data-ws-x>Cancel</button><button type="button" class="btn primary" data-ws-save>${p.id ? 'Save changes' : 'Save schedule'}</button></div>` })}
      <div id="ws-pv">${W().bubble(planText(p), W().time(p.at || '20:00'))}</div></div>`;
  };
  const planTab = () => { const P = plans(), on = P.filter((p) => p.on);
    return `<div class="stack">${T.said ? `<div class="ws-ok" role="status">${esc(T.said)}</div>` : ''}${T.edit ? form(T.edit) : ''}${TB.card({ title: 'Schedules', sub: `${on.length} of ${P.length} switched on. Each one runs by itself at its time.`, flush: true, right: T.edit ? '' : '<button type="button" class="btn sm primary" data-ws-new>New schedule</button>', body: P.map(planRow).join('') || '<div class="empty">No schedule yet.</div>' })}
      ${TB.note('If shift entries are late, the evening message can be wrong. Suggested rule: the message still goes out on time and says "2 shift sheets not entered yet". Is that right for you?')}</div>`; };

  /* ---------- tab 2: people ---------- */
  const whoTab = () => {
    const rows = people().map((p) => ({ p, pl: W().PLANS.filter((x) => x.on && x.to.includes(p.id)) }));
    const t = TB.table({ cols: [
      { k: 'p', t: 'Person', f: (p) => TB.emp(p.name, TB.ROLES[p.role]) },
      { k: 'v', t: 'WhatsApp number', f: (v, { p }) => `<span class="mono" style="white-space:nowrap">${p.phone}</span><br>${p.ok ? TB.pill('Verified', 'ok') : T.otp === p.id ? `<div class="ws-otp"><input type="text" inputmode="numeric" maxlength="6" placeholder="Code" aria-label="Code for ${esc(p.name)}" data-ws-code><button type="button" class="btn sm primary" data-ws-check="${p.id}">Check</button></div><span class="sub">Any 6 digits work in this mock</span>` : `${TB.pill('Not verified', 'warn')} <button type="button" class="btn sm" data-ws-otp="${p.id}">Send code</button>`}` },
      { k: 'o', t: 'Agreed', f: (v, { p }) => (p.opt ? TB.pill('Yes', 'ok') : p.ok ? `${TB.pill('Not yet', 'warn')} <button type="button" class="btn sm" data-ws-ask="${p.id}">Mark yes</button>` : '<span class="muted">After the code</span>') },
      { k: 'd', t: 'On demand', f: (v, { p }) => { const s = p.role === 'sup', off = isSup() || !s || !W().PERM.sup.demand || !W().ready(p); return sw(`data-ws-dem="${p.id}"`, W().can('demand', p), 'On demand for ' + p.name, off) + (!s ? '<span class="sub">by role</span>' : !W().PERM.sup.demand ? '<span class="sub">off for the role</span>' : ''); } },
      { k: 'pl', t: 'Scheduled', f: (v, r) => (r.pl.length ? r.pl.map((x) => esc(x.name)).join('<br>') : '<span class="muted">None</span>') },
      { k: 's', t: 'Sees', f: (v, { p }) => `${esc(W().scopeName(p.scope))}<span class="sub">${p.role === 'sup' ? 'no rupee amounts' : 'with rupee amounts'}</span>` },
    ], rows });
    const rules = TB.card({ title: 'Who may do what', body: TB.dl([['Super admin', 'any time, and sets schedules'], ['Admin', 'the same, for own companies'], ['Supervisor', 'only if allowed. Own unit, no rupees'], ['Employee', 'not available'], ['Limit', `${W().LIMIT} on demand a day per person`]]) + (TB.state.role === 'super' ? `<p style="margin-top:12px">${TB.btn('Change in Users and roles', 'sm', '#/users')}</p>` : '') });
    const steps = TB.card({ title: 'How a number is added', body: '<ol class="ws-real"><li>The number comes from the login in Users and roles.</li><li>The portal sends a 6 digit code to that WhatsApp number.</li><li>The person gives the code and agrees to get messages.</li><li>If the person writes STOP, all messages end at once.</li></ol>' });
    return `<div class="stack">${TB.card({ title: 'Recipients', sub: 'Only a verified number that agreed can get a message', flush: true, body: t })}<div class="grid g2">${rules}${steps}</div></div>`;
  };

  /* ---------- tab 3: layout ---------- */
  const layTab = () => {
    if (!T.lay) T.lay = W().SECS.map((s) => ({ k: s[0], on: true }));
    const p = isSup() ? W().me() : person(T.who), mine = W().allowedSecs(p.role).map((s) => s[0]), arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'}"/></svg>`;
    const row = (x, i) => { const s = W().SECS.find((y) => y[0] === x.k), mv = (k, w, no) => `<button type="button" class="btn sm" data-ws-mv="${i}|${k}" aria-label="Move ${s[1]} ${w}"${no ? ' disabled' : ''}>${arrow(k)}</button>`; return `<div><input type="checkbox" data-ws-lay="${x.k}"${x.on ? ' checked' : ''} aria-label="${s[1]}"><span><b>${s[1]}</b><small>${mine.includes(x.k) ? s[2] : 'Hidden for a supervisor'}</small></span><span class="mv">${mv(-1, 'up', !i)}${mv(1, 'down', i === T.lay.length - 1)}</span></div>`; };
    const text = W().text({ role: p.role, scope: p.scope, secs: T.lay.filter((x) => x.on).map((x) => x.k), len: T.len });
    return `<div class="ws-two"><div class="stack">${TB.card({ title: 'Parts and order', sub: 'New schedules start with this layout', flush: true, right: `<div class="seg"><button type="button" data-ws-len="long" class="${T.len === 'long' ? 'on' : ''}">Full</button><button type="button" data-ws-len="short" class="${T.len === 'short' ? 'on' : ''}">Short</button></div>`, body: `<div class="ws-ord">${T.lay.map(row).join('')}</div>` })}${TB.note('The figures are the same as on Home. Lines are short because a phone shows about 35 letters in a line.')}</div>
      <div class="stack">${isSup() ? '' : `<div class="f"><label for="ws-who">Show it as</label><select id="ws-who">${people().filter((x) => W().ready(x)).map((x) => `<option value="${x.id}"${x.id === p.id ? ' selected' : ''}>${esc(x.name)} · ${TB.ROLES[x.role]}</option>`).join('')}</select></div>`}${W().bubble(text)}<p class="sm muted" style="text-align:center">${TB.n(text.length)} letters, ${text.split('\n').filter(Boolean).length} lines</p></div></div>`;
  };

  /* ---------- tab 4: log ---------- */
  const logTab = () => {
    const L = log(), c = (k) => L.filter((x) => (k === 'all' ? true : k === 'failed' ? x.st === 'failed' : x.kind === (k === 'plan' ? 'Scheduled' : 'On demand')));
    return TB.card({ title: 'Last 30 messages', sub: 'Newest first', flush: true, right: `<div class="seg">${[['all', 'All'], ['plan', 'Scheduled'], ['dem', 'On demand'], ['failed', 'Failed']].map(([k, t]) => `<button type="button" data-ws-log="${k}" class="${T.log === k ? 'on' : ''}">${t} ${c(k).length}</button>`).join('')}</div>`,
      body: TB.table({ dense: true, cols: [
        { k: 'd', t: 'When', nowrap: true, f: (v, r) => `<b>${v}</b>, ${r.t}` }, { k: 'who', t: 'To', f: (v, r) => TB.emp(v, person(r.pid).phone) }, { k: 'kind', t: 'Kind', f: (v, r) => `${v}${r.plan ? `<span class="sub">${esc(r.plan)}</span>` : ''}` },
        { k: 'st', t: 'Status', f: (v, r) => TB.pill(W().ST[v][0], W().ST[v][1]) + (r.why ? `<span class="sub">${esc(r.why)}</span>` : '') }, { k: 'x', t: '', f: (v, r) => `<button type="button" class="btn sm" data-ws-re="${W().LOG.indexOf(r)}" aria-label="Send again to ${esc(r.who)}, ${r.d} ${r.t}">Send again</button>` },
      ], rows: c(T.log) }) });
  };

  const real = () => TB.card({ title: 'How this will work in the real product', sub: 'Our plan, to be confirmed when we build it', body: `<ul class="ws-real"><li>It needs the WhatsApp Business service, taken through an approved provider, and a phone number used only for this.</li><li>Every person must agree first, and can stop it at any time.</li><li>A message that the business starts must use a template that WhatsApp has approved. So the parts and their order may have to be fixed in a few templates, where only the figures change. A long message may have to go as a PDF.</li><li>Each message has a cost. The provider gives the rate.</li><li>If WhatsApp fails, the portal tries again and then sends an SMS or an e-mail.</li><li>The message holds business figures. Anyone who can open the phone can read them.</li></ul>` });
  const html = () => {
    if (!W().PERM[TB.state.role].plan) return TB.card({ title: 'Not available for this role', body: '<p>The owner has not allowed this role to manage WhatsApp schedules.</p>' });
    if (T.role !== TB.state.role) { T.role = TB.state.role; T.edit = T.edit && fresh(); }
    const P = plans(), on = P.filter((p) => p.on), today = on.filter((p) => W().next(p).startsWith('Today')), L = log(), bad = L.filter((x) => x.st === 'failed').length, PP = people(), tab = ['plan', 'who', 'layout', 'log'].includes(T.tab) ? T.tab : 'plan';
    const kpis = `<div class="grid g4">${TB.kpi({ label: 'Schedules on', value: on.length, unit: `of ${P.length}`, sub: `${today.length} still to go today`, tone: 'ok' })}${TB.kpi({ label: 'People who can get it', value: PP.filter(W().ready).length, unit: `of ${PP.length}`, sub: 'verified and agreed', tone: 'brand' })}${TB.kpi({ label: 'Failed', value: bad, unit: `of last ${L.length}`, sub: 'reason is in the send log', tone: bad ? 'warn' : 'ok' })}${TB.kpi({ label: 'Your requests today', value: (W().me() || {}).used || 0, unit: `of ${W().LIMIT}`, sub: 'on demand', tone: 'brand' })}</div>`;
    return `<div class="stack">${kpis}${TB.tabs([{ k: 'plan', t: 'Schedules', html: planTab() }, { k: 'who', t: 'Recipients and permission', html: whoTab() }, { k: 'layout', t: 'Message layout', html: layTab() }, { k: 'log', t: 'Send log', html: logTab() }], tab)}${real()}</div>`;
  };

  TB.screen({
    id: 'wa-summary', title: 'WhatsApp summary', sub: 'The day in one message on your phone, on a schedule or when you ask',
    actions: () => '<button type="button" class="btn" data-wa-open>WhatsApp me now</button>',
    render({ params }) {
      if (T.hash !== location.hash) { T.hash = location.hash; T.said = ''; if (params.tab) T.tab = params.tab; if (params.new) { T.tab = 'plan'; T.edit = fresh(); } }
      return css + `<div id="ws">${html()}</div>`;
    },
    mount(el) {
      W().sync();
      const box = el.querySelector('#ws'), $ = (q) => box.querySelector(q), draw = () => { box.innerHTML = html(); TB.edges(box); }, plan = (id) => W().PLANS.find((p) => p.id === Number(id)), say = (t) => { T.said = t; draw(); const m = $('.ws-ok'); if (m) m.scrollIntoView({ block: 'nearest' }); };
      /* draw again and put the focus back on the same control */
      const keep = () => { const q = document.activeElement, k = q && q.dataset && Object.entries(q.dataset)[0]; draw(); if (k) { const n = $(`[data-${k[0].replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}="${k[1]}"]`); if (n) n.focus({ preventScroll: true }); } };
      const pv = () => { $('#ws-pv').innerHTML = W().bubble(planText(T.edit), W().time(T.edit.at || '20:00')); };
      const order = () => (T.lay || W().SECS.map((s) => ({ k: s[0] }))).map((x) => x.k);
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset, E = T.edit;
        if (d.tab) T.tab = d.tab;
        else if (d.wsNew != null) { T.edit = fresh(); T.said = ''; draw(); $('[data-wf="name"]').focus(); }
        else if (d.wsEdit) { T.edit = JSON.parse(JSON.stringify(plan(d.wsEdit))); T.said = ''; draw(); $('.ws-form').scrollIntoView({ block: 'start' }); }
        else if (d.wsX != null) { T.edit = null; draw(); }
        else if (d.wsSave != null) {
          const err = !E.name.trim() ? 'Give it a name.' : !E.at ? 'Pick a time.' : E.every !== 'month' && !E.days.length ? 'Pick at least one day.' : !E.to.length ? 'Pick at least one person.' : !E.secs.length ? 'Tick at least one part.' : '';
          if (err) { $('.ws-go .err').textContent = err; return; }
          if (E.id) W().PLANS[W().PLANS.findIndex((p) => p.id === E.id)] = E; else { E.id = Math.max(...W().PLANS.map((p) => p.id)) + 1; W().PLANS.push(E); }
          T.edit = null; say(`"${E.name}" is saved. ${E.on ? `Next message: ${W().next(E)}.` : 'It is switched off.'} Mock: it is gone after a reload.`);
        } else if (d.wsNow) { const p = plan(d.wsNow); p.to.forEach((id) => W().send(person(id), p.name)); say(`"${p.name}" sent now to ${names(p.to)}. Mock: nothing leaves this Mac.`); }
        else if (d.wsOtp) { T.otp = d.wsOtp; draw(); $('[data-ws-code]').focus(); }
        else if (d.wsCheck) { const i = $('[data-ws-code]'); if (!/^\d{6}$/.test(i.value.trim())) { i.setAttribute('aria-invalid', 'true'); i.focus(); return; } person(d.wsCheck).ok = true; T.otp = ''; draw(); }
        else if (d.wsAsk) { person(d.wsAsk).opt = true; draw(); }
        else if (d.wsLen) { T.len = d.wsLen; draw(); }
        else if (d.wsMv) { const [i, k] = d.wsMv.split('|').map(Number); T.lay.splice(i + k, 0, T.lay.splice(i, 1)[0]); draw(); const n = $(`[data-ws-mv="${i + k}|${k}"]`); if (n && !n.disabled) n.focus(); }
        else if (d.wsLog) { T.log = d.wsLog; draw(); }
        else if (d.wsRe) { const r = W().LOG[Number(d.wsRe)]; W().send(person(r.pid), r.plan, r.kind); draw(); }
      });
      box.addEventListener('change', (e) => {
        const t = e.target, d = t.dataset, E = T.edit;
        if (d.wsOn) { plan(d.wsOn).on = t.checked; keep(); }
        else if (d.wsDem) { person(d.wsDem).demand = t.checked; W().sync(); keep(); }
        else if (d.wsLay) { T.lay.find((x) => x.k === d.wsLay).on = t.checked; keep(); }
        else if (t.id === 'ws-who') { T.who = t.value; draw(); $('#ws-who').focus(); }
        else if (!E) return;
        else if (d.wf) { E[d.wf] = t.value; if (d.wf === 'every') { E.days = t.value === 'week' ? [6] : [1, 2, 3, 4, 5, 6]; E.about = { day: 'today', week: 'week', month: 'month' }[t.value]; } if (/every|lang/.test(d.wf)) keep(); else pv(); }
        else if (d.wsDay) { const k = Number(d.wsDay); E.days = E.every === 'week' ? [k] : t.checked ? E.days.concat(k).sort() : E.days.filter((x) => x !== k); }
        else if (d.wsTo) { E.to = t.checked ? E.to.concat(d.wsTo) : E.to.filter((x) => x !== d.wsTo); keep(); }
        else if (d.waSec) { E.secs = order().filter((k) => (k === d.waSec ? t.checked : E.secs.includes(k))); pv(); }
      });
      box.addEventListener('input', (e) => { if (e.target.dataset.wf === 'name') T.edit.name = e.target.value; });
    },
  });
  document.addEventListener('tb:wa', () => { if (/^#\/wa-summary/.test(location.hash) && TB.render) TB.render(); });
})();
