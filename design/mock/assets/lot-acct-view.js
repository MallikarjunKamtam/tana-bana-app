/* The two cards of the lot account on Trace: "Stage by stage account" and "Yarn left and why". The sums are in assets/lot-acct.js.
     TB.acctView.stages(code)   TB.acctView.yarn(code)   TB.acctView.mount(el, params) */
(function (root) {
  const TB = root.TB, A = TB.acct, C = TB.calc, P = TB.purchase, V = (TB.acctView = {}), T = (s, v) => TB.t(s, v);
  const q = A.q, gone0 = (x) => Math.abs(x) < 0.05, dayN = (n) => T(n === 1 ? '{n} day' : '{n} days', { n });
  const lossPill = (s) => TB.pill(TB.pct(s.pct, 2), s.tone || '');
  const std = (s) => T('standard {a}, limit {b}', { a: TB.pct(s.std), b: TB.pct(s.limit) });

  V.css = `<style>
    .ac-sum { display: grid; grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); overflow: hidden; border-bottom: 1px solid var(--line-2); }
    .ac-sum > div { box-shadow: 0 0 0 .5px var(--line-2); padding: 12px 16px; min-width: 0; }
    .ac-sum b { display: block; font-size: 19px; color: var(--head); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
    .ac-sum span { font-size: 12px; color: var(--muted); }
    .ac-say { padding: 12px 16px; line-height: 1.55; border-bottom: 1px solid var(--line-2); overflow-wrap: anywhere; }
    .ac-st { border-left: 4px solid var(--c); border-bottom: 1px solid var(--line-2); padding: 12px 16px; }
    .ac-st:last-child { border-bottom: 0; }
    .ac-g { display: grid; grid-template-columns: minmax(120px, .8fr) repeat(4, minmax(0, 1fr)); gap: 8px 16px; }
    .ac-g > div { min-width: 0; overflow-wrap: anywhere; }
    .ac-g small { display: block; font-size: 11.5px; color: var(--muted); }
    .ac-g b { color: var(--head); font-size: 15px; font-variant-numeric: tabular-nums; }
    .ac-g .sub { display: block; font-size: 11.5px; color: var(--muted); line-height: 1.45; }
    .ac-l { display: grid; grid-template-columns: 92px minmax(0, 1fr) auto; gap: 2px 12px; padding: 8px 0; border-top: 1px solid var(--line-2); font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; }
    .ac-l > b { font-variant-numeric: tabular-nums; color: var(--head); white-space: nowrap; }
    .ac-l .sub { display: block; font-size: 12px; color: var(--muted); }
    .ac-l > :last-child { text-align: right; }
    .ac-l.bad > b, .ac-l.bad > div > b { color: var(--bad); }
    .ac-ls { margin-top: 10px; }
    .ac-st details, .ac-y details.ac-more { margin-top: 8px; font-size: 13px; }
    .ac-st summary, .ac-y summary { cursor: pointer; font-size: 12.5px; color: var(--muted); padding: 4px 0; }
    .ac-e { display: grid; grid-template-columns: 62px minmax(0, 1fr) auto; gap: 2px 12px; padding: 7px 0; border-top: 1px solid var(--line-2); overflow-wrap: anywhere; }
    .ac-e .sub { display: block; font-size: 12px; color: var(--muted); }
    .ac-e > :last-child { text-align: right; font-variant-numeric: tabular-nums; }
    .ac-eq { font-variant-numeric: tabular-nums; padding: 8px 0; }
    .ac-y h4 { font-size: 13.5px; font-weight: 650; color: var(--head); margin: 18px 0 6px; display: flex; justify-content: space-between; gap: 12px; }
    .ac-y .legend { margin-top: 8px; }
    .ac-form { display: flex; gap: 8px; flex-wrap: wrap; padding: 6px 0 4px; }
    .ac-form select, .ac-form input { flex: 1 1 200px; min-width: 0; max-width: 100%; }
    @media (max-width: 900px) { .ac-g { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ac-g > :first-child { grid-column: 1 / -1; } }
    @media (max-width: 600px) { .ac-l { grid-template-columns: 78px minmax(0, 1fr); } .ac-l > :nth-child(3) { grid-column: 2; text-align: left; } .ac-e { grid-template-columns: 54px minmax(0, 1fr); } .ac-e > :nth-child(3) { grid-column: 2; text-align: left; } }
  </style>`;

  /* one line of what is left: how much, what, why, how long, what next */
  const leftLine = (x, u, form = '') => {
    const d = x.days != null ? x.days : x.since ? A.days(x.since) : 0, codes = (x.codes || []).filter((c) => !String(x.what).includes(c));
    return `<div class="ac-l"><b>${q(x.q, u)}</b><div>${x.what} ${codes.map((c) => TB.tag(c)).join(' ')}${x.bags ? ` <span class="muted">${T('{n} bags', { n: TB.n(x.bags) })}</span>` : ''}
      <span class="sub">${x.why ? `${T('Why')}: ${x.why}${x.wrote ? ` (${T('written by {p}', { p: `<span translate="no">${TB.esc(x.wrote)}</span>` })})` : ''}` : `${TB.pill(T('No reason written'), 'warn')}`}</span>
      ${x.next ? `<span class="sub">${T('Next')}: ${x.next}</span>` : ''}${form}</div><span>${d ? TB.pill(dayN(d), x.tone || '') : ''}</span></div>`;
  };

  const row = (s, prev) => {
    const cell = (t, v, sub) => `<div><small>${t}</small><b>${v}</b>${sub ? `<span class="sub">${sub}</span>` : ''}</div>`, joined = s.st === 'roll' && prev && !prev.joins && s.in - prev.good > 0.05;
    const notes = [joined ? T('From here the weight is whole cloth: {a} kg of this yarn and {b} kg of other lots.', { a: A.nk(prev.good), b: A.nk(s.in - prev.good) }) : '', s.short ? T('{n} pieces came back short from dyeing', { n: s.short }) + (s.claim ? ` ${P.link(s.claim)}` : '') : '', s.mix].filter(Boolean);
    const lines = s.other.map((x) => `<div class="ac-l"><b>${q(x.q, s.u)}</b><div>${x.t} ${(x.codes || []).map((c) => TB.tag(c)).join(' ')}</div><span>${TB.pill(T('Left the chain'))}</span></div>`).concat(s.left.map((x) => leftLine(x, s.u)),
      s.un ? [`<div class="ac-l bad"><b>${q(s.un, s.u)}</b><div><b>${T('Unexplained')}</b><span class="sub">${s.unWhy || T('No entry says where it went')}</span></div><span>${TB.pill(T('Check it'), Math.abs(s.un) > A.TOL(s.in) ? 'bad' : 'warn')}</span></div>`] : []);
    const eq = [[s.good, T('out good')], [s.loss, T('loss')], [s.here, T('still here')], [s.oth, T('left the chain')], [s.un, T('unexplained')]];
    const det = s.det.slice().sort((a, b) => (Date.parse(a.d) || 0) - (Date.parse(b.d) || 0));
    return `<div class="ac-st" style="--c:var(--st-${s.st})"><div class="ac-g">
        <div>${TB.stage(s.st, s.name)}<span class="sub">${s.days ? dayN(s.days) : ''}</span></div>
        ${cell(T('Went in'), q(s.in, s.u), s.inSub)}${cell(T('Came out good'), q(s.good, s.u), s.good > 0.05 ? s.outSub : '')}
        ${s.limit ? `<div><small>${T('Loss')}</small><b>${q(s.loss, s.u)}</b> ${s.done > 0.05 ? lossPill(s) : ''}<span class="sub">${s.lossT ? `${s.lossT}<br>` : ''}${std(s)}${s.est ? `<br>${T('worked out, not weighed')}` : ''}</span></div>` : cell(T('Loss'), T('none'), '')}
        ${cell(T('Still here'), gone0(s.here) ? T('nothing') : q(s.here, s.u), s.left.length > 1 ? T('in {n} places', { n: s.left.length }) : '')}
      </div>
      ${lines.length ? `<div class="ac-ls">${lines.join('')}</div>` : ''}
      ${notes.length ? `<p class="sm muted" style="margin-top:8px">${notes.join('<br>')}</p>` : ''}
      <details><summary>${T('What was done ({n}) and how it adds up', { n: det.length })}</summary>
        <div class="ac-eq">${q(s.in, s.u)} ${T('went in')} = ${eq.filter(([v], i) => !i || !gone0(v)).map(([v, t]) => `${q(v, s.u)} ${t}`).join(' + ')}</div>
        ${det.map((e) => `<div class="ac-e"><span class="muted">${A.dt(e.d) || '-'}</span><div>${e.t} ${e.code || ''}<span class="sub">${[e.place, e.who ? `<span translate="no">${TB.esc(e.who)}</span>` : '', e.w].filter(Boolean).join(' · ')}</span></div><span>${e.q || ''}</span></div>`).join('')}
        ${s.how.length ? s.how.map(([i, t]) => C.line(i, `${C.LIST[i - 1].f}<br><b>${t}</b>`)).join('') : ''}
      </details></div>`;
  };

  V.stages = (code) => {
    const a = TB.stageAcct(code); if (!a) return '';
    const t = A.total(a), n = TB.n, by = {}; t.left.forEach((x) => { const k = x.s.name + x.s.u, b = (by[k] = by[k] || { t: x.s.name, u: x.s.u, q: 0 }); b.q += x.q; });
    const where = Object.values(by).map((b) => `${b.t} <b>${q(b.q, b.u)}</b>`).join(', '), inside = [t.leftKg > 0.05 ? q(t.leftKg, 'kg') : '', t.leftPcs ? q(t.leftPcs, 'pcs') : ''].filter(Boolean).join(' + ');
    const tile = (v, s) => `<div><b>${v}</b><span>${s}</span></div>`, up = !/^[YT]/.test(code);
    const say = [T('From {n} kg of yarn', { n: A.nk(t.yarn) }), t.metres ? T('{n} m woven', { n: n(t.metres) }) : T('nothing woven yet'), t.cut ? T('{n} pieces cut', { n: n(t.cut) }) : '', t.packed ? T('{n} good pieces packed', { n: n(t.packed) }) : '', t.sent ? T('{n} dispatched', { n: n(t.sent) }) : ''].filter(Boolean).join(', ');
    return TB.card({ title: T('Stage by stage account'), cls: 'ac', flush: true, sub: up ? T('Before this item was made you see only its share of each lot. After it you see all of it.') : T('Everything made from this lot. Each stage must add up: in = good + loss + still here + left the chain.'),
      body: `<div class="ac-sum">${tile(q(t.yarn, 'kg'), T('yarn'))}${tile(t.metres ? `${n(t.metres)} m` : '-', T('woven'))}${tile(t.cut ? q(t.cut, 'pcs') : '-', T('cut'))}${tile(t.packed ? q(t.packed, 'pcs') : '-', T('good, packed'))}${tile(t.sent ? q(t.sent, 'pcs') : '-', T('dispatched'))}${tile(inside || T('nothing'), T('still inside'))}${tile(q(t.loss, 'kg'), T('lost so far'))}</div>
      <div class="ac-say">${say}. ${inside ? `${T('Still inside')}: ${where}.` : T('Nothing is left inside.')}<br>${T('Lost over all steps so far')}: <b>${q(t.loss, 'kg')}</b> ${TB.pill(TB.pct(t.pct), C.lossTone(t.pct, t.pctLim))} ${std({ std: t.pctStd, limit: t.pctLim })}${gone0(t.un) ? '' : ` ${TB.pill(T('{q} kg unexplained', { q: A.nk(t.un) }), 'bad')}`}
        ${C.how([[18, T('The loss % of every step so far, one after the other, keeps {a} of the weight', { a: TB.pct(100 - t.pct) })], [20, `(${n(100 - t.pct, 1)} − ${n(100 - t.pctStd, 1)}) ÷ ${n(100 - t.pctStd, 1)} × 100 = ${C.signed(C.variance(100 - t.pct, 100 - t.pctStd))}`]])}</div>
      ${a.stages.map((s, i) => row(s, a.stages[i - 1])).join('')}` });
  };

  const bar = (a) => { const g = (f) => a.gone.filter(f).reduce((s, x) => s + x.q, 0), it = [{ t: T('Left'), v: a.leftKg, c: 'var(--st-tfo)' }, { t: T('Woven'), v: g((x) => x.k === 'woven'), c: 'var(--st-roll)' }, { t: T('Loss and waste'), v: g((x) => x.loss), c: 'var(--warn)' }, { t: T('Sold or given'), v: g((x) => x.k !== 'woven' && !x.loss), c: 'var(--st-sale)' }, { t: T('Unexplained'), v: Math.max(0, a.un), c: 'var(--bad)' }].filter((x) => x.v > 0.05);
    return TB.stack100(it) + `<div class="legend">${it.map((x) => `<span><i style="background:${x.c}"></i>${x.t} <b>${q(x.v, 'kg')}</b></span>`).join('')}</div>`; };

  const full = (a) => {
    const can = A.canWrite(), S = a.should, rate = a.lot.rate, lost = a.gone.filter((x) => x.loss).reduce((s, x) => s + x.q, 0) + Math.max(0, a.un);
    const form = (x) => x.why && !x.wrote || !can ? '' : `<details class="ac-more"${x.wrote ? '' : ' data-new'}><summary><span class="btn sm">${x.wrote ? T('Change the reason') : T('Write the reason')}</span></summary><form class="ac-form" data-k="${a.code}|${x.k}"><select aria-label="${T('Reason')}">${A.REASONS.map((r) => `<option value="${r}">${T(r)}</option>`).join('')}</select><input type="text" maxlength="120" placeholder="${T('Remark')}" aria-label="${T('Remark')}"><button class="btn primary">${T('Save')}</button></form></details>`;
    const goneL = a.gone.map((x) => `<div class="ac-l"><b>${q(x.q, 'kg')}</b><div>${x.t} ${(x.codes || []).map((c) => TB.tag(c)).join(' ')}${x.sub ? `<span class="sub">${x.sub}</span>` : ''}${x.loss ? `<span class="sub">${std(x)}${x.est ? `, ${T('worked out, not weighed')}` : x.over > 0.05 ? `, ${T('{q} kg over standard', { q: A.nk(x.over) })}` : ''}</span>` : ''}</div><span>${x.loss ? TB.pill(TB.pct(x.pct, 2), x.tone) : ''}</span></div>`).join('');
    const un = `<div class="ac-l${a.bad ? ' bad' : ''}"><b>${q(a.un, 'kg')}</b><div><b>${T('Unexplained')}</b><span class="sub">${gone0(a.un) ? T('Every kg has an entry') : `${a.unAt}: ${a.unWhy}`}</span></div><span>${gone0(a.un) ? TB.pill(T('Adds up'), 'ok') : TB.pill(T('Over the {q} kg allowed', { q: A.nk(a.tol) }), a.bad ? 'bad' : 'warn')}</span></div>`;
    return `<div class="ac-y">${bar(a)}
      <h4><span>${T('Left, and why')}</span><span>${q(a.leftKg, 'kg')} · ${TB.pct((a.leftKg / a.recv) * 100)}</span></h4>${a.left.length ? a.left.map((x) => leftLine(x, 'kg', form(x))).join('') : `<p class="muted">${T('Nothing is left of this lot.')}</p>`}
      <h4><span>${T('Gone')}</span><span>${q(a.goneKg, 'kg')}</span></h4>${goneL}${un}
      <p class="ac-eq sm muted">${q(a.recv, 'kg')} ${T('received')} = ${q(a.leftKg, 'kg')} ${T('left')} + ${q(a.goneKg, 'kg')} ${T('gone')} + ${q(a.un, 'kg')} ${T('unexplained')}</p>
      ${S ? `<h4><span>${T('Used more or less than it should?')}</span></h4><p>${T('{n} pieces were woven. They should use {a} kg of this lot, they used {b} kg:', { n: TB.n(S.pcs), a: A.nk(S.should), b: A.nk(S.act) })} ${TB.pill(`${S.diff > 0 ? '+' : ''}${A.nk(S.diff)} kg · ${C.signed(S.pct)}`, C.tone(S.pct, TB.STANDARDS.tol.weight))} ${Math.abs(S.diff) < 0.5 ? '' : T('Most of it comes from: {s} ({q} kg).', { s: S.main.t, q: (S.main.q > 0 ? '+' : '') + A.nk(S.main.q) })}</p>${C.how([[19, T('{g} g of this yarn for one piece, with the standard losses, × {n} pieces = {a} kg', { g: TB.n(S.g, 1), n: TB.n(S.pcs), a: A.nk(S.should) })]].concat([[20, `(${A.nk(S.act)} − ${A.nk(S.should)}) ÷ ${A.nk(S.should)} × 100 = ${C.signed(S.pct)}`]]), S.steps.map((x) => `${x.t}: ${x.q > 0 ? '+' : ''}${A.nk(x.q)} kg`).join(' · '))}` : ''}
      <h4><span>${T('What to do with what is left')}</span></h4>${a.advice.map(([tone, t, x]) => `<div class="ac-l" style="grid-template-columns:auto minmax(0,1fr)"><span style="text-align:left">${TB.pill(t, tone)}</span><div style="text-align:left">${x}</div></div>`).join('')}
      ${P.money() && rate ? `<p class="sm muted" style="margin-top:10px">${T('Value of the yarn left')}: <b>${TB.inr(a.leftKg * rate)}</b> · ${T('lost and unexplained')}: <b>${TB.inr(lost * rate)}</b> · ${T('at {r} a kg, the mill price', { r: TB.inr(rate) })}</p>` : ''}</div>`;
  };

  V.yarn = (code) => {
    const s = TB.stageAcct(code); if (!s) return '';
    const wrap = (sub, body, right) => `<div id="yarn-left">${TB.card({ title: T('Yarn left and why'), sub, body, right })}</div>`;
    if (s.kind === 'Y') { const a = TB.yarnAcct(code); return a ? wrap(T('Received {q} kg. Where every kg is now, in kg of yarn.', { q: A.nk(a.recv) }), full(a)) : ''; }
    return wrap(T('The yarn lots inside this item, and how much of each whole lot is still here'), s.lots.map(({ y, part }) => {
      const a = TB.yarnAcct(y); if (!a) return ''; const big = a.left.slice().sort((p, r) => r.q - p.q)[0];
      return `<div class="ac-l" style="border-top:0"><b>${TB.pct((a.leftKg / a.recv) * 100)}</b><div>${TB.tag(y)} ${T(part)}: ${T('received {a} kg, left {b} kg', { a: A.nk(a.recv), b: A.nk(a.leftKg) })}${big ? `<span class="sub">${T('Most of it')}: ${big.what}, ${q(big.q, 'kg')}. ${big.why || T('No reason written')}</span>` : ''}<span class="sub">${T('Unexplained')}: ${q(a.un, 'kg')} ${a.bad ? TB.pill(T('Check it'), 'bad') : ''}</span></div><span><a class="btn sm" href="#/trace?code=${y}&show=left">${T('See why')}</a></span></div>`;
    }).join(''));
  };

  V.mount = (el, params) => {
    if (params && params.show === 'left') setTimeout(() => { const c = el.querySelector('#yarn-left'); if (c) c.scrollIntoView({ block: 'start' }); }, 60);
    el.querySelectorAll('.ac-form').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault(); A.WROTE[f.dataset.k] = { r: f.querySelector('select').value, t: f.querySelector('input').value.trim(), by: ({ super: 'Super admin', admin: 'Admin' })[TB.state.role] || 'Supervisor' };
      const y = root.scrollY; TB.render(); setTimeout(() => root.scrollTo(0, y), 60);
    }));
  };
})(typeof window !== 'undefined' ? window : globalThis);
