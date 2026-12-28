/* Towel weight in product names: GSM or grams per piece. ONE setting for all companies.
   Loaded after assets/app.js and before assets/i18n.js, so a name is changed first and translated after.

     TB.wtMode()          'gsm' (default) or 'g'
     TB.setWt('g')        saves the choice (localStorage key tb-wt) and draws the screen again. Super admin and admin only
     TB.canSetWt()        may this role change it
     TB.wtText(product)   what to show for one product: "400 GSM" or "375 g"
     #/finishing?wt=g     opens in grams for this visit only (not saved). ?wt=gsm forces GSM

   The grams are always the "weight a piece" of the product master (DB.products, field wt).

   How a screen follows the setting without touching it: in grams mode every drawn text is walked, and "<n> GSM" becomes
   the weight of the product it names. The size is read from the same text, else from the row or card around it.
   In GSM mode nothing is walked and nothing is changed.

   What keeps GSM: anything inside .wt-keep (recipe, spec sample), the check chips and formula lines of assets/calc.js,
   and a text that already shows both, like "520 g · 450 GSM". */
(function () {
  const TB = window.TB;
  if (!TB) return;
  const KEY = 'tb-wt', ok = (m) => m === 'gsm' || m === 'g';
  let mode = 'gsm', linkSeen = null;
  try { const s = localStorage.getItem(KEY); if (ok(s)) mode = s; } catch (e) { /* blocked: works for this visit */ }

  const products = () => (window.DB && window.DB.products) || [];
  TB.wtMode = () => mode;
  TB.canSetWt = () => ['super', 'admin'].includes(TB.state.role);
  TB.wtText = (p) => (mode === 'g' ? `${Math.round(p.wt)} g` : p.quality);

  /* ---------- which product does this "<n> GSM" name ---------- */
  const GSM = /\b(\d{3}) GSM\b/g, SIZE = /(\d+) × (\d+)/g;
  const KINDS = ['hand towel', 'face towel', 'napkin', 'bath towel', 'dobby border', 'plain dobby'];
  const sizeOf = (p) => p.size.replace(' in', '');
  const kindHit = (p, s) => KINDS.some((k) => s.includes(k) && `${p.name} ${p.design}`.toLowerCase().includes(k));
  const weights = (list) => [...new Set(list.map((p) => p.wt))];
  /* the products that fit the words in s: by size first, then by kind of towel */
  function narrow(list, s) {
    const low = s.toLowerCase(), bySize = list.filter((p) => s.includes(sizeOf(p)));
    if (weights(bySize).length === 1) return bySize;
    const from = bySize.length ? bySize : list, byKind = from.filter((p) => kindHit(p, low));
    return byKind.length ? byKind : bySize;
  }
  /* text of a row or card, with what the form boxes in it say */
  function around(n) {
    if (n.nodeType === 3) return n.nodeValue;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) return ` ${n.value} `;
    if (/^(STYLE|SCRIPT)$/.test(n.tagName)) return '';
    return [...n.childNodes].map(around).join(' ');
  }
  function grams(gsm, s, at, el) {
    let list = products().filter((p) => parseInt(p.quality, 10) === gsm);
    /* a size in the same text: the last one before the GSM, else the first one after it */
    const sizes = [...s.matchAll(SIZE)], z = sizes.filter((m) => m.index < at).pop() || sizes[0];
    if (z) {
      const own = list.filter((p) => sizeOf(p) === z[0]);
      return own.length ? own[0].wt : gsm * z[1] * z[2] * 0.0254 * 0.0254; /* a size that is not in the master: formula 14 */
    }
    if (!list.length) return null;
    /* no size: the kind of towel named last before the GSM, else the first one after it */
    const low = s.toLowerCase(), near = (t, last) => KINDS.map((k) => [last ? t.lastIndexOf(k) : t.indexOf(k), k]).filter((x) => x[0] >= 0).sort((x, y) => (last ? y[0] - x[0] : x[0] - y[0]))[0];
    const kind = near(low.slice(0, at), true) || near(low.slice(at), false), own = kind ? narrow(list, kind[1]) : list.filter((p) => s.includes(p.design));
    if (own.length) list = own;
    for (let e = el; e && e.id !== 'page' && weights(list).length > 1; e = e.parentElement) {
      const hit = narrow(list, around(e));
      if (hit.length) { list = hit; if (weights(hit).length > 1) break; }
    }
    return list[0].wt;
  }
  function change(s, el) {
    return s.replace(GSM, (m, gsm, at) => {
      if (/\d g\b[^·,]*( · |, )$/.test(s.slice(0, at))) return m; /* already shows both */
      const g = grams(Number(gsm), s, at, el);
      return g == null ? m : `${Math.round(g)} g`;
    });
  }

  /* ---------- the walk over drawn text ---------- */
  const KEEP = 'script, style, .wt-keep, .cl-chip, .cl-f, .cl-how', ATTRS = ['title', 'placeholder', 'aria-label'];
  const has = (s) => !!s && s.includes(' GSM');
  function onText(n) {
    const s = n.nodeValue, p = n.parentElement;
    if (!has(s) || !p) return;
    const out = change(s, p);
    if (out === s) return;
    if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.textContent.trim()); /* forms keep the same value */
    n.nodeValue = out;
  }
  function onEl(el) {
    for (const a of ATTRS) { const s = el.getAttribute(a); if (has(s)) { const out = change(s, el); if (out !== s) el.setAttribute(a, out); } }
    if (/^(INPUT|TEXTAREA)$/.test(el.tagName) && has(el.value) && el.value === el.defaultValue) el.value = change(el.value, el.parentElement);
  }
  function walk(root) {
    if (root.nodeType === 3) { if (root.parentElement && !root.parentElement.closest(KEEP)) onText(root); return; }
    if (root.nodeType !== 1 || root.closest(KEEP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: (n) => (n.nodeType === 1 && n.matches(KEEP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    for (let n = root; n; n = w.nextNode()) { if (n.nodeType === 3) onText(n); else onEl(n); }
  }
  /* anything drawn later (a tab, a dialog, a filtered table) is changed as it appears, before it is painted */
  const obs = new MutationObserver((list) => {
    const roots = new Set();
    for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach((n) => roots.add(n)); else roots.add(m.target); }
    roots.forEach((n) => { if (n.isConnected) walk(n); });
    obs.takeRecords(); /* our own changes */
  });
  function use(m) {
    mode = m;
    obs.disconnect();
    if (m === 'g') obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  TB.setWt = (m) => {
    if (!ok(m) || !TB.canSetWt()) return;
    try { localStorage.setItem(KEY, m); } catch (e) { /* works for this visit */ }
    const y = window.scrollY;
    use(m);
    TB.render(); window.scrollTo(0, y);
  };
  /* called at the start of every render: ?wt= in the link, once per link, so the setting still wins afterwards */
  TB.wtFromLink = (params) => {
    if (ok(params.wt) && linkSeen !== location.hash) { linkSeen = location.hash; use(params.wt); }
  };
  use(mode);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-setwt]'); if (b) TB.setWt(b.dataset.setwt); });
})();
