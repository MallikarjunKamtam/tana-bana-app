/* Stock planning: which colour, size and SKU to make faster, slower or not at all, and the material the top sellers need.
   Data, rules and advice come from assets/stock.js. Links: ?tab=sku|top|mat|pace|rules, ?st=low|run|high|dead|old, ?sku=<id>. CSS prefix: sp-. */
(function () {
  const T = { tab: 'sku', co: 'all', prod: 'all', size: 'all', col: 'all', st: 'all', q: '', by: 'pcs', sku: '', group: 'col', set: {}, hash: '', mv: 'buy' };
  const group = () => typeof TB.coList === 'function' && TB.coList().length > 1;
  const n = TB.n, esc = TB.esc;
  const css = `<style>
    .sp-al { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
    .sp-al button { text-align: left; border: 1px solid var(--line); border-top: 3px solid var(--c); border-radius: var(--r); background: var(--surface); box-shadow: var(--shadow); padding: 11px 13px; cursor: pointer; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .sp-al button:hover { border-color: var(--line-strong); border-top-color: var(--c); } .sp-al button.on { outline: 2px solid var(--brand); outline-offset: -1px; }
    .sp-al .l { font-size: 12.5px; font-weight: 650; color: var(--c); } .sp-al .v { font-size: 25px; font-weight: 700; color: var(--head); line-height: 1.15; font-variant-numeric: tabular-nums; } .sp-al .v small { font-size: 12.5px; color: var(--muted); font-weight: 600; margin-left: 4px; }
    .sp-al .s { font-size: 12px; color: var(--muted); } .sp-al .s b { color: var(--text); font-weight: 600; }
    .sp-sum { display: flex; flex-wrap: wrap; gap: 6px 22px; padding: 10px 14px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); font-size: 13px; } .sp-sum b { font-variant-numeric: tabular-nums; }
    .sp-f { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px 16px; border-bottom: 1px solid var(--line-2); align-items: center; }
    .sp-f select, .sp-f input { height: 32px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); padding: 0 9px; font-size: 13px; max-width: 100%; } .sp-f input { flex: 1 1 150px; min-width: 0; max-width: 220px; }
    .sp-name { display: flex; gap: 2px; align-items: baseline; min-width: 170px; } .sp-name b { font-weight: 650; }
    .sp-adv { min-width: 230px; max-width: 330px; white-space: normal; } .sp-adv > b { display: block; } .sp-adv.more > b { color: var(--bad); } .sp-adv.block > b { color: var(--warn); } .sp-adv.less > b, .sp-adv.hold > b { color: var(--info); } .sp-adv.same > b { color: var(--ok); } .sp-adv.stop > b { color: var(--muted); }
    .sp-adv > span { font-size: 12px; color: var(--muted); } .sp-adv summary { cursor: pointer; color: var(--brand); font-size: 12px; font-weight: 600; padding: 2px 0; } .sp-adv details p { font-size: 12px; line-height: 1.5; color: var(--text); background: var(--surface-2); border: 1px solid var(--line-2); border-radius: 7px; padding: 7px 9px; font-variant-numeric: tabular-nums; }
    .sp-mk { display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; white-space: nowrap; } .sp-m .sp-mk { flex-direction: row; flex-wrap: wrap; gap: 4px 12px; margin: 8px 0; } .sp-mk .sub { color: var(--muted); }
    .sp-name .sub { display: block; color: var(--muted); font-size: 11.5px; font-weight: 400; }
    .sp-cv { min-width: 120px; } .sp-cv .meter { margin: 5px 0 3px; } .sp-cv small { color: var(--muted); font-size: 11.5px; }
    .sp-m { border-bottom: 1px solid var(--line-2); padding: 12px; } .sp-m:last-child { border: 0; } .sp-m .h { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; } .sp-m .g { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px 10px; margin: 9px 0; } .sp-m .g span { font-size: 11.5px; color: var(--muted); display: block; } .sp-m .g b { font-variant-numeric: tabular-nums; } .sp-m .sp-adv { max-width: none; min-width: 0; }
    .sp-top { display: grid; grid-template-columns: minmax(300px, 390px) minmax(0, 1fr); gap: 16px; align-items: start; }
    .sp-rk { display: grid; grid-template-columns: 22px minmax(0, 1fr) 74px max-content; gap: 3px 9px; align-items: center; width: 100%; text-align: left; border: 0; border-bottom: 1px solid var(--line-2); background: transparent; padding: 9px 14px; cursor: pointer; } .sp-rk:last-child { border: 0; } .sp-rk:hover { background: var(--row-hover); } .sp-rk.on { background: var(--brand-soft); }
    .sp-rk > i { font-style: normal; font-weight: 700; color: var(--muted); font-size: 13px; } .sp-rk .nm { font-size: 13px; font-weight: 600; min-width: 0; } .sp-rk .nm small { display: block; color: var(--muted); font-weight: 400; font-size: 11.5px; } .sp-rk .val { text-align: right; font-weight: 650; font-size: 13px; font-variant-numeric: tabular-nums; } .sp-rk .val small { display: block; color: var(--muted); font-weight: 400; font-size: 11.5px; } .sp-rk svg { width: 74px; }
    .sp-hd { display: flex; flex-wrap: wrap; gap: 8px 26px; padding: 12px 16px; border-bottom: 1px solid var(--line-2); } .sp-hd div span { display: block; font-size: 11.5px; color: var(--muted); } .sp-hd div b { font-size: 16px; color: var(--head); font-variant-numeric: tabular-nums; }
    .sp-dep { display: flex; flex-wrap: wrap; gap: 4px 5px; min-width: 210px; max-width: 320px; } .sp-dep span { font-size: 11.5px; padding: 1px 7px; border-radius: 5px; background: var(--surface-2); border: 1px solid var(--line-2); white-space: nowrap; } .sp-dep .sk-dot { width: 9px; height: 9px; vertical-align: 0; margin-right: 4px; }
    .sp-wrap { white-space: normal; min-width: 150px; max-width: 230px; }
    .sp-pc { display: grid; grid-template-columns: minmax(150px, 1.3fr) 104px 118px minmax(190px, 1.5fr) minmax(150px, 1fr); gap: 8px 16px; align-items: center; padding: 11px 16px; border-bottom: 1px solid var(--line-2); font-size: 13px; } .sp-pc:last-child { border: 0; } .sp-pc > div { min-width: 0; } .sp-pc small { display: block; color: var(--muted); font-size: 11.5px; } .sp-pc .n { font-variant-numeric: tabular-nums; }
    .sp-ctl { display: grid; grid-template-columns: minmax(0, 1fr) 82px; gap: 8px; align-items: center; } .sp-ctl input[type="range"] { width: 100%; accent-color: var(--brand); min-width: 0; } .sp-ctl input[type="number"] { height: 32px; width: 100%; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); padding: 0 6px; font-size: 13px; text-align: right; }
    .sp-go { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 14px; }
    @media (max-width: 1100px) { .sp-al { grid-template-columns: repeat(3, minmax(0, 1fr)); } .sp-top { grid-template-columns: minmax(0, 1fr); } .sp-pc { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .sp-pc .c { grid-column: 1 / -1; } }
    @media (max-width: 600px) { .sp-al { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .sp-al button:first-child { grid-column: 1 / -1; } .sp-f { padding: 10px 12px; } .sp-f select { flex: 1 1 calc(50% - 8px); height: 40px; min-width: 0; } .sp-f input { flex: 1 1 100%; max-width: none; height: 40px; } .sp-pc { padding: 11px 12px; } .sp-ctl input[type="number"] { height: 40px; } .sp-ctl input[type="range"] { height: 34px; } .sp-hd { gap: 8px 18px; padding: 12px; } }
  </style>`;
  const S = () => TB.stock, days = (x) => S().days(x);
  const names = (rs, k = 3) => rs.slice(0, k).map((r) => `${r.col} ${r.size}`).join(', ') + (rs.length > k ? ` and ${rs.length - k} more` : '');
  const nm = (r) => `<span class="sp-name">${S().dot(r.col)}<span><b>${esc(r.col)}, ${esc(r.name.toLowerCase().replace('peacock', 'Peacock').replace('paisley', 'Paisley'))}</b><span class="sub">${r.size} in · ${r.gsm}</span><span class="sub mono">${r.id}</span></span></span>`;
  const isOld = (r) => r.stock > 0 && r.age > S().R.old;
  const inSt = (r) => T.st === 'all' || (T.st === 'run' ? r.runsOut : T.st === 'old' ? isOld(r) : r.st === T.st);
  const picked = (D) => D.sorted.filter((r) => (T.co === 'all' || S().weaves(r, T.co)) && (T.prod === 'all' || r.name === T.prod) && (T.size === 'all' || r.size === T.size) && (T.col === 'all' || r.col === T.col) && inSt(r) && (!T.q || (r.full + ' ' + r.id).toLowerCase().includes(T.q.toLowerCase())));

  const cover = (r) => { const R = S().R; if (r.idle) return `<div class="sp-cv"><b>No sale</b><br><small>for ${r.last} days</small></div>`; const mx = R.max * 1.25, tone = r.st === 'low' || r.cover < R.min ? 'bad' : r.cover > R.max ? 'warn' : 'ok';
    return `<div class="sp-cv"><b>${days(r.cover)}</b>${TB.meter((r.cover / mx) * 100, { bare: true, tone, mark: (R.min / mx) * 100 })}<small>keep ${n(r.min)} to ${n(r.max)} pcs</small></div>`; };
  const wip = (r) => { const p = [[r.looms ? `${r.looms} loom${r.looms > 1 ? 's' : ''}` : 'looms', r.onLoom], ['grey rolls', r.onGrey], ['dyeing', r.onDye], ['finishing', r.onFin]].filter((x) => x[1]); return r.wip ? `<b>${n(r.wip)}</b>${p.map((x) => `<span class="sub">${x[0]} ${n(x[1])}</span>`).join('')}` : '<span class="muted">Nothing</span>'; };
  /* who weaves it (looms now) and who keeps it */
  const maker = (r) => { const cs = [...new Set([r.co].concat(Object.keys(r.on)))]; return `<div class="sp-mk">${cs.map((c) => `<span>${TB.coTag(c)} ${r.on[c] ? `${r.on[c]} loom${r.on[c] > 1 ? 's' : ''}` : 'no loom now'}</span>`).join('')}<span class="sub">kept at ${TB.coTag(S().holder())}</span></div>`; };
  const adv = (r) => `<div class="sp-adv ${r.go}"><b>${esc(r.t)}</b><span>${esc(r.d)}</span><details><summary>The number behind it</summary><p>${esc(r.why)}</p></details></div>`;
  const list = (D) => {
    const rs = picked(D), money = S().money();
    if (!rs.length) return '<div class="empty">No SKU fits these filters.</div>';
    if (TB.isPhone()) return rs.map((r) => `<div class="sp-m"><div class="h">${nm(r)}${S().pill(r.st)}</div><div class="g"><div><span>Stock now</span><b>${n(r.stock)}</b></div><div><span>Sale a day</span><b>${n(r.d30)}</b></div><div><span>Lasts</span><b>${r.idle ? 'No sale' : days(r.cover)}</b></div><div><span>Promised</span><b>${n(r.res)}</b></div><div><span>In production</span><b>${n(r.wip)}</b></div><div><span>In 30 days</span><b class="${r.end < 0 ? 'badc' : ''}">${n(r.end)}</b></div></div>${group() ? maker(r) : ''}${adv(r)}</div>`).join('');
    const cols = [
      { k: 'n', t: 'SKU', f: (v, r) => nm(r) }, { k: 's', t: 'Status', f: (v, r) => S().pill(r.st) },
      { k: 'a', t: 'What to do', f: (v, r) => adv(r) },
      { k: 'c', t: 'Stock lasts', f: (v, r) => cover(r) },
      { k: 'q', t: 'Stock now', num: true, f: (v, r) => `<b>${n(r.stock)}</b>${r.res ? `<span class="sub">promised ${n(r.res)}</span>` : ''}<span class="sub">${r.bale ? 'in bales' : 'on shelves'}</span>` },
      { k: 'd', t: 'Sale a day', num: true, f: (v, r) => `<b>${n(r.d30)}</b><span class="sub">90 days: ${n(r.d90)}</span>${r.order ? `<span class="sub">open order ${n(r.order)}</span>` : ''}` },
      { k: 'w', t: 'In production', num: true, f: (v, r) => wip(r) },
      { k: 'e', t: 'In 30 days', num: true, f: (v, r) => `<b class="${r.end < 0 ? 'badc' : ''}">${n(r.end)}</b><span class="sub">${r.idle ? '' : r.end < 0 ? 'short' : days(r.endCover)}</span>` },
    ];
    if (group()) cols.push({ k: 'mk', t: 'Woven by, kept at', f: (v, r) => maker(r) });
    if (money) cols.push({ k: 'v', t: 'Stock value', num: true, f: (v, r) => TB.inr(r.stock * r.cost) + (r.stuck ? `<span class="sub">${TB.cr(r.stuck)} too much</span>` : '') });
    return TB.table({ cols, rows: rs, foot: Object.assign({ n: rs.length + ' SKUs', q: n(S().sum(rs, (r) => r.stock)), d: n(S().sum(rs, (r) => r.d30)), w: n(S().sum(rs, (r) => r.wip)), e: '' }, money ? { v: TB.inr(S().sum(rs, (r) => r.stock * r.cost)) } : {}) });
  };

  /* ---------- tab 1: SKUs ---------- */
  const skuTab = (D) => {
    const money = S().money(), R = S().R, sel = (k, all, opts, label) => `<select data-sp="${k}" aria-label="${label}"><option value="all">${all}</option>${opts.map(([v, t]) => `<option value="${esc(v)}"${T[k] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    const uniq = (f) => [...new Set(D.rows.map(f))].map((x) => [x, x]);
    const card = TB.card({ title: 'Every SKU, most urgent first', sub: 'SKU = product, size, colour and quality. Stock lasts = (stock − promised) ÷ sale a day.', flush: true, body: `<div class="sp-f">
      ${group() && !D.part ? sel('co', 'Woven by any company', S().companies().map((c) => [c.id, 'Woven by ' + c.name]), 'Company that weaves it') : ''}${sel('prod', 'All products', uniq((r) => r.name), 'Product')}${sel('size', 'All sizes', uniq((r) => r.size), 'Size')}${sel('col', 'All colours', uniq((r) => r.col), 'Colour')}
      ${sel('st', 'Any status', [['low', 'Low'], ['run', 'Runs out before next lot'], ['watch', 'Watch'], ['ok', 'Healthy'], ['high', 'High'], ['dead', 'Dead'], ['old', 'Old stock']], 'Status')}<input type="search" data-sp="q" value="${esc(T.q)}" placeholder="Search colour or code" aria-label="Search SKU"></div><div id="sp-list">${list(D)}</div>` });
    const tot = S().sum(D.age, (a) => a.pcs), C5 = ['#17845a', '#1f97a6', '#e9ac1c', '#e07b2e', '#c2362c'];
    const age = TB.card({ title: 'How old is the stock', sub: `${n(tot)} pieces by days since packing or folding`, body: TB.hbars(D.age.map((a, i) => ({ t: a.t, v: a.pcs, c: C5[i], sub: money ? TB.cr(a.val) : TB.pct((a.pcs / (tot || 1)) * 100) })), { max: Math.max(1, ...D.age.map((a) => a.pcs)), fmt: (v) => n(v) + ' pcs' }) });
    const how = TB.card({ title: 'How the status is set', body: TB.dl([['Low', `lasts under ${R.min} days`], ['Watch', 'close to low, will be low in 30 days, or its yarn is blocked'], ['Healthy', `between ${R.min} and ${R.max} days`], ['High', `over ${R.max} days, counting what is in production`], ['Dead', `no sale for ${R.dead} days`]]) + `<p class="sm muted" style="margin-top:10px">An open order that is bigger than the normal sale counts as the sale. You can change every number in <a href="#/stock-plan?tab=rules">Rules</a>.</p>` });
    const bale = S().sum(D.rows.filter((r) => r.bale), (r) => r.stock), sh = S().sum(D.rows, (r) => r.stock) - bale;
    return `<div class="stack">${card}<div class="grid g2">${age}${how}</div>${TB.note(`Bale stock is ${n(bale)} pcs, the same as on Towel stock. The ${n(sh)} pcs "on shelves" are folded towels in smaller colours that are not in bales yet. They are sample data for this screen. Grey rolls in store weigh ${n(S().sum(Object.values(TB.grp.STOCKROWS.find((x) => x.st === 'roll').kg), (x) => x))} kg. Plain rolls have no colour before dyeing, so only the rolls already planned for a colour are in "In production". Do you keep such loose stock?`)}</div>`;
  };

  /* ---------- tab 2: top sellers ---------- */
  const lasts = (m) => `<b class="${m.tone === 'bad' ? 'badc' : m.tone === 'warn' ? 'warnc' : ''}">${days(m.cover)}</b>${m.coming ? `<span class="sub">${days(m.coverAll)} with what is coming</span>` : ''}`;
  const stockOf = (m) => `<b class="${m.ok ? '' : 'badc'}">${n(m.ok)} ${m.u}</b>${m.hold ? `<span class="sub badc">${n(m.hold)} ${m.u} on hold, not usable</span>` : ''}${S().loans(m).filter((x) => x.bal > 0).map((x) => `<span class="sub"><a href="#/loans?loan=${x.l.no}">${n(x.bal)} ${x.l.u} lent</a> ${TB.coTag(x.l.from)} to ${TB.coTag(x.l.to)}</span>`).join('')}`;
  const come = (m) => (m.coming ? `${n(m.coming)} ${m.u}<span class="sub">${m.eta}</span>` : '<span class="muted">Nothing</span>');
  const by = (m) => `<b class="${m.tone === 'bad' ? 'badc' : m.tone === 'warn' ? 'warnc' : ''}">${m.by}</b><span class="sub">${m.late ? `${-m.orderIn} days late` : `takes ${m.leadD} days`}</span>`;
  const topTab = (D) => {
    const money = S().money(), val = T.by === 'val' && money, top = D.top(val ? 'val' : 'pcs'), all = S().sum(D.rows, (r) => r.d30 * (val ? r.price : 1)), cur = top.find((r) => r.id === T.sku) || top[0], H = S().H, C = TB.calc;
    if (!cur) return '<div class="empty">No sale in the last 30 days, so there is no top seller yet.</div>';
    const rank = TB.card({ title: 'Top 10 sellers', sub: 'Last 30 days · line = 12 weeks', flush: true, right: money ? `<div class="seg"><button type="button" data-sp-by="pcs" class="${val ? '' : 'on'}">Pieces</button><button type="button" data-sp-by="val" class="${val ? 'on' : ''}">Value</button></div>` : '',
      body: top.map((r, i) => `<button type="button" class="sp-rk${r === cur ? ' on' : ''}" data-sp-sku="${r.id}" aria-pressed="${r === cur}"><i>${i + 1}</i><span class="nm">${S().dot(r.col)}${esc(r.col)}, ${r.size}<small>${esc(r.name)} · ${S().ST[r.st][0].toLowerCase()}, ${days(r.cover)}</small></span>${TB.spark(S().trend(r))}<span class="val">${val ? TB.cr(r.d30 * 30 * r.price) : n(r.d30 * 30)}<small>${TB.pct(((r.d30 * (val ? r.price : 1)) / all) * 100)} of sale</small></span></button>`).join('') });
    const noRec = !cur.rec;
    const need = cur.need.filter((m) => !m.cap), shared = (m) => top.filter((r) => m.per(r) > 0);
    const rows = need.map((m) => ({ m, q: m.per(cur) * cur.sale * H }));
    const dye = cur.need.find((m) => m.cap), sets = cur.rec ? (cur.sale * H * cur.rec.pieceM) / (C.acrossFor(cur.sku, { c1: 'JP', c2: 'DR', c3: 'JR' }[cur.co]) * S().SETM) : 0, have = S().SETS[cur.sku] || 0;
    const tbl = TB.table({ cols: [
      { k: 'm', t: 'Material', f: (m) => `<b>${m.t}</b><span class="sub">${m.kind}</span>${shared(m).length > 1 ? TB.pill(`shared by ${shared(m).length} top sellers`, 'info') : ''}` },
      { k: 'q', t: 'This SKU needs', num: true, f: (v, x) => `<b>${n(v, v < 100 ? 1 : 0)} ${x.m.u}</b><span class="sub">for 30 days of sale</span>` },
      { k: 's', t: 'Usable now', num: true, f: (v, x) => stockOf(x.m) }, { k: 'c', t: 'On the way', num: true, f: (v, x) => come(x.m) },
      { k: 'l', t: 'Lasts, all products', num: true, f: (v, x) => lasts(x.m) }, { k: 'h', t: 'Short in 30 days', num: true, f: (v, x) => (x.m.short > 0.5 ? `<b class="badc">${n(x.m.short)} ${x.m.u}</b><span class="sub">all products</span>` : '<span class="good b">Enough</span>') },
      { k: 'b', t: 'Order by', nowrap: true, f: (v, x) => by(x.m) },
    ], rows });
    const p = cur.per, beamShort = Math.max(0, Math.ceil(sets) - have);
    const extra = `<div class="grid g2" style="padding:14px 16px">${C.box('Beams', `<b>${n(have)} of ${Math.ceil(sets)} beam sets ready</b><br><span class="muted">${beamShort ? `Warp ${beamShort} more in the next 30 days. The first one by ${S().date(Math.max(0, cur.w.left ? 4 : 0))}.` : 'Enough beams for 30 days.'} One set gives about ${n(S().SETM)} m of cloth.</span>`)}${dye ? C.box('Dyeing jobwork', `<b>${n(cur.sale * H * dye.per(cur))} kg to dye in 30 days</b><br><span class="muted">All products need ${n(dye.day)} kg a day. The two dye houses take about ${n(S().R.dyeCap)} kg a day, so they are ${TB.pct(dye.load, 0)} full. They bring the dyes and chemicals.</span>`) : C.box('Dyeing jobwork', '<b>Not needed</b><br><span class="muted">This towel is yarn dyed. The colours come in with the yarn.</span>')}</div>`;
    const hero = cur.coastal ? `<p class="sm muted" style="padding:0 16px 14px">Example: INV-1182 to Coastal Linen Traders was 3,000 of these, ${TB.inr(155).replace(/₹155/, money ? '₹155 a piece' : 'price hidden')}. It took ${n((3000 * p.total) / 1000)} kg of yarn at ${n(p.total)} g a towel.</p>` : '';
    const detail = TB.card({ title: `What ${cur.col.toLowerCase()} ${cur.name.toLowerCase().replace('peacock', 'Peacock').replace('paisley', 'Paisley')} ${cur.size} needs`, sub: noRec ? 'The yarn recipe is not entered yet, so the yarn cannot be worked out. Enter it on Products.' : `Yarn per good towel ${n(p.total)} g: pile ${n(p.pile)}, ground ${n(p.ground)}, weft ${n(p.weft)}. Losses are inside.`, right: S().pill(cur.st), flush: true,
      body: `<div class="sp-hd"><div><span>Sale in 30 days</span><b>${n(cur.d30 * 30)} pcs</b></div>${money ? `<div><span>Sale value</span><b>${TB.cr(cur.d30 * 30 * cur.price)}</b></div>` : ''}<div><span>Stock lasts</span><b>${days(cur.cover)}</b></div><div><span>In production</span><b>${n(cur.wip)} pcs</b></div><div style="flex:1 1 220px">${adv(cur)}</div></div>${tbl}${noRec ? `<p style="padding:12px 16px">${TB.btn('Enter the recipe', '', '#/products')}</p>` : extra}<div style="padding:0 16px 12px">${C.how([...(noRec ? [] : [[19, `${n(cur.per.total)} g × ${n(cur.sale * H)} towels = ${n((cur.per.total * cur.sale * H) / 1000)} kg of yarn in 30 days`]]), [12, cur.speeds.map((x) => `${x.t}, ${S().co(x.co).name}: ${n(x.ppd)} towels a loom a day`).join('. ') + `. ${TB.STANDARDS.shifts} shifts of ${TB.STANDARDS.shiftHours} hours, at the efficiency of December, seconds taken off`]])}</div>${hero}` });
    return `<div class="stack"><div class="sp-top">${rank}<div style="min-width:0">${detail}</div></div>${TB.note('Every towel sold must be made again, so 30 days of sale is taken as 30 days of material. "Lasts" and "short" count all products together, because one yarn feeds many towels. Border yarn per towel is taken from real use: 190 kg went into 26 Peacock rolls. Please check that figure.')}</div>`;
  };

  /* ---------- tab 3: material watch ---------- */
  const matTab = (D) => {
    const dye = D.mats.find((m) => m.cap), ms = D.mats.filter((m) => !m.cap).sort((a, b) => a.orderIn - b.orderIn || a.coverAll - b.coverAll), hold = ms.filter((m) => m.hold);
    const dep = (m) => `<div class="sp-dep">${m.deps.slice(0, 4).map((d) => `<span>${S().dot(d.r.col)}${d.r.col} ${d.r.size}</span>`).join('')}${m.deps.length > 4 ? `<span>+ ${m.deps.length - 4} more</span>` : ''}</div>`;
    const kpis = `<div class="grid g4">${TB.kpi({ label: 'Order today', value: D.matBad.length, sub: D.matBad.slice(0, 2).map((m) => m.t.split(',')[0]).join(', ') + (D.matBad.length > 2 ? ' and more' : ''), tone: 'bad' })}${TB.kpi({ label: 'Order in the next 7 days', value: ms.filter((m) => m.tone === 'warn').length, sub: ms.filter((m) => m.tone === 'warn').map((m) => m.t).join(', ') || 'none', tone: 'warn' })}${TB.kpi({ label: 'Yarn on hold', value: n(S().sum(hold, (m) => m.hold)), unit: 'kg', sub: hold.map((m) => `${n(m.hold)} kg ${m.id === 'b40' ? 'maroon border' : '2/30s pile'}`).join(' · '), tone: 'bad' })}${TB.kpi({ label: 'Dye houses full', value: n(dye.load), unit: '%', sub: `${n(dye.day)} of ${n(S().R.dyeCap)} kg a day`, tone: dye.tone })}</div>`;
    const t = TB.table({ cols: [
      { k: 't', t: 'Material', f: (v, m) => `<div class="sp-wrap"><b>${v}</b><span class="sub">${m.kind} · ${m.sup}</span>${m.hold ? `<span class="sub badc">${m.why}. <a href="#/${m.id === 'b40' ? m.link : 'jw-control?tab=bal&lot=T-DEC26-02'}">Open</a></span>` : ''}</div>` },
      { k: 'b', t: 'Order by', nowrap: true, f: (v, m) => by(m) }, { k: 'l', t: 'Lasts', num: true, f: (v, m) => lasts(m) },
      { k: 's', t: 'Usable now', num: true, f: (v, m) => stockOf(m) }, { k: 'c', t: 'On the way', num: true, f: (v, m) => come(m) },
      { k: 'u', t: 'Use a day', num: true, f: (v, m) => `${n(m.day, m.day < 100 && m.day % 1 ? 1 : 0)} ${m.u}<span class="sub">${m.from}</span>` },
      { k: 'h', t: 'Short in 30 days', num: true, f: (v, m) => (m.short > 0.5 ? `<b class="badc">${n(m.short)} ${m.u}</b>` : '<span class="good b">Enough</span>') },
      { k: 'd', t: 'SKUs that depend on it', f: (v, m) => dep(m) }, { k: 'x', t: 'What stops if it runs out', f: (v, m) => `<div class="sp-wrap">${m.stop}</div>` },
    ], rows: ms });
    const L = S().loans(), out = L.filter((x) => x.bal > 0), seg = group() ? `<div class="seg"><button type="button" data-sp-mv="buy" class="${T.mv === 'buy' ? 'on' : ''}">To order</button><button type="button" data-sp-mv="loan" class="${T.mv === 'loan' ? 'on' : ''}">Lent and borrowed ${L.length}</button></div>` : '', co = TB.grp && TB.co ? TB.co() : 'all';
    /* one company picked: its own side of each loan. All companies: from and to */
    const side = (x) => (co === 'all' ? `${TB.coTag(x.l.from, { full: true })} lent to ${TB.coTag(x.l.to, { full: true })}` : x.l.from === co ? `Lent to ${TB.coTag(x.l.to, { full: true })}` : `Borrowed from ${TB.coTag(x.l.from, { full: true })}`);
    const what = (x) => (x.bal > 0 ? `${n(x.bal)} ${x.l.u}` : `<span class="muted">asked ${n(x.l.qty)} ${x.l.u}</span>`);
    const loanCard = () => TB.card({ title: 'Lent and borrowed between our companies', sub: 'Material to give back in kind. It is not in "Usable now" of the lender\'s store.', flush: true, right: seg, body: L.length ? TB.table({ cols: [
      { k: 'i', t: 'Material', f: (v, x) => `<b>${esc(x.l.item)}</b><span class="sub">${x.l.lot ? x.l.lot : 'no lot'}</span>` }, { k: 'w', t: 'Who', f: (v, x) => side(x) }, { k: 'q', t: 'Still to give back', num: true, f: (v, x) => `<b>${what(x)}</b>${x.back ? `<span class="sub">${n(x.back)} came back</span>` : ''}` },
      { k: 'd', t: 'Due', nowrap: true, f: (v, x) => (x.due ? x.due.replace(/ 20\d\d/, '') : '<span class="muted">not moved</span>') }, { k: 's', t: 'State', f: (v, x) => TB.pill(x.s[0], x.s[1]) }, { k: 'y', t: 'Why', f: (v, x) => `<div class="sp-wrap">${esc(x.l.why)}</div>` }, { k: 'n', t: '', f: (v, x) => TB.btn('Open', 'sm', '#/loans?loan=' + x.l.no) },
    ], rows: L }) : '<div class="empty">Nothing is lent or borrowed now.</div>' });
    const own = D.part && TB.grp ? `<p class="sm muted">All yarn sits in one store. ${co === 'all' ? '' : `Of it, ${esc(TB.coName(co))} owns ${n(TB.grp.STOCKROWS[0].kg[co] || 0)} kg yarn and ${n(TB.grp.STOCKROWS[2].kg[co] || 0)} kg twisted yarn. `}The days and dates below are for the whole store, because all companies use it.</p>` : '';
    if (group() && T.mv === 'loan') return `<div class="stack">${kpis}${loanCard()}${TB.note('A loan does not change how much the group has. It changes who must give back. The full story of each loan is in Material loans.')}</div>`;
    return `<div class="stack">${kpis}${own}${TB.card({ title: 'Materials, most urgent first', sub: 'Order by = the day it runs out, less the supplier\'s time and 2 days of safety', flush: true, right: seg + TB.btn('Goods inward', 'sm', '#/inward'), body: t })}${TB.note('Use a day is worked out from the pieces woven in December and the recipe of each towel. When the sale plan needs more than that, the plan is used. Packing and spares warns at a minimum level only. This screen looks at the days left. Yarn for napkins and party designs is not in it.')}</div>`;
  };

  /* ---------- tab 4: pace board ---------- */
  const groups = (D) => {
    const live = D.rows.filter((r) => !r.idle && r.ppd), key = { col: (r) => r.col, size: (r) => `${r.size} in`, sku: (r) => r.id }[T.group], m = new Map();
    live.forEach((r) => { const k = key(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
    return [...m].map(([k, rs]) => {
      const f = (x) => S().sum(rs, (r) => r[x]), g = { k, rs, sale: f('sale'), rate: f('rate'), base: f('free') + f('after') };
      g.ppd = g.sale / S().sum(rs, (r) => r.sale / r.ppd); g.want = Math.max(0, Math.round(g.sale + (g.sale * S().R.target - g.base) / S().H));
      g.v = g.want > g.rate * 1.1 + 1 ? 'more' : g.want < g.rate * 0.9 - 1 ? 'less' : 'hold'; g.max = Math.ceil((Math.max(g.want, g.rate, g.sale) * 2) / 10) * 10; g.set = T.set[T.group + k] == null ? g.rate : T.set[T.group + k]; g.block = rs.filter((r) => r.block);
      return g;
    }).sort((a, b) => Math.abs(b.want - b.rate) / b.ppd - Math.abs(a.want - a.rate) / a.ppd);
  };
  const effect = (g, v) => { const end = g.base + v * S().H - g.sale * S().H, c = end / g.sale, R = S().R, L = v / g.ppd; return { c, tone: c < R.min ? 'bad' : c > R.max ? 'warn' : 'ok', html: `<b class="n">${end < 0 ? 'Runs out' : days(c)}</b> <span class="muted">in 30 days</span>${TB.meter((c / (R.max * 1.25)) * 100, { bare: true, tone: c < R.min ? 'bad' : c > R.max ? 'warn' : 'ok', mark: (R.min / (R.max * 1.25)) * 100 })}<small>needs ${n(L, 1)} looms, now ${n(g.rate / g.ppd, 1)}</small>` }; };
  const V = { more: ['Make more', 'bad'], hold: ['Hold the pace', 'ok'], less: ['Make less', 'info'] };
  const paceTab = (D) => {
    const gs = groups(D), seg = [['col', 'By colour'], ['size', 'By size'], ['sku', 'By SKU']].map(([k, t]) => `<button type="button" data-sp-g="${k}" class="${T.group === k ? 'on' : ''}">${t}</button>`).join('');
    return `<div class="stack">${TB.card({ title: 'Pace board', sub: 'Move the control to see how many days the stock will last. Nothing is saved and no loom changes.', flush: true, right: `<div class="seg">${seg}</div>`,
      body: `<div>${gs.map((g, i) => `<div class="sp-pc" data-i="${i}"><div>${T.group === 'sku' ? nm(g.rs[0]) : `${T.group === 'col' ? S().dot(g.k) : ''}<b>${esc(g.k)}</b><small>${g.rs.length} SKU${g.rs.length > 1 ? 's' : ''} · ${g.rs.filter((r) => r.st === 'low').length} low, ${g.rs.filter((r) => r.st === 'high').length} high</small>`}</div>
        <div>${TB.pill(V[g.v][0], V[g.v][1])}${g.block.length ? `<small class="warnc">${g.block.length > 1 || T.group !== 'sku' ? g.block.length + ' wait' + (g.block.length > 1 ? '' : 's') : 'waits'} for yarn</small>` : ''}</div>
        <div class="n">Now <b>${n(g.rate)}</b> a day<small>sale ${n(g.sale)} a day</small></div>
        <div class="c"><div class="sp-ctl"><input type="range" min="0" max="${g.max}" step="1" value="${Math.round(g.set)}" data-sp-r aria-label="Pieces a day, ${esc(g.k)}"><input type="number" min="0" max="${g.max}" value="${Math.round(g.set)}" data-sp-n aria-label="Pieces a day, ${esc(g.k)}, number"></div><small>best for ${S().R.target} days: <a href="#" data-sp-w>${n(g.want)} a day</a></small></div>
        <div class="c" data-sp-e>${effect(g, g.set).html}</div></div>`).join('')}</div>` })}
      ${TB.note('Days in 30 days = (free stock + goods in dyeing and finishing + pace × 30 − sale × 30) ÷ sale. A colour can say "make less" while one size in it is low, so check By SKU before you move a loom. Loom numbers use the standard speed, the December efficiency of each company and the towels side by side. In the real product, should "Apply" send a task to the weaving supervisor?')}</div>`;
  };

  /* ---------- tab 5: rules ---------- */
  const RULES = [['How much to keep', [['min', 'Low below', 'days'], ['target', 'Best level', 'days'], ['max', 'High above', 'days'], ['dead', 'Dead after no sale for', 'days'], ['old', 'Old stock after', 'days'], ['catchUp', 'Catch up within', 'days'], ['safety', 'Safety before ordering', 'days']]],
    ['Our own time', [['warp', 'Warping a new beam', 'days'], ['weave', 'First roll off the loom', 'days'], ['dye', 'Dyeing', 'days'], ['finish', 'Cutting to packing', 'days'], ['dyeCap', 'Dye houses can take', 'kg a day']]],
    ['Supplier time', [['mill', '20s cotton from the mill', 'days'], ['combed', '30s combed from the mill', 'days'], ['tfo', 'TFO', 'days'], ['weft', '10s OE weft', 'days'], ['dyed', 'Dyed border yarn', 'days'], ['poly', 'Poly bags', 'days'], ['label', 'Labels', 'days'], ['cloth', 'Bale cloth', 'days'], ['carton', 'Cartons', 'days']]]];
  const rulesTab = () => `<div class="stack">${TB.card({ title: 'Rules used on this screen', sub: 'Each company sets its own. Change a number and press "Work it out again".', body: `<div class="form">${RULES.map(([h, fs]) => `<div class="form-sec">${h}</div>` + fs.map(([k, l, u]) => TB.field({ id: 'sp-' + k, l, v: S().R[k], unit: u })).join('')).join('')}</div><div class="sp-go"><button type="button" class="btn primary" data-sp-apply>Work it out again</button><button type="button" class="btn" data-sp-reset>Back to the first values</button><span class="sm muted" id="sp-said" role="status"></span></div>` })}
    ${TB.note('These are first values for the design. Border yarn takes about 6 days, as on Yarn stock. The other supplier times and the dye house capacity are assumptions. Please give the real ones. Should a top seller keep more days than a slow colour?')}</div>`;

  /* ---------- the page ---------- */
  const html = () => {
    const sc = TB.day.scope(), D = S().view(S().build(), sc.cos, !!sc.unit && window.DB.looms.some((l) => l.unit === sc.unit)), money = S().money(), low = D.by('low'), high = D.by('high'), dead = D.by('dead'), run = D.sorted.filter((r) => r.runsOut), old = D.sorted.filter(isOld).sort((a, b) => b.age - a.age), stuck = S().sum(D.rows, (r) => r.stuck);
    T.D = D;
    /* a new company: no product has stock or sale yet */
    if (!D.rows.length) return css + `<div class="stack">${TB.card({ title: 'No stock to plan yet', sub: esc(sc.name), body: `<p>Advice comes here when products are entered and the first towels are packed or sold.</p><p style="margin-top:12px">${TB.btn('Products', '', '#/products')}</p>` })}</div>`;
    const al = (k, c, l, rs, s) => `<button type="button" data-sp-st="${k}" class="${T.st === k ? 'on' : ''}" aria-pressed="${T.st === k}" style="--c:var(--${c})"><span class="l">${l}</span><span class="v">${rs.length}<small>SKU${rs.length === 1 ? '' : 's'}</small></span><span class="s">${s}</span></button>`;
    const alerts = `<div class="sp-al">${al('low', 'bad', 'Low stock', low, `<b>${names(low)}</b>`)}${al('run', 'bad', 'Out before the next lot', run, `<b>${names(run)}</b>`)}${al('high', 'info', 'Too much stock', high, money ? `<b>${TB.cr(S().sum(high, (r) => r.stuck))}</b> over the level, at making cost` : `<b>${names(high)}</b>`)}${al('dead', 'muted', `No sale for ${S().R.dead} days`, dead, `<b>${names(dead)}</b>${money ? ` · ${TB.cr(S().sum(dead, (r) => r.stuck))}` : ''}`)}${al('old', 'warn', `Older than ${S().R.old} days`, old, `<b>${n(S().sum(old, (r) => r.ages.slice(3).reduce((a, b) => a + b, 0)))} pcs</b>, oldest ${old.length ? old[0].age : 0} days`)}</div>`;
    const more = D.rows.filter((r) => r.xl > 0), less = D.rows.filter((r) => r.xl < 0), wait = D.rows.filter((r) => r.block), freed = S().sum(less, (r) => (D.part ? S().sum(sc.cos, (c) => r.on[c] || 0) : -r.xl)), ask = S().sum(more, (r) => r.xl * r.xd), give = freed * S().H;
    /* is the advice possible: loom days asked against loom days of the looms that become free in the same 30 days */
    const fit = !ask ? '' : `<span>${ask <= give ? `The free looms give <b>${n(give)}</b> loom days, enough` : `The free looms give <b class="warnc">${n(give)}</b> loom days, not enough`}</span>`, ourPcs = S().sum(D.rows, (r) => r.d30), loomPcs = S().sum(D.rows, (r) => r.rate);
    const bal = D.part ? '' : `<span>All SKUs sell <b>${n(ourPcs)}</b> a day, the looms give <b>${n(loomPcs)}</b></span>`;
    const line = `<div class="sp-sum"><span><b class="badc">${more.length}</b> to speed up, <b>${n(S().sum(more, (r) => r.xl * r.xd))}</b> loom days</span><span><b>${less.length}</b> to slow down, frees <b>${n(freed)}</b> loom${freed === 1 ? '' : 's'}</span><span><b class="warnc">${wait.length}</b> wait${wait.length === 1 ? 's' : ''} for maroon border yarn</span>${fit}${bal}${money ? `<span>Money in extra and dead stock <b>${TB.cr(stuck)}</b></span>` : ''}</div>`;
    const tab = ['sku', 'top', 'mat', 'pace', 'rules'].includes(T.tab) ? T.tab : 'sku';
    const holds = S().holder(), made = sc.cos.length === 1 ? D.rows.filter((r) => S().weaves(r, sc.cos[0])).length : 0;
    const who = group() && !sc.all ? `<div class="sp-sum"><span>${D.part ? `${sc.cos.map((c) => TB.coTag(c, { full: true })).join(' ')} weaves <b>${D.rows.length}</b> of the ${T.n} SKUs. ${TB.coTag(holds, { full: true })} keeps and sells the finished towels.` : `${sc.cos.map((c) => TB.coTag(c, { full: true })).join(' ')} ${sc.cos.length > 1 ? 'have' : 'keeps and sells'} all <b>${D.rows.length}</b> SKUs${made ? ` and weaves ${made} of them` : ''}.`}</span></div>` : '';
    return css + `<div class="stack">${who}${alerts}${line}${TB.tabs([{ k: 'sku', t: 'What to make', cnt: D.rows.length, html: skuTab(D) }, { k: 'top', t: 'Top sellers', html: topTab(D) }, { k: 'mat', t: 'Material watch', cnt: D.matBad.length, html: matTab(D) }, { k: 'pace', t: 'Pace board', html: paceTab(D) }, { k: 'rules', t: 'Rules', html: rulesTab() }], tab)}</div>`;
  };

  TB.screen({
    id: 'stock-plan', title: 'Stock planning', sub: 'Which colour, size and SKU to make faster, slower or not at all, and the material the top sellers need · 26 Dec 2026',
    actions: () => TB.btn('Towel stock', '', '#/towel-stock') + TB.btn('Yield calculator', '', '#/calc'),
    render({ params }) {
      if (T.hash !== location.hash) { T.hash = location.hash; if (params.tab) T.tab = params.tab; if (params.st) { T.st = params.st; T.tab = 'sku'; } if (params.sku) { T.sku = params.sku; T.tab = params.tab || 'top'; } }
      const co = typeof TB.co === 'function' ? TB.co() : 'all'; T.n = S().build().rows.length; if (T.top !== co) { T.top = co; T.co = 'all'; T.prod = T.size = T.col = 'all'; }
      return `<div id="sp">${html()}</div>`;
    },
    mount(el) {
      const box = el.querySelector('#sp'), redraw = () => { box.innerHTML = html(); TB.edges(box); }, relist = () => { box.querySelector('#sp-list').innerHTML = list(T.D); TB.edges(box); };
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button, a'); if (!b) return; const d = b.dataset;
        if (d.tab) { T.tab = d.tab; return; }
        if (d.spSt) { T.st = T.st === d.spSt ? 'all' : d.spSt; T.tab = 'sku'; redraw(); const c = box.querySelector('.sp-f'); if (c && T.st !== 'all') c.scrollIntoView({ block: 'nearest' }); }
        else if (d.spBy) { T.by = d.spBy; redraw(); }
        else if (d.spSku) { T.sku = d.spSku; redraw(); if (matchMedia('(max-width: 1100px)').matches) box.querySelector('.sp-top > div').scrollIntoView({ block: 'start' }); }
        else if (d.spMv) { T.mv = d.spMv; T.tab = 'mat'; redraw(); }
        else if (d.spG) { T.group = d.spG; redraw(); }
        else if (d.spW != null) { e.preventDefault(); const row = b.closest('.sp-pc'), g = groups(T.D)[row.dataset.i]; setRate(row, g, g.want); }
        else if (d.spApply != null) { let bad = false; const R = Object.assign({}, S().R); box.querySelectorAll('[id^="f-sp-"]').forEach((i) => { const k = /^f-sp-(\w+)-\d+$/.exec(i.id)[1], v = Number(i.value.replace(/,/g, '')); if (!Number.isFinite(v) || v < 0 || (!v && /min|target|max|catchUp|dyeCap/.test(k))) bad = true; R[k] = v; });
          const said = (t) => { box.querySelector('#sp-said').textContent = t; };
          if (bad) return said('Please use numbers above zero.'); if (!(R.min < R.target && R.target < R.max)) return said('Low must be less than best, and best less than high.'); S().R = R; redraw(); box.querySelector('#sp-said').textContent = 'Done. All tabs use the new rules until you reload.'; }
        else if (d.spReset != null) { S().R = Object.assign({}, S().DEF); T.set = {}; redraw(); box.querySelector('#sp-said').textContent = 'First values are back.'; }
      });
      const setRate = (row, g, v) => { v = Math.max(0, Math.min(g.max, Math.round(v) || 0)); T.set[T.group + g.k] = v; row.querySelector('[data-sp-r]').value = v; row.querySelector('[data-sp-n]').value = v; row.querySelector('[data-sp-e]').innerHTML = effect(g, v).html; };
      box.addEventListener('input', (e) => { const t = e.target, d = t.dataset; if (d.sp === 'q') { T.q = t.value; relist(); } else if (d.spR != null || (d.spN != null && t.value !== '')) { const row = t.closest('.sp-pc'); setRate(row, groups(T.D)[row.dataset.i], Number(t.value)); } });
      box.addEventListener('change', (e) => { const k = e.target.dataset.sp; if (k && k !== 'q') { T[k] = e.target.value; relist(); box.querySelectorAll('[data-sp-st]').forEach((b) => b.classList.toggle('on', b.dataset.spSt === T.st)); } });
    },
  });
})();
