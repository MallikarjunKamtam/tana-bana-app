/* Advances and deductions: interest free advances to employees and the monthly deduction.
   Data, sums and shared parts: assets/advances.js. Company and unit come from the top bar.
   Links: ?tab=over|ask|list|run|kharchi|left|phone|sup|rules|log, ?adv=AD-AUG26-01, ?new=1, ?print=slip:AD-AUG26-01 or state:AD-AUG26-01. */
TB.screen({
  id: 'advances',
  title: 'Advances and deductions',
  sub: 'Money given to employees in advance, without interest, and taken back in chunks from their wages.',
  actions: ({ params }) => (params.print || params.new || !TB.adv.money() ? '' : TB.btn('New advance request', 'primary', '#/advances?new=1')),
  render({ params }) {
    const A = TB.adv;
    if (TB.state.role === 'emp') return `<div class="ad-phs"><div class="ad-ph">${A.phone('E-104')}</div></div>`;
    if (params.print) {
      const [k, id] = params.print.split(':'), a = A.get(id), ok = a && A.money() && A.inScope(A.emp(a.emp), {});
      return `<div class="stack"><div class="row ad-pbar">${TB.btn('Back', '', '#/advances' + (ok && A.given(a) ? '?adv=' + a.id : '?tab=ask'))}<button type="button" class="btn primary" onclick="window.print()">Print</button><span class="sm muted">It prints on white in both themes.</span></div>${ok ? (k === 'state' ? A.statement(a) : A.slip(a)) : '<div class="card"><div class="empty">This paper is not open to you.</div></div>'}</div>`;
    }
    return '<div id="ad-root"></div>';
  },
  mount(el, { params }) {
    const A = TB.adv, page = el.firstElementChild && el.querySelector('#ad-root, .ad-phs'), root = el.querySelector('#ad-root'), esc = TB.esc, inr = (x) => TB.inr(Math.round(x)), n0 = (x) => (x ? inr(x) : '<span class="muted">-</span>');
    /* phone previews: picks and the sent message */
    if (page) page.addEventListener('click', (ev) => {
      const p = ev.target.closest('[data-ad-pick]'); if (p) { [...p.parentElement.children].forEach((x) => x.setAttribute('aria-pressed', x === p)); return; }
      const s = ev.target.closest('[data-ad-sent]'); if (s) { s.textContent = 'Request sent'; s.disabled = true; }
    });
    if (!root) return;
    const owner = () => TB.state.role === 'super', sum = (a, f) => a.reduce((s, x) => s + f(x), 0), who = (name, sub) => TB.emp(name, sub), adLink = (a) => `<a href="#/advances?adv=${a.id}" class="mono b">${a.id}</a>`;
    const F = { co: typeof TB.co === 'function' ? TB.co() : 'all', unit: TB.state.unit || 'all' };
    /* a new company or unit in the top bar draws the screen again: keep the open tab */
    let tab = A.ui && A.ui.hash === location.hash ? A.ui.tab : params.tab || 'over', said = '', show = 'open';
    const REASONS = ['Medical', 'School fees', 'Festival', 'Marriage', 'House repair', 'Other'], MODES = ['Cash', 'Bank', 'UPI'];

    /* ---------- overview ---------- */
    const over = () => {
      const t = A.totals(F), m = A.byMonth(F), l = A.list(F), out = l.filter((a) => A.bal(a) > 0).sort((a, b) => A.bal(b) - A.bal(a)), done = A.S.confirmed;
      const al = []; const add = (c, t1, d, href, b) => al.push({ c, h: `<div class="li ${c}"><i class="bar"></i><div><div class="t">${t1}</div><div class="d">${d}</div></div><div class="a">${TB.btn(b, 'sm', href)}</div></div>` });
      l.forEach((a) => {
        const e = A.emp(a.emp), b = A.bal(a), go = '#/advances?adv=' + a.id;
        if (a.st === 'left' && b > 0) add('bad', `${e.name} left with ${inr(b)} to pay`, `Last day ${e.left}`, '#/advances?tab=left', 'Settle');
        if (a.st === 'asked' && A.checks(a).over) add('bad', `${e.name} asks for more than the rules allow`, `${inr(a.amt)} asked, limit ${inr(A.checks(a).lim)}`, '#/advances?tab=ask', 'See');
        if (a.st === 'given' && b > 0 && e.abs) add('bad', `${e.name}: ${e.absT.charAt(0).toLowerCase() + e.absT.slice(1)}`, `${e.abs} days away, ${inr(b)} to pay`, go, 'Open');
        if (A.behind(a) > 0 && !e.abs) add('warn', `${e.name} is ${inr(A.behind(a))} behind plan`, `Now ends in ${A.mon(A.ends(a), 1)}`, go, 'Open');
        if (a.st === 'given' && b > 0 && A.ends(a) === 5) add('ok', `${e.name} finishes this month`, `Last ${inr(b)} from December wages`, go, 'Open');
        if (a.st === 'given' && !a.sign) add('warn', `${e.name} has not signed the slip`, `${inr(a.amt)} paid on ${a.d}`, go, 'Open');
      });
      const rank = { bad: 0, warn: 1, ok: 2 }; al.sort((a, b) => rank[a.c] - rank[b.c]);
      const age = [['This month', 5, 5], ['1 to 2 months', 3, 4], ['3 to 4 months', 1, 2], ['5 months or more', 0, 0]].map(([n, a, b]) => ({ t: n, v: sum(out.filter((x) => x.g >= a && x.g <= b), A.bal) }));
      const by = (f, c) => { const m = {}; out.forEach((a) => { const k = f(A.emp(a.emp)); m[k] = (m[k] || 0) + A.bal(a); }); return Object.keys(m).sort().map((k) => ({ t: esc(k), v: m[k], c })); };
      const none = '<p class="muted">No open advance.</p>';
      return `<div class="stack"><div class="grid ad-k">
        ${TB.kpi({ label: 'Money out with employees', value: inr(t.out), sub: `${t.people} people`, tone: 'brand' })}
        ${TB.kpi({ label: 'Due this month', value: inr(t.due), sub: t.due > t.can ? `${inr(t.can)} can be taken. The rest have low wages` : 'All of it can be taken', tone: 'brand' })}
        ${TB.kpi({ label: 'Recovered this month', value: inr(t.recovered), sub: done ? 'Run confirmed' : 'December run is not confirmed yet', tone: done ? 'ok' : '' })}
        ${TB.kpi({ label: 'Behind plan', value: inr(t.behind), sub: `${t.behindN} ${t.behindN === 1 ? 'person' : 'people'}`, tone: t.behind ? 'bad' : 'ok' })}
        ${TB.kpi({ label: 'Kharchi this month', value: inr(t.kharchi), sub: 'Settled in December pay', tone: '' })}</div>
        <div class="grid s32">${TB.card({ title: 'Given and taken back', sub: `${inr(t.givenAll)} given since July, ${inr(t.paidAll)} back`, body: t.givenAll ? TB.bar({ labels: m.labels, h: 230, label: 'Advances given and taken back by month', series: [{ name: 'Given ₹', data: m.given, color: '#e9ac1c' }, { name: 'Taken back ₹', data: m.back, color: '#2c3fa8' }] }) + TB.legend([{ c: '#e9ac1c', t: 'Given' }, { c: '#2c3fa8', t: 'Taken back' }]) + (done ? '' : '<p class="sm muted" style="margin-top:6px">* December deductions are added when the run is confirmed.</p>') : none })}
        ${TB.card({ title: 'Needs attention', flush: true, body: al.length ? `<div class="list">${al.map((x) => x.h).join('')}</div>` : '<div class="empty">Nothing to look at.</div>' })}</div>
        <div class="grid g3 ad-hb">${TB.card({ title: 'Largest balances', body: out.length ? TB.hbars(out.slice(0, 7).map((a) => ({ t: `<a href="#/advances?adv=${a.id}">${esc(a.emp)}</a>`, v: A.bal(a) })), { fmt: inr }) : none })}
        ${TB.card({ title: 'How long ago it was given', body: t.out ? TB.hbars(age, { fmt: inr, color: '#1f97a6' }) : none })}
        ${TB.card({ title: 'By company and unit', body: t.out ? TB.hbars(by((e) => e.coName, '#2c3fa8'), { fmt: inr }) + '<div style="height:12px"></div>' + TB.hbars(by((e) => e.unit, '#5a657f'), { fmt: inr }) : none })}</div></div>`;
    };

    /* ---------- requests ---------- */
    const checkList = (c) => `<ul class="ad-chk">${c.c.map((x) => `<li class="${x.ok ? '' : 'no'}"><i aria-hidden="true">${x.ok ? '✓' : '!'}</i><span>${x.t}<small>${x.d}</small></span></li>`).join('')}</ul>`;
    const asks = () => {
      const l = A.list(F).filter((a) => ['asked', 'approved', 'rejected'].includes(a.st));
      return `<div class="stack">${l.map((a) => {
        const c = A.checks(a), e = c.e, need = c.owner ? 'The owner must approve this.' : `An admin can approve this, up to ${inr(A.R.admin)}.`;
        const acts = a.st === 'asked' ? `<button type="button" class="btn" data-do="reject" data-id="${a.id}">Do not approve</button>${c.owner && !owner() ? `<button type="button" class="btn primary" data-do="owner" data-id="${a.id}">Ask the owner</button>` : `<button type="button" class="btn primary" data-do="approve" data-id="${a.id}">Approve</button>`}` : a.st === 'approved' ? `${TB.btn('See the slip', '', '#/advances?print=slip:' + a.id)}<button type="button" class="btn primary" data-do="pay" data-id="${a.id}">Mark as paid</button>` : '';
        const end = c.rows.length ? c.rows[c.rows.length - 1].i : null;
        return TB.card({ title: `${e.name} asks for ${inr(a.amt)}`, sub: `${a.id} · asked on ${a.asked} from ${a.from}`, right: A.pill(a), body: `<div class="ad-rq"><div>${TB.dl([['Work', `${esc(e.job)}, ${esc(e.unit)}, ${esc(e.coName)}`], ['Reason', `${esc(a.why)} <span class="muted sm">(private)</span>`], ['Needed by', esc(a.need)], ['Pay by', esc(a.mode)], ['Pay back', esc(A.planText(a))], ['Months', end == null ? '-' : `${A.mon(c.rows[0].i, 1)} to ${A.mon(end, 1)}`], ['Interest', 'None'], ['Supervisor', a.rec ? `${esc(a.rec)} recommends it` : 'Not asked yet']])}</div><div>${checkList(c)}</div></div><p class="ad-who">${a.st === 'asked' ? need : a.st === 'approved' ? `Approved by ${esc(a.by)}. The slip is signed when the money is paid.` : `Not approved: ${esc(a.no || '')}`}</p>${acts ? `<div class="ad-act" style="margin-top:12px">${acts}</div>` : ''}` });
      }).join('') || '<div class="card"><div class="empty">No request is waiting.</div></div>'}</div>`;
    };

    /* ---------- new request ---------- */
    const months12 = Array.from({ length: 12 }, (_, i) => i + 6), KINDS = ['Equal monthly instalments', 'Fixed amount each month', 'Percent of each month\'s wage', 'Own chunks, month by month'];
    let skip = [], draft = null;
    const newForm = () => { const ns = A.emps().filter((e) => !e.left && A.inScope(e, F)).map((e) => e.name), first = ns.includes('Rekha Bhosale') ? 'Rekha Bhosale' : ns[0]; return !first ? '<div class="card"><div class="empty">No employee in this company or unit.</div></div>' : `<div class="stack"><div>${TB.btn('Back to requests', 'sm', '#/advances?tab=ask')}</div><div class="grid s32"><div class="card"><div class="card-h"><div><h3>New advance request</h3></div></div><div class="card-b"><div class="form c2">
      ${TB.field({ l: 'Employee', id: 'ad-emp', type: 'select', v: first, opts: ns.filter((n) => n !== first), req: true })}
      ${TB.field({ l: 'Amount', id: 'ad-amt', v: '15,000', unit: '₹', req: true })}
      ${TB.field({ l: 'Reason', id: 'ad-why', type: 'select', v: REASONS[0], opts: REASONS.slice(1), hint: 'Seen by the owner and admin only' })}
      ${TB.field({ l: 'Private note', id: 'ad-note', v: '' })}
      ${TB.field({ l: 'Date needed', id: 'ad-need', v: '31 Dec 2026' })}
      ${TB.field({ l: 'Pay by', id: 'ad-mode', type: 'select', v: MODES[0], opts: MODES.slice(1) })}
      <div class="form-sec">How it is paid back, without interest</div>
      ${TB.field({ l: 'Plan', id: 'ad-kind', type: 'select', v: KINDS[0], opts: KINDS.slice(1) })}
      <div class="f"><label for="ad-pv" id="ad-pl"></label><input id="ad-pv" type="text" value="10"><span class="hint" id="ad-ph"></span></div>
      ${TB.field({ l: 'First month', id: 'ad-start', type: 'select', v: A.mon(6, 1), opts: [7, 8, 9].map((i) => A.mon(i, 1)) })}
      ${TB.field({ l: 'Wage in a low month', id: 'ad-low', v: '', unit: '₹', hint: 'For the low month check' })}
      <div class="f span4"><label id="ad-sl">Months to skip</label><div class="ad-ms" role="group" aria-labelledby="ad-sl">${months12.map((i) => `<button type="button" data-skip="${i}" aria-pressed="${skip.includes(i)}">${A.mon(i)}</button>`).join('')}</div><span class="hint">Festival months or months with little work</span></div>
      </div><p class="badc b" id="ad-bad" role="alert" style="margin-top:10px"></p><div class="ad-act" style="margin-top:6px"><button type="button" class="btn primary" data-do="send">Send for approval</button></div></div></div>
      <div class="stack">${TB.card({ title: 'Checks', body: '<div id="ad-chk"></div>' })}${TB.card({ title: 'If the first two months are low', body: '<div id="ad-lowc"></div>' })}</div></div>${TB.card({ title: 'Pay back plan', sub: '<span id="ad-ps"></span>', flush: true, body: '<div id="ad-sch"></div>' })}</div>`; };
    const readForm = () => {
      const k = KINDS.indexOf(A.val(root, 'kind')), raw = root.querySelector('#ad-pv').value, start = [6, 7, 8, 9].find((i) => A.mon(i, 1) === A.val(root, 'start')), v = A.num(raw);
      const plan = [{ k: 'equal', n: Math.max(1, Math.round(v) || 1) }, { k: 'fixed', per: v }, { k: 'pct', pct: v }, { k: 'own', own: raw.replace(/₹/g, '').split(/[;\s]+|,(?!\d{3}\b)/).map(A.num).filter(Boolean) }][k];
      return { emp: A.val(root, 'emp'), amt: A.num(A.val(root, 'amt')), why: A.val(root, 'why'), priv: A.val(root, 'note'), need: A.val(root, 'need'), mode: A.val(root, 'mode'), st: 'asked', plan: Object.assign(plan, { start, skip: skip.slice().sort((a, b) => a - b) }), ded: {}, sign: '', bad: !v && k !== 3 };
    };
    const live = () => {
      if (!root.querySelector('#ad-sch')) return;
      const a = (draft = readForm()), e = A.emp(a.emp), c = A.checks(a), low = root.querySelector('[id^="f-ad-low-"]');
      if (low.dataset.emp !== a.emp) { low.dataset.emp = a.emp; low.value = TB.n(Math.round((e.avg * 0.8) / 100) * 100); }
      const lw = A.num(low.value), k = KINDS.indexOf(A.val(root, 'kind'));
      root.querySelector('#ad-pl').textContent = ['Number of months', 'Amount each month, ₹', 'Percent of the wage', 'Amount for each month, ₹'][k];
      root.querySelector('#ad-ph').textContent = k === 3 ? 'Leave a space between amounts. The last one repeats.' : '';
      const first = c.rows.filter((r) => !r.skip).slice(0, 2).map((r) => r.i), l2 = A.walk(a, a.amt, a.plan.start, (i) => (first.includes(i) ? lw : e.avg), true), end = (x) => (x.length ? x[x.length - 1] : null), e1 = end(c.rows), e2 = end(l2), ok1 = e1 && e1.bal <= 0, ok2 = e2 && e2.bal <= 0;
      root.querySelector('#ad-chk').innerHTML = checkList(c) + `<p class="ad-who">${c.owner ? 'The owner must approve this.' : `An admin can approve this, up to ${inr(A.R.admin)}.`}</p>`;
      const lr = l2.find((r) => r.i === first[0]), more = ok1 && ok2 ? e2.i - e1.i : 0;
      root.querySelector('#ad-lowc').innerHTML = lr ? `<div class="ad-sum"><span>Wage in a low month</span><b>${inr(lw)}</b><span>Planned deduction</span><b>${inr(lr.want)}</b><span>What is taken</span><b>${inr(lr.amt)}</b><span>Pay left</span><b>${inr(lw - lr.amt)}</b><span class="t">Plan then ends</span><b class="t">${ok2 ? A.mon(e2.i, 1) : 'Never'}</b></div><p class="sm muted" style="margin-top:8px">${lr.amt < lr.want ? `Less is taken, and the plan runs ${more ? `${more} ${more === 1 ? 'month' : 'months'} longer` : 'to the same month'}.` : 'The low month does not change the plan.'}</p>` : '<p class="muted">Fill the plan first.</p>';
      root.querySelector('#ad-ps').textContent = ok1 ? `${inr(a.amt)} given, ${inr(sum(c.rows, (r) => r.amt))} paid back. Interest: none.` : 'This plan does not finish. Set a higher amount.';
      root.querySelector('#ad-sch').innerHTML = ok1 ? TB.table({ dense: true, cols: [{ k: 'm', t: 'Month' }, { k: 'd', t: 'Taken from wage', num: true }, { k: 'h', t: 'Average pay left', num: true }, { k: 'b', t: 'Balance', num: true }], rows: c.rows.map((r) => ({ m: A.mon(r.i, 1), d: r.skip ? '<span class="muted">Skipped</span>' : inr(r.amt) + (r.low ? '<span class="sub">Less than planned, to keep the minimum</span>' : ''), h: inr(e.avg - r.amt), b: inr(r.bal) })), foot: { m: 'Total', d: inr(sum(c.rows, (r) => r.amt)) } }) : '<div class="empty">No plan to show.</div>';
      root.querySelector('#ad-bad').textContent = '';
    };

    /* ---------- register and one advance ---------- */
    const reg = () => {
      const all = A.list(F).filter(A.given), open = (a) => A.bal(a) > 0, l = all.filter((a) => (show === 'open' ? open(a) : show === 'done' ? !open(a) : true)).sort((a, b) => A.bal(b) - A.bal(a));
      return TB.card({ title: 'Advances', flush: true, body: `<div class="toolbar"><div class="seg">${[['open', 'Open'], ['done', 'Closed'], ['all', 'All']].map(([k, t]) => `<button type="button" data-show="${k}" class="${show === k ? 'on' : ''}">${t} ${k === 'all' ? all.length : all.filter((a) => (k === 'open') === open(a)).length}</button>`).join('')}</div></div>${TB.table({ cols: [
        { k: 'emp', t: 'Employee', nowrap: true, f: (v) => { const e = A.emp(v); return who(v, `${e.job}, ${e.unit}`); } }, { k: 'id', t: 'Advance', nowrap: true, f: (v, a) => adLink(a) + `<span class="sub">${a.d}</span>` },
        { k: 'amt', t: 'Given', num: true, f: inr }, { k: 'p', t: 'Paid back', num: true, f: (v, a) => inr(A.paid(a)) }, { k: 'b', t: 'Balance', num: true, f: (v, a) => `<b>${inr(A.bal(a))}</b>` },
        { k: 'n', t: 'Next', num: true, f: (v, a) => { const x = A.ahead(a).find((r) => r.amt); return x ? inr(x.amt) + `<span class="sub">${A.mon(x.i, 1)}</span>` : '<span class="muted">-</span>'; } }, { k: 'e', t: 'Ends', nowrap: true, f: (v, a) => { const x = A.ends(a); return x == null ? '<span class="muted">-</span>' : A.mon(x, 1); } }, { k: 's', t: 'State', nowrap: true, f: (v, a) => A.pill(a) + (A.behind(a) ? `<span class="sub">${inr(A.behind(a))} behind</span>` : '') },
      ], rows: l, foot: { emp: `${l.length} advances`, amt: inr(sum(l, (a) => a.amt)), p: inr(sum(l, A.paid)), b: inr(sum(l, A.bal)) } })}` });
    };
    const one = (a) => {
      const e = A.emp(a.emp), b = A.bal(a), led = A.ledger(a), next = A.ahead(a), id = A.ideal(a), end0 = id[id.length - 1].i, end1 = A.ends(a), can = a.st === 'given' && b > 0;
      const rows = led.map((r) => `<tr><td class="nowrap">${r.d}</td><td><b>${esc(r.t)}</b>${r.note ? `<span class="sub">${esc(r.note)}</span>` : ''}</td><td class="num">${r.plan != null ? inr(r.plan) : ''}</td><td class="num">${r.inn ? '' : inr(r.out)}</td><td class="num"><b>${inr(r.bal)}</b></td></tr>`).join('')
        + next.map((r) => `<tr class="ad-next"><td class="nowrap">${A.mon(r.i, 1)}</td><td>${r.skip ? 'Skipped' : r.low ? 'To come, less than planned' : 'To come'}</td><td class="num">${inr(r.want)}</td><td class="num">${inr(r.amt)}</td><td class="num">${inr(r.bal)}</td></tr>`).join('');
      const table = TB.card({ title: 'Ledger and plan', sub: next.length ? 'Grey lines are still to come' : '', flush: true, body: `<div class="scroll-x"><table class="tbl dense"><thead><tr><th>Date</th><th>Entry</th><th class="num">Planned</th><th class="num">Paid back</th><th class="num">Balance</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="3">${next.length ? 'Total when finished' : 'Total'}</td><td class="num">${inr(A.paid(a) + (a.wo || 0) + sum(next, (r) => r.amt))}</td><td class="num">${inr(next.length ? next[next.length - 1].bal : b)}</td></tr></tfoot></table></div>` });
      const lg = A.LOG.filter((x) => x[2] === a.id);
      return `<div class="stack"><div>${TB.btn('All advances', 'sm', '#/advances?tab=list')}</div>${TB.card({ title: e.name, sub: `${a.id} · ${esc(e.job)}, ${esc(e.unit)}, ${esc(e.coName)}`, right: A.pill(a), body: `<div class="ad-4"><div><span>Given</span><b>${inr(a.amt)}</b></div><div><span>Paid back</span><b>${inr(A.paid(a))}</b></div><div><span>Balance</span><b>${inr(b)}</b></div><div><span>Interest</span><b>None</b></div></div>${TB.meter((A.paid(a) / a.amt) * 100, { tone: A.behind(a) ? 'warn' : 'ok' })}
        <div class="ad-act" style="margin-top:14px">${can ? `<button type="button" class="btn" data-do="cash" data-id="${a.id}">Record cash paid back</button><button type="button" class="btn" data-do="plan" data-id="${a.id}">Change the plan</button><button type="button" class="btn" data-do="pause" data-id="${a.id}">Pause</button>` : a.st === 'left' && b > 0 ? TB.btn('Settle', 'primary', '#/advances?tab=left') : ''}${TB.btn('Slip', '', '#/advances?print=slip:' + a.id)}${TB.btn('Statement', '', '#/advances?print=state:' + a.id)}</div>` })}
        <div class="grid s21">${table}<div class="stack">${TB.card({ title: 'Plan', body: TB.dl([['Pay back', esc(A.planText(a))], ['First plan ends', A.mon(end0, 1)], ['Now ends', end1 == null ? '-' : A.mon(end1, 1)], ['Behind', A.behind(a) ? `<span class="badc">${inr(A.behind(a))}</span>` : 'No'], ['Average wage', inr(e.avg)], ['Reason', `${esc(a.why)} <span class="muted sm">(private)</span>`]].concat(a.guar ? [['Guarantor', esc(a.guar)]] : [])) })}
        ${TB.card({ title: 'Receipt', body: TB.dl([['Paid by', `${esc(a.mode)}, ${a.d}`], ['Approved by', esc(a.by)], ['Slip', a.sign ? TB.pill(a.sign, 'ok') : TB.pill('Not signed yet', 'warn')]]) + (a.sign ? '' : `<div class="ad-act" style="margin-top:12px"><button type="button" class="btn sm" data-do="sign" data-id="${a.id}">Mark as signed</button></div>`) })}
        ${lg.length ? TB.card({ title: 'Changes', flush: true, body: `<div class="list">${lg.map((x) => `<div class="li"><div><div class="t">${esc(x[3])}</div><div class="d">${x[0]}, ${esc(x[1])}${x[4] ? '. ' + esc(x[4]) : ''}</div></div></div>`).join('')}</div>` }) : ''}</div></div></div>`;
    };

    /* ---------- December run ---------- */
    const run = () => {
      const rows = A.runRows(F), done = A.S.confirmed, T = (k) => sum(rows, (r) => r[k]), whole = rows.length === A.runRows().length, lost = A.cuts().filter((c) => !A.emp(c.name) && !A.emp(c.emp));
      const why = (r) => [r.why, r.drop > 0 ? `${inr(r.drop)} of the defect deduction is dropped` : ''].filter(Boolean).join('. ');
      return `<div class="stack">${TB.card({ title: 'December deductions', sub: 'Piece wages are up to 26 December. They become final on the 31st.', right: done ? TB.pill('Confirmed', 'ok') + (owner() ? '<button type="button" class="btn sm" data-do="reopen">Open again</button>' : '') : `${TB.pill('Draft', 'warn')}<button type="button" class="btn primary" data-do="confirm"${whole ? '' : ' disabled title="Pick all companies and all units first"'}>Confirm run</button>`, flush: true, body: TB.table({ dense: true, cols: [
        { k: 'name', t: 'Employee', nowrap: true, f: (v, r) => who(v, `${r.e.job}, ${r.e.unit}`) }, { k: 'wage', t: 'Wage', num: true, f: (v, r) => inr(v) + (r.e.abs ? `<span class="sub">${r.e.abs} days away</span>` : '') },
        { k: 'def', t: 'Defect deduction', num: true, f: (v, r) => (r.cut.amt ? `<span title="${esc(r.cut.why)}">${inr(v)}<span class="sub">${r.cut.pcs} pcs</span></span>` : n0(0)) }, { k: 'want', t: 'Planned', num: true, f: n0 },
        { k: 'take', t: 'Advance deduction', num: true, f: (v, r) => (r.a && r.a.plan.start <= 5 ? `<b>${inr(v)}</b>` : n0(0)) }, { k: 'kh', t: 'Kharchi', num: true, f: n0 }, { k: 'oth', t: 'Other', num: true, f: (v, r) => n0(v) + (v ? `<span class="sub">${A.OTHER[r.name][1]}</span>` : '') }, { k: 'net', t: 'Net pay', num: true, f: (v) => `<b>${inr(v)}</b>` }, { k: 'left', t: 'Balance', num: true, f: (v, r) => (r.a ? inr(v) : n0(0)) },
        { k: 'why', t: 'Note', f: (v, r) => `<span class="sm">${esc(why(r))}</span>` }, { k: 'c', t: '', f: (v, r) => (!done && r.a && r.a.plan.start <= 5 ? `<button type="button" class="btn sm" data-do="change" data-id="${esc(r.name)}" aria-label="Change for ${esc(r.name)}">Change</button>` : '') },
      ], rows, foot: { name: `${rows.length} people`, wage: inr(T('wage')), def: inr(T('def')), want: inr(T('want')), take: inr(T('take')), kh: inr(T('kh')), oth: inr(T('oth')), net: inr(T('net')), left: inr(T('left')) } }) })}
        <p class="sm muted">Only people with a deduction are listed. Nothing is taken for an advance or a defect if pay would fall below ${inr(A.R.floor)}, or if all deductions would cross ${A.R.cap}% of the wage. If there is not enough room for both, less is taken for the advance first. A defect amount that does not fit is dropped, not carried on.</p>${lost.length ? `<p class="sm warnc">No wage found for ${esc(lost.map((c) => c.name || c.emp).join(', '))}, so the defect deduction is not in this list.</p>` : ''}</div>`;
    };

    /* ---------- kharchi ---------- */
    const kh = () => {
      const l = A.KHARCHI.filter((k) => A.inScope(A.emp(k.emp), F));
      return `<div class="stack">${TB.card({ title: 'Kharchi in December', sub: 'Small money against this month\'s wage. It is settled in the same month and never joins the advance.', right: A.S.confirmed ? TB.pill('Settled in December pay', 'ok') : '<button type="button" class="btn primary" data-do="kharchi">Give kharchi</button>', flush: true, body: TB.table({ cols: [{ k: 'd', t: 'Date', nowrap: true }, { k: 'emp', t: 'Employee', nowrap: true, f: (v) => who(v, A.emp(v).job) }, { k: 'amt', t: 'Amount', num: true, f: (v) => `<b>${inr(v)}</b>` }, { k: 't', t: 'Month total', num: true, f: (v, k) => inr(A.kh(k.emp)) }, { k: 'mode', t: 'Paid by' }, { k: 'by', t: 'Given by', nowrap: true }], rows: l, foot: { d: 'Total', amt: inr(sum(l, (k) => k.amt)) } }) })}<p class="sm muted">Limit: ${inr(A.R.kWeek)} at a time for one person, and ${A.R.kPct}% of the wage earned so far in the month.</p></div>`;
    };

    /* ---------- leaving ---------- */
    const left = () => {
      const l = A.list(F).filter((a) => A.emp(a.emp).left); if (!l.length) return '<div class="card"><div class="empty">Nobody left with a balance.</div></div>';
      return l.map((a) => {
        const e = A.emp(a.emp), done = A.bal(a) <= 0, head = { title: `${e.name} left on ${e.left}`, sub: `${adLink(a)} · ${esc(e.job)}, ${esc(e.unit)}, ${esc(e.coName)}` };
        if (done) return TB.card(Object.assign(head, { right: TB.pill(a.wo ? 'Closed, part written off' : 'Settled', 'ok'), body: `<p>The advance of ${inr(a.amt)} is closed.</p><p class="muted">${esc(a.end || '')}</p><div class="ad-act">${TB.btn('Statement', '', '#/advances?print=state:' + a.id)}</div>` }));
        return `<div class="grid s32">${TB.card(Object.assign(head, { right: TB.pill('To settle', 'bad'), body: `<div class="form c2">${TB.field({ l: 'Final wages, 11 days', id: 'ad-fw', v: TB.n(e.w[5]), unit: '₹' })}${TB.field({ l: 'Leave and bonus due', id: 'ad-du', v: '1,500', unit: '₹' })}</div><div class="ad-sum" id="ad-set" style="margin-top:16px"></div>` }))}
          ${TB.card({ title: 'Who pays the shortfall', body: `<div class="ad-pick"><label><input type="radio" name="ad-sf" value="g" checked><span>${esc(a.guar)}, his guarantor<small>Taken only after he agrees and signs</small></span></label><label><input type="radio" name="ad-sf" value="c"><span>${esc(e.name)} pays in cash<small>Settle when the money comes</small></span></label><label><input type="radio" name="ad-sf" value="w"${owner() ? '' : ' disabled'}><span>Write it off<small>${owner() ? 'Needs a reason. It is kept in the log' : 'Only the owner can do this'}</small></span></label></div><div style="margin-top:12px">${TB.field({ l: 'Note', id: 'ad-sn', v: '' })}</div><p class="badc b" id="ad-se" role="alert" style="margin:8px 0"></p><div class="ad-act"><button type="button" class="btn primary" data-do="settle" data-id="${a.id}">Settle and close</button></div>` })}</div>`;
      }).join('');
    };
    const settleLive = () => { const box = root.querySelector('#ad-set'); if (!box) return null; const a = A.list(F).find((x) => A.emp(x.emp).left), b = A.bal(a), have = A.num(A.val(root, 'fw')) + A.num(A.val(root, 'du')), take = Math.min(b, have), sf = b - take; box.innerHTML = `<span>Advance balance</span><b>${inr(b)}</b><span>Final wages and dues</span><b>${inr(have)}</b><span>Taken for the advance</span><b>${inr(take)}</b><span>Paid to him</span><b>${inr(have - take)}</b><span class="t">Shortfall</span><b class="t ${sf ? 'badc' : 'good'}">${inr(sf)}</b>`; return { take, sf }; };

    /* ---------- phone, supervisor, rules, log ---------- */
    const TEAM = ['Balu Shinde', 'Shankar Mhetre', 'Ravi Sutar']; /* people of supervisor Anil Dasari */
    const supView = () => {
      const mine = A.LIST.filter((a) => TEAM.includes(a.emp));
      return `<div style="max-width:720px">${TB.card({ title: 'Anil Dasari, supervisor', sub: 'He sees the state only. No amounts and no reasons.', body: `<div class="form c2">${TB.field({ l: 'Worker', type: 'select', v: 'Shankar Mhetre', opts: ['Balu Shinde'] })}${TB.field({ l: 'Date needed', v: '5 Jan 2027' })}${TB.field({ l: 'I recommend this', type: 'check', v: true, text: 'Yes' })}${TB.field({ l: 'About his work', v: '' })}</div><p class="sm muted" style="margin:8px 0 12px">The worker gives the amount and the reason to the office, or enters them on his phone.</p><div class="ad-act"><button type="button" class="btn primary" data-ad-sent>Send request</button></div><div class="list" style="margin:14px -16px -14px;border-top:1px solid var(--line-2)">${mine.map((a) => { const s = a.st === 'asked' ? ['Waiting for approval', 'warn'] : a.st === 'approved' ? ['Approved', 'info'] : a.st === 'rejected' ? ['Not approved', ''] : A.bal(a) <= 0 ? ['Closed', ''] : a.st === 'left' ? ['Left, office is settling', ''] : ['Paid out', 'ok']; return `<div class="li"><div>${who(a.emp, A.emp(a.emp).job)}</div><div class="a">${TB.pill(s[0], s[1])}</div></div>`; }).join('')}</div>` })}</div>`;
    };
    const phoneTab = () => `<div class="ad-phs"><div class="ad-ph">${A.phone('E-104')}</div><div class="ad-ph">${A.phone('E-104', { view: 'ask' })}</div><div class="ad-ph">${A.phone('E-206')}</div></div>`;
    const RL = [['months', 'Limit per person', 'months of average wage'], ['service', 'Must have worked for', 'months'], ['admin', 'Admin approves up to', '₹'], ['floor', 'Minimum take-home each month', '₹'], ['cap', 'All deductions, at most', '% of the wage'], ['kWeek', 'Kharchi at one time, up to', '₹'], ['kPct', 'Kharchi in a month, up to', '% of wage so far']];
    const canRule = () => ['super', 'admin'].includes(TB.state.role); /* owner's decision: settings are edited by an admin or the super admin */
    const rules = () => `<div class="stack">${TB.card({ title: 'Rules for advances', sub: 'An admin or the owner can change these', body: `<div class="form c3">${RL.map(([k, l, u]) => TB.field({ l, id: 'ad-r' + k, v: TB.n(A.R[k]), unit: u, auto: !canRule() })).join('')}${canRule() ? TB.field({ l: 'One open advance at a time', id: 'ad-rone', type: 'check', v: A.R.one, text: 'Yes, unless the owner allows more' }) : TB.field({ l: 'One open advance at a time', v: A.R.one ? 'Yes' : 'No', auto: true })}</div><div class="ad-sum" style="margin-top:18px;max-width:620px"><span>Supervisor</span><b>Recommends</b><span>Admin</span><b>Approves up to ${inr(A.R.admin)}</b><span>Owner</span><b>Any amount, and write-offs</b></div>${canRule() ? '<p class="badc b" id="ad-re" role="alert"></p><div class="ad-act"><button type="button" class="btn primary" data-do="rules">Save rules</button></div>' : ''}` })}${TB.note('Please ask your accountant two things before this goes live. How must advances, defect cuts and other deductions be shown in the wage register and wage slip? What is the legal limit on deductions from one wage, and does it also apply to final wages?')}</div>`;
    const logTab = () => { const l = A.LOG.filter((x) => { const a = A.get(x[2]); return !a || A.inScope(A.emp(a.emp), F); }); return TB.card({ title: 'Every change', sub: 'These lines cannot be edited or deleted', flush: true, body: TB.table({ cols: [{ k: 0, t: 'When', nowrap: true }, { k: 1, t: 'Who', nowrap: true, f: esc }, { k: 2, t: 'For', nowrap: true, f: (v) => { const a = A.get(v); return a ? `<b>${esc(a.emp)}</b><span class="sub">${A.given(a) ? adLink(a) : v}</span>` : esc(v); } }, { k: 3, t: 'What changed', f: esc }, { k: 4, t: 'Why', f: esc }], rows: l }) }); };

    /* ---------- draw ---------- */
    const draw = () => {
      if (!A.money()) { root.innerHTML = supView(); return; }
      const a = A.get(params.adv), told = `<p class="ad-said" role="status"${said ? '' : ' hidden'}>${esc(said)}</p>`;
      if (params.new) root.innerHTML = newForm();
      else if (a && A.given(a) && A.inScope(A.emp(a.emp), {})) root.innerHTML = `<div class="stack">${told}${one(a)}</div>`;
      else {
        const l = A.list(F), T = [['over', 'Overview', over], ['ask', 'Requests', asks, l.filter((x) => ['asked', 'approved'].includes(x.st)).length], ['list', 'Advances', reg, l.filter((x) => A.bal(x) > 0).length], ['run', 'December run', run], ['kharchi', 'Kharchi', kh], ['left', 'Leaving', left], ['phone', 'Employee phone', phoneTab], ['sup', 'Supervisor view', supView], ['rules', 'Rules', rules], ['log', 'Change log', logTab]];
        if (!T.some((t) => t[0] === tab)) tab = 'over';
        A.ui = { hash: location.hash, tab };
        root.innerHTML = `<div class="stack">${told}${TB.tabs(T.map(([k, t, f, cnt]) => ({ k, t, cnt, html: f() })), tab)}</div>`;
      }
      const bar = root.querySelector('.tabs'), on = bar && bar.querySelector('.on'); if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - 40;
      settleLive(); live(); TB.edges(root);
    };
    const say = (t) => { said = t; draw(); };

    /* ---------- actions ---------- */
    const F1 = TB.field;
    const DO = {
      approve(a) { const c = A.checks(a); a.st = 'approved'; a.by = A.me(); A.log(a.id, `Approved ${inr(a.amt)}`, c.over ? 'Owner allowed it above the rules' : 'Inside the rules'); say(`Approved. ${a.emp} can be paid.`); },
      owner(a) { A.log(a.id, 'Sent to the owner for approval', ''); say(`${a.emp}'s request is with the owner.`); },
      reject(a) { A.dialog({ title: `Do not approve ${a.emp}'s request`, ok: 'Do not approve', body: F1({ l: 'Reason the employee will see', id: 'ad-x', v: '', req: true }), done(f) { const w = A.val(f, 'x').trim(); if (!w) return 'Write a reason.'; a.st = 'rejected'; a.no = w; A.log(a.id, 'Not approved', w); say('Request closed.'); } }); },
      pay(a) { A.dialog({ title: `Pay ${inr(a.amt)} to ${a.emp}`, ok: 'Mark as paid', body: F1({ l: 'Paid by', id: 'ad-x', type: 'select', v: a.mode, opts: MODES.filter((m) => m !== a.mode) }) + F1({ l: 'Slip', id: 'ad-y', type: 'select', v: 'Signed', opts: ['Thumb mark', 'Sign later'] }), done(f) { a.st = 'given'; a.mode = A.val(f, 'x'); a.sign = A.val(f, 'y') === 'Sign later' ? '' : A.val(f, 'y'); a.d = A.today(); a.g = 5; A.log(a.id, `Paid ${inr(a.amt)} by ${a.mode}`, a.sign ? '' : 'Slip is not signed yet'); say(`${inr(a.amt)} paid to ${a.emp}. The first deduction is in ${A.mon(a.plan.start, 1)}.`); } }); },
      sign(a) { a.sign = 'Signed'; A.log(a.id, 'Slip signed', ''); say('Slip marked as signed.'); },
      cash(a) { const b = A.bal(a); A.dialog({ title: `${a.emp} pays back in cash`, body: F1({ l: 'Amount', id: 'ad-x', v: '', unit: '₹', req: true, hint: `Balance ${inr(b)}` }) + F1({ l: 'Note', id: 'ad-y', v: '' }) + '<div class="ad-sum" data-l></div>', live(f) { f.querySelector('[data-l]').innerHTML = `<span class="t">Balance after</span><b class="t">${inr(Math.max(0, b - A.num(A.val(f, 'x'))))}</b>`; }, done(f) { const v = A.num(A.val(f, 'x')); if (!v) return 'Enter an amount.'; if (v > b) return `The balance is only ${inr(b)}.`; (a.cash = a.cash || []).push({ i: 5, d: A.today(), amt: v, note: A.val(f, 'y') }); A.log(a.id, `Got ${inr(v)} in cash${v === b ? '. Advance closed' : ''}`, A.val(f, 'y')); say(`${inr(v)} recorded.`); } }); },
      pause(a) { A.dialog({ title: `Pause ${a.emp}'s deductions`, body: F1({ l: 'For how long', id: 'ad-x', type: 'select', v: '1 month', opts: ['2 months', '3 months'] }) + F1({ l: 'Reason', id: 'ad-y', v: '', req: true }), done(f) { const w = A.val(f, 'y').trim(), n = A.num(A.val(f, 'x')); if (!w) return 'Write a reason.'; let s = Math.max(A.last() + 1, a.plan.start); while ((a.pause || []).includes(s)) s++; const l = Array.from({ length: n }, (_, i) => s + i); a.pause = (a.pause || []).concat(l); a.pauseWhy = w; delete A.S.over[a.emp]; A.log(a.id, `Paused for ${l.map((i) => A.mon(i, 1)).join(', ')}`, w); say(`Paused. The plan now ends in ${A.mon(A.ends(a), 1)}.`); } }); },
      plan(a) { const from = Math.max(6, a.plan.start), e = A.emp(a.emp), now = A.per(a, from, e.avg), mx = A.allow(e.avg); A.dialog({ title: `Change ${a.emp}'s plan`, body: F1({ l: `Each month from ${A.mon(from, 1)}`, id: 'ad-x', v: TB.n(now), unit: '₹', req: true }) + F1({ l: 'Reason', id: 'ad-y', v: '', req: true }), done(f) { const v = A.num(A.val(f, 'x')), w = A.val(f, 'y').trim(); if (v < 100) return 'Enter at least ₹100.'; if (v > mx) return `Too much for the average wage. The most is ${inr(mx)}.`; if (!w) return 'Write a reason.'; a.re = { from, per: v }; A.log(a.id, `Monthly deduction changed from ${inr(now)} to ${inr(v)}`, w); say(`Plan changed. It now ends in ${A.mon(A.ends(a), 1)}.`); } }); },
      change(name) {
        const r = A.runRow(name), WAYS = ['Take a different amount', 'Skip this month', 'Back to the plan'], WHY = ['Asked to pay less', 'Asked to pay more', 'Family need', 'Low or no wage', 'Festival'];
        A.dialog({ title: `${name}, December`, body: F1({ l: 'What to do', id: 'ad-w', type: 'select', v: WAYS[0], opts: WAYS.slice(1) }) + F1({ l: 'Take for the advance', id: 'ad-x', v: TB.n(r.take), unit: '₹', hint: `The most from this wage is ${inr(r.can)}` }) + F1({ l: 'Reason', id: 'ad-y', type: 'select', v: WHY[0], opts: WHY.slice(1) }) + `<div class="ad-sum" data-l></div><p class="sm muted">Paying a lump sum in cash? <a href="#/advances?adv=${r.a.id}">Open the advance</a> and record it there.</p>`,
          live(f) { const w = WAYS.indexOf(A.val(f, 'w')), x = f.querySelector('[id^="f-ad-x-"]'); x.disabled = w > 0; if (w === 1) x.value = '0'; if (w === 2) x.value = TB.n(Math.min(r.want, r.can)); const v = A.num(x.value); f.querySelector('[data-l]').innerHTML = `<span>Wage earned</span><b>${inr(r.wage)}</b>${r.def ? `<span>Defect deduction</span><b>${inr(r.def)}</b>` : ''}<span>Net pay</span><b>${inr(r.wage - v - r.kh - r.oth - r.def)}</b><span class="t">Balance after</span><b class="t">${inr(Math.max(0, r.left + r.take - v))}</b>`; },
          done(f) { const w = WAYS.indexOf(A.val(f, 'w')), v = A.num(A.val(f, 'x')), why = A.val(f, 'y'), bal = r.left + r.take; if (v > bal) return `The balance is only ${inr(bal)}.`; if (v > r.can) return `The most from this wage is ${inr(r.can)}.`; if (w === 2) delete A.S.over[name]; else A.S.over[name] = { amt: v, why }; A.log(r.a.id, `December deduction changed from ${inr(r.take)} to ${inr(v)}`, w === 2 ? 'Back to the plan' : why); say(`${name}: ${inr(v)} this month.`); } });
      },
      confirm() { const rows = A.runRows(), t = sum(rows, (r) => r.take); A.dialog({ title: 'Confirm the December run', ok: 'Confirm run', body: `<div class="ad-sum"><span>People</span><b>${rows.length}</b><span>Taken for advances</span><b>${inr(t)}</b><span>Defect deductions</span><b>${inr(sum(rows, (r) => r.def))}</b><span>Kharchi settled</span><b>${inr(sum(rows, (r) => r.kh))}</b><span class="t">Money still out after this</span><b class="t">${inr(A.totals().out - t)}</b></div>`, done() { A.confirm(); say(`Run confirmed. ${inr(t)} taken from wages for advances.`); } }); },
      reopen() { A.reopen(); say('The December run is open again.'); },
      kharchi() { const ns = A.emps().filter((e) => !e.left && e.w[5] && A.inScope(e, F)).map((e) => e.name); if (!ns.length) { say('No employee with wages in this company or unit.'); return; } A.dialog({ title: 'Give kharchi', ok: 'Give', body: F1({ l: 'Employee', id: 'ad-x', type: 'select', v: ns[0], opts: ns.slice(1) }) + F1({ l: 'Amount', id: 'ad-y', v: '500', unit: '₹' }) + F1({ l: 'Paid by', id: 'ad-w', type: 'select', v: 'Cash', opts: ['UPI', 'Bank'] }) + '<div class="ad-sum" data-l></div>', live(f) { const r = A.runRow(A.val(f, 'x')); f.querySelector('[data-l]').innerHTML = `<span>Wage so far</span><b>${inr(r.wage)}</b><span>Kharchi so far</span><b>${inr(r.kh)}</b><span class="t">Net pay after this</span><b class="t">${inr(r.net - A.num(A.val(f, 'y')))}</b>`; }, done(f) { const n = A.val(f, 'x'), v = A.num(A.val(f, 'y')), r = A.runRow(n), m = Math.max(0, Math.floor(Math.min((r.wage * A.R.kPct) / 100 - r.kh, r.net - A.R.floor))); if (!v) return 'Enter an amount.'; if (v > A.R.kWeek) return `The limit is ${inr(A.R.kWeek)} at a time.`; if (v > m) return `Only ${inr(m)} more is possible this month.`; A.KHARCHI.push({ d: A.today().replace(/ \d{4}$/, ''), emp: n, amt: v, mode: A.val(f, 'w'), by: A.me() }); A.log('Kharchi', `${inr(v)} given to ${n}`, ''); say(`${inr(v)} kharchi given to ${n}.`); } }); },
      settle(a) { const s = settleLive(), k = root.querySelector('[name="ad-sf"]:checked').value, w = A.val(root, 'sn').trim(); if (s.sf && k === 'w' && !w) { root.querySelector('#ad-se').textContent = 'Write why it is written off.'; return; } a.cash = a.cash || []; if (s.take) a.cash.push({ i: 5, d: A.today(), amt: s.take, t: 'From final wages and dues' }); if (s.sf && k === 'w') { a.wo = s.sf; a.woWhy = w; } else if (s.sf) a.cash.push({ i: 5, d: A.today(), amt: s.sf, t: k === 'g' ? `Paid by guarantor ${a.guar}` : 'Paid in cash' }); a.end = `${inr(s.take)} from final wages and dues${s.sf ? `, ${inr(s.sf)} ${k === 'w' ? 'written off by the owner' : k === 'g' ? 'from ' + a.guar : 'in cash'}` : ''}.`; A.log(a.id, `Settled: ${a.end}`, w); say(`${a.emp} is settled.`); },
      rules() { const v = {}; for (const [k, l] of RL) { v[k] = A.num(A.val(root, 'r' + k)); if (!v[k] || ((k === 'cap' || k === 'kPct') && v[k] > 100)) { root.querySelector('#ad-re').textContent = `Check "${l}".`; return; } } RL.forEach(([k, l]) => { if (v[k] !== A.R[k]) { A.log('Rules', `${l}: from ${TB.n(A.R[k])} to ${TB.n(v[k])}`, ''); A.R[k] = v[k]; } }); const o = root.querySelector('[id^="f-ad-rone-"]').checked; if (o !== A.R.one) { A.R.one = o; A.log('Rules', `One open advance at a time: ${o ? 'yes' : 'no'}`, ''); } say('Rules saved.'); },
      send() { const a = draft, c = A.checks(a), b = root.querySelector('#ad-bad'); if (!a.amt) { b.textContent = 'Enter an amount.'; return; } if (a.bad || !c.done) { b.textContent = 'This plan does not finish. Change the monthly amount.'; return; } delete a.bad; a.id = 'AD-DEC26-' + String(A.LIST.filter((x) => x.id.includes('DEC26')).length + 1).padStart(2, '0'); a.asked = A.today(); a.from = 'the office'; A.LIST.push(a); A.log(a.id, `Request for ${inr(a.amt)}`, a.priv); location.hash = '#/advances?tab=ask'; },
    };
    root.addEventListener('click', (ev) => {
      const t = ev.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; A.ui = { hash: location.hash, tab }; return; }
      const s = ev.target.closest('[data-show]'); if (s) { show = s.dataset.show; draw(); return; }
      const k = ev.target.closest('[data-skip]'); if (k) { const i = Number(k.dataset.skip); skip = skip.includes(i) ? skip.filter((x) => x !== i) : skip.concat(i); k.setAttribute('aria-pressed', skip.includes(i)); live(); return; }
      const b = ev.target.closest('[data-do]'); if (b) DO[b.dataset.do](A.get(b.dataset.id) || b.dataset.id);
    });
    root.addEventListener('input', () => { live(); settleLive(); });
    root.addEventListener('change', (ev) => {
      if (/^f-ad-kind-/.test(ev.target.id)) { const a = A.num(A.val(root, 'amt')); root.querySelector('#ad-pv').value = ['10', TB.n(Math.max(500, Math.round(a / 1000) * 100)), '8', '1,000 1,000 2,000 3,000'][KINDS.indexOf(ev.target.value)]; }
      live();
    });
    draw();
  },
});
