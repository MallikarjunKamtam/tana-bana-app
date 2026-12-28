/* Tana Bana formula library: yarn in, towels out.
   One small pure function per formula (numbers 1 to 20, listed in TB.calc.LIST), the mill's standards and the recipe per product.
   Percentages are passed as plain numbers: 1.5 means 1.5%. Counts are cotton counts (Ne).
   Loss, crimp, pile ratio, hem and the rest are the mill's own standards: they live in TB.STANDARDS and TB.RECIPES, never inside a formula.
   Runs in the browser after app.js, and under node for the formula test. */
(function (root) {
  const TB = root.TB || (root.TB = {});
  const K = 1693.6;     // metres in 1 kg of count 1 yarn
  const INCH = 39.37;   // inches in 1 metre
  const M_IN = 0.0254;  // metres in 1 inch
  const keep = (p) => 1 - p / 100;

  const c = (TB.calc = {
    K, INCH, M_IN,
    /* 1  metres of yarn in kg of count ne */
    yarnLength: (kg, ne) => kg * K * ne,
    /* 2  count after doubling: 2 plies of 20s = 10 */
    pliedCount: (ne, plies) => ne / plies,
    /* 3 and 16  kg back after a loss of loss% (TFO, dyeing) */
    weightBack: (kg, loss) => kg * keep(loss),
    /* 4  loss % from kg sent and nett kg back, and its value in rupees */
    lossPct: (sent, back) => ((sent - back) / sent) * 100,
    lossValue: (lossKg, rate) => lossKg * rate,
    /* 5  TFO: metres a minute, then kg an hour for one spindle. CHECK AGAINST MACHINE DATA */
    tfoSpeed: (rpm, tpi) => (rpm * 2) / (tpi * INCH),
    tfoKgHour: (mMin, eff, neOut) => (mMin * 60 * (eff / 100)) / (K * neOut),
    /* 6  warp length on a beam in metres */
    beamLength: (kg, ne, ends) => (kg * K * ne) / ends,
    /* 7  ground warp kg for m metres of fabric */
    groundKg: (ends, m, crimp, ne) => (ends * m * (1 + crimp / 100)) / (K * ne),
    /* 8  pile warp kg for m metres of fabric. CHECK AGAINST A MEASURED SAMPLE */
    pileKg: (ends, m, ratio, ne) => (ends * m * ratio) / (K * ne),
    /* 9  weft kg for m metres of fabric, reed width in inches */
    weftKg: (ppi, reedIn, m, ne) => (ppi * reedIn * m) / (K * ne),
    /* 10  kg in 1 metre of fabric by part, for all towels across the loom. GSM from kg per metre and width in metres */
    fabricKgPerM: (r) => {
      const ground = c.groundKg(r.groundEnds * r.across, 1, r.crimp, r.groundNe), pile = c.pileKg(r.pileEnds * r.across, 1, r.ratio, r.pileNe), weft = c.weftKg(r.ppi, r.reed * r.across, 1, r.weftNe);
      return { ground, pile, weft, total: ground + pile + weft };
    },
    gsm: (kgPerM, widthM) => (kgPerM * 1000) / widthM,
    /* 11  metres of fabric from yarn kg */
    yarnToFabric: (kg, waste, kgPerM) => (kg * keep(waste)) / kgPerM,
    /* 12  metres woven by one loom */
    loomMetres: (rpm, hours, eff, ppi) => (rpm * 60 * hours * (eff / 100)) / (ppi * INCH),
    /* 13  loom efficiency % */
    loomEff: (runMin, shiftMin) => (runMin / shiftMin) * 100,
    /* 14  grams of one towel, sizes in metres */
    towelWeight: (gsm, lenM, widM) => gsm * lenM * widM,
    /* 15  whole pieces in a roll. The tiny addition stops 184.0 from becoming 183 by computer rounding */
    rollPieces: (rollM, lenM, hemM, across) => Math.floor(rollM / (lenM + hemM) + 1e-9) * across,
    /* 17  good pieces after seconds */
    goodPieces: (pcs, seconds) => pcs * keep(seconds),
    /* 18  pieces from yarn kg, losses = list of loss % */
    yarnToTowels: (kg, losses, gPc) => (kg * losses.reduce((a, l) => a * keep(l), 1) * 1000) / gPc,
    /* 19  grams of yarn for one good towel */
    yarnPerTowel: (gPc, losses) => gPc / losses.reduce((a, l) => a * keep(l), 1),
    /* 20  variance % of actual against expected */
    variance: (actual, expected) => ((actual - expected) / expected) * 100,
  });

  /* The mill's standards. std = used for expected numbers, limit = a warning starts above it (same limits as the monthly report),
     sug = suggested from the last 3 months (mock). on: warp = only yarn that goes to the beams, all = all yarn, weight = kg only, pieces stay. */
  TB.STANDARDS = {
    loss: {
      tfo: { t: 'TFO', stage: 'tfo', proc: 'tfo', on: 'warp', std: 1.0, limit: 1.5, sug: 0.9 },
      warp: { t: 'Warping', stage: 'warp', proc: 'warp', on: 'warp', std: 0.4, limit: 0.5, sug: 0.4 },
      weave: { t: 'Weaving', stage: 'weave', proc: 'weave', on: 'all', std: 2.2, limit: 2.5, sug: 2.1 },
      dye: { t: 'Dyeing', stage: 'dye', proc: 'dye', on: 'weight', std: 1.5, limit: 2.0, sug: 1.7 },
      cut: { t: 'Cutting', stage: 'cut', proc: 'cut', on: 'all', std: 0.5, limit: 0.6, sug: 0.5 },
      stitch: { t: 'Stitching', stage: 'stitch', proc: 'stitch', on: 'all', std: 0.5, limit: 0.7, sug: 0.5 },
      check: { t: 'Checking (seconds)', stage: 'check', proc: 'check', on: 'all', std: 1.8, limit: 2.0, sug: 2.2 },
    },
    /* space = reed space in cm, the widest fabric the loom can hold */
    loom: { JP: { t: 'Jacquard powerloom', rpm: 155, eff: 85, space: 150, unit: 'u1' }, DR: { t: 'Dobby rapier', rpm: 245, eff: 85, space: 190, unit: 'u4' }, JR: { t: 'Jacquard rapier', rpm: 220, eff: 85, space: 230, unit: 'u5' } },
    /* read from the shift setup below, never typed here */
    get shiftHours() { return c.shiftHours('u1'); }, get shifts() { return c.shiftSet('u1').list.length; },
    loomsPerWeaver: 2,
    /* a full day of one person: metres for the warper, beams for the knotter, pieces for the others. Used by Targets and by the order enquiry check */
    personDay: { warp: 1700, knot: 2, cut: 1200, stitch: 215, check: 980, pack: 1900 },
    shrink: 7, selv: 4, // width lost from reed to finished towel in %, selvedge and gap for each towel in cm
    tfo: { rpm: 10000, tpi: 14, eff: 90 },
    tol: { beam: 2, weight: 2, pieces: 1, gsm: 3, loom: 10 }, // how far actual may be from expected before it turns amber, %
  };

  /* ---------- shift setup, one list per unit, newest last. from = the day it starts to count ----------
     list: k letter, n name, s start, e end, br minutes the machines stop for a break. days = Monday to Sunday, 1 = the unit runs. off = weekly off of people.
     Admin and super admin change it on Units and machines, tab Shifts. */
  const two = () => [{ k: 'A', n: 'Morning', s: '07:00', e: '15:00', br: 0 }, { k: 'B', n: 'Evening', s: '15:00', e: '23:00', br: 0 }];
  const set = (list) => [{ from: '2026-10-01', by: 'Meera Kulkarni', list, days: [1, 1, 1, 1, 1, 1, 1], off: 'By turn, one a week' }];
  TB.SHIFTS = { u1: set(two()), u2: set(two().concat({ k: 'G', n: 'General', s: '08:00', e: '16:30', br: 30 })), u3: set([{ k: 'G', n: 'General', s: '09:00', e: '17:30', br: 30 }]), u4: set(two()), u5: set(two()) };
  TB.CLOSED = { t: 'Diwali', days: ['2026-11-08', '2026-11-09', '2026-11-10', '2026-11-11'] };
  c.TODAY = '2026-12-26';
  c.ver = 0; // goes up with every change of the setup, so totals are worked out again
  c.hm = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  c.shiftSet = (u, iso) => { const a = TB.SHIFTS[u] || TB.SHIFTS.u1, d = iso || c.TODAY; return a.filter((x) => x.from <= d).pop() || a[0]; };
  c.shiftMin = (x) => Math.max(0, ((c.hm(x.e) - c.hm(x.s) + 1440) % 1440 || 1440) - (Number(x.br) || 0));
  c.shiftOf = (u, k, iso) => { const l = c.shiftSet(u, iso).list; return l.find((x) => x.k === k) || l[0]; };
  c.shiftHours = (u, k, iso) => c.shiftMin(c.shiftOf(u || 'u1', k, iso)) / 60;
  c.shiftTxt = (u, k) => { const x = c.shiftOf(u, k); return `${x.s} to ${x.e}`; };
  c.hTxt = (h) => String(Math.round(h * 100) / 100);
  c.dayHours = (u, iso) => c.shiftSet(u, iso).list.reduce((s, x) => s + c.shiftMin(x), 0) / 60;
  c.unitRuns = (u, iso) => !TB.CLOSED.days.includes(iso) && !!c.shiftSet(u, iso).days[(new Date(iso + 'T12:00:00').getDay() + 6) % 7];

  /* Recipe per product, for ONE towel width (reed, ends). across = towels side by side on the loom, acrossBy = another number for one loom type. Sizes in inches, hem in cm. Demo values. */
  const rec = (o) => Object.assign({ groundNe: 10, groundT: '2/20s', pileNe: 10, pileT: '2/20s', weftNe: 10, weftT: '10s OE', crimp: 8, across: 1, acrossBy: {} }, o);
  TB.RECIPES = {
    'BT-3060-450': rec({ len: 60, wid: 30, gsm: 450, reed: 34, groundEnds: 952, pileEnds: 952, ppi: 47, ratio: 3.25, hem: 1.5, bale: 200 }),
    'BT-2754-400': rec({ len: 54, wid: 27, gsm: 400, reed: 31, groundEnds: 868, pileEnds: 868, ppi: 44, ratio: 2.63, hem: 1.2, bale: 240 }),
    'JT-3060-500': rec({ len: 60, wid: 30, gsm: 500, reed: 34, groundEnds: 952, pileEnds: 952, ppi: 50, pileNe: 15, pileT: '2/30s', ratio: 5.73, hem: 1.5, bale: 150 }),
    'JT-3060-500P': rec({ len: 60, wid: 30, gsm: 500, reed: 34, groundEnds: 952, pileEnds: 952, ppi: 50, pileNe: 15, pileT: '2/30s', ratio: 5.73, hem: 1.5, bale: 160 }),
    'HT-1624-450': rec({ len: 24, wid: 16, gsm: 450, reed: 18, groundEnds: 504, pileEnds: 504, ppi: 44, ratio: 3.23, hem: 3, bale: 500, acrossBy: { DR: 2 } }),
    'FT-1212-400': rec({ len: 12, wid: 12, gsm: 400, reed: 14, groundEnds: 392, pileEnds: 392, ppi: 44, ratio: 2.43, hem: 1, bale: 1000, acrossBy: { DR: 2 } }),
    'KHT-LOTUS': rec({ len: 60, wid: 30, gsm: 480, reed: 34, groundEnds: 952, pileEnds: 952, ppi: 50, ratio: 3.55, hem: 1.5, bale: 150 }),
    'NP-1421-300': null, // recipe not entered yet, as the product screen says
  };

  /* a step counts unless the company answered "no" for that process */
  c.has = (proc) => { try { return TB.state.setup.answers.proc[proc] !== 'no'; } catch (e) { return true; } };
  c.std = (k) => (c.has(TB.STANDARDS.loss[k].proc) ? TB.STANDARDS.loss[k].std : 0);
  c.limit = (k) => TB.STANDARDS.loss[k].limit;
  c.losses = (keys) => keys.map(c.std);
  const POST = ['weave', 'cut', 'stitch', 'check'], WARP = ['tfo', 'warp'];

  /* towels side by side: the standard for a product on a loom type (1 when nothing is set) */
  c.acrossFor = (sku, type) => { const x = TB.RECIPES[sku]; return x ? (x.acrossBy || {})[type] || x.across : 1; };
  /* fit check: (finished width + shrinkage + selvedge) x across against the reed space. Widths in cm */
  c.loomFit = (widCm, across, type) => { const S = TB.STANDARDS, space = S.loom[type].space, one = widCm * (1 + S.shrink / 100) + S.selv, need = one * across; return { one, need, space, across, left: space - need, ok: need <= space + 1e-9, max: Math.max(1, Math.floor(space / one + 1e-9)) }; };
  c.fitLine = (widCm, across, type) => { const f = c.loomFit(widCm, across, type), S = TB.STANDARDS; return `<div class="cl-f"><span>(${n(widCm, 1)} cm + ${S.shrink}% + ${S.selv} cm) × ${across} = <b>${n(f.need, 0)} cm</b>, reed space ${f.space} cm. ${f.ok ? `<b style="color:var(--ok)">Fits</b>, ${n(f.left, 0)} cm left` : `<b style="color:var(--bad)">Does not fit</b>, the most is ${f.max}`}</span></div>`; };
  /* ends on the beam for all towels across */
  c.beamEnds = (sku, kind, across) => { const x = TB.RECIPES[sku]; return x ? x[kind + 'Ends'] * (across || x.across) : NaN; };

  /* everything the screens need about one recipe (r = sku or recipe object). o = { type } takes the standard across of that loom type, o = { across } sets it */
  c.recipe = (r, o) => {
    let x = typeof r === 'string' ? TB.RECIPES[r] : r;
    if (!x) return null;
    const ac = o && (o.across || (o.type && (x.acrossBy || {})[o.type])); if (ac && ac !== x.across) x = Object.assign({}, x, { across: ac });
    const kgm = c.fabricKgPerM(x), lenM = x.len * M_IN, widM = x.wid * M_IN, hemM = x.hem / 100, pieceM = lenM + hemM;
    return Object.assign({}, x, { kgm, lenM, widM, hemM, pieceM, gPc: (kgm.total * pieceM * 1000) / x.across, gsmCalc: c.gsm(kgm.total, widM * x.across), gLabel: c.towelWeight(x.gsm, lenM, widM) });
  };
  /* 19 by yarn: ground and pile also pass TFO and warping, weft does not. Grams per good towel. fromLoom = count from yarn issued to the loom */
  c.perTowel = (sku, fromLoom) => {
    const r = c.recipe(sku);
    if (!r) return null;
    const part = (k) => c.yarnPerTowel((r.gPc * r.kgm[k]) / r.kgm.total, c.losses(k === 'weft' || fromLoom ? POST : WARP.concat(POST)));
    const o = { pile: part('pile'), ground: part('ground'), weft: part('weft') };
    o.total = o.pile + o.ground + o.weft; o.gPc = r.gPc; o.yield = (r.gPc / o.total) * 100;
    return o;
  };
  /* 18 with the same split: good towels from kg of yarn. mode warp = the kg is only pile and ground yarn */
  c.towelsFrom = (sku, kg, mode) => { const p = c.perTowel(sku); return p ? Math.floor((kg * 1000) / (mode === 'warp' ? p.pile + p.ground : mode === 'weft' ? p.weft : p.total)) : NaN; };
  /* grams of ONE yarn lot in a good towel. count as on the lot card: "20s carded" and "2/20s" match a 2/20s part, "10s OE" the weft.
     null when no part of the recipe uses that count. twisted = the lot is already back from TFO, so no TFO loss is left */
  c.countNe = (t) => { const m = /(?:(\d+)\/)?(\d+)s/.exec(t || ''); return m ? c.pliedCount(Number(m[2]), Number(m[1] || 1)) : NaN; };
  c.lotGrams = (sku, count, twisted) => {
    const r = c.recipe(sku), p = c.perTowel(sku);
    if (!r) return null;
    const m = /(\d+)s/.exec(count || ''), warpT = m ? '2/' + m[1] + 's' : '';
    let g = 0;
    if (/OE/.test(count)) g = r.weftT === '10s OE' ? p.weft : 0;
    else if (!/dyed/.test(count)) ['pile', 'ground'].forEach((k) => { if (r[k + 'T'] === warpT) g += p[k]; });
    if (twisted) g *= 1 - c.std('tfo') / 100;
    return g || null;
  };
  c.lotTowels = (sku, count, kg, twisted) => { const g = c.lotGrams(sku, count, twisted); return g ? Math.floor((kg * 1000) / g) : NaN; };
  /* November yarn per good towel, g, from the monthly report. std = formula 19, rounded as the report shows it */
  c.NOV = { 'BT-3060-450': 561, 'BT-2754-400': 401, 'JT-3060-500': 634, 'HT-1624-450': 120, 'FT-1212-400': 40 };
  c.novRows = () => Object.keys(c.NOV).map((sku) => { const p = c.perTowel(sku), std = Math.round(p.total), act = c.NOV[sku]; return { sku, std, act, v: c.variance(act, std), kept: (p.gPc / act) * 100, keptStd: p.yield }; });
  c.KEPT_NOV = 92.6; // yarn to good towels kept, all products, November (monthly report)
  /* one loom, one shift, from the standard of the loom type unless o says otherwise */
  c.shiftMetres = (sku, type, o = {}) => { const L = TB.STANDARDS.loom[type], r = c.recipe(sku); return c.loomMetres(o.rpm || L.rpm, o.hours || c.shiftHours(L.unit), o.eff || L.eff, r.ppi); };

  /* the list shown on the Yield calculator. use = screens where the formula works */
  c.LIST = [
    [1, 'Yarn length', 'Yarn kg, count', 'Length of yarn', 'm = kg × 1,693.6 × count', 'm', 'inward yarn-stock'],
    [2, 'Count after doubling', 'Single count, plies', 'New count', 'count out = count ÷ plies', 'Ne', 'jw-tfo'],
    [3, 'TFO weight back', 'Kg sent, TFO loss %', 'Expected kg back', 'kg back = kg sent × (1 − loss% ÷ 100)', 'kg', 'jw-tfo trace'],
    [4, 'TFO loss', 'Kg sent, nett kg back, yarn rate', 'Loss % and value', 'loss% = (sent − nett) ÷ sent × 100, value = loss kg × rate', '%, ₹', 'jw-tfo trace monthly'],
    [5, 'TFO machine output', 'Spindle RPM, twists per inch, efficiency, count out', 'Speed, kg an hour per spindle', 'm/min = RPM × 2 ÷ (TPI × 39.37), kg/h = m/min × 60 × efficiency ÷ (1,693.6 × count out)', 'm/min, kg/h', 'jw-tfo machines', 'Check against machine data'],
    [6, 'Beam length', 'Yarn kg, count, ends', 'Warp length on the beam', 'm = kg × 1,693.6 × count ÷ ends', 'm', 'warping'],
    [7, 'Ground warp needed', 'Ends, fabric m, crimp %, count', 'Ground yarn', 'kg = ends × m × (1 + crimp% ÷ 100) ÷ (1,693.6 × count)', 'kg', 'warping products'],
    [8, 'Pile warp needed', 'Pile ends, fabric m, pile ratio, count', 'Pile yarn', 'kg = pile ends × m × pile ratio ÷ (1,693.6 × count)', 'kg', 'warping products', 'Check against a measured sample'],
    [9, 'Weft needed', 'Picks per inch, reed width in, fabric m, count', 'Weft yarn', 'kg = picks × reed width × m ÷ (1,693.6 × count)', 'kg', 'products'],
    [10, 'Fabric weight and GSM', 'Results of 7, 8, 9 for 1 m, width', 'Kg per metre, GSM', 'kg per m = ground + pile + weft, GSM = kg per m × 1,000 ÷ width m', 'kg/m, g/m²', 'rolls products trace'],
    [11, 'Yarn to fabric', 'Yarn kg, waste %, kg per metre', 'Fabric length', 'm = yarn kg × (1 − waste% ÷ 100) ÷ kg per m', 'm', 'trace'],
    [12, 'Loom output', 'RPM, hours, efficiency, picks per inch', 'Fabric woven', 'm = RPM × 60 × hours × efficiency ÷ (picks × 39.37)', 'm', 'weaving looms targets sales machines'],
    [13, 'Loom efficiency', 'Running minutes, shift minutes', 'Efficiency', 'efficiency% = running min ÷ shift min × 100', '%', 'weaving looms'],
    [14, 'Towel weight', 'GSM, length m, width m', 'Weight of one towel', 'g = GSM × length × width', 'g', 'products'],
    [15, 'Roll to pieces', 'Roll m, towel length, hem, towels across', 'Pieces', 'pieces = roll m ÷ (length + hem) × towels across, rounded down', 'pcs', 'rolls finishing targets trace'],
    [16, 'Dyeing weight back', 'Grey kg, dyeing loss %', 'Expected kg back', 'kg back = grey kg × (1 − loss% ÷ 100)', 'kg', 'jw-dye trace'],
    [17, 'Good pieces', 'Pieces, seconds %', 'Good pieces', 'good = pieces × (1 − seconds% ÷ 100)', 'pcs', 'finishing trace'],
    [18, 'Yarn to towels', 'Yarn kg, loss % of every step, g per piece', 'Good towels', 'pieces = yarn kg × (1 − loss 1) × … × (1 − last loss) × 1,000 ÷ g per piece', 'pcs', 'inward yarn-stock trace home monthly'],
    [19, 'Yarn for one towel', 'G per piece, loss % of every step', 'Yarn per good towel', 'g yarn = g per piece ÷ ((1 − loss 1) × … × (1 − last loss))', 'g', 'products sales monthly'],
    [20, 'Yield check', 'Expected, actual', 'Variance', 'variance% = (actual − expected) ÷ expected × 100', '%', 'trace monthly home'],
  ].map((a) => ({ n: a[0], t: a[1], inp: a[2], out: a[3], f: a[4], u: a[5], use: a[6].split(' '), warn: a[7] || '' }));

  /* ---------- small parts for the screens ---------- */
  const n = (c.fmt = (x, d) => (Number.isFinite(x) ? Number(x).toLocaleString('en-IN', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }) : '-'));
  const signed = (c.signed = (x, d = 1) => { if (!Number.isFinite(x)) return '-'; const s = Math.abs(x).toFixed(d); return (Number(s) === 0 ? '' : x > 0 ? '+' : '−') + s + '%'; });
  /* tone of a variance: ok inside the limit, warn up to twice the limit, bad beyond. side low = only less is bad, high = only more is bad */
  c.tone = (v, limit, side) => { const d = side === 'low' ? -v : side === 'high' ? v : Math.abs(v); return !Number.isFinite(v) ? '' : d <= limit + 1e-9 ? 'ok' : d <= limit * 2 ? 'warn' : 'bad'; };
  /* "Expected 2,970 kg · actual 2,979 kg · +0.3%". o: {d decimals, side, e, a words, tone} */
  c.chip = (expected, actual, unit, limit, o = {}) => {
    const v = c.variance(actual, expected), d = o.d || 0;
    return `<span class="cl-chip ${o.tone || c.tone(v, limit, o.side)}"><span>${o.e || 'Expected'} <b>${n(expected, d)}</b> ${unit}</span><span>${o.a || 'actual'} <b>${n(actual, d)}</b> ${unit}</span><b>${signed(v)}</b></span>`;
  };
  /* loss against its limit: ok up to the limit, warn up to 1.5 times, bad beyond */
  c.lossTone = (loss, limit) => (loss <= limit + 1e-9 ? 'ok' : loss <= limit * 1.5 ? 'warn' : 'bad');
  c.formula = (i) => { const f = c.LIST[i - 1]; return `Formula ${i}: ${f.f}`; };
  /* one plain line under a result, w = the same formula with the numbers in it */
  c.line = (i, w) => `<div class="cl-f"><i>${i}</i><span>${w || c.LIST[i - 1].f}</span></div>`;
  /* closed block "How is this worked out": items [[formula number, line with numbers]] */
  c.how = (items, extra) => `<details class="cl-how"><summary>How is this worked out</summary>${items.map(([i, w]) => `<div class="cl-f"><i>${i}</i><span>${c.LIST[i - 1].f}${w ? `<br><b>${w}</b>` : ''}</span></div>`).join('')}${extra ? `<div class="cl-f"><span>${extra}</span></div>` : ''}<a href="#/calc">Open the yield calculator</a></details>`;
  /* quiet box for a calculation inside an existing card */
  c.box = (title, body) => `<div class="cl-box"><div class="cl-box-t">${title}</div>${body}</div>`;
  c.skuOpts = (sel) => (root.DB ? root.DB.products : []).filter((p) => TB.RECIPES[p.sku]).map((p) => `<option value="${p.sku}"${p.sku === sel ? ' selected' : ''}>${p.name} ${p.size} · ${p.quality.replace(' GSM', '')} GSM${/^JT|^KHT/.test(p.sku) ? ' · ' + p.design.split(' (')[0] : ''}</option>`).join('');

  if (typeof document !== 'undefined') {
    const s = document.createElement('style');
    s.textContent = `
      .cl-chip { display: inline-flex; flex-wrap: wrap; gap: 1px 10px; padding: 3px 10px; border-radius: 8px; font-size: 12px; font-variant-numeric: tabular-nums; background: var(--line-2); color: var(--muted); max-width: 100%; }
      .cl-chip.ok { background: var(--ok-soft); color: var(--ok); } .cl-chip.warn { background: var(--warn-soft); color: var(--warn); } .cl-chip.bad { background: var(--bad-soft); color: var(--bad); }
      .cl-f { display: flex; gap: 7px; align-items: baseline; font-size: 12px; line-height: 1.45; color: var(--muted); font-variant-numeric: tabular-nums; margin-top: 4px; min-width: 0; overflow-wrap: anywhere; }
      .cl-f > span { min-width: 0; } .cl-f b { color: var(--text); font-weight: 600; }
      .cl-f > i { flex: none; font-style: normal; font-size: 10px; font-weight: 700; min-width: 18px; text-align: center; padding: 0 4px; border-radius: 5px; background: var(--brand-soft); color: var(--brand); }
      .cl-how { font-size: 12px; margin-top: 6px; } .cl-how summary { cursor: pointer; color: var(--brand); font-weight: 600; padding: 3px 0; } .cl-how a { display: inline-block; margin-top: 6px; }
      .cl-box { background: var(--surface-2); border: 1px solid var(--line); border-radius: 9px; padding: 10px 12px; min-width: 0; font-size: 13px; }
      .cl-box-t { font-size: 12px; font-weight: 700; color: var(--head); margin-bottom: 5px; }
      .cl-box select { max-width: 100%; height: 34px; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 8px; font-size: 13px; }
      .cl-big { font-size: 20px; font-weight: 700; color: var(--head); font-variant-numeric: tabular-nums; } .cl-big small { font-size: 12px; color: var(--muted); font-weight: 600; margin-left: 3px; }
      @media (max-width: 600px) { .cl-box select { height: 40px; width: 100%; } .cl-how summary { padding: 9px 0; } }`;
    document.head.appendChild(s);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = TB;
})(typeof window !== 'undefined' ? window : globalThis);
