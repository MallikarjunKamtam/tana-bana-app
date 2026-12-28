/* Languages: which ones the company turns on, who uses which, how much of each screen is translated, and the word list for checking. */
(function () {
  const TB = window.TB, esc = TB.esc;
  const S = { lang: 'hi', id: 'looms', q: '' };
  /* sample choices. Everybody else is on English, the default. The person of "View as" shows the real choice of this browser */
  const PICK = { 'E-011': 'mr', 'E-012': 'hi', 'E-021': 'mr', 'E-031': 'mr', 'E-024': 'te', 'E-104': 'hi', 'E-107': 'te', 'E-201': 'mr', 'E-308': 'te' };
  const LOGIN = ['E-001', 'E-004', 'E-011', 'E-012', 'E-021', 'E-031', 'E-024', 'E-026', 'E-104', 'E-107', 'E-131', 'E-201', 'E-206', 'E-308', 'E-322', 'E-329', 'E-135']; /* the same people as on Users and roles */
  const L = (k) => TB.LANGS.find((l) => l.k === k);
  const own = (k) => `<span translate="no">${L(k).t}</span>`;
  const langOf = (e) => (e.id === { super: 'E-001', admin: 'E-004' }[TB.state.role] ? TB.lang() : PICK[e.id] || 'en');

  /* label text of the first view of every screen, drawn off the page and counted. Nothing on the page changes */
  function scanAll() {
    const rows = [], fid = TB._fid, items = TB.NAV.flatMap((g) => g.items);
    items.forEach((it) => {
      const d = TB.screens[it.id]; if (!d || it.id === 'languages') return;
      const r = { id: it.id, t: it.t }, box = document.createElement('div');
      try {
        const c = { params: {}, state: TB.state, db: window.DB };
        TB.LANGS.slice(1).forEach((l) => TB.withLang(l.k, () => {
          box.innerHTML = `<h1>${esc(d.title)}</h1><p>${d.sub || ''}</p><div>${(typeof d.actions === 'function' ? d.actions(c) : d.actions) || ''}</div>${d.render(c)}`;
          r[l.k] = TB.langScan(box, l.k);
        }));
      } catch (e) { return; }
      rows.push(r);
    });
    TB._fid = fid;
    return rows;
  }
  const share = (rows, k) => { const d = rows.reduce((s, r) => s + r[k].done, 0), l = rows.reduce((s, r) => s + r[k].left, 0); return (d / (d + l)) * 100; };

  const wordRows = () => {
    const c = { hi: 0, mr: 1, ta: 2, te: 3 }, q = S.q.trim().toLowerCase();
    const all = [...TB.words].filter(([k, w]) => !q || k.toLowerCase().includes(q) || w.join(' ').toLowerCase().includes(q)), show = all.slice(0, 60);
    return `<p class="sm muted" style="padding:0 16px 10px">${TB.t('Showing {a} of {b} texts', { a: show.length, b: all.length })}</p><div translate="no">${TB.table({ cols: [{ k: 'en', t: 'English' }].concat(TB.LANGS.slice(1).map((l) => ({ k: l.k, t: l.t }))), rows: show.map(([k, w]) => Object.assign({ en: `<b>${esc(k.replace('|button', ' (button)'))}</b>` }, Object.fromEntries(Object.keys(c).map((x) => [x, esc(w[c[x]] || '')])))) })}</div>`;
  };

  TB.screen({
    id: 'languages',
    title: 'Languages',
    sub: 'English is the default for the company and for every new user. Each user can pick another language for himself in the top bar.',
    render({ db, params }) {
      const css = `<style>
        .lg-l { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
        .lg-c { border: 1px solid var(--line); border-radius: 10px; background: var(--surface); padding: 12px 13px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .lg-c .pill { align-self: flex-start; } .lg-c.off { background: var(--surface-2); } .lg-c > b { font-size: 21px; line-height: 1.5; color: var(--head); } .lg-c small { color: var(--muted); font-size: 12px; }
        .lg-c label { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; cursor: pointer; margin-top: auto; padding-top: 6px; } .lg-c input { width: 18px; height: 18px; accent-color: var(--brand); flex: none; }
        .lg-r { align-content: start; margin: 0; padding: 0 0 0 18px; display: grid; gap: 7px; font-size: 13.5px; }
        .lg-bar { display: flex; gap: 10px 16px; flex-wrap: wrap; align-items: flex-end; margin-bottom: 14px; } .lg-bar label { display: grid; gap: 3px; font-size: 12px; color: var(--muted); min-width: 0; } .lg-bar select, .lg-bar input { height: 34px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); padding: 0 9px; max-width: 100%; }
        .lg-m { margin: 0; padding: 0 0 0 22px; columns: 2; column-gap: 28px; font-size: 13px; } .lg-m li { break-inside: avoid; padding: 3px 0; overflow-wrap: anywhere; }
        .lg-w td { min-width: 130px; vertical-align: top; }
        @media (max-width: 1100px) { .lg-l { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @media (max-width: 600px) { .lg-l { grid-template-columns: minmax(0, 1fr); } .lg-m { columns: 1; } .lg-bar label { width: 100%; } .lg-bar select, .lg-bar input { height: 40px; width: 100%; } }
      </style>`;
      const users = LOGIN.map((id) => db.employees.find((e) => e.id === id)).filter(Boolean), used = (k) => users.filter((e) => { const x = langOf(e); return (TB.langOn(x) ? x : 'en') === k; }).length;

      const cards = `<div class="lg-l">${TB.LANGS.map((l) => { const on = TB.langOn(l.k); return `<div class="lg-c${on ? '' : ' off'}"><b translate="no">${l.t}</b><small translate="no">${l.en}</small>
        <small>${T('{n} of {m} users', { n: used(l.k), m: users.length })}</small>${l.k === 'en' ? TB.pill('Default') : `<small data-lg-pct="${l.k}">…</small>`}
        <label><input type="checkbox" role="switch" data-lg-on="${l.k}"${on ? ' checked' : ''}${l.k === 'en' ? ' disabled' : ''} aria-label="${l.en}"><span>${l.k === 'en' ? 'Always on' : on ? 'On' : 'Off'}</span></label></div>`; }).join('')}</div>`;

      const rules = TB.card({ title: 'What changes with the language', body: `<div class="grid g2"><ul class="lg-r"><li><span>Menu, buttons, headings, table heads and status words change.</span></li><li><span>The choice belongs to one user. Nobody else sees a change.</span></li><li><span>If a language is turned off here, its users go back to English.</span></li></ul>
        <ul class="lg-r"><li><span>Names, remarks, lot codes, numbers and dates stay as entered.</span></li><li><span>Tax invoice, challan and other printed papers stay in English, unless the company decides otherwise.</span></li><li><span>Later, WhatsApp summaries and printed slips can follow the user's language. The WhatsApp schedule already stores a language.</span></li></ul></div>` });

      const people = TB.card({ title: 'Language of each user', sub: 'Read only. A user changes it himself. A new user starts in English.', flush: true, body: TB.table({ cols: [
        { k: 'name', t: 'Name', f: (v, r) => TB.emp(v, r.id + ' · ' + r.job) }, { k: 'role', t: 'Role', f: (v) => TB.pill(v) },
        { k: 'id', t: 'Language', f: (v, r) => { const k = langOf(r); return TB.langOn(k) ? own(k) : `${own('en')} <small class="muted">${T('({x} is off)', { x: L(k).en })}</small>`; } }], rows: users }) });

      const cover = `<div class="lg-bar"><label>Language<select data-lg="lang" translate="no">${TB.LANGS.slice(1).map((l) => `<option value="${l.k}"${l.k === S.lang ? ' selected' : ''}>${l.t} (${l.en})</option>`).join('')}</select></label><label>Screen<select data-lg="id">${TB.NAV.flatMap((g) => g.items).filter((i) => i.id !== 'languages' && TB.screens[i.id]).map((i) => `<option value="${i.id}"${i.id === S.id ? ' selected' : ''}>${i.t}</option>`).join('')}</select></label></div><div data-lg-cover><p class="muted">Counting…</p></div>`;
      const words = TB.card({ title: 'All translated texts', sub: 'For the native speaker who checks them. # stands for a number.', flush: true, cls: 'lg-w', body: `<div class="lg-bar" style="padding:12px 16px 0"><label>Search<input type="text" data-lg-q value="${esc(S.q)}"></label></div><div data-lg-words>${wordRows()}</div>` });

      return css + `<div class="stack">
        ${TB.note('All translations here are a first draft. They are to be checked by a native speaker before use, one person for each language, best someone who knows the shop floor.')}
        ${TB.tabs([{ k: 'set', t: 'Company languages', html: `<div class="stack">${cards}${rules}</div>` }, { k: 'who', t: 'Users', cnt: users.length, html: people }, { k: 'cover', t: 'Not translated yet', html: cover }, { k: 'words', t: 'Check the words', cnt: TB.words.size, html: words }], ['set', 'who', 'cover', 'words'].includes(params.tab) ? params.tab : 'set')}
      </div>`;
    },
    mount(el) {
      let rows = null;
      const draw = () => {
        const box = el.querySelector('[data-lg-cover]'); if (!box || !rows) return;
        const r = rows.find((x) => x.id === S.id), m = r[S.lang];
        const tone = (p) => ({ bare: false, tone: p >= 80 ? 'ok' : p >= 40 ? 'warn' : 'bad' });
        box.innerHTML = `<div class="grid s21">${TB.card({ title: 'Text with no translation', sub: `${TB.t(r.t)} · ${TB.t('{n} texts', { n: m.miss.length })}`, body: m.miss.length ? `<ol class="lg-m" translate="no">${m.miss.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : '<p>Everything on this screen is translated.</p>' })}
          ${TB.card({ title: 'Share translated, by screen', sub: 'First view of each screen', flush: true, body: TB.table({ dense: true, cols: [{ k: 't', t: 'Screen' }, { k: 'p', t: 'Translated', f: (v) => TB.meter(v, tone(v)) }], rows: rows.map((x) => ({ t: x.t, p: x[S.lang].pct })).sort((a, b) => b.p - a.p) }) })}</div>`;
      };
      setTimeout(() => {
        if (!el.querySelector('[data-lg-cover]')) return;
        rows = scanAll();
        el.querySelectorAll('[data-lg-pct]').forEach((x) => { x.textContent = TB.t('{n}% of all screens', { n: Math.round(share(rows, x.dataset.lgPct)) }); });
        draw();
      }, 30);
      el.onchange = (e) => {
        const t = e.target;
        if (t.dataset.lgOn) { TB.setLangOn(t.dataset.lgOn, t.checked); TB.render(); }
        else if (t.dataset.lg) { S[t.dataset.lg] = t.value; draw(); }
      };
      el.oninput = (e) => { if (e.target.matches('[data-lg-q]')) { S.q = e.target.value; el.querySelector('[data-lg-words]').innerHTML = wordRows(); } };
    },
  });
  function T(a, b) { return TB.t(a, b); }
})();
