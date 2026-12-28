/* Languages. Loaded right after assets/app.js and before TB.start(), so the shell is drawn once and then translated.

   English is always the default. A user may pick another language in the top bar; the choice is his own.

     TB.t('Save')                       the text in the current language. Unknown text comes back unchanged.
     TB.t('Save loom {n}', { n: 27 })   with values filled in. In English it only fills in the values.
     TB.lang() · TB.setLang('te')       read or change. Fires the event tb:lang on document, then draws the screen again.
     TB.langs() · TB.setLangOn(code, on)  languages the company has turned on. English cannot be turned off.
     #/looms?lang=te                    opens in Telugu for this visit only (not saved)
     #/looms?lang=te&missing=1          also lists the text on the screen that has no translation

   How a screen gets translated without touching it: after a screen is drawn, tr() below walks its text and looks up each
   piece of English text in the dictionary (assets/i18n-words.js). To translate more of a screen, add rows there.
   In English nothing is walked and nothing is changed.

   What is never translated: anything inside [translate="no"] (typed by people), lot code tags, and .paper-light
   (tax invoice, challan, slips, printed tags). Numbers stay as they are: "# of # looms" matches "3 of 12 looms". */
(function () {
  const TB = window.TB;
  if (!TB) return;
  const LANGS = [
    { k: 'en', t: 'English', s: 'EN', en: 'English' }, { k: 'hi', t: 'हिन्दी', s: 'हि', en: 'Hindi' }, { k: 'mr', t: 'मराठी', s: 'म', en: 'Marathi' },
    { k: 'ta', t: 'தமிழ்', s: 'த', en: 'Tamil' }, { k: 'te', t: 'తెలుగు', s: 'తె', en: 'Telugu' },
  ];
  TB.LANGS = LANGS;
  const COL = { hi: 0, mr: 1, ta: 2, te: 3 }, KEY = 'tb-lang', KEY_ON = 'tb-langs-on';
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* blocked: works for this visit */ } };

  /* ---------- the dictionary: English text -> [Hindi, Marathi, Tamil, Telugu] ---------- */
  const WORDS = new Map();
  TB.addWords = (o) => { for (const k in o) WORDS.set(k, o[k]); };
  TB.words = WORDS;

  const isOn = (k) => k === 'en' || !(get(KEY_ON) || '').split(',').includes('-' + k);
  TB.langs = () => LANGS.filter((l) => isOn(l.k));
  TB.langOn = isOn;
  const ok = (k) => LANGS.some((l) => l.k === k) && isOn(k);
  let lang = ok(get(KEY)) ? get(KEY) : 'en', linkSeen = null, listMissing = false;
  TB.lang = () => lang;

  /* ---------- look up ---------- */
  const NUM = /\d(?:[\d,.:]*\d)?/g;
  const fill = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? m : v[k])) : s);
  /* one piece of text, exact or with its numbers taken out. null = not in the dictionary */
  function find(s, c, btn) {
    const hit = (k) => (btn && WORDS.get(k + '|button')) || WORDS.get(k);
    let w = hit(s);
    if (w) return w[c] || null;
    const nums = s.match(NUM);
    if (!nums || !(w = hit(s.replace(NUM, '#'))) || !w[c]) return null;
    let i = 0;
    return w[c].replace(/#(\d)?/g, (m, n) => nums[n ? n - 1 : i++]);
  }
  /* whole text first, then each part between middle dots. miss collects the parts that were not found */
  function look(raw, c, btn, miss) {
    const s = raw.replace(/\s+/g, ' ').trim(), dot = /^(· )?(.*?)( ·)?$/.exec(s);
    if (dot && (dot[1] || dot[3])) { const r = look(dot[2], c, btn, miss); return r == null ? null : (dot[1] || '') + r + (dot[3] || ''); }
    const whole = find(s, c, btn);
    if (whole != null) return whole;
    if (s.includes(' · ')) {
      let any = false;
      const out = s.split(' · ').map((p) => { const f = find(p, c, btn); if (f == null) { if (miss) miss(p); return p; } any = true; return f; }).join(' · ');
      return any ? out : null;
    }
    if (miss) miss(s);
    return null;
  }
  TB.t = (en, vars) => {
    if (en == null || lang === 'en') return fill(en == null ? '' : String(en), vars);
    const s = String(en), r = look(s, COL[lang]);
    return fill(r == null ? s : r, vars);
  };

  /* ---------- the walk over drawn text ---------- */
  const SKIP = 'script, style, textarea, code, .tag, .paper-light, .wa-chat, .av, [translate="no"], svg title';
  const ATTRS = ['title', 'placeholder', 'aria-label'];
  const was = new WeakMap(); /* text node or element -> what it said in English, so a later change of language starts from English */
  const keepSpace = (raw, s) => /^\s*/.exec(raw)[0] + s + /\s*$/.exec(raw)[0];
  function trText(n, c) {
    const raw = n.nodeValue, p = n.parentElement;
    if (!p || !/[A-Za-z]/.test(raw)) return;
    const o = was.get(n);
    if (o && o.out === raw) return; /* already done */
    const r = look(raw, c, !!p.closest('button, .btn'));
    if (r == null) return;
    if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.textContent.trim()); /* forms keep the English value */
    const out = keepSpace(raw, r);
    was.set(n, { en: raw, out });
    n.nodeValue = out;
  }
  function trAttrs(el, c) {
    for (const a of ATTRS) {
      const raw = el.getAttribute(a);
      if (!raw || !/[A-Za-z]/.test(raw)) continue;
      const o = was.get(el) || {};
      if (o[a] && o[a].out === raw) continue;
      const r = look(raw, c, a === 'aria-label');
      if (r == null) continue;
      o[a] = { en: raw, out: r }; was.set(el, o);
      el.setAttribute(a, r);
    }
  }
  function walk(root, onText, onEl) {
    if (root.nodeType === 3) { if (root.parentElement && !root.parentElement.closest(SKIP)) onText(root); return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: (n) => (n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    for (let n = root; n; n = w.nextNode()) { if (n.nodeType === 3) onText(n); else if (onEl) onEl(n); }
  }
  const tr = (root) => { const c = COL[lang]; if (c != null) walk(root, (n) => trText(n, c), (e) => trAttrs(e, c)); };
  function toEnglish(root) {
    walk(root, (n) => { const o = was.get(n); if (o && o.out === n.nodeValue) n.nodeValue = o.en; was.delete(n); },
      (e) => { const o = was.get(e); if (!o) return; for (const a in o) if (e.getAttribute(a) === o[a].out) e.setAttribute(a, o[a].en); was.delete(e); });
  }

  /* anything drawn later (a tab, a dialog, a filtered table) is translated as it appears, before it is painted */
  const seen = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS };
  const obs = new MutationObserver((list) => {
    const roots = new Set();
    for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach((n) => roots.add(n)); else roots.add(m.target); }
    roots.forEach((n) => { if (n.isConnected) { if (n.nodeType === 1 || n.nodeType === 3) tr(n); } });
    obs.takeRecords(); /* our own changes */
    if (TB.edges) TB.edges();
    if (listMissing) showMissing();
  });

  function use(k) { /* switch the page over, without saving */
    obs.disconnect();
    toEnglish(document.body);
    lang = k;
    document.documentElement.lang = k;
    if (k !== 'en') { tr(document.body); obs.observe(document.body, seen); }
    syncSwitch();
    document.dispatchEvent(new CustomEvent('tb:lang', { detail: k }));
  }
  TB.setLang = (k) => {
    if (!ok(k)) k = 'en';
    put(KEY, k);
    const y = window.scrollY;
    use(k);
    if (document.getElementById('page')) { TB.render(); window.scrollTo(0, y); }
  };
  TB.setLangOn = (k, on) => {
    if (k === 'en') return;
    put(KEY_ON, LANGS.filter((l) => l.k !== 'en' && (l.k === k ? !on : !isOn(l.k))).map((l) => '-' + l.k).join(','));
    if (!isOn(lang)) TB.setLang('en'); else syncSwitch();
  };
  /* called at the start of every render: ?lang= in the link, once per link, so the switch still wins afterwards */
  TB.langFromLink = (params) => {
    listMissing = params.missing === '1';
    if (!listMissing) { const b = document.getElementById('lang-miss'); if (b) b.remove(); }
    if (params.lang && linkSeen !== location.hash) { linkSeen = location.hash; const k = ok(params.lang) ? params.lang : 'en'; if (k !== lang) use(k); }
    if (listMissing) setTimeout(showMissing, 0);
  };

  /* ---------- the switch in the top bar ---------- */
  const opts = () => TB.langs().map((l) => `<option value="${l.k}"${l.k === lang ? ' selected' : ''}>${l.t}</option>`).join('');
  const cur = () => LANGS.find((l) => l.k === lang);
  TB.langSwitch = () => `<span class="btn sm lang-btn" id="lang-btn" translate="no"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/></svg><span class="t">${cur().t}</span><span class="s">${cur().s}</span><select id="sel-lang" aria-label="Language" title="Language">${opts()}</select></span>`;
  function syncSwitch() {
    const b = document.getElementById('lang-btn'); if (!b) return;
    b.querySelector('.t').textContent = cur().t; b.querySelector('.s').textContent = cur().s;
    b.querySelector('select').innerHTML = opts();
  }
  document.addEventListener('change', (e) => { if (e.target.id === 'sel-lang') TB.setLang(e.target.value); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-setlang]'); if (b) TB.setLang(b.dataset.setlang); });

  /* ---------- what has no translation ----------
     Left out, because it is data and not label text: names of people and parties, lot codes, symbols (kg, GSM, TFO), short dates. */
  const SYM = new Set('kg m gsm in cm mm pcs min hr hrs nos no vs am pm cr rs id ne s jan feb mar apr may jun jul aug sep sept oct nov dec mon tue wed thu fri sat sun fy hp ltr whatsapp english hindi marathi tamil telugu'.split(' '));
  let dbText = null, dbNames = null;
  function readDb() {
    if (dbText) return;
    dbText = new Set(); dbNames = new Set();
    const go = (v, k, d) => {
      if (typeof v === 'string') { dbText.add(v.trim()); if (/^(name|party|short|owner|supplier|buyer|contact|city|town)$/.test(k)) v.split(/[^A-Za-z]+/).forEach((w) => dbNames.add(w.toLowerCase())); }
      else if (v && typeof v === 'object' && d < 7) for (const x in v) go(v[x], Array.isArray(v) ? k : x, d + 1);
    };
    go(window.DB || {}, '', 0);
  }
  function isLabel(s) {
    readDb();
    if (/[\u0900-\u0D7F]/.test(s) || dbText.has(s)) return false;
    const words = s.split(/[\s/·,()&+×=|:;"“”]+/).filter((w) => /[A-Za-z]{2}/.test(w) && !/\d/.test(w)).map((w) => w.replace(/[^A-Za-z]+$|^[^A-Za-z]+/g, ''));
    return words.some((w) => w && !(w === w.toUpperCase()) && !SYM.has(w.toLowerCase()) && !dbNames.has(w.toLowerCase()));
  }
  /* counts label text under root for one language. Works on a screen that is drawn off the page too */
  TB.langScan = (root, k) => {
    const c = COL[k], miss = new Map(); let done = 0;
    walk(root, (n) => {
      const o = was.get(n), raw = (o && o.out === n.nodeValue ? o.en : n.nodeValue).trim();
      if (/[\u0900-\u0D7F]/.test(raw)) { done++; return; } /* the screen asked TB.t itself */
      if (!/[A-Za-z]/.test(raw)) return;
      const bad = [];
      const r = look(raw, c, !!(n.parentElement && n.parentElement.closest('button, .btn')), (s) => { if (isLabel(s)) bad.push(s); });
      if (bad.length) bad.forEach((s) => miss.set(s, (miss.get(s) || 0) + 1)); else if (r != null) done++;
    });
    let left = 0; miss.forEach((v) => { left += v; });
    return { done, left, pct: done + left ? (done / (done + left)) * 100 : 100, miss: [...miss.keys()] };
  };
  /* run fn as if k were the current language, for counting a screen drawn off the page */
  TB.withLang = (k, fn) => { const o = lang; lang = k; try { return fn(); } finally { lang = o; } };
  function showMissing() {
    let b = document.getElementById('lang-miss');
    if (!b) { b = document.createElement('details'); b.id = 'lang-miss'; b.open = true; b.setAttribute('translate', 'no'); document.body.appendChild(b); }
    if (lang === 'en') { b.innerHTML = '<summary>Everything is in English. Pick another language to see what is missing.</summary>'; obs.takeRecords(); return; }
    const page = document.getElementById('page'), r = TB.langScan(page, lang);
    b.innerHTML = `<summary>${cur().en}: ${Math.round(r.pct)}% of the label text on this screen. ${r.miss.length} not translated</summary><ol>${r.miss.map((s) => `<li>${TB.esc(s)}</li>`).join('')}</ol>`;
    obs.takeRecords();
  }

  /* ---------- fonts and room for the four scripts (system fonts only) ---------- */
  const css = document.createElement('style');
  css.textContent = `
    .lang-btn { position: relative; } .lang-btn .s { display: none; font-weight: 700; }
    .lang-btn select#sel-lang { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; opacity: 0; cursor: pointer; font-size: 16px; }
    .lang-btn:focus-within { outline: 2px solid var(--brand); outline-offset: 2px; }
    #lang-miss { position: fixed; right: 12px; bottom: 12px; z-index: 40; width: min(420px, calc(100vw - 24px)); background: var(--surface); border: 1px solid var(--line-strong); border-radius: 10px; box-shadow: var(--shadow); font-size: 12.5px; }
    #lang-miss summary { padding: 9px 12px; font-weight: 650; color: var(--head); cursor: pointer; } #lang-miss ol { margin: 0; padding: 0 12px 10px 36px; max-height: 38vh; overflow: auto; }
    /* the top bar stays on one row from 1201 px up: theme and WhatsApp become icons (they have a title), selects get narrower */
    @media (max-width: 1500px) { .theme-btn .t, .wa-btn .t, .lang-btn .bi { display: none; } }
    @media (min-width: 1201px) and (max-width: 1500px) { .top { gap: 8px; padding-left: 20px; padding-right: 20px; } .top .search { flex: 1 1 130px; } .top-ctl { gap: 8px; flex: 0 1 auto; min-width: 0; } .top-ctl select { width: 112px; } .top .sp { flex: 0 0 0; } }
    @media (min-width: 1201px) and (max-width: 1300px) { .top-ctl select { width: 96px; } .top .tog { font-size: 11.5px; } .lang-btn .t { display: none; } .lang-btn .s { display: inline; } }
    /* narrower than that: search and buttons on the first row, all the selects on one row below */
    @media (min-width: 601px) and (max-width: 1200px) {
      .top .search { order: 1; flex: 1 1 200px; max-width: none; } .top > .btn { order: 2; } .top > .btn.menu-btn { order: 0; }
      .top-ctl { order: 5; flex: 1 1 100%; flex-wrap: nowrap; gap: 10px; } .top-ctl label:not(.tog) { flex: 1 1 0; min-width: 0; flex-direction: column; align-items: stretch; gap: 1px; } .top-ctl select { width: 100%; max-width: none; }
      .top .tog { white-space: normal; font-size: 12px; line-height: 1.25; max-width: 104px; } .top .sp { display: none; }
    }
    @media (max-width: 1024px) { .btn.lang-btn { order: 2; height: 40px; } }
    @media (max-width: 600px) { .top-brand { flex: 1 1 0; } }
    @media (max-width: 380px) { .top { column-gap: 5px; } }
    @media (max-width: 600px) { .btn.lang-btn { width: 40px; padding: 0; justify-content: center; } .lang-btn .t { display: none; } .lang-btn .s { display: inline; } }
    @media print { #lang-miss { display: none; } }
    html:is([lang="hi"], [lang="mr"]) { --f-ui: "Avenir Next", "Kohinoor Devanagari", "Nirmala UI", "Noto Sans Devanagari", "Devanagari Sangam MN", Mangal, system-ui, sans-serif; }
    html[lang="ta"] { --f-ui: "Avenir Next", "Tamil Sangam MN", "Nirmala UI", "Noto Sans Tamil", Latha, system-ui, sans-serif; }
    html[lang="te"] { --f-ui: "Avenir Next", "Kohinoor Telugu", "Nirmala UI", "Noto Sans Telugu", "Telugu Sangam MN", Gautami, system-ui, sans-serif; }
    /* letter spacing breaks the joined scripts, and tight lines cut the marks above and below the letters */
    html:not([lang="en"]) body, html:not([lang="en"]) body *:not(.tag) { letter-spacing: 0; }
    html:not([lang="en"]) body { line-height: 1.55; }
    html:not([lang="en"]) :is(.ph h1, .brand b, .kpi .l, .bigbtn, .btn, .pill, .stage, .chip, .tabs button, .tbl th, .nav-h) { line-height: 1.45; }
    html:not([lang="en"]) .top .search input { font-family: var(--f-ui); }
    html:not([lang="en"]) .nav-h { font-size: 12px; }
    html:not([lang="en"]) .nav-g a .lbl { white-space: normal; overflow: visible; line-height: 1.4; }
    html:not([lang="en"]) .btn { height: auto; min-height: 34px; padding-top: 3px; padding-bottom: 3px; }
    html:not([lang="en"]) .btn.sm { min-height: 28px; }
    @media (max-width: 1024px) { html:not([lang="en"]) .top > .btn { min-height: 40px; } }
    @media (max-width: 600px) { html:not([lang="en"]) .btn { min-height: 40px; white-space: normal; } html:not([lang="en"]) .btn.sm { min-height: 34px; } }`;
  document.head.appendChild(css);
  document.documentElement.lang = lang;
  TB.langStart = () => { if (lang !== 'en') use(lang); }; /* after the shell is drawn */
})();
