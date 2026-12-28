/* Yield calculator: yarn in, towels out, and back. Every number comes from assets/calc.js (formulas, standards, recipes).
   Results are painted again on every key press. Inputs are never redrawn while someone types in them. */
TB.screen({
  id: 'calc',
  title: 'Yield calculator',
  sub: 'How much fabric and how many towels come from the yarn, and how much yarn an order needs · every result shows its formula',
  render({ db, state }) {
    const c = TB.calc, S = TB.STANDARDS;
    const SH = (t) => ({ hours: c.hTxt(c.shiftHours(S.loom[t].unit)), shifts: String(c.shiftSet(S.loom[t].unit).list.length), smin: c.hTxt(c.shiftHours(S.loom[t].unit) * 60) }); this._sh = SH;
    const V = (TB._cl = TB._cl || {
      sku: 'BT-3060-450', kg: '5,000', mode: 'warp', need: '3,000',
      yKg: '5,000', yNe: '20', plies: '2', sent: '3,000', nett: '2,979', rate: '248', tpi: '14', srpm: '10,000', seff: '90',
      bKg: '405', bNe: '10', bEnds: '3,240', pEnds: '952', pM: '2,000', pCrimp: '8', pRatio: '3.25',
      fKg: '99.2', type: 'DR', rpm: '245', eff: '85', looms: '4', lpw: '2', order: '3,000', run: '403', lac: '1',
      tGsm: '450', tLen: '60', tWid: '30', rollM: '284', tHem: '1.5', across: '1',
      dKg: '96', dLoss: String(S.loss.dye.std), cPcs: '182', cSec: String(S.loss.check.std), exp: '552', act: '561', lim: '2',
    });
    if (V.ver !== c.ver) Object.assign(V, SH(V.type), { ver: c.ver }); /* shift hours follow the setup */
    const rf = ['reed', 'groundEnds', 'pileEnds', 'ppi', 'groundNe', 'pileNe', 'weftNe', 'ratio', 'crimp', 'across', 'gsm'];
    const fill = () => { const r = TB.RECIPES[V.sku]; rf.forEach((k) => { V['r_' + k] = String(r[k]); }); };
    if (V.r_reed == null) fill();
    this._fill = fill;

    const inp = (k, l, u, hint) => `<div class="f"><label for="cl-${k}">${l}</label>${u ? '<span class="inwrap">' : ''}<input id="cl-${k}" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" value="${TB.esc(V[k])}">${u ? `<span class="u">${u}</span></span>` : ''}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
    const sel = (k, l, opts) => `<div class="f"><label for="cl-${k}">${l}</label><select id="cl-${k}" data-k="${k}">${opts}</select></div>`;
    const out = (k) => `<div data-o="${k}" aria-live="polite"></div>`;
    const css = `<style>
      .cl-in { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) max-content; gap: 12px 14px; align-items: end; }
      .cl-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }
      .cl-step { background: var(--bg); border-top: 4px solid var(--c); border-radius: 9px; padding: 10px 12px; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
      .cl-step h4 { font-size: 12px; color: var(--fg); margin: 0; display: flex; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
      .cl-step h4 em { font-style: normal; font-weight: 600; font-size: 11px; opacity: .9; }
      .cl-step b.v { font-size: 20px; color: var(--head); font-variant-numeric: tabular-nums; line-height: 1.25; }
      .cl-step b.v small { font-size: 12px; font-weight: 600; margin-left: 3px; color: var(--muted); }
      .cl-step .x { font-size: 12px; color: var(--text); font-variant-numeric: tabular-nums; }
      .cl-step .cl-f { margin-top: auto; padding-top: 5px; }
      .cl-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: start; }
      .cl-res { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin-top: 14px; }
      .cl-r { background: var(--surface-2); border: 1px solid var(--line); border-radius: 9px; padding: 10px 12px; min-width: 0; }
      .cl-r > span { font-size: 12px; color: var(--muted); display: block; }
      .cl-r.warn { border-style: dashed; border-color: var(--warn); }
      .cl-r .chk { font-size: 11.5px; color: var(--warn); font-weight: 600; margin-top: 4px; }
      .cl-std input { width: 74px; height: 34px; border: 1px solid var(--field-line); border-radius: 6px; background: var(--field); color: var(--text); text-align: right; padding: 0 8px; font-variant-numeric: tabular-nums; }
      .cl-fm td { vertical-align: top; }
      .cl-fm td:nth-child(5) { min-width: 250px; white-space: normal; }
      @media (max-width: 1100px) { .cl-two { grid-template-columns: minmax(0, 1fr); } }
      @media (max-width: 600px) { .cl-in { grid-template-columns: minmax(0, 1fr); } .cl-in .seg button { flex: 1; min-height: 40px; } .cl-in .seg { display: flex; } .cl-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } .cl-step { padding: 9px 10px; } .cl-step b.v { font-size: 17px; } .cl-std input { height: 40px; } }
    </style>`;

    const top = TB.card({ title: 'From yarn to towels', sub: 'Type the yarn. Each step takes off its standard loss.',
      body: `<div class="cl-in">${sel('sku', 'Product', c.skuOpts(V.sku))}${inp('kg', 'Yarn', 'kg')}
          <div class="seg" data-single="1" data-mode><button type="button" data-m="warp" class="${V.mode === 'warp' ? 'on' : ''}">Pile and ground yarn</button><button type="button" data-m="all" class="${V.mode === 'all' ? 'on' : ''}">All yarn, with weft</button></div></div>${out('ladder')}` });
    const back = TB.card({ title: 'I need towels: how much yarn?', sub: 'The same sum backwards, for the product picked above',
      body: `<div class="form c2">${inp('need', 'Good towels needed', 'pcs')}</div>${out('need')}` });

    const tab = (title, sub, fields, o, note) => `<div class="stack">${TB.card({ title, sub, body: `<div class="form">${fields}</div>${out(o)}` })}${note ? TB.note(note) : ''}</div>`;
    const typeOpts = Object.entries(S.loom).map(([k, l]) => `<option value="${k}"${k === V.type ? ' selected' : ''}>${l.t}</option>`).join('');
    const edit = state.role === 'super';
    const stdTable = TB.table({ cols: [
      { k: 't', t: 'Process', f: (v, r) => TB.stage(r.stage, v) },
      { k: 'std', t: 'Standard loss %', num: true, f: (v, r) => (edit ? `<input type="text" inputmode="decimal" data-std="${r.k}" data-f="std" value="${v}" aria-label="Standard loss ${r.t}">` : v.toFixed(1)) },
      { k: 'limit', t: 'Limit %', num: true, f: (v, r) => (edit ? `<input type="text" inputmode="decimal" data-std="${r.k}" data-f="limit" value="${v}" aria-label="Limit ${r.t}">` : v.toFixed(1)) },
      { k: 'sug', t: 'Suggested from last 3 months', num: true, f: (v, r) => `${v.toFixed(1)}%<span class="sub">${v === r.std ? 'same as now' : v > r.std ? 'higher than the standard' : 'lower than the standard'}</span>` },
      { k: 'on', t: 'Counts for', f: (v) => ({ warp: 'Pile and ground yarn only', all: 'All yarn', weight: 'Weight only, pieces stay the same' }[v]) },
    ], rows: Object.keys(S.loss).filter((k) => c.has(S.loss[k].proc)).map((k) => Object.assign({ k }, S.loss[k])) });
    const recTable = TB.table({ dense: true, cols: [
      { k: 'name', t: 'Product', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.sku}</span>` },
      { k: 'reed', t: 'Reed width', num: true, f: (v) => v + ' in' }, { k: 'groundEnds', t: 'Ground ends', num: true, f: (v) => TB.n(v) }, { k: 'pileEnds', t: 'Pile ends', num: true, f: (v) => TB.n(v) }, { k: 'ppi', t: 'Picks per inch', num: true },
      { k: 'pileT', t: 'Pile' }, { k: 'groundT', t: 'Ground' }, { k: 'weftT', t: 'Weft', nowrap: true }, { k: 'ratio', t: 'Pile ratio', num: true }, { k: 'crimp', t: 'Crimp', num: true, f: (v) => v + '%' }, { k: 'hem', t: 'Hem', num: true, f: (v) => v + ' cm' }, { k: 'across', t: 'Across', num: true, f: (v, r) => v + Object.keys(r.acrossBy).map((k) => `<span class="sub nowrap">${r.acrossBy[k]} on ${S.loom[k].t.toLowerCase()}</span>`).join('') },
    ], rows: db.products.filter((p) => TB.RECIPES[p.sku]).map((p) => Object.assign({}, p, TB.RECIPES[p.sku], { name: `${p.name} ${p.size}` })) });
    const nav = {}; TB.NAV.forEach((g) => g.items.forEach((i) => { nav[i.id] = i.t; }));
    const formulas = TB.table({ dense: true, cols: [
      { k: 'n', t: 'No.', num: true }, { k: 't', t: 'Formula for', f: (v, r) => `<b>${v}</b>${r.warn ? `<br>${TB.pill(r.warn, 'warn')}` : ''}` }, { k: 'inp', t: 'Input' }, { k: 'out', t: 'Output' }, { k: 'f', t: 'Formula' }, { k: 'u', t: 'Units', nowrap: true },
      { k: 'use', t: 'Where it is used', f: (v) => v.map((id) => `<a href="#/${id}">${nav[id] || id}</a>`).join(', ') },
    ], rows: TB.ls.money() ? c.LIST : c.LIST.map((x) => (x.n === 4 ? Object.assign({}, x, { inp: 'Kg sent, nett kg back', out: 'Loss %', f: 'loss% = (sent − nett) ÷ sent × 100', u: '%' }) : x)) });

    const tabs = TB.tabs([
      { k: 'yarn', t: 'Yarn and TFO', html: tab('Yarn and TFO', 'Length, count after doubling, weight back and loss', inp('yKg', 'Yarn', 'kg') + inp('yNe', 'Single count', 'Ne') + inp('plies', 'Plies', '') + inp('tpi', 'Twist', 'TPI') + inp('sent', 'Sent to TFO', 'kg') + inp('nett', 'Nett weight back', 'kg') + (TB.ls.money() ? inp('rate', 'Yarn rate', '₹ per kg') : '') + inp('srpm', 'Spindle speed', 'RPM') + inp('seff', 'TFO efficiency', '%'), 'yarn', 'Formula 5 is a general rule for two-for-one twisters. Check it against the twister\'s own machine data before using it. The sent and nett example is lot T-NOV26-09.') },
      { k: 'warp', t: 'Warping', html: tab('Warping', 'Beam length from yarn, and yarn for planned fabric', '<div class="form-sec">Beam from yarn</div>' + inp('bKg', 'Yarn on the beam', 'kg') + inp('bNe', 'Count on the beam', 'Ne', '2/20s = 10. Used for all three results') + inp('bEnds', 'Ends on the beam', 'ends') + '<div class="form-sec">Yarn for planned fabric</div>' + inp('pM', 'Fabric', 'm') + inp('pEnds', 'Ends', 'ends', 'Ground, and the same for pile') + inp('pCrimp', 'Crimp', '%') + inp('pRatio', 'Pile ratio', 'm per m', 'Pile yarn in 1 m of fabric'), 'warp', 'Formula 8 depends on the pile ratio. Measure it: unpick the pile from 10 cm of fabric and measure the yarn. A pile beam runs down much faster than a ground beam for this reason.') },
      { k: 'rec', t: 'Fabric recipe', html: tab('Fabric recipe', 'Follows the product picked above. Change a box to try another recipe, nothing is saved.', inp('r_reed', 'Reed width', 'in') + inp('r_ppi', 'Picks per inch', '') + inp('r_groundEnds', 'Ground ends', '') + inp('r_pileEnds', 'Pile ends', '') + inp('r_groundNe', 'Ground count', 'Ne') + inp('r_pileNe', 'Pile count', 'Ne') + inp('r_weftNe', 'Weft count', 'Ne') + inp('r_ratio', 'Pile ratio', 'm per m') + inp('r_crimp', 'Crimp', '%') + inp('r_across', 'Towels across', '') + inp('r_gsm', 'GSM on the label', 'g/m²') + inp('fKg', 'Yarn issued to the loom', 'kg'), 'rec', 'The recipes here are demo values that match the roll weights in the mock. The mill must measure its own.') },
      { k: 'loom', t: 'Loom output', html: tab('Loom output', 'Metres per shift from speed, picks and efficiency', sel('type', 'Loom type', typeOpts) + inp('rpm', 'Loom speed', 'RPM') + inp('eff', 'Efficiency', '%') + inp('hours', 'Shift', 'hours') + inp('shifts', 'Shifts a day', '') + inp('lac', 'Towels across', '', 'Side by side on the loom') + inp('looms', 'Looms on this order', '') + inp('lpw', 'Looms per weaver', '') + inp('order', 'Order', 'pcs') + inp('run', 'Running time', 'min') + inp('smin', 'Shift time', 'min'), 'loom', 'Shift hours and shifts a day come from the shift setup on Units and machines. RPM and picks are demo values: check them on the looms. More towels across do not change the metres, they multiply the pieces, the weight and the warp ends.') },
      { k: 'towel', t: 'Towel and roll', html: tab('Towel and roll', 'Weight of one towel and pieces in a roll', inp('tGsm', 'GSM', 'g/m²') + inp('tLen', 'Towel length', 'in') + inp('tWid', 'Towel width', 'in') + inp('rollM', 'Roll length', 'm') + inp('tHem', 'Hem and cutting gap', 'cm') + inp('across', 'Towels across', ''), 'towel') },
      { k: 'dye', t: 'Dyeing and finishing', html: tab('Dyeing and finishing', 'Weight back from the dyer and good pieces after checking', inp('dKg', 'Grey weight sent', 'kg') + inp('dLoss', 'Dyeing loss', '%') + inp('cPcs', 'Pieces checked', 'pcs') + inp('cSec', 'Seconds', '%'), 'dye') },
      { k: 'yield', t: 'Yield check', html: tab('Yield check', 'Compare any expected number with the actual one', inp('exp', 'Expected', '') + inp('act', 'Actual', '') + inp('lim', 'Allowed difference', '%'), 'yield') },
      { k: 'std', t: 'Standards', html: `<div class="stack">${TB.card({ title: 'Standard loss per process', sub: edit ? 'Change a box and every expected number follows. This mock forgets it when the page is loaded again.' : 'Only a super admin can change these.', flush: true, cls: 'cl-std', body: stdTable })}
        ${TB.card({ title: 'Recipe per product', sub: 'For one towel width · edited on Products and designs', flush: true, right: TB.btn('Products', 'sm', '#/products'), body: recTable })}
        ${TB.note('Standard is what we expect. Limit is where the warning starts, and it is the same limit as in the monthly report. The suggested column would come from the mill\'s own last 3 months, and a super admin accepts it or not. The system never changes a standard by itself. Mock numbers.')}</div>` },
      { k: 'fm', t: 'Formulas', cnt: 20, html: TB.card({ title: 'All formulas', sub: 'Count is cotton count (Ne). 1,693.6 is the metres in 1 kg of count 1. Loss, crimp and pile ratio come from the mill\'s standards.', flush: true, cls: 'cl-fm', body: formulas }) },
    ]);
    return css + `<div class="stack">${top}${back}${tabs}
      ${TB.note('Expected numbers across the app use this one library: goods inward, TFO, warping, weaving, rolls, dyeing, trace and the monthly report. A company that said no to a process at registration does not see that step here, and its loss counts as zero.')}</div>`;
  },

  mount(el) {
    const c = TB.calc, S = TB.STANDARDS, V = TB._cl, n = c.fmt, fill = this._fill;
    const P = (k) => { const s = String(V[k]).replace(/[,\s]/g, ''); return /^\d*\.?\d+$|^\d+\.$/.test(s) ? Number(s) : NaN; };
    const st = (k, t, v, u, loss, x, i, w) => `<div class="cl-step" style="--c:var(--st-${k});--bg:var(--st-${k}-bg);--fg:var(--st-${k}-fg)"><h4>${t}${loss != null ? `<em>loss ${loss}%</em>` : ''}</h4><b class="v">${v}<small>${u}</small></b>${x ? `<span class="x">${x}</span>` : ''}${i ? c.line(i, w) : ''}</div>`;
    const res = (t, v, u, i, w, chk) => `<div class="cl-r${chk ? ' warn' : ''}"><span>${t}</span><div class="cl-big">${v}<small>${u}</small></div>${c.line(i, w)}${chk ? `<div class="chk">${chk}</div>` : ''}</div>`;
    const wrap = (a) => `<div class="cl-res">${a.join('')}</div>`;
    const AC = () => Math.max(1, Math.floor(P('lac')) || 1);
    const fit = (cm, a, type) => (Number.isFinite(cm) && a >= 1 ? `<div class="cl-r"><span>Does it fit the ${S.loom[type].t.toLowerCase()}?</span><div class="cl-big" style="color:var(--${c.loomFit(cm, a, type).ok ? 'ok' : 'bad'})">${c.loomFit(cm, a, type).ok ? 'Yes' : 'No'}<small>${n(c.loomFit(cm, a, type).need)} of ${S.loom[type].space} cm</small></div>${c.fitLine(cm, a, type)}</div>` : '');
    const OUT = {
      ladder() {
        const r = c.recipe(V.sku, { across: AC() }), p = c.perTowel(V.sku), y = P('kg'), L = S.loss, W = r.kgm.pile + r.kgm.ground, warp = V.mode === 'warp';
        const wKg = warp ? y : (y * (p.pile + p.ground)) / p.total, weft = y - wKg;
        const a = c.weightBack(wKg, c.std('tfo')), b = c.weightBack(a, c.std('warp')), pileKg = (b * r.kgm.pile) / W, gKg = b - pileKg;
        const pm = c.beamLength(pileKg, r.pileNe, r.pileEnds * r.across), gm = c.beamLength(gKg, r.groundNe, r.groundEnds * r.across);
        const m = c.yarnToFabric(b, c.std('weave'), W), fk = m * r.kgm.total, dy = c.weightBack(fk, c.std('dye'));
        const pcs = c.rollPieces(m, r.lenM, r.hemM, r.across), cut = pcs * (1 - c.std('cut') / 100), sti = cut * (1 - c.std('stitch') / 100), good = Math.floor(c.goodPieces(sti, c.std('check')) + 1e-9);
        const needWeft = (m * r.kgm.weft) / (1 - c.std('weave') / 100), has = (k) => c.has(k);
        const s = [st('yarn', 'Yarn', n(y), 'kg', null, warp ? `plus ${n(needWeft)} kg of ${r.weftT} weft` : `${n(wKg)} kg warp, ${n(weft)} kg weft`)];
        if (has('tfo')) s.push(st('tfo', 'After TFO', n(a), 'kg', L.tfo.std, `twisted ${r.groundT}${r.pileT !== r.groundT ? ' and ' + r.pileT : ''}`, 3, `${n(wKg)} × (1 − ${L.tfo.std}%)`));
        if (has('warp')) s.push(st('warp', 'On beams', n(gm), 'm ground', L.warp.std, `and ${n(pm)} m pile`, 6, `${n(gKg)} kg × 1,693.6 × ${r.groundNe} ÷ ${n(r.groundEnds * r.across)} ends`));
        if (has('weave')) s.push(st('weave', 'Fabric', n(m), 'm', L.weave.std, `${n(fk)} kg at ${n(r.kgm.total, 3)} kg a metre${r.across > 1 ? `, ${r.across} across` : ''}`, 11, `${n(b)} kg warp × (1 − ${L.weave.std}%) ÷ ${n(W, 3)}`));
        if (has('dye')) s.push(st('dye', 'After dyeing', n(dy), 'kg', L.dye.std, 'pieces stay the same', 16, `${n(fk)} × (1 − ${L.dye.std}%)`));
        if (has('cut')) s.push(st('cut', 'Pieces cut', n(Math.floor(cut)), 'pcs', L.cut.std, `1 piece every ${n(r.pieceM, 2)} m`, 15, `${n(m)} m ÷ ${n(r.pieceM, 3)} m${r.across > 1 ? ' × ' + r.across : ''}, less ${L.cut.std}%`));
        if (has('check')) s.push(st('check', 'Good towels', n(good), 'pcs', L.check.std, `after stitching ${n(Math.floor(sti))}`, 17, `${n(Math.floor(sti))} × (1 − ${L.check.std}%)`));
        if (has('pack')) s.push(st('pack', 'Full bales', n(Math.floor(good / r.bale)), 'bales', null, `${n(r.bale)} pcs a bale`));
        return `<div class="cl-steps">${s.join('')}</div>${c.how([[18, `${n(y)} kg × 1,000 ÷ ${n(warp ? p.pile + p.ground : p.total, 1)} g of this yarn per good towel = ${n((y * 1000) / (warp ? p.pile + p.ground : p.total))} pcs`]], 'The steps round down to whole pieces, so they can be a piece or two lower than formula 18.')}`;
      },
      need() {
        const q = P('need'), p = c.perTowel(V.sku), r = c.recipe(V.sku), kg = (g) => (q * g) / 1000;
        const parts = [['Pile ' + r.pileT, p.pile, '#7a5fd0'], ['Ground ' + r.groundT, p.ground, '#3f78d8'], ['Weft ' + r.weftT, p.weft, '#b88a2a']];
        return `<div class="cl-res"><div class="cl-r"><span>Yarn to buy or issue</span><div class="cl-big">${n(kg(p.total))}<small>kg</small></div>${c.line(19, `${n(p.gPc, 1)} g a piece becomes ${n(p.total, 1)} g of yarn, × ${n(q)} pcs`)}</div>
          ${parts.map((x) => `<div class="cl-r"><span>${x[0]}</span><div class="cl-big">${n(kg(x[1]))}<small>kg</small></div><div class="cl-f"><span>${n(x[1], 1)} g per good towel</span></div></div>`).join('')}</div>
          <div style="margin-top:12px">${TB.stack100(parts.map((x) => ({ t: x[0], v: x[1], c: x[2] })))}<div style="margin-top:6px">${TB.legend(parts.map((x) => ({ t: x[0], c: x[2] })))}</div></div>`;
      },
      yarn() {
        const ne2 = c.pliedCount(P('yNe'), P('plies')), sent = P('sent'), nett = P('nett'), l = c.lossPct(sent, nett), sp = c.tfoSpeed(P('srpm'), P('tpi')), chk = c.LIST[4].warn;
        return wrap([
          res('Yarn length', n(c.yarnLength(P('yKg'), P('yNe')) / 1000), 'km', 1, `${n(P('yKg'))} kg × 1,693.6 × ${n(P('yNe'))}, shown in km`),
          res('Count after doubling', n(ne2, 1), 'Ne', 2, `${n(P('yNe'))} ÷ ${n(P('plies'))}`),
          res('Expected weight back', n(c.weightBack(sent, c.std('tfo'))), 'kg', 3, `${n(sent)} × (1 − ${c.std('tfo')}%)`),
          res('TFO loss', `${n(l, 1)}%`, `limit ${c.limit('tfo')}%`, 4, `${n(sent)} − ${n(nett)} = ${n(sent - nett)} kg${TB.ls.money() ? ` × ₹${n(P('rate'))} = ₹${n(c.lossValue(sent - nett, P('rate')))}` : ''}`),
          res('Speed of one spindle', n(sp, 1), 'm/min', 5, `${n(P('srpm'))} × 2 ÷ (${n(P('tpi'))} × 39.37)`, chk),
          res('Output of one spindle', n(c.tfoKgHour(sp, P('seff'), ne2), 3), 'kg/h', 5, `${n(sp, 1)} × 60 × ${n(P('seff'))}% ÷ (1,693.6 × ${n(ne2, 1)})`, chk),
        ]);
      },
      warp() {
        const m = P('pM'), e = P('pEnds'), g = c.groundKg(e, m, P('pCrimp'), P('bNe')), p = c.pileKg(e, m, P('pRatio'), P('bNe'));
        return wrap([
          res('Warp length on the beam', n(c.beamLength(P('bKg'), P('bNe'), P('bEnds'))), 'm', 6, `${n(P('bKg'))} × 1,693.6 × ${n(P('bNe'), 1)} ÷ ${n(P('bEnds'))}`),
          res('Ground yarn needed', n(g, 1), 'kg', 7, `${n(e)} × ${n(m)} × ${n(1 + P('pCrimp') / 100, 2)} ÷ (1,693.6 × ${n(P('bNe'), 1)})`),
          res('Pile yarn needed', n(p, 1), 'kg', 8, `${n(e)} × ${n(m)} × ${n(P('pRatio'), 2)} ÷ (1,693.6 × ${n(P('bNe'), 1)})`, c.LIST[7].warn),
        ]);
      },
      rec() {
        const base = c.recipe(V.sku), x = Object.assign({}, TB.RECIPES[V.sku], { acrossBy: {} }); ['reed', 'groundEnds', 'pileEnds', 'ppi', 'groundNe', 'pileNe', 'weftNe', 'ratio', 'crimp', 'across', 'gsm'].forEach((k) => { x[k] = P('r_' + k); });
        const r = c.recipe(x), k = r.kgm, ok = Number.isFinite(k.total) && k.total > 0, v = c.variance(r.gsmCalc, x.gsm), g = (y) => n(y * 1000, 1);
        return (ok ? `<div style="margin-top:14px">${TB.stack100([{ t: 'Pile', v: k.pile, c: '#7a5fd0' }, { t: 'Ground', v: k.ground, c: '#3f78d8' }, { t: 'Weft', v: k.weft, c: '#b88a2a' }])}<div style="margin-top:6px">${TB.legend([{ t: 'Pile', c: '#7a5fd0' }, { t: 'Ground', c: '#3f78d8' }, { t: 'Weft', c: '#b88a2a' }])}</div></div>` : '') + wrap([
          res('Ground in 1 m', g(k.ground), 'g', 7), res('Pile in 1 m', g(k.pile), 'g', 8, '', c.LIST[7].warn), res('Weft in 1 m', g(k.weft), 'g', 9),
          res('Fabric weight', n(k.total, 3), 'kg per m', 10, `${g(k.ground)} + ${g(k.pile)} + ${g(k.weft)} g`),
          `<div class="cl-r"><span>GSM check</span><div class="cl-big">${n(r.gsmCalc)}<small>g/m²</small></div>${c.line(10, `${n(k.total, 3)} × 1,000 ÷ ${n(base.widM * x.across, 3)} m`)}<div style="margin-top:5px">${c.chip(x.gsm, r.gsmCalc, 'GSM', S.tol.gsm, { e: 'Label', a: 'recipe', tone: c.tone(v, S.tol.gsm) })}</div></div>`,
          res('Fabric from this yarn', n(c.yarnToFabric(P('fKg'), c.std('weave'), k.total), 1), 'm', 11, `${n(P('fKg'), 1)} × (1 − ${c.std('weave')}%) ÷ ${n(k.total, 3)}`),
          `<div class="cl-r"><span>Warp ends for ${n(x.across)} across</span><div class="cl-big">${n(x.groundEnds * x.across)}<small>ground</small> ${n(x.pileEnds * x.across)}<small>pile</small></div><div class="cl-f"><span>${n(x.groundEnds)} and ${n(x.pileEnds)} for one towel × ${n(x.across)}</span></div></div>`, fit(base.widM * 100, x.across, V.type),
        ]);
      },
      loom() {
        const r = c.recipe(V.sku, { across: AC() }), m = c.loomMetres(P('rpm'), P('hours'), P('eff'), r.ppi), day = m * P('shifts') * P('looms'), pcs = c.rollPieces(m, r.lenM, r.hemM, r.across);
        const mNeed = (P('order') / c.losses(['cut', 'stitch', 'check']).reduce((a, l) => a * (1 - l / 100), 1) / r.across) * r.pieceM, d = Math.ceil(mNeed / day);
        return wrap([
          res('One loom, one shift', n(m, 1), 'm', 12, `${n(P('rpm'))} × 60 × ${n(P('hours'))} × ${n(P('eff'))}% ÷ (${r.ppi} picks × 39.37)`),
          res('Pieces per loom per shift', n(pcs), 'pcs', 15, `${n(m, 1)} m ÷ ${n(r.pieceM, 3)} m, rounded down, × ${r.across}`),
          res('Weight per loom per shift', n(m * r.kgm.total, 1), 'kg', 10, `${n(m, 1)} m × ${n(r.kgm.total, 3)} kg a metre for ${r.across} across`), fit(r.widM * 100, r.across, V.type),
          res('One weaver, one shift', n(m * P('lpw'), 1), 'm', 12, `${n(m, 1)} m × ${n(P('lpw'))} looms`),
          res('All looms, one day', n(day), 'm', 12, `${n(m, 1)} × ${n(P('shifts'))} shifts × ${n(P('looms'))} looms`),
          res('Days to weave the order', n(d), 'days', 12, `${n(mNeed)} m of fabric, ${r.across} across, ÷ ${n(day)} m a day, rounded up`),
          res('Loom efficiency', `${n(c.loomEff(P('run'), P('smin')), 1)}%`, '', 13, `${n(P('run'))} ÷ ${n(P('smin'))} × 100`),
        ]);
      },
      towel() {
        const l = P('tLen') * c.M_IN, w = P('tWid') * c.M_IN, h = P('tHem') / 100;
        return wrap([
          res('Weight of one towel', n(c.towelWeight(P('tGsm'), l, w)), 'g', 14, `${n(P('tGsm'))} × ${n(l, 3)} m × ${n(w, 3)} m`),
          res('Pieces in the roll', n(c.rollPieces(P('rollM'), l, h, P('across'))), 'pcs', 15, `${n(P('rollM'))} ÷ (${n(l, 3)} + ${n(h, 3)}) × ${n(P('across'))}, rounded down`), fit(w * 100, P('across'), V.type),
        ]);
      },
      dye() {
        return wrap([
          res('Expected weight back', n(c.weightBack(P('dKg'), P('dLoss')), 1), 'kg', 16, `${n(P('dKg'), 1)} × (1 − ${n(P('dLoss'), 1)}%)`),
          res('Good pieces expected', n(Math.round(c.goodPieces(P('cPcs'), P('cSec')))), 'pcs', 17, `${n(P('cPcs'))} × (1 − ${n(P('cSec'), 1)}%)`),
        ]);
      },
      yield() {
        const e = P('exp'), a = P('act'), v = c.variance(a, e);
        return wrap([res('Variance', c.signed(v), '', 20, `(${n(a, 1)} − ${n(e, 1)}) ÷ ${n(e, 1)} × 100`)]) + `<div style="margin-top:10px">${c.chip(e, a, '', P('lim') || 0)}</div>
          <div class="sm b" style="margin:16px 0 6px">November: yarn per good towel</div>${TB.table({ dense: true, cols: [{ k: 'sku', t: 'Product', nowrap: true, f: (x) => { const p = window.DB.products.find((q) => q.sku === x); return `${p.name} ${p.size}`; } }, { k: 'std', t: 'Expected', num: true, f: (x) => x + ' g' }, { k: 'act', t: 'Actual', num: true, f: (x) => x + ' g' }, { k: 'v', t: 'Variance', f: (x) => TB.pill(c.signed(x), c.tone(x, 1.5, 'high')) }], rows: c.novRows() })}`;
      },
    };
    const paint = () => el.querySelectorAll('[data-o]').forEach((d) => {
      const open = d.querySelector('details') && d.querySelector('details').open;
      d.innerHTML = OUT[d.dataset.o](); if (open && d.querySelector('details')) d.querySelector('details').open = true;
    });
    const put = (k) => { const i = el.querySelector(`[data-k="${k}"]`); if (i) i.value = V[k]; };
    el.querySelectorAll('[data-k]').forEach((i) => i.addEventListener('input', () => {
      const k = i.dataset.k; V[k] = i.value;
      const same = { across: ['lac', 'r_across'], lac: ['across', 'r_across'], r_across: ['across', 'lac'] }[k]; if (same) same.forEach((x) => { V[x] = V[k]; put(x); }); /* one number in all tabs */
      if (k === 'sku') {
        const r = TB.RECIPES[V.sku], loom = window.DB.products.find((p) => p.sku === V.sku).loom; fill();
        Object.assign(V, { tGsm: String(r.gsm), tLen: String(r.len), tWid: String(r.wid), tHem: String(r.hem), pEnds: String(r.groundEnds), pRatio: String(r.ratio), pCrimp: String(r.crimp), type: loom });
      }
      if (k === 'sku' || k === 'type') { Object.assign(V, { rpm: String(S.loom[V.type].rpm), eff: String(S.loom[V.type].eff) }, this._sh(V.type)); const a = String(c.acrossFor(V.sku, V.type)); Object.assign(V, { across: a, lac: a, r_across: a }); el.querySelectorAll('[data-k]').forEach((x) => put(x.dataset.k)); }
      paint();
    }));
    el.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { V.mode = b.dataset.m; paint(); }));
    el.querySelectorAll('[data-std]').forEach((i) => i.addEventListener('input', () => { const v = Number(i.value); if (i.value.trim() !== '' && v >= 0 && v < 50) { S.loss[i.dataset.std][i.dataset.f] = v; paint(); } }));
    paint();
  },
});
