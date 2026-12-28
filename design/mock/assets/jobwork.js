/* Jobwork control: what goes out, what comes back, damage, loss and theft, for every process.
   Used by screens/jw-control.js and by the TFO, dyeing, balance, finishing and phone screens.
   One line per lot must always close: sent = good + damaged + waste + allowed loss + unexplained.
   Limits are rules in J.SET: a default per process (from TB.STANDARDS), then party, material and date.
   TB.jw.wageCuts('Dec 2026') gives the wage cuts for stitching defects to the pay run. All names, lots and numbers are invented. CSS prefix: jk-. */
(function () {
  const J = (TB.jw = {}), esc = TB.esc, S = () => TB.STANDARDS.loss;
  const r1 = (x) => Math.round(x * 10) / 10;
  const nk = (J.nk = (x) => TB.n(r1(x), Math.abs(r1(x) - Math.round(x)) > 0.04 ? 1 : 0));
  const OS = 'Om Sai Doubling', BT = 'Balaji Twisters', RD = 'Rangoli Dye House', IP = 'Indigo Process Works', OWN = 'Our stitching line';
  const DAY = 864e5, day = (s) => Date.parse(s + ' UTC'), TODAY = '26 Dec 2026';
  J.daysTo = (d) => Math.round((day(TODAY) - day(d)) / DAY);

  /* rupee amounts are for the super admin and admins, the same rule as Returns and notes */
  J.money = () => ['super', 'admin'].includes(TB.state.role);
  J.mask = (h) => (J.money() ? h : TB.purchase && TB.purchase.mask ? TB.purchase.mask(h) : h.replace(/₹\s?[\d,.]*\d( (L|Cr)\b)?/g, '₹ hidden'));

  /* ---------- the catalogue: measured out, measured back, what can go wrong, tests, limits ----------
     lim: [name, value]. loss = key in TB.STANDARDS.loss. used = this company sends or does this work today */
  J.PROC = {
    tfo: { t: 'TFO and doubling', st: 'tfo', loss: 'tfo', used: 'Sent out', u: 'kg', du: 'cones', back: 'Yarn on cones',
      out: ['Kg', 'Cones', 'Bags and seal numbers', 'Count and lot', 'Twist asked (TPI)'], inn: ['Gross, tare and nett kg on our scale', 'Cones', 'Bags', 'Hard waste kg', 'Moisture %'],
      bad: ['Oil-soiled cones', 'Wrong twist (TPI)', 'Wrong ply', 'Mixed counts or lots', 'Soft or damaged cones'],
      cheat: ['Loss over the limit', 'Cones short', 'Water added to hide the loss', 'Tare weight written too high', 'Our yarn swapped for cheaper yarn'],
      test: ['TPI on 10 cones', 'Count after doubling', 'Strength (CSP)', 'Moisture %'], lim: [['Damaged cones', '0.5%'], ['Moisture', '8.5%'], ['Twist', '± 0.5 TPI']] },
    warp: { t: 'Warping', st: 'warp', loss: 'warp', used: 'Own unit', u: 'kg', du: 'beams', back: 'Warp beams',
      out: ['Kg', 'Cones', 'Empty beams', 'Ends and metres asked'], inn: ['Beams', 'Metres and ends', 'Beam gross and tare kg', 'Leftover cones and kg'],
      bad: ['Missing ends', 'Uneven tension', 'Beam flange damaged', 'Crossed ends', 'Wrong stripe order'],
      cheat: ['Beam length short for the yarn given', 'Leftover cones not returned', 'Empty beam kept'],
      test: ['Metres against formula 6', 'Ends count at the lease', 'Beam hardness'], lim: [['Length', '± 2%'], ['Missing ends', '0']] },
    size: { t: 'Sizing', st: 'warp', used: 'Not used', u: 'm', du: 'beams', back: 'Sized beams',
      out: ['Beams and metres', 'Kg', 'Sizing recipe'], inn: ['Beams and metres', 'Kg after sizing', 'Weight gain %', 'Stretch %'],
      bad: ['Sticky ends', 'Broken ends', 'Too much size, powder falls', 'Too little size', 'Wet beam'],
      cheat: ['Metres short', 'Weight gain used to hide missing yarn', 'Beam swapped'],
      test: ['Weight gain %', 'Stretch %', 'Moisture %'], lim: [['Loss', '0.5%'], ['Weight gain', '8 to 12%'], ['Stretch', '1.5%']] },
    weave: { t: 'Weaving', st: 'weave', loss: 'weave', used: 'Own unit', u: 'kg', du: 'metres', back: 'Grey rolls',
      out: ['Beams, metres and kg', 'Weft kg', 'Design and picks'], inn: ['Rolls', 'Metres, pieces and kg', 'Weft balance kg', 'Cut ends and fents kg', 'Empty beams'],
      bad: ['Missing pile', 'Broken ends', 'Reed marks', 'Uneven pile height', 'Oil stains', 'Wrong design'],
      cheat: ['Metres short for the yarn given', 'Weft balance not returned', 'Low GSM, yarn kept', 'Our beam run for another party'],
      test: ['GSM', 'Picks per inch', 'Width'], lim: [['Seconds', '2%'], ['GSM', '± 3%']] },
    dye: { t: 'Dyeing and bleaching', st: 'dye', loss: 'dye', used: 'Sent out', u: 'kg', du: 'pcs', back: 'Dyed rolls',
      out: ['Rolls and pieces', 'Kg and metres', 'Shade and approved swatch', 'Seal numbers'], inn: ['Rolls and pieces', 'Kg on our scale', 'Metres and width', 'Cut pieces and fents'],
      bad: ['Shade off the swatch', 'Shade varies inside the lot', 'Patches', 'Rust or chemical stains', 'Holes and tears', 'Cloth weakened', 'Wrong shade dyed', 'Mixed with other goods'],
      cheat: ['Pieces short', 'Weight loss over the limit', 'Rolls swapped with another party\'s goods', 'Given to another dyer without our yes'],
      test: ['Shrinkage in length', 'Shrinkage in width', 'Tear strength', 'Colour bleeding'], lim: [['Shrinkage length', '6%'], ['Shrinkage width', '4%'], ['Damage', '1%'], ['Pieces short', '0']] },
    stitch: { t: 'Stitching and cleaning', st: 'stitch', loss: 'stitch', used: 'Own unit', u: 'pcs', du: 'pcs', back: 'Stitched towels',
      out: ['Pieces and size', 'Thread colour and labels', 'Bundle numbers'], inn: ['Good pieces', 'Seconds and rejected', 'Labels left', 'Cuttings and rags kg'],
      bad: ['Oil stain', 'Skipped stitch', 'Open seam', 'Uneven hem', 'Wrong thread colour', 'Label missing or wrong', 'Needle holes', 'Loose threads', 'Dirt marks', 'Size off'],
      cheat: ['Pieces short', 'Labels missing', 'Torn pieces not shown', 'Pieces swapped for seconds'],
      test: ['Stitches per inch', 'Hem width', 'Size of 10 pieces'], lim: [['Seconds', '1%'], ['Size', '± 1 cm'], ['Pieces short', '0']] },
    pack: { t: 'Checking and packing', st: 'pack', loss: 'check', used: 'Own unit', u: 'pcs', du: 'pcs', back: 'Packed bales',
      out: ['Pieces by size and colour', 'Poly bags, wraps and labels'], inn: ['Bales and pieces', 'Bale kg against pieces', 'Packing left over'],
      bad: ['Wrong count in a bale', 'Mixed sizes', 'Packed damp', 'Wrong label', 'Seconds packed as good'],
      cheat: ['Pieces short', 'Packing material not returned'],
      test: ['Bale weight check', 'Open 1 bale in 20'], lim: [['Count in a bale', 'Exact'], ['Moisture', '9%']] },
  };
  J.limit = (proc) => (J.PROC[proc].loss ? S()[J.PROC[proc].loss].limit : 0.5);
  J.std = (proc) => (J.PROC[proc].loss ? S()[J.PROC[proc].loss].std : 0.3);

  /* ---------- settings: every limit is a rule with a from date. Only admin and super admin may change them ----------
     The most exact rule wins: party + material, then party, then material, then the default. A change on screen is kept in row.edit
     and is used for new lots only, so lots that are already settled keep the rule they were judged by. Nothing is saved. */
  const ALLP = 'All parties', ANY = 'Any', ALLW = 'All processes', APR = '1 Apr 2026', SHR = 'Shrikant', MKU = 'Meera Kulkarni';
  const PS = { tfo: 'TFO', warp: 'Warping', size: 'Sizing', weave: 'Weaving', dye: 'Dyeing', stitch: 'Stitching', pack: 'Packing' };
  J.PS = PS;
  const PARTIES = [OS, BT, RD, IP], WORK = Object.values(PS), MATS = [ANY, '16s cotton', '20s cotton', '30s cotton', 'White', 'Light shades', 'Dark shades'];
  const WHO = ['Gate supervisor', 'Admin', 'Super admin'], cp = (t, o) => Object.assign({ k: 'proc', t: 'Process', ro: 1, opts: WORK, st: 1 }, o || {}), cy = { k: 'party', t: 'Party', ro: 1, opts: [ALLP].concat(PARTIES) }, cm = { k: 'mat', t: 'Count or shade', ro: 1, opts: MATS }, cf = { k: 'from', t: 'From', txt: 1, w: 104 };
  const row = (o, on, by) => Object.assign({ party: ALLP, mat: ANY, from: APR, on: on || '1 Apr 2026', by: by || SHR }, o);
  J.SET = {
    loss: { t: 'Loss limits', sub: 'Weight that may be lost in the work. The most exact rule wins', add: 1, cols: [cp(), cy, cm, { k: 'std', t: 'Normal loss', num: 1, u: '%' }, { k: 'limit', t: 'Limit', num: 1, u: '%' }, cf],
      rows: ['tfo', 'dye', 'warp', 'size', 'weave', 'stitch', 'pack'].map((k) => row({ proc: PS[k], src: J.PROC[k].loss, std: 0.3, limit: 0.5 })).concat([
        row({ proc: 'TFO', mat: '30s cotton', std: 1, limit: 1.7 }), row({ proc: 'TFO', party: OS, mat: '16s cotton', std: 1, limit: 1.5, from: '1 Nov 2026' }, '30 Oct 2026'),
        row({ proc: 'TFO', party: OS, std: 1, limit: 1.2, from: '1 Jan 2027', wait: 1 }, '26 Dec 2026', MKU), row({ proc: 'Dyeing', party: RD, mat: 'Dark shades', std: 1.5, limit: 2.5 }, '1 Apr 2026') ]) },
    dmg: { t: 'Damage and defects', sub: 'Pieces, cones and test results that may be off', add: 1, cols: [cp(), cy, cm, { k: 'what', t: 'What', ro: 1, txt: 1 }, { k: 'max', t: 'Limit', txt: 1, w: 104 }, cf],
      rows: Object.keys(PS).flatMap((k) => J.PROC[k].lim.filter((x) => x[0] !== 'Loss').map((x) => row({ proc: PS[k], what: x[0], max: x[1] }))).concat([row({ proc: 'Dyeing', party: RD, mat: 'Dark shades', what: 'Damage', max: '1.5%', from: '1 Nov 2026' }, '30 Oct 2026', MKU)]) },
    waste: { t: 'Waste to return', sub: 'Waste belongs to us and has a value. Counted on lots sent from the date in the rule', add: 1, cols: [cp(), cy, { k: 'what', t: 'Waste', ro: 1, txt: 1 }, { k: 'pct', t: 'Should come back', num: 1, u: (r) => J.v(r, 'unit', 1) }, { k: 'unit', t: 'Counted as', opts: ['% of input', 'kg per lot'] }, { k: 'rate', t: 'Value', num: 1, u: '₹ per kg' }, cf],
      rows: [['TFO', ALLP, 'Hard waste', 0.3, 60], ['TFO', OS, 'Hard waste', 0.5, 60], ['Dyeing', ALLP, 'Cut pieces and fents', 0.2, 90], ['Warping', ALLP, 'Yarn left on cones', 0.2, 120], ['Weaving', ALLP, 'Selvedge and cut ends', 1.2, 40], ['Stitching', ALLP, 'Cuttings and rags', 0.4, 35]].map((a) => row({ proc: a[0], party: a[1], what: a[2], pct: a[3], unit: '% of input', rate: a[4], from: '1 Dec 2026' }, '28 Nov 2026')) },
    hold: { t: 'Payment hold', sub: 'What is kept back from the party\'s next payment when a flag is raised', cols: [{ k: 'what', t: 'Flag', ro: 1 }, { k: 'basis', t: 'Hold', opts: ['Claim value', 'Fixed amount', 'Percent of the bill', 'Whole bill', 'No hold'] }, { k: 'amt', t: 'How much', num: 1, u: (r) => ({ 'Fixed amount': '₹', 'Percent of the bill': '%' }[J.v(r, 'basis', 1)] || '') }, { k: 'cap', t: 'Never more than', num: 1, u: '₹' }, { k: 'who', t: 'Who can release it', opts: ['Admin', 'Super admin'] }],
      rows: [['over', 'Claim value', 0, 25000, 'Admin'], ['short', 'Claim value', 0, 25000, 'Admin'], ['damage', 'Percent of the bill', 10, 10000, 'Admin'], ['test', 'Claim value', 0, 50000, 'Super admin'], ['pattern', 'Fixed amount', 2000, 0, 'Admin'], ['road', 'Whole bill', 0, 0, 'Super admin'], ['count', 'Claim value', 0, 25000, 'Super admin'], ['ret', 'Claim value', 0, 5000, 'Admin'], ['waste', 'Claim value', 0, 5000, 'Admin'], ['other', 'Whole bill', 0, 0, 'Super admin'], ['late', 'No hold', 0, 0, 'Admin']].map((a) => row({ rule: a[0], basis: a[1], amt: a[2], cap: a[3], who: a[4] }, '20 Dec 2026')) },
    acc: { t: 'Who can accept over the limit', sub: 'Until the right person accepts, the lot stays on hold and its flag stays open', add: 1, cols: [cp('', { opts: [ALLW].concat(WORK) }), cy, { k: 'band', t: 'When the lot is', ro: 1, opts: ['Inside the limit', 'Over by up to', 'Over by more', 'Not our material in the test'] }, { k: 'pct', t: 'Over, of the lot', num: 1, u: (r) => (J.v(r, 'band', 1) === 'Over by up to' ? '%' : '') }, { k: 'rs', t: 'And value up to', num: 1, u: (r) => (J.v(r, 'band', 1) === 'Over by up to' ? '₹' : '') }, { k: 'who', t: 'Who can accept', opts: WHO }, cf],
      rows: [[ALLW, ALLP, 'Inside the limit', 0, 0, WHO[0]], [ALLW, ALLP, 'Over by up to', 0.5, 5000, WHO[1]], [ALLW, ALLP, 'Over by more', 0, 0, WHO[2]], [ALLW, ALLP, 'Not our material in the test', 0, 0, WHO[2]], ['Dyeing', ALLP, 'Over by up to', 1, 5000, WHO[1]], ['TFO', OS, 'Over by up to', 0.2, 1000, WHO[1], '22 Dec 2026']].map((a) => row({ proc: a[0], party: a[1], band: a[2], pct: a[3], rs: a[4], who: a[5], from: a[6] || APR }, a[6])) },
    cut: { t: 'Wage cut for defects', sub: 'What a stitcher pays for a defect that is his or her own fault', cols: [{ k: 'what', t: 'Defect', ro: 1 }, { k: 'basis', t: 'Cut', opts: ['₹ per piece', '% of piece rate', 'No cut'] }, { k: 'amt', t: 'How much', num: 1, u: (r) => ({ '₹ per piece': '₹', '% of piece rate': '%' }[J.v(r, 'basis', 1)] || '') }, { k: 'who', t: 'Who is charged', opts: ['Stitcher by name', 'Machine, nobody pays', 'Outside party'] }],
      rows: [['Open seam', '₹ per piece', 5, 0], ['Skipped stitch', '₹ per piece', 3, 0], ['Uneven hem', '₹ per piece', 2, 0], ['Label', '₹ per piece', 2, 0], ['Dirt', '₹ per piece', 1, 0], ['Oil stain', 'No cut', 0, 1], ['Needle holes', '₹ per piece', 5, 0], ['Size off', '% of piece rate', 100, 0], ['Loose threads', 'No cut', 0, 1], ['Any defect, stitched outside', '% of piece rate', 100, 2]].map((a) => row({ what: a[0], basis: a[1], amt: a[2], who: ['Stitcher by name', 'Machine, nobody pays', 'Outside party'][a[3]] }, '1 Dec 2026')) },
    cutx: { hidden: 1, t: 'Wage cut, safety', cols: [{ k: 'val', num: 1, u: (r) => r.unit }], rows: [['Most in one month', 5, '% of wage', 'The rest is dropped, not carried on'], ['Lowest take-home', 9000, '₹', 'After every deduction, advances too']].map((a) => row({ what: a[0], val: a[1], unit: a[2], hint: a[3] })) },
    items: { t: 'Returnables', sub: 'Items that go out with our goods and must come back', add: 1, cols: [{ k: 'item', t: 'Item', ro: 1, txt: 1 }, { k: 'party', t: 'Applies to', ro: 1, opts: [ALLP].concat(PARTIES) }, { k: 'val', t: 'Value each', num: 1, u: '₹' }, { k: 'tol', t: 'Shortage allowed', num: 1, u: (r) => (J.v(r, 'tolu', 1) === 'Count' ? 'nos' : '%') }, { k: 'tolu', t: 'Counted as', opts: ['Percent', 'Count'] }, { k: 'charge', t: 'When short, charge', opts: ['Full shortage', 'Only above the allowed', 'No charge'] }],
      rows: [['Cones', 3, 2, 0], ['Yarn bags', 12, 2, 0], ['Roll covers', 180, 2, 1], ['Warp beams', 6500, 0, 1], ['Crates', 350, 1, 0]].map((a) => row({ item: a[0], val: a[1], tol: a[2], tolu: a[3] ? 'Count' : 'Percent', charge: 'Full shortage' })) },
    rules: { t: 'Flag rules', sub: 'Switch a rule off, or change when it raises a flag', cols: [{ k: 'on1', t: 'On', chk: 1 }, { k: 'what', t: 'Rule', ro: 1, sub: 'd' }, { k: 'val', t: 'Raise it at', num: 1, u: (r) => r.unit }, { k: 'group', t: 'Group', ro: 1 }], rows: [] },
  };
  /* value of a cell. fresh = with the changes made on screen, for a new lot */
  J.v = (r, k, fresh) => (fresh && r.edit && k in r.edit ? r.edit[k] : r.src && (k === 'std' || k === 'limit') ? S()[r.src][k] : r[k]);
  const matOf = (J.matOf = (s) => (/^\d+s/.test(s) ? s.match(/^\d+s/)[0] + ' cotton' : /navy|bottle green|maroon|black/i.test(s) ? 'Dark shades' : /white|bleach/i.test(s) ? 'White' : /blue|pink|cream/i.test(s) ? 'Light shades' : ANY));
  /* the rows that fit one lot, most exact first */
  /* a new rule counts only after every number in it is filled */
  const draft = (set, r) => r.isNew && J.SET[set].cols.some((c) => (c.num ? unit(c, r) !== '' && !(Number(J.v(r, c.k, 1)) > 0) : /^(max|what|item)$/.test(c.k) && !String(J.v(r, c.k, 1) || '').trim()));
  const fit = (set, o) => {
    const V = (r, k) => J.v(r, k, o.fresh), pts = (r) => (V(r, 'party') !== ALLP ? 4 : 0) + (V(r, 'mat') !== ANY ? 2 : 0) + (V(r, 'proc') !== ALLW ? 1 : 0);
    return J.SET[set].rows.filter((r) => !r.wait && (o.fresh || !r.isNew) && !draft(set, r) && [ALLW, PS[o.proc]].includes(V(r, 'proc')) && [ALLP, o.party].includes(V(r, 'party')) && [ANY, o.mat].includes(V(r, 'mat') || ANY) && day(V(r, 'from')) <= day(o.on || TODAY)).sort((a, b) => pts(b) - pts(a) || day(V(b, 'from')) - day(V(a, 'from')));
  };
  const sp = (p) => p.split(' ').slice(0, p.startsWith('Om') ? 2 : 1).join(' ');
  J.rname = (r, fresh) => { const V = (k) => J.v(r, k, fresh), x = [V('party') !== ALLP ? sp(V('party')) : '', V('mat') && V('mat') !== ANY ? V('mat') : ''].filter(Boolean); return x.length ? [V('proc')].concat(x).join(', ') : `${V('proc')}, default`; };
  /* loss rule for one lot: { limit, std, rule }. o: proc, party, mat or item, on (date sent), fresh */
  J.rule = (o) => { const r = fit('loss', Object.assign({ mat: matOf(o.item || '') }, o))[0]; return r ? { limit: Number(J.v(r, 'limit', o.fresh)), std: Number(J.v(r, 'std', o.fresh)), rule: J.rname(r, o.fresh) } : { limit: J.limit(o.proc), std: J.std(o.proc), rule: PS[o.proc] + ', default' }; };
  const of = (l) => ({ proc: l.proc, party: l.party, item: / white| navy|blue|green/.test(l.item) ? l.item.split(', ').pop() : l.item, on: l.sentOn });
  J.lotRule = (l) => J.rule(of(l));
  J.lim = (r) => `limit ${r.limit}%, rule: ${r.rule}`;
  /* damage rule: { limit, rule } */
  J.dmgRule = (l) => { const o = of(l), r = fit('dmg', Object.assign({ mat: matOf(o.item) }, o)).filter((x) => /^(Damage|Damaged cones|Seconds)$/.test(x.what))[0]; return r ? { limit: parseFloat(r.max), rule: J.rname(r) } : { limit: 0, rule: 'none' }; };
  /* waste that should have come back with a lot: { rows, exp, back, val, rule } or null when no rule was running on that date */
  J.waste = (l) => {
    if (l.own) return null;
    const seen = {}, rows = fit('waste', of(l)).filter((r) => !seen[r.what] && (seen[r.what] = 1)).map((r) => ({ what: r.what, exp: r.unit === '% of input' ? (l.sent * r.pct) / 100 : r.pct, rate: r.rate, pct: r.pct, unit: r.unit, rule: J.rname(r) }));
    if (!rows.length) return null;
    const exp = rows.reduce((s, r) => s + r.exp, 0), val = rows.reduce((s, r) => s + r.exp * r.rate, 0);
    return { rows, exp, back: l.waste, rule: rows[0].rule, val: Math.max(0, Math.round(val * (1 - Math.min(1, l.waste / exp)))) };
  };
  /* newest first: when, who, what, change */
  J.LOG = [
    ['26 Dec 2026, 11:20', MKU, 'Loss limits', 'Asked for: TFO, Om Sai, limit 1.2% from 1 Jan 2027. Waiting for Shrikant'], ['22 Dec 2026, 18:05', SHR, 'Who can accept', 'New rule: TFO, Om Sai, admin only up to 0.2% or ₹1,000'],
    ['20 Dec 2026, 19:30', SHR, 'Payment hold', 'Hold switched on for 10 kinds of flags'], ['1 Dec 2026, 09:40', SHR, 'Wage cut', 'Open seam, from ₹4 to ₹5 per piece'], ['28 Nov 2026, 17:15', SHR, 'Waste to return', 'New rules for 6 kinds of waste, from 1 Dec 2026'],
    ['30 Oct 2026, 12:10', MKU, 'Damage and defects', 'Dyeing, Rangoli, dark shades, from 1% to 1.5%'], ['30 Oct 2026, 12:00', SHR, 'Loss limits', 'TFO, Om Sai, 16s cotton, own limit 1.5% from 1 Nov 2026'],
  ];
  J.me = () => ({ super: SHR, admin: MKU }[TB.state.role] || 'Supervisor');

  /* ---------- the settings tables ---------- */
  const nf = (v) => TB.n(v, (String(v).split('.')[1] || '').length), unit = (c, r) => (typeof c.u === 'function' ? c.u(r) : c.u || '');
  const show = (c, r, v) => { if (!c.num) return esc(v == null || v === '' ? '-' : v); const u = unit(c, r), n = Number(v); return !u || v === '' || (!n && /^₹( or more)?$/.test(u)) ? '-' : u[0] === '₹' ? `₹${nf(n)}${esc(u.slice(1))}` : u[0] === '%' ? `${nf(n)}${esc(u)}` : `${nf(n)} ${esc(u)}`; };
  const cell = (key, i, c, r) => {
    const v = J.v(r, c.k, 1), id = `${key}.${i}.${c.k}`, was = r.edit && c.k in r.edit && !r.isNew ? `<span class="sub jk-was">old lots: ${show(c, r, r[c.k] === undefined || r.src ? J.v(r, c.k) : r[c.k])}</span>` : '', lab = `${c.t || r.what}, ${r.what || r.item || J.rname(r, 1)}`;
    if (c.chk) return J.money() ? `<input type="checkbox" class="jk-ck" data-jkc="${id}" aria-label="${esc(r.what)}"${v ? ' checked' : ''}>` : TB.pill(v ? 'On' : 'Off', v ? 'ok' : '');
    if (!J.money() || (c.ro && !r.isNew) || (c.num && unit(c, r) === '' && !r.isNew)) return (c.st ? `<b>${esc(v)}</b>` : show(c, r, v)) + (c.sub ? `<span class="sub">${esc(r[c.sub])}</span>` : '');
    if (c.opts) return `<select class="jk-in" data-jkc="${id}" aria-label="${esc(lab)}">${(c.opts.includes(v) ? c.opts : [v].concat(c.opts)).map((o) => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>${was}`;
    const u = unit(c, r);
    return `<span class="jk-iw"><input type="text" class="jk-in${c.num ? ' n' : ''}" data-jkc="${id}" value="${esc(c.num ? nf(Number(v) || 0) : v == null ? '' : v)}"${c.num ? ' inputmode="decimal"' : ''}${c.w ? ` style="width:${c.w}px"` : ''} aria-label="${esc(lab)}">${u ? `<small>${esc(u)}</small>` : ''}</span>${was}`;
  };
  J.secHtml = (key) => {
    const s = J.SET[key], can = J.money(), order = s.rows.map((r, i) => [r, i]);
    if (/loss|dmg|waste/.test(key)) order.sort((a, b) => WORK.indexOf(J.v(a[0], 'proc', 1)) - WORK.indexOf(J.v(b[0], 'proc', 1)) || a[1] - b[1]);
    const cols = s.cols.map((c) => ({ k: c.k, t: c.t, num: false, nowrap: !c.sub, f: (v, r) => cell(key, r._i, c, r) }))
      .concat({ k: 'by', t: 'Changed by', nowrap: true, f: (v, r) => `${esc(v)}<span class="sub">${esc(r.on)}</span>${r.wait ? TB.pill('Waiting for Shrikant', 'warn') : r.isNew ? draft(key, r) ? TB.pill('Not in use, fill it', 'warn') : TB.pill('New', 'info') : r.edit && Object.keys(r.edit).length ? TB.pill('New lots only', 'info') : ''}` });
    return J.mask(TB.card({ title: s.t, sub: s.sub, flush: true, right: can && s.add ? `<button type="button" class="btn sm" data-jk-addrow="${key}">Add a rule</button>` : can ? '' : TB.pill('Read only'), body: TB.table({ dense: true, cols, rows: order.map(([r, i]) => Object.assign(r, { _i: i })) }) }));
  };
  J.logHtml = () => J.mask(`<ol class="jk-led">${J.LOG.map((l) => `<li class="info"><b>${esc(l[3])}</b><span>${esc(l[2])} · ${esc(l[1])} · ${esc(l[0])}</span></li>`).join('')}</ol>`);
  J.misc = () => J.mask(`<div class="jk-misc">${J.SET.cutx.rows.map((r, i) => `<div><span>${r.what}</span>${cell('cutx', i, J.SET.cutx.cols[0], r)}<small>${r.hint}</small></div>`).join('')}<div><span>Who decides</span><b>Supervisor proposes, admin approves</b><small>The stitcher sees the reason first and can say no</small></div></div>`);
  const settingsMount = (el) => {
    const redraw = (box) => setTimeout(() => { const a = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.jkc : ''; if (box.dataset.jkSet !== 'cutx') { box.innerHTML = J.secHtml(box.dataset.jkSet); TB.edges(box); } else box.innerHTML = J.misc(); const n = a && box.querySelector(`[data-jkc="${a}"]`); if (n) n.focus({ preventScroll: true }); el.querySelectorAll('[data-jk-log]').forEach((x) => { x.innerHTML = J.logHtml(); }); }, 0);
    el.querySelectorAll('[data-jk-set]').forEach((box) => {
      box.addEventListener('change', (e) => {
        const id = e.target.dataset.jkc; if (!id || !J.money()) return;
        const [key, i, k] = id.split('.'), s = J.SET[key], r = s.rows[i], c = s.cols.find((x) => x.k === k), old = J.v(r, k, 1);
        let v = c.chk ? e.target.checked : c.num ? Number(e.target.value.replace(/[,\s]/g, '')) : e.target.value.trim();
        if ((c.num && (e.target.value.trim() === '' || !(v >= 0))) || (k === 'from' && isNaN(day(v))) || v === old) { redraw(box); return; }
        r.edit = r.edit || {}; if (v === J.v(r, k)) delete r.edit[k]; else r.edit[k] = v;
        const name = r.what || r.item || J.rname(r, 1), tx = (x) => (c.chk ? (x ? 'on' : 'off') : show(c, r, x));
        J.LOG.unshift([`${TODAY}, now`, J.me(), s.t, `${name}${r.what && r.proc ? ` (${J.rname(r, 1)})` : ''}, ${String(c.t || 'value').toLowerCase()}: from ${tx(old)} to ${tx(v)}`]);
        r.by = J.me(); r.on = `${TODAY}, now`; redraw(box);
      });
      box.addEventListener('click', (e) => {
        const b = e.target.closest('[data-jk-addrow]'); if (!b || !J.money()) return;
        const s = J.SET[b.dataset.jkAddrow], r = row({ isNew: 1, from: TODAY }, `${TODAY}, now`, J.me());
        s.cols.forEach((c) => { if (r[c.k] == null || c.k === 'proc') r[c.k] = c.opts ? c.opts[0] : c.num ? 0 : ''; });
        s.rows.push(r); J.LOG.unshift([`${TODAY}, now`, J.me(), s.t, 'New rule started']); redraw(box);
      });
    });
  };
  /* draw again after an action, with the same tabs open and the same place on the page */
  J.redraw = () => { const y = window.scrollY, on = [...document.querySelectorAll('#page [data-tab].on')].map((b) => b.dataset.tab); TB.render(); on.forEach((k) => { const b = document.querySelector(`#page [data-tab="${k}"]`); if (b && !b.classList.contains('on')) b.click(); }); window.scrollTo(0, y); };

  /* ---------- lots that came back, full or part ----------
     sent = the settled part only, left = still with the party. good + dmg = nett back. wt = weight of one missing piece comes from sent/pcs */
  const L = (code, party, proc, item, sentOn, back, sent, good, dmg, waste, rate, x) => Object.assign({ code, party, proc, item, sentOn, back, sent, good, dmg, waste, rate, co: 'c1', left: 0, short: 0, scale: true }, x || {});
  J.LOTS = [
    L('D-DEC26-024', IP, 'dye', 'Bath towel 27 × 54, white', '15 Dec 2026', '22 Dec 2026', 405.2, 396.8, 5.2, 0, 560, { left: 238, leftPcs: 626, pcs: 1080, pcRate: 210, dmgPcs: 14, part: true, slip: 'WS-1226', out: ['To decide', 'warn'] }),
    L('T-DEC26-03', OS, 'tfo', '16s to 2/16s', '8 Dec 2026', '20 Dec 2026', 1200, 1175, 3, 0, 286, { left: 600, part: true, slip: 'WS-1218', claim: 'RC-DEC26-05', out: ['Claim', 'bad'] }),
    L('T-DEC26-02', OS, 'tfo', '30s to 2/30s', '4 Dec 2026', '16 Dec 2026', 4650, 4590, 0, 0, 266, { slip: 'WS-1204', cs: 'JS-DEC26-01', hold: [293, '6 bags'], out: ['Part on hold', 'warn'] }),
    L('T-DEC26-01', BT, 'tfo', '20s to 2/20s', '1 Dec 2026', '9 Dec 2026', 4000, 3960, 0, 11, 247, { slip: 'WS-1187', out: ['Accept', 'ok'] }),
    L('D-NOV26-022', IP, 'dye', 'Bath towel 27 × 54, white', '30 Nov 2026', '8 Dec 2026', 600, 588.4, 0, 0, 560, { pcs: 1600, short: 2, pcRate: 210, slip: 'WS-1181', claim: 'RC-DEC26-02', out: ['Claim', 'bad'] }),
    L('D-NOV26-019', RD, 'dye', 'Bath towel 30 × 60, navy', '28 Nov 2026', '3 Dec 2026', 96, 94.6, 0, 0, 558, { pcs: 184, short: 1, pcRate: 290, slip: 'WS-1169', claim: 'RC-DEC26-01', done: true, out: ['Accept, piece paid', 'ok'] }),
    L('D-NOV26-015', RD, 'dye', 'Bath towel 30 × 60, navy', '26 Nov 2026', '2 Dec 2026', 520, 511, 0, 0, 558, { pcs: 1000, scale: false, slip: 'their slip', out: ['Accept', 'ok'] }),
    L('T-NOV26-12', BT, 'tfo', '20s to 2/20s', '19 Nov 2026', '27 Nov 2026', 2000, 1987, 0, 0, 248, { slip: 'WS-1150', out: ['Accept', 'ok'] }),
    L('T-NOV26-09', BT, 'tfo', '20s to 2/20s', '14 Nov 2026', '21 Nov 2026', 3000, 2979, 0, 0, 248, { slip: 'WS-1138', out: ['Accept', 'ok'] }),
    L('T-NOV26-07', OS, 'tfo', '16s to 2/16s', '9 Nov 2026', '18 Nov 2026', 2400, 2372, 0, 0, 284, { slip: 'WS-1131', out: ['Accept', 'ok'] }),
    L('T-NOV26-05', BT, 'tfo', '20s to 2/20s', '5 Nov 2026', '12 Nov 2026', 3000, 2974, 0, 0, 247, { slip: 'WS-1119', out: ['Accept', 'ok'] }),
    L('D-OCT26-004', RD, 'dye', 'Bath towel 30 × 60, navy', '1 Oct 2026', '7 Oct 2026', 468, 305.4, 156, 0, 558, { pcs: 900, pcRate: 128, dmgPcs: 300, claimVal: 7038, slip: 'WS-1042', claim: 'RC-DEC26-06', found: '21 Dec 2026', out: ['Rework and claim', 'bad'] }),
  ];
  /* our own stitching, the same balance in pieces */
  J.OWN = [L('D-DEC26-017', OWN, 'stitch', 'Hand towel 16 × 24, white', '24 Dec 2026', '26 Dec 2026', 1300, 1281, 17, 2, 62, { slip: 'count sheet', own: true, who: 'Jyoti Kshirsagar', mc: 'S-11', out: ['Downgrade to seconds', 'warn'] })];
  J.lot = (code) => J.LOTS.concat(J.OWN).find((l) => l.code === code);

  /* dye lots that came back whole in December, inside the limit and already paid, so they raise no flag and stand in no bill.
     code, party, item, colour, quality, memo, sent, back, days, kg, pcs, kg back. Rows with n are several small lots together.
     With these the dyers get and return about 550 kg a day, which is what the looms weave in plain towels (TB.ls.month) */
  const DY = (code, party, item, color, quality, memo, sentOn, backOn, days, kg, pcs, inKg, n) => ({ code, party, item, color, quality, memo, sentOn, backOn, days, kg, pcs, inKg, inPcs: pcs, n: n || 1, nov: / Nov /.test(sentOn), loss: r1(kg - inKg) }), BL = 'White (bleach)', Q45 = '450 GSM plain dobby', Q40 = '400 GSM plain dobby', HB = '450 GSM dobby border';
  J.DYED = [
    DY('D-DEC26-022', IP, 'Hand towel 16 × 24', BL, HB, 'DM-223', '14 Dec 2026', '22 Dec 2026', 8, 240, 2140, 235.4),
    DY('D-DEC26-021', RD, 'Bath towel 30 × 60', BL, Q45, 'DM-222', '14 Dec 2026', '21 Dec 2026', 7, 967, 1860, 950.6),
    DY('D-DEC26-020', IP, 'Face towel 12 × 12', BL, Q40, 'DM-221', '12 Dec 2026', '19 Dec 2026', 7, 155, 4200, 152),
    DY('D-DEC26-018', RD, 'Bath towel 30 × 60', 'Navy', Q45, 'DM-219', '11 Dec 2026', '18 Dec 2026', 7, 738, 1420, 725.5),
    DY('D-DEC26-017', IP, 'Hand towel 16 × 24', BL, HB, 'DM-218', '10 Dec 2026', '18 Dec 2026', 8, 291, 2600, 285.4),
    DY('D-DEC26-016', RD, 'Bath towel 30 × 60', BL, Q45, 'DM-217', '10 Dec 2026', '17 Dec 2026', 7, 1061, 2040, 1043),
    DY('D-DEC26-015', IP, 'Bath towel 27 × 54', BL, Q40, 'DM-216', '9 Dec 2026', '17 Dec 2026', 8, 461, 1230, 452.1),
    DY('', RD, 'Bath towels', '', '', '', '1 to 8 Dec 2026', '15 Dec 2026', 7, 850, 1635, 835.6, 5),
    DY('', IP, 'Hand towels', '', '', '', '1 to 8 Dec 2026', '16 Dec 2026', 8, 1000, 8930, 980.8, 9),
    DY('', RD, 'Bath towels', '', '', '', '23 to 30 Nov 2026', '7 Dec 2026', 7, 4474, 8604, 4398.2, 6),
    DY('', IP, 'Bath, hand and face towels', '', '', '', '22 to 30 Nov 2026', '8 Dec 2026', 8, 2700, 22325, 2648.1, 8),
  ];
  /* sums of the list above for one party, or for all: at the dyer on 1 December, sent in December, back, loss */
  J.dyed = (party) => J.DYED.filter((d) => !party || d.party === party).reduce((s, d) => ({ lots: s.lots + d.n, open: s.open + (d.nov ? d.kg : 0), sent: s.sent + (d.nov ? 0 : d.kg), back: r1(s.back + d.inKg), loss: r1(s.loss + d.loss), pcs: s.pcs + d.pcs }), { lots: 0, open: 0, sent: 0, back: 0, loss: 0, pcs: 0 });

  /* open lots, the same ten as on Jobwork balance. left = kg still there */
  J.OPEN = [
    ['D-NOV26-011', RD, 'dye', '25 Nov 2026', '2 Dec 2026', 310, 2760], ['T-DEC26-03', OS, 'tfo', '8 Dec 2026', '18 Dec 2026', 600], ['T-DEC26-04', BT, 'tfo', '14 Dec 2026', '28 Dec 2026', 3000],
    ['D-DEC26-024', IP, 'dye', '15 Dec 2026', '23 Dec 2026', 238, 626], ['D-DEC26-025', IP, 'dye', '19 Dec 2026', '27 Dec 2026', 1344, 12000], ['D-DEC26-026', RD, 'dye', '21 Dec 2026', '28 Dec 2026', 2600, 5000],
    ['D-DEC26-027', RD, 'dye', '22 Dec 2026', '29 Dec 2026', 482, 926], ['T-DEC26-05', OS, 'tfo', '22 Dec 2026', '1 Jan 2027', 2820], ['D-DEC26-028', IP, 'dye', '23 Dec 2026', '31 Dec 2026', 2150, 5730], ['D-DEC26-029', RD, 'dye', '24 Dec 2026', '31 Dec 2026', 2726, 5242],
  ].map((a) => ({ code: a[0], party: a[1], proc: a[2], sentOn: a[3], due: a[4], left: a[5], pcs: a[6], age: J.daysTo(a[3]), late: Math.max(0, J.daysTo(a[4])) }));

  /* the balance of one lot. A missing piece is never covered by the loss limit, whatever the kg say */
  J.sum = (o) => {
    const max = (o.sent * o.limit) / 100, loss = o.sent - o.good - o.dmg - o.waste, sk = r1(o.shortKg || 0), rest = loss - sk;
    const allowed = Math.min(Math.max(rest, 0), max), un = r1(sk + Math.max(0, rest - max)) + (rest < -0.05 ? r1(rest) : 0);
    return { loss: r1(loss + o.waste), pct: ((loss + o.waste) / o.sent) * 100, max, allowed: r1(allowed), un, over: rest > max + 0.05, extra: rest < -0.05, closes: Math.abs(o.sent - o.good - o.dmg - o.waste - r1(allowed) - un) < 0.06 };
  };
  J.balance = (l) => {
    if (typeof l === 'string') l = J.lot(l);
    if (!l) return null;
    const q = l.own ? { limit: 0, rule: 'every piece counts' } : J.lotRule(l), b = J.sum({ sent: l.sent, good: l.good, dmg: l.dmg, waste: l.waste, limit: q.limit, shortKg: l.short ? (l.short * l.sent) / l.pcs : 0 });
    b.limit = q.limit; b.std = q.std; b.rule = q.rule;
    b.val = l.short ? l.short * l.pcRate : b.un * l.rate;
    return b;
  };
  const DEC = (l) => / Dec 2026$/.test(l.back);
  J.month = () => J.LOTS.filter(DEC).reduce((s, l) => { const b = J.balance(l); return { kg: s.kg + b.un, val: s.val + b.val }; }, { kg: 0, val: 0 });
  J.unexplained = (party) => J.LOTS.filter((l) => l.party === party && DEC(l)).reduce((s, l) => s + J.balance(l).un, 0);

  /* limit of a party over its own lots: weighted by kg, and the different limits as words */
  J.partyLimit = (p) => { const ls = J.LOTS.filter((l) => l.party === p), k = ls.reduce((s, l) => s + l.sent, 0), q = ls.map((l) => J.lotRule(l)), u = [...new Set(q.map((x) => x.limit))].sort(); return { limit: ls.reduce((s, l, i) => s + l.sent * q[i].limit, 0) / k, words: u.map((x) => x + '%').join(' and '), rules: [...new Set(q.map((x) => x.rule))] }; };

  /* ---------- who may accept a lot, and who did ----------
     Over by up to X percent and up to Rs Y goes to the first person. When either one is crossed it goes to the next person. */
  J.ACC = {
    'T-DEC26-03': [MKU, '21 Dec 2026, 10:10', 'Taken in. The 4 kg over the limit is claimed'], 'D-NOV26-022': [MKU, '8 Dec 2026, 17:00', 'Taken in. 2 missing pieces are claimed'], 'D-NOV26-019': [MKU, '3 Dec 2026, 17:10', 'Taken in. 1 piece was cut for a shade test, they pay'],
    'D-OCT26-004': [SHR, '22 Dec 2026, 12:00', '180 to dye again, 114 as seconds, 6 scrap, with a claim'], 'D-NOV26-015': ['Sunita Jadhav', '2 Dec 2026', 'Shade OK. Weighed later than it should be'],
  };
  J.who = (o) => { /* o: proc, party, on, over (percent of the lot), val, swap */
    const band = o.swap ? 'Not our material in the test' : o.over > 0.0001 ? 'Over by up to' : 'Inside the limit', rs = fit('acc', Object.assign({ mat: ANY }, o)), up = rs.find((r) => r.band === band);
    const r = band === 'Over by up to' && (!up || o.over > up.pct + 0.0001 || o.val > up.rs) ? rs.find((x) => x.band === 'Over by more') : up;
    return { who: r ? r.who : WHO[2], band: r ? r.band : 'Over by more', over: o.over, val: o.val, rule: r ? J.rname(r).replace(', default', '').replace(ALLW, 'all processes') : 'default', lim: band === 'Over by up to' && up ? up : null };
  };
  J.may = (who) => TB.state.role === 'super' || (TB.state.role === 'admin' && who !== WHO[2]) || (TB.state.role === 'sup' && who === WHO[0]);
  J.whoLot = (l) => { const b = J.balance(l), d = J.dmgRule(l), bad = l.own ? l.dmg + l.waste : l.dmgPcs || 0, dp = bad ? Math.max(0, (bad / (l.own ? l.sent : l.pcs)) * 100 - d.limit) : 0; return J.who({ proc: l.proc, party: l.party, on: l.found || l.back, swap: !!l.hold, over: Math.max(dp, l.short || b.over ? (b.un / l.sent) * 100 : 0), val: bad ? l.claimVal || bad * (l.pcRate || l.rate) : b.val }); };
  J.accepted = (l) => { const a = J.ACC[l.code]; if (a) return a; const w = J.whoLot(l); return w.who === WHO[0] ? [l.proc === 'tfo' ? 'Balu Shinde' : 'Sunita Jadhav', l.back, 'Inside the limit'] : null; };
  const whoText = (w) => `${w.who === WHO[2] ? 'Only the <b>Super admin</b> (Shrikant)' : w.who === WHO[1] ? '<b>Admin</b> or Super admin' : '<b>Gate supervisor</b>, or anyone above,'} can accept this lot. <span class="muted">${w.band === 'Inside the limit' ? 'It is inside the limit.' : w.band === 'Not our material in the test' ? 'The test says part of it is not our material.' : `It is over by ${TB.pct(w.over, 2)} of the lot, worth ${TB.inr(w.val)}.${w.lim ? ` ${w.lim.who} may go up to ${w.lim.pct}% and ${TB.inr(w.lim.rs)}.` : ''}`} Rule: ${w.rule}.</span>`;
  J.acceptBox = (code, bare) => {
    const l = J.lot(code), a = J.accepted(l), w = J.whoLot(l), t = bare ? '' : `<p>${whoText(w)}</p>`;
    if (a) return `<div class="jk-acc ok"><b>Accepted by ${esc(a[0])}</b><span>${a[1]}. ${esc(a[2])}.</span>${t}</div>`;
    return `<div class="jk-acc"><b>${l.hold ? `${l.hold[1]} on hold, not accepted` : 'On hold, not accepted yet'}</b>${t}${J.may(w.who) ? `<div class="r"><input type="text" class="jk-in" data-jk-rem aria-label="Remark for accepting" placeholder="Remark, needed to accept"><button type="button" class="btn sm primary" data-jk-accept="${code}">Accept as ${esc(J.me())}</button></div><span data-jk-said></span>` : `<p class="b">You cannot accept it. It waits for the ${w.who}.</p>`}</div>`;
  };

  /* ---------- receiving checks. io: [measure, sent or asked, back or found, tone, remark] ---------- */
  J.CHECKS = {
    'T-DEC26-03': { by: 'Balu Shinde', on: '20 Dec 2026, 16:40', io: [['Yarn, nett', '1,200 kg', '1,178 kg', 'bad', '22 kg less'], ['Cones', '2,400', '2,375', 'warn', '25 short'], ['Bags', '24', '24', 'ok', ''], ['Hard waste', 'To come back', '0 kg', 'warn', 'none returned']],
      test: [['Twist (TPI)', '12', '11.7', 'ok', 'inside ± 0.5'], ['Count', '8.0', '7.9', 'ok', '2/16s'], ['Moisture', 'up to 8.5%', '8.1%', 'ok', 'no water added'], ['Strength (CSP)', '2,350', '2,310', 'ok', '']],
      bad: [['Oil-soiled cones', 6, '3 kg, rewind at their cost']], ph: [['cone', 'Oil on 6 cones'], ['slip', 'Our scale, 1,228 kg gross']],
      led: [['Loss 1.83%, limit 1.5%', 'Flag raised on 20 Dec', 'bad'], ['Claim for 4 kg', 'DN-035, ₹1,144, accepted', 'ok'], ['Payment', '₹1,144 comes off the 15 Jan payment', 'info'], ['Score', 'One more lot over the limit', 'warn']] },
    'T-NOV26-09': { by: 'Balu Shinde', on: '21 Nov 2026, 11:40', io: [['Yarn, nett', '3,000 kg', '2,979 kg', 'ok', '21 kg less'], ['Cones', '6,000', '6,000', 'ok', ''], ['Bags', '60', '60', 'ok', '']],
      test: [['Twist (TPI)', '14', '13.9', 'ok', 'inside ± 0.5'], ['Count', '10.0', '9.9', 'ok', '2/20s'], ['Moisture', 'up to 8.5%', '7.8%', 'ok', ''], ['Strength (CSP)', '2,200', '2,190', 'ok', '']],
      bad: [], ph: [['clean', 'Cones, clean'], ['slip', 'Our scale, 3,105 kg gross']], led: [['Accepted', 'Loss 0.7%, limit 1.5%', 'ok'], ['Payment', '₹41,706 released', 'ok']] },
    'T-DEC26-02': { by: 'Balu Shinde', on: '16 Dec 2026, 15:20', io: [['Yarn, nett', '4,650 kg', '4,590 kg', 'ok', '60 kg less'], ['Cones', '9,300', '9,250', 'warn', '50 short'], ['Bags', '94', '94', 'ok', '']],
      test: [['Twist (TPI)', '16', '15.8', 'ok', 'inside ± 0.5'], ['Count', '15.0', '13.6 in 6 bags', 'bad', '14.9 in the other 88'], ['Strength (CSP)', '2,650', '2,120 in 6 bags', 'bad', '2,630 in the other 88'], ['Moisture', 'up to 8.5%', '8.0%', 'ok', '']],
      bad: [['Yarn differs from what we sent', 6, 'bags, 293 kg on hold']], ph: [['clean', 'Two cones, two shades of grey'], ['slip', 'Test report TR-DEC26-07']],
      led: [['Test differs in 6 bags', 'Flag raised on 17 Dec', 'bad'], ['On hold', '293 kg kept apart in the yarn store', 'warn'], ['Case opened', 'JS-DEC26-01, second test on 28 Dec', 'info'], ['Payment', '₹50,000 held, the most this rule may hold', 'info']] },
    'D-DEC26-024': { by: 'Sunita Jadhav', on: '22 Dec 2026, 14:10', io: [['Pieces in this part', '1,080', '1,080', 'ok', ''], ['Weight', '405.2 kg', '402 kg', 'ok', '0.8% less'], ['Rolls', '5', '5', 'ok', '']],
      test: [['White against swatch', 'WB-12', 'Match', 'ok', ''], ['Shade inside the lot', 'even', 'even', 'ok', ''], ['Shrinkage, length', 'up to 6%', '4.8%', 'ok', ''], ['Shrinkage, width', 'up to 4%', '3.1%', 'ok', ''], ['Tear strength', '100%', '94%', 'ok', 'of grey cloth']],
      bad: [['Patches', 8, 'yellow, bleach not washed out'], ['Rust or chemical stains', 4, 'rust from a trolley'], ['Holes and tears', 2, 'one roll edge']], ph: [['patch', 'Patch, roll 3'], ['stain', 'Rust mark'], ['hole', 'Tear at the edge'], ['slip', 'Our scale, 402 kg']],
      led: [['14 pieces damaged', '1.3% of the part, limit 1%', 'bad'], ['Outcome', 'Waiting for your choice', 'warn'], ['Pieces marked', 'Red thread, so cutting keeps them apart', 'info']] },
    'D-NOV26-019': { by: 'Sunita Jadhav', on: '3 Dec 2026, 15:10', io: [['Pieces', '184', '183', 'warn', '1 short'], ['Weight', '96 kg', '94.6 kg', 'ok', '1.5% less'], ['Rolls', '1', '1', 'ok', '']],
      test: [['Navy against swatch', 'LD-88', 'Match', 'ok', ''], ['Shade inside the lot', 'even', 'even', 'ok', ''], ['Shrinkage, length', 'up to 6%', '5.1%', 'ok', ''], ['Shrinkage, width', 'up to 4%', '3.4%', 'ok', ''], ['Tear strength', '100%', '96%', 'ok', 'of grey cloth']],
      bad: [], ph: [['match', 'Roll against LD-88'], ['slip', 'Count sheet, 183 pcs']], led: [['1 piece short', 'Dye house cut it for a shade test', 'warn'], ['Debit note', 'DN-032, ₹290, taken off on 15 Dec', 'ok'], ['Next', '183 pieces went to cutting', 'ok']] },
    'D-OCT26-004': { by: 'Sunita Jadhav', on: '21 Dec 2026, 16:30', late: 'The shade check was skipped when the lot came back on 7 Oct. The buyer found it on 2 Dec.', io: [['Pieces', '900', '900', 'ok', ''], ['Weight', '468 kg', '461.4 kg', 'ok', '1.4% less'], ['Shade OK', '900', '600', 'bad', '300 pieces off']],
      test: [['Navy against swatch', 'LD-71', 'Lighter', 'bad', '300 pieces'], ['Shade inside the lot', 'even', 'Two shades', 'bad', ''], ['Colour bleeding', 'none', 'none', 'ok', '']],
      bad: [['Shade off (dye again)', 180, 'free at Rangoli'], ['Shade off (seconds)', 114, 'price lost ₹55 each'], ['Patches (scrap)', 6, 'making cost ₹128 each']], ph: [['navy', 'Two navies in one lot'], ['patch', 'Patch, scrap']],
      led: [['Buyer return', '300 towels came back from Coastal Linen Traders', 'bad'], ['Claim on the dyer', 'DN-036, ₹7,038, waiting for their answer', 'warn'], ['Rework', '180 pieces, dyed again free', 'info'], ['Score', 'One wrong shade out of 24 lots this year', 'warn']] },
    'D-DEC26-017': { by: 'Rupali Mane', on: '26 Dec 2026, 11:50', io: [['Pieces', '1,300', '1,300', 'ok', 'none missing'], ['Good', '-', '1,281', 'ok', ''], ['Seconds', '-', '17', 'bad', '1.3%, limit 1%'], ['Rejected', '-', '2', 'warn', 'to rags']],
      test: [['Stitches per inch', '9', '7 on S-11', 'bad', 'needle timing'], ['Hem width', '1.5 cm', '1.4 cm', 'ok', ''], ['Size of 10 pieces', '16 × 24', '16 × 24', 'ok', '']],
      bad: [['Open seam', 11, ''], ['Skipped stitch', 4, ''], ['Uneven hem', 2, ''], ['Label missing or wrong', 1, ''], ['Dirt marks', 1, '']], ph: [['seam', 'Open seam, S-11'], ['stain', 'Dirt mark']],
      led: [['Traced to S-11', 'Jyoti Kshirsagar, 24 Dec', 'bad'], ['Machine first', 'Jobber sets the needle timing on 27 Dec', 'info'], ['Wages', 'No cut. The machine was at fault', 'ok']] },
  };

  /* last lots per party for the pattern rule and the trend: [lot, sent kg, lost kg, rate]. Dyeing in % only, from the party profile */
  J.HIST = {
    [OS]: [['T-SEP26-19', 1500, 20, 284], ['T-OCT26-06', 2000, 28, 284], ['T-OCT26-11', 2400, 34, 284], ['T-NOV26-07', 2400, 28, 284], ['T-DEC26-02', 4650, 60, 266], ['T-DEC26-03', 1200, 22, 286]],
    [BT]: [['T-OCT26-08', 3000, 25, 247], ['T-OCT26-13', 2500, 19, 247], ['T-NOV26-05', 3000, 26, 247], ['T-NOV26-09', 3000, 21, 248], ['T-NOV26-12', 2000, 13, 248], ['T-DEC26-01', 4000, 40, 247]],
  };
  J.pattern = (party) => {
    const std = J.std('tfo'), h = (J.HIST[party] || []).map((x) => ({ lot: x[0], lim: J.lot(x[0]) ? J.lotRule(J.lot(x[0])).limit : J.limit('tfo'), sent: x[1], loss: x[2], pct: (x[2] / x[1]) * 100, extra: x[2] - (x[1] * std) / 100, rate: x[3] }));
    const near = h.filter((x) => x.pct > std + 0.1 && x.pct <= x.lim);
    return { h, near, hit: near.length >= 3, kg: near.reduce((s, x) => s + x.extra, 0), val: near.reduce((s, x) => s + x.extra * x.rate, 0) };
  };

  /* ---------- returnable items: open + out − back = with them, need = what their open lots really use ---------- */
  J.RET = [
    { party: OS, item: 'Cones', open: 380, out: 18540, back: 11625, need: 6840, rate: 3, w: '1,200 for T-DEC26-03, 5,640 for T-DEC26-05' },
    { party: OS, item: 'Yarn bags', open: 0, out: 177, back: 118, need: 59, rate: 12, w: '12 and 47 bags' },
    { party: BT, item: 'Cones', open: 120, out: 14000, back: 8000, need: 6000, rate: 3, w: '6,000 for T-DEC26-04' },
    { party: BT, item: 'Yarn bags', open: 0, out: 140, back: 80, need: 60, rate: 12, w: '60 bags' },
    { party: RD, item: 'Roll covers', open: 9, out: 60, back: 4, need: 63, rate: 180, w: '63 rolls there' },
    { party: IP, item: 'Roll covers', open: 7, out: 46, back: 11, need: 42, rate: 180, w: '42 rolls sent and not back' },
  ].map((r) => {
    const m = J.SET.items.rows.find((x) => x.item === r.item && [ALLP, r.party].includes(x.party)), has = r.open + r.out - r.back, gap = has - r.need, ok = m.tolu === 'Count' ? m.tol : Math.floor(((r.open + r.out) * m.tol) / 100);
    const val = (m.charge === 'No charge' ? 0 : m.charge === 'Full shortage' ? gap : Math.max(0, gap - ok)) * m.val;
    return Object.assign(r, { rate: m.val, has, gap, ok, val, flag: gap > ok && val >= 500 });
  });

  /* ---------- stock counts at the party. lines: [lot, book kg, book count, found kg, found count, unit] ---------- */
  J.COUNTS = [
    { id: 'SC-DEC26-04', party: IP, on: '28 Dec 2026', by: 'Sunita Jadhav', plan: true, lines: [], why: 'After the missing roll' },
    { id: 'SC-DEC26-03', party: RD, on: '23 Dec 2026', by: 'Sunita Jadhav', met: 'Raju Kotgonde', lines: [['D-NOV26-011', 310, 2760, 304.6, 2712, 'pcs'], ['D-DEC26-026', 2600, 5000, 2600, 5000, 'pcs'], ['D-DEC26-027', 482, 926, 482, 926, 'pcs']], cs: 'JS-DEC26-03', val: 48 * 62 },
    { id: 'SC-DEC26-02', party: BT, on: '19 Dec 2026', by: 'Anil Dasari', met: 'Balaji Kolekar', lines: [['T-DEC26-04', 3000, 60, 3000, 60, 'bags']] },
    { id: 'SC-DEC26-01', party: OS, on: '10 Dec 2026', by: 'Anil Dasari', met: 'Sainath Gurram', lines: [['T-DEC26-02', 4650, 94, 4650, 94, 'bags'], ['T-DEC26-03', 1800, 36, 1800, 36, 'bags']] },
  ].map((c) => { const s = (i) => c.lines.reduce((a, l) => a + l[i], 0); return Object.assign(c, { bk: s(1), bn: s(2), fk: s(3), fn: s(4), dk: r1(s(3) - s(1)), dn: s(4) - s(2), u: c.lines[0] ? c.lines[0][5] : '' }); });

  /* ---------- shortage and theft cases ---------- */
  J.CASES = [
    { id: 'JS-DEC26-04', kind: 'Missing on the road', party: 'Shivneri Roadlines', to: IP, lot: 'D-DEC26-028', on: '24 Dec 2026', t: '1 roll missing between our gate and Indigo', kg: 86, qty: '1 roll, 229 pcs', val: 229 * 210, how: '229 pcs × ₹210', st: ['Police complaint made', 'bad'], open: true,
      gates: [['Left Unit 3', '23 Dec, 17:30', '25 rolls', '2,150 kg', 'Seal 40718, whole'], ['Reached Indigo', '24 Dec, 07:40', '24 rolls', '2,064 kg', 'Seal 40718, broken']],
      proof: [['ok', 'Loading photo, 25 rolls', 'Unit 3 gate, 23 Dec'], ['ok', 'Our scale slip WS-1231', '2,150 kg'], ['ok', 'Indigo gate slip', '24 rolls, 2,064 kg'], ['ok', 'Photo of the broken seal', '24 Dec, 07:52'], ['ok', 'Challan DM-230 and L.R. 88502', 'signed for 25 rolls'], ['warn', 'Vehicle tracking record', 'Shivneri to send, shows a 2 hour stop']],
      steps: [['24 Dec, 08:05', 'Indigo gate', 'Counted 24 rolls and called us'], ['24 Dec, 08:30', 'Sunita Jadhav', 'Counted the grey store. The roll is not here'], ['24 Dec, 11:15', 'Meera Kulkarni', 'Written notice to Shivneri Roadlines'], ['24 Dec, 16:00', 'Prakash Yemul', 'Police complaint made, copy attached'], ['26 Dec, 10:20', 'Meera Kulkarni', 'Asked for the insurance form']],
      led: [['Recovery asked', '₹48,090 from Shivneri Roadlines', 'warn'], ['Payment', 'Their freight bills are on hold until this closes', 'info'], ['Balance', 'Jobwork balance still shows 2,150 kg. The 86 kg comes off when you close the case', 'info'], ['Indigo', 'No fault, so their score does not change', 'ok']] },
    { id: 'JS-DEC26-03', kind: 'Short at stock count', party: RD, lot: 'D-NOV26-011', on: '23 Dec 2026', t: '48 hand towels short at the count', kg: 5.4, qty: '48 pcs', val: 48 * 62, how: '48 pcs × ₹62', st: ['Party is looking', 'warn'], open: true,
      proof: [['ok', 'Count sheet SC-DEC26-03', 'signed by both sides'], ['ok', 'Photo of the stack', '2,712 pieces'], ['bad', 'Their inward register', 'they did not show it']],
      steps: [['23 Dec, 12:40', 'Sunita Jadhav', 'Counted 2,712 of 2,760 pieces'], ['23 Dec, 13:10', 'Raju Kotgonde', 'Says one bundle may be with another lot'], ['26 Dec, 09:30', 'Meera Kulkarni', 'Reminder sent, answer due 29 Dec']],
      led: [['Recovery', 'Not asked yet', 'warn'], ['Payment', '₹2,976 held from the 2 Jan payment', 'warn'], ['Score', 'Counts when the case is closed', 'info']] },
    { id: 'JS-DEC26-02', kind: 'Repeated small shortage', party: OS, lot: 'T-DEC26-02', on: '22 Dec 2026', t: 'Loss just under the limit, lot after lot', kg: 0, qty: '5 of the last 6 lots', val: 0, how: 'loss above the 1% standard', st: ['Watching', 'warn'], open: true,
      proof: [['ok', 'Loss of the last 6 lots', 'our own scale'], ['ok', 'Balaji Twisters for the same work', '0.8% on average']],
      steps: [['22 Dec, 10:00', 'System', 'Rule "same party, small loss again" raised this'], ['23 Dec, 13:15', 'Anil Dasari', 'Asked them to run one bag in front of us']],
      led: [['Trial', '1 bag of 50 kg, 29 Dec, our man stands there', 'info'], ['Limit', 'You may lower their limit to 1.2%', 'warn']] },
    { id: 'JS-DEC26-01', kind: 'Material may be swapped', party: OS, lot: 'T-DEC26-02', on: '17 Dec 2026', t: '6 bags do not test like the yarn we sent', kg: 293, qty: '6 bags', val: 293 * 266, how: '293 kg × ₹266', st: ['Second test on 28 Dec', 'warn'], open: true,
      proof: [['ok', 'Test of the yarn we sent', 'count 30, CSP 2,650 in single'], ['ok', 'Test report TR-DEC26-07', '6 bags weaker and coarser'], ['ok', '6 bags kept apart', 'yarn store, hold area'], ['warn', 'Second lab test', '28 Dec, both sides give a sample']],
      steps: [['17 Dec, 11:00', 'Anil Dasari', '10 cones tested, 1 failed. Then every bag was tested'], ['17 Dec, 17:20', 'Anil Dasari', '6 of 94 bags put on hold'], ['18 Dec, 10:40', 'Meera Kulkarni', 'Called Sainath Gurram. He says no swap']],
      led: [['Yarn', '293 kg on hold, not for warping', 'warn'], ['Recovery', '₹77,938 if the second test agrees', 'warn'], ['Party', 'No new lot until the result is in', 'bad']] },
  ];
  { const p = J.pattern(OS), c = J.CASES[2]; c.kg = r1(p.kg); c.val = Math.round(p.val); }
  J.kase = (id) => J.CASES.find((c) => c.id === id);
  /* goods missing for certain, not yet settled on a lot: the road case and the count */
  J.missing = () => J.CASES.filter((c) => c.open && /road|count/.test(c.kind)).reduce((s, c) => ({ kg: s.kg + c.kg, val: s.val + c.val }), { kg: 0, val: 0 });
  J.claimed = () => { try { const c = TB.CASES.filter((x) => x.type === 'jwclaim' && x.open); return { n: c.length, val: c.reduce((s, x) => s + TB.purchase.val(TB.purchase.note(x.note)), 0) }; } catch (e) { return { n: 3, val: 8602 }; } };
  J.claimLink = (id) => `<a href="#/returns?case=${id}">${id}</a>`;

  /* ---------- the rules ---------- */
  /* key, name, what it means, raise it at, unit, group */
  J.RULES = [
    ['over', 'Loss over the limit', 'Loss after the allowed loss is not zero', 0.1, 'kg over', 'Loss'], ['short', 'Pieces short', 'A missing piece is never covered by the loss limit', 1, 'pc', 'Loss'], ['damage', 'Damage over the limit', 'Damaged pieces above the limit of the process', 0.1, '% over', 'Damage'],
    ['late', 'Late', 'The agreed return date has passed', 1, 'day late', 'Late'], ['pattern', 'Small loss again and again', 'Above the normal loss but under the limit', 3, 'of the last 6 lots', 'Theft'], ['test', 'Test differs', 'Count, strength or shade is not what was sent or approved', 1, 'failed test', 'Theft'],
    ['road', 'Bags or rolls do not match at two gates', 'Count or seal differs between our gate and theirs', 1, 'bag or roll', 'Theft'], ['count', 'Stock count differs', 'Counted stock is not the book balance', 1, 'pc or kg', 'Theft'], ['ret', 'Returnables not back', 'More than the shortage allowed for the item', 500, '₹ or more', 'Loss'],
    ['scale', 'Not weighed on our scale', 'The weight was taken from their slip', 0, '', 'Loss'], ['waste', 'Waste not returned', 'Less than half of the expected waste came back', 500, '₹ or more', 'Loss'], ['other', 'Given to another party', 'Our goods found at a place we did not agree', 0, '', 'Theft'], ['age', 'Lying too long', 'Warns again at 270 days, for the GST one year rule', 30, 'days', 'Late'],
  ];
  const RULE = Object.fromEntries(J.RULES.map((r) => [r[0], r])), GN = { Loss: 'Loss and short', Damage: 'Damage', Late: 'Late', Theft: 'Theft or swap' };
  J.GN = GN;
  J.SET.rules.rows = J.RULES.map((r) => row({ key: r[0], on1: true, what: r[1], d: r[2], val: r[3], unit: r[4], group: GN[r[5]] }, r[0] === 'waste' ? '28 Nov 2026' : APR));
  J.SET.hold.rows.forEach((r) => { r.what = RULE[r.rule][1]; });

  /* ---------- payment hold. [bill to pay, date of that payment] ---------- */
  J.BILL = { [OS]: [83636, '15 Jan'], [BT]: [55440, '8 Jan'], [RD]: [37547, '2 Jan'], [IP]: [47539, '10 Jan'], 'Shivneri Roadlines': [42300, '31 Dec'] };
  const holdOf = (f) => {
    const r = J.SET.hold.rows.find((x) => x.rule === f.rule), b = J.BILL[f.party]; if (!r || !b || f.st === 'closed') return null;
    const claim = f.st === 'claim'; if (r.basis === 'No hold' && !claim) return null;
    const raw = claim || r.basis === 'Claim value' ? f.val : r.basis === 'Fixed amount' ? r.amt : r.basis === 'Whole bill' ? b[0] : Math.round((b[0] * r.amt) / 100), amt = Math.min(raw, r.cap || raw, b[0]);
    return amt ? { amt, due: b[1], who: r.who, claim, capped: amt < raw, how: claim ? 'value of our debit note' : r.basis === 'Fixed amount' ? 'fixed amount' : r.basis === 'Whole bill' ? 'the whole bill' : r.basis === 'Claim value' ? 'claim value' : `${r.amt}% of the bill` } : null;
  };
  J.holds = (party) => J.allFlags().filter((f) => f.party === party && f.hold).map((f) => Object.assign({ t: f.t, lot: f.lot, go: f.go, rc: f.rc, cs: f.cs }, f.hold)).concat(J.CASES.filter((c) => !c.open && c.keep && c.party === party).map((c) => ({ t: c.t, lot: c.lot, go: 'jw-control?tab=theft&case=' + c.id, cs: c.id, amt: c.keep, due: J.BILL[party][1], who: '', how: 'agreed when the case closed' })));
  /* bill, under claim (debit notes), other holds and what can be paid now */
  J.pay = (party) => { const b = J.BILL[party], rows = J.holds(party), sum = (f) => rows.filter(f).reduce((s, r) => s + r.amt, 0), held = Math.min(b[0], sum(() => true)); return { bill: b[0], due: b[1], rows, claim: sum((r) => r.claim), other: held - sum((r) => r.claim), held, now: b[0] - held }; };
  const canRelease = (who) => TB.state.role === 'super' || (TB.state.role === 'admin' && who === 'Admin');
  J.releaseBox = (c) => {
    if (!c.open) return `<div class="jk-acc ok"><b>Closed by ${esc(c.closed)}</b><span>${TB.inr(c.keep)} is taken from the payment. ${TB.inr(c.held - c.keep)} goes back to them. ${esc(c.rem)}</span></div>`;
    const f = J.allFlags().find((x) => x.cs === c.id), h = f && f.hold; if (!h) return '<p class="sm muted">Nothing is held for this case.</p>';
    const take = Math.min(h.amt, c.val);
    return `<div class="jk-acc"><b>${TB.inr(h.amt)} held from the ${h.due} payment</b><span>${esc(c.party)}. Rule: ${h.how}${h.capped ? ', cut to the most this rule may hold' : ''}.</span>
      ${canRelease(h.who) ? `<div class="r"><label>Take from the payment, ₹<input type="text" inputmode="decimal" class="jk-in n" data-jk-take value="${TB.n(take)}"></label><span>Goes back to them <b data-jk-back>${TB.inr(h.amt - take)}</b></span></div><div class="r"><input type="text" class="jk-in" data-jk-rem aria-label="Remark for closing" placeholder="What was agreed"><button type="button" class="btn sm primary" data-jk-close="${c.id}" data-held="${h.amt}">Close the case and release</button></div><span data-jk-said></span>` : `<p class="b">Only the ${h.who} can release it.</p>`}</div>`;
  };

  J.allFlags = () => {
    const F = [], add = (rule, tone, st, lot, party, proc, t, d, o) => { const f = Object.assign({ rule, tone, st, lot, party, proc, t, d, g: RULE[rule][5], val: 0, go: `jw-control?tab=bal&lot=${lot}`, act: 'Open the lot' }, o || {}); f.hold = holdOf(f); F.push(f); };
    J.CASES.filter((c) => c.open).forEach((c) => add({ road: 'road', count: 'count', small: 'pattern', swapped: 'test' }[/road|count|small|swapped/.exec(c.kind)[0]], /road|swapped/.test(c.kind) ? 'bad' : 'warn', 'open', c.lot, c.party, c.lot[0] === 'T' ? 'tfo' : 'dye', c.t, `${c.qty}${c.kg ? `, ${nk(c.kg)} kg` : ''}. ${c.st[0]}.`, { val: c.val, cs: c.id, go: 'jw-control?tab=theft&case=' + c.id, act: 'Open the case' }));
    J.LOTS.forEach((l) => {
      const b = J.balance(l), st = l.done ? 'closed' : l.claim ? 'claim' : J.ACC[l.code] ? 'closed' : 'open', w = J.waste(l), rc = l.claim;
      if (b.over) add('over', 'bad', st, l.code, l.party, l.proc, `Loss ${TB.pct(b.pct, 2)}, limit ${b.limit}%`, `${nk(l.sent)} kg settled, ${nk(b.loss)} kg lost, ${nk(b.allowed)} kg allowed. ${nk(b.un)} kg is not explained. Rule: ${b.rule}.`, { val: b.val, rc });
      if (l.short) add('short', 'warn', st, l.code, l.party, l.proc, `${l.short} ${l.short > 1 ? 'pieces' : 'piece'} short`, `${TB.n(l.pcs)} sent, ${TB.n(l.pcs - l.short)} back. Rule: every missing piece counts.`, { val: b.val, rc });
      if (l.dmgPcs) { const p = (l.dmgPcs / l.pcs) * 100, c = J.CHECKS[l.code]; add('damage', 'bad', st, l.code, l.party, l.proc, `${l.dmgPcs} pieces damaged, ${TB.pct(p)} of the ${l.part ? 'part that came back' : 'lot'}`, `${c.bad.map((x) => `${x[0]} ${x[1]}`).join(', ')}. Limit ${J.dmgRule(l).limit}%, rule: ${J.dmgRule(l).rule}.`, st === 'open' ? { act: 'Accept or refuse' } : { val: l.claimVal || 0, rc }); }
      if (w && w.back < w.exp / 2 && w.val >= 500) add('waste', 'warn', 'open', l.code, l.party, l.proc, `${nk(w.exp - w.back)} kg of waste not returned`, `${w.rows[0].what}: ${nk(w.exp)} kg expected (${w.rows[0].pct}% of input), ${nk(w.back)} kg back. Rule: ${w.rule}.`, { val: w.val });
      if (!l.scale) add('scale', 'info', 'closed', l.code, l.party, l.proc, 'Weight taken from their slip', 'The lot went to cutting before we weighed it. Closed with a note.');
    });
    J.OPEN.filter((o) => o.late).forEach((o) => add('late', o.age > 30 ? 'bad' : 'warn', 'open', o.code, o.party, o.proc, `${o.late} days late, out for ${o.age} days`, `${TB.n(o.left)} kg${o.pcs ? `, ${TB.n(o.pcs)} pcs` : ''} still there. Was due ${o.due.replace(/ 20\d\d/, '')}.`, { go: 'jw-ledger', act: 'Send reminder' }));
    J.RET.filter((r) => r.flag).forEach((r) => add('ret', 'warn', 'open', '', r.party, 'tfo', `${TB.n(r.gap)} ${r.item.toLowerCase()} not accounted for`, `They hold ${TB.n(r.has)}, their open lots need ${TB.n(r.need)}. ${TB.n(r.ok)} short is allowed.`, { val: r.val, go: 'jw-control?tab=ret', act: 'Open returnables' }));
    const o = J.OWN[0];
    add('damage', 'warn', J.ACC[o.code] ? 'closed' : 'open', o.code, OWN, 'stitch', `${o.dmg} seconds and ${o.waste} rejected from machine ${o.mc}`, `${TB.pct(((o.dmg + o.waste) / o.sent) * 100)} of ${TB.n(o.sent)} pieces, limit ${J.dmgRule(o).limit}%, rule: ${J.dmgRule(o).rule}. Mainly open seams.`, { act: 'Open the lot' });
    const ord = { open: 0, claim: 1, closed: 2 }, tn = { bad: 0, warn: 1, info: 2 };
    return F.sort((a, b) => ord[a.st] - ord[b.st] || tn[a.tone] - tn[b.tone] || b.val - a.val);
  };
  /* ---------- which of our companies a record belongs to ----------
     sees(r) = the company switch and the role allow it. All outside jobwork of today is of c1, Yemul Industries */
  J.sees = (r) => typeof TB.coShow !== 'function' || TB.coShow((r && r.co) || 'c1');
  J.coTag = (r) => (TB.coTag && TB.coList().length > 1 && TB.co() === 'all' ? ' ' + TB.coTag((r && r.co) || 'c1') : '');
  /* jobwork between our own companies that is still open. Data from assets/group.js, never added to the outside parties */
  J.ownDocs = () => { const G = TB.grp; return G && TB.coList().length > 1 ? G.DOCS.filter((d) => d.kind === 'jw' && G.has(d.from) && G.has(d.to) && G.see(d) && G.state(d)[2] !== 'done') : []; };
  J.ownCard = () => {
    const G = TB.grp, ds = J.ownDocs(); if (!ds.length) return TB.card({ title: 'Between our own companies', body: '<div class="empty"><b>No open jobwork between our companies</b></div>' });
    return TB.card({ title: 'Between our own companies', sub: 'Apart from outside parties, and not in their totals', flush: true, right: TB.btn('Open Sale and jobwork', 'sm', '#/inter-company'), body: TB.table({ cols: [
      { k: 'no', t: 'Entry', nowrap: true, f: (v, d) => `<a class="b" href="#/inter-company?doc=${v}">${v}</a><span class="sub">${d.date}</span>` },
      { k: 'item', t: 'Work', f: (v) => `<div style="min-width:180px">${esc(v)}</div>` },
      { k: 'from', t: 'Material of', f: (v) => TB.coTag(v, { full: true }) }, { k: 'to', t: 'Work done by', f: (v) => TB.coTag(v, { full: true }) },
      { k: 'sent', t: 'Sent', num: true, nowrap: true, f: (v, d) => `${nk(G.jw(d).sent)} kg` }, { k: 'back', t: 'Back', num: true, nowrap: true, f: (v, d) => `${nk(G.jw(d).back)} kg` },
      { k: 'left', t: 'Still there', num: true, nowrap: true, f: (v, d) => `<b>${nk(G.jw(d).left)} kg</b>` }, { k: 'age', t: 'Age', num: true, nowrap: true, f: (v, d) => `${G.jw(d).age} d` }, { k: 'st', t: 'Status', f: (v, d) => { const s = G.state(d); return TB.pill(s[0], s[1]); } },
    ], rows: ds }) });
  };
  /* shown in place of a screen when the picked company has no such work */
  J.gate = (t, d) => (J.sees() ? '' : J.mask(`<div class="stack"><section class="card"><div class="empty"><b>${t}</b><br>${d}</div></section>${J.ownCard()}</div>`));

  J.flags = (lot) => J.allFlags().filter((f) => f.lot === lot);
  /* for Home: the open flags, worst first */
  J.openFlags = (n) => { const f = J.allFlags().filter((x) => x.st === 'open' && J.sees(x)); return n ? f.slice(0, n) : f; };
  const ST = { open: ['Act', 'bad'], claim: ['Claim running', 'info'], closed: ['Closed', 'ok'] };
  J.flagList = (fs, o = {}) => J.mask(fs.length ? `<div class="jk-fl${o.small ? ' small' : ''}">${fs.map((f) => `<div class="jk-f ${f.tone}" data-g="${f.g}" data-st="${f.st}"><div class="tx"><b>${esc(f.t)}</b><span>${esc(f.d)}</span><div class="mt">${f.lot ? TB.tag(f.lot) : ''}<span>${esc(f.party)}</span>${J.coTag(f)}${f.hold ? `<span class="hd">${TB.inr(f.hold.amt)} held from the ${f.hold.due} payment (${f.hold.how}${f.hold.capped ? ', capped' : ''})</span>` : ''}</div></div><div class="en">${f.val ? `<b class="vl">${TB.inr(f.val)}</b>` : ''}${f.st === 'open' ? '' : TB.pill(ST[f.st][0], ST[f.st][1])}<a class="btn sm" href="#/${f.go}">${esc(f.st === 'open' ? f.act : 'Open the lot')}</a></div></div>`).join('')}</div>` : `<p class="sm muted">${TB.pill('No flags', 'ok')} Nothing to act on for this lot.</p>`);

  /* ---------- scorecard. 40 for loss, 30 for on time, 20 for damage, 10 for clean record ---------- */
  J.PARTY = {
    [BT]: { proc: 'tfo', loss: 0.81, ontime: 96, dmg: 0, tr: null, pay: 55440, claims: 0 }, [OS]: { proc: 'tfo', loss: 1.35, ontime: 67, dmg: 0.1, tr: null, pay: 83636, claims: 1, stop: 'No new lot until the 28 Dec test' },
    [RD]: { proc: 'dye', loss: 1.69, ontime: 78, dmg: 0.2, tr: [1.6, 2.1, 1.4, 1.8, 1.7, 1.5], pay: 37547, claims: 1 }, [IP]: { proc: 'dye', loss: 1.93, ontime: 82, dmg: 0.1, tr: [1.4, 1.6, 1.5, 1.7, 1.8, 1.9], pay: 47539, claims: 1 },
  };
  J.score = (party) => {
    const p = J.PARTY[party]; if (!p) return null;
    const pl = J.partyLimit(party), lim = pl.limit, open = p.claims + J.CASES.filter((c) => c.open && c.party === party).length, cl = (x) => Math.max(0, Math.min(1, x));
    const pts = { loss: Math.round(40 * cl(1.5 - p.loss / lim)), time: Math.round((30 * p.ontime) / 100), dmg: Math.round(20 * (1 - cl(p.dmg))), rec: Math.max(0, 10 - 5 * open) };
    const s = pts.loss + pts.time + pts.dmg + pts.rec;
    return Object.assign({}, p, { party, lim, words: pl.words, pts, open, s, tr: p.tr || J.HIST[party].map((x) => (x[2] / x[1]) * 100), rate: p.stop ? ['Stop and check', 'bad'] : s >= 80 ? ['Good', 'ok'] : s >= 55 ? ['Watch', 'warn'] : ['Poor', 'bad'] });
  };

  /* ---------- small drawn parts ---------- */
  /* sent = good + damaged + waste + allowed + unexplained, as boxes (phone: as lines) */
  J.eq = (o) => {
    const b = J.sum(o), un = b.un, bx = (op, k, v, c) => `<div class="${c || ''}">${op ? `<i>${op}</i>` : ''}<span>${k}</span><b>${nk(v)}</b><small>${o.u}</small></div>`;
    return `<div class="jk-eq">${bx('', 'Sent', o.sent)}${bx('=', 'Good back', o.good, 'g')}${bx('+', 'Damaged', o.dmg, o.dmg ? 'w' : '')}${bx('+', 'Waste back', o.waste)}${bx('+', 'Allowed loss', b.allowed)}${bx('+', 'Unexplained', un, Math.abs(un) > 0.04 ? 'b' : 'z')}</div>
      <p class="jk-say">${b.extra ? `<b class="badc">More came back than was sent.</b> Check the tare and test for water.` : un > 0.04 ? `<b class="badc">${o.short ? `${TB.n(o.short)} ${o.short > 1 ? 'pieces are' : 'piece is'} missing (${nk(un)} ${o.u})` : `${nk(un)} ${o.u} is not explained`}</b>${o.val ? `, worth <b>${TB.inr(o.val(un))}</b>` : ''}.` : '<b class="good">Everything is explained.</b>'} ${o.limit ? `Limit ${o.limit}% allows up to ${nk(b.max)} ${o.u}, ${nk(b.allowed)} used. Rule: ${o.rule}.` : ''}</p>`;
  };
  J.eqLot = (l) => J.eq({ sent: l.sent, good: l.good, dmg: l.dmg, waste: l.waste, limit: J.balance(l).limit, rule: J.balance(l).rule, short: l.short, shortKg: l.short ? (l.short * l.sent) / l.pcs : 0, u: l.own ? 'pcs' : 'kg', val: () => J.balance(l).val });
  J.photo = (k, cap) => {
    const cloth = `<rect class="cl${/navy|match/.test(k) ? ' nv' : ''}" x="6" y="6" width="84" height="52" rx="3"/><path class="wv" d="M6 14h84M6 22h84M6 30h84M6 38h84M6 46h84M6 54h84"/>`;
    const cone = '<path class="cn" d="M30 54L40 10h10l10 44z"/><path class="wv" d="M33 42h24M36 30h18M38 20h14"/>';
    const m = { clean: cone, cone: cone + '<ellipse class="ol" cx="50" cy="40" rx="6" ry="4"/>', slip: '<path class="pg" d="M30 4h36v54l-4 3-5-3-4 3-5-3-4 3-5-3-4 3-5-3z"/><path class="ln" d="M36 14h24M36 22h18M36 30h24M36 38h14"/>', patch: cloth + '<path class="pt" d="M34 18q14-8 22 4t-6 20-20-4 4-20z"/>', stain: cloth + '<ellipse class="ol" cx="52" cy="32" rx="8" ry="5"/><ellipse class="ol" cx="38" cy="24" rx="3" ry="2"/>', hole: cloth + '<path class="hl" d="M58 6l-5 12 8 4-6 12 14-6 4-22z"/>', seam: cloth + '<path class="sm1" d="M6 48h30M58 48h32" stroke-dasharray="4 3"/><path class="hl" d="M36 46q11-7 22 0v5q-11 6-22 0z"/>', navy: cloth + '<rect class="nv2" x="48" y="6" width="42" height="52"/>' };
    return `<figure class="jk-ph"><svg viewBox="0 0 96 64" aria-hidden="true"><rect class="bg" width="96" height="64"/>${m[k] || cloth}</svg><figcaption>${esc(cap)}</figcaption></figure>`;
  };
  const rows4 = (t, a, b, rs) => `<div class="jk-io"><span class="h">${t}</span><span class="h">${a}</span><span class="h">${b}</span>${rs.map((r) => `<span>${esc(r[0])}</span><span>${esc(r[1])}</span><span class="v ${r[3] === 'bad' ? 'badc' : r[3] === 'warn' ? 'warnc' : ''}">${esc(r[2])}${r[4] ? `<small>${esc(r[4])}</small>` : ''}</span>`).join('')}</div>`;
  J.led = (rs) => `<ol class="jk-led">${rs.map((r) => `<li class="${r[2]}"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join('')}</ol>`;
  J.OUTCOMES = ['Accept', 'Rework at their cost', 'Downgrade to seconds', 'Reject', 'Claim with debit note', 'Hold payment'];
  J.outcome = (on) => `<div class="jk-oc" role="group" aria-label="Outcome">${J.OUTCOMES.map((o) => `<button type="button" data-jk-oc class="${on === o ? 'on' : ''}" aria-pressed="${on === o}">${o}</button>`).join('')}</div>`;

  /* waste expected and returned, one line */
  J.wasteLine = (l) => { const w = J.waste(l); return l.own ? '' : `<p class="jk-w"><b>Waste:</b> ${w ? `${nk(w.exp)} kg expected, <b class="${w.back < w.exp / 2 ? 'warnc' : 'good'}">${nk(w.back)} kg back</b>. ${w.val ? `Still with them ${TB.inr(w.val)}. ` : ''}<span class="muted">${w.rows[0].what}, ${w.rows[0].pct}${w.rows[0].unit[0] === '%' ? '% of input' : ' kg per lot'}. Rule: ${w.rule}.</span>` : '<span class="muted">no waste rule was running when this lot was sent.</span>'}</p>`; };

  /* one lot in full */
  J.lotCard = (code) => {
    const l = J.lot(code), c = J.CHECKS[code], P = l && J.PROC[l.proc];
    if (!l) return TB.card({ title: 'Lot not settled yet', body: `<p>${TB.tag(code)} has not come back, so there is no balance to show. <a href="#/jw-ledger">Open Jobwork balance</a></p>` });
    const docs = l.claim && typeof TB.docs === 'object' && TB.docs.panel && TB.docs.of && TB.purchase && TB.purchase.get(l.claim);
    return TB.card({ title: `${l.code} in detail`, sub: `${esc(l.party)}${l.who ? `, ${esc(l.who)} on ${l.mc}` : ''} · ${esc(l.item)} · ${l.own ? 'stitched' : 'sent'} ${l.sentOn} · ${l.own ? 'checked' : 'back'} ${l.back}`, right: TB.stage(P.st, P.t) + TB.pill(l.out[0], l.out[1]), cls: 'jk-lot',
      body: `${c && c.late ? `<div class="banner" style="margin-bottom:12px">${esc(c.late)}</div>` : ''}${J.eqLot(l)}
        ${l.left ? `<p class="sm muted">Only the part that came back is counted here. ${nk(l.left)} kg${l.leftPcs ? `, ${TB.n(l.leftPcs)} pcs,` : ''} still open on Jobwork balance.</p>` : ''}
        ${J.wasteLine(l)}${J.acceptBox(l.code)}
        ${c ? `<div class="jk-2"><div><h4>Input and output</h4>${rows4('Measured', 'Sent', 'Back', c.io)}<h4>Tests</h4>${rows4('Test', 'Asked', 'Found', c.test)}</div>
          <div><h4>Damage found</h4>${c.bad.length ? `<ul class="jk-bad">${c.bad.map((b) => `<li><b>${TB.n(b[1])}</b><span>${esc(b[0])}${b[2] ? `<small>${esc(b[2])}</small>` : ''}</span></li>`).join('')}</ul>` : '<p class="sm muted">None.</p>'}
            <h4>Photos</h4><div class="jk-phs">${c.ph.map((p) => J.photo(p[0], p[1])).join('')}</div><p class="sm muted">Checked by ${esc(c.by)}, ${c.on}. ${l.scale ? (l.own ? 'Counted by hand.' : `Our scale, slip ${l.slip}.`) : 'Weight from their slip.'}</p></div>
          <div><h4>What happened next</h4>${J.led(c.led)}${l.out[0] === 'To decide' ? `<h4>Outcome</h4>${J.outcome('')}` : ''}<div class="row" style="margin-top:10px">${l.claim ? TB.btn('Open claim ' + l.claim, 'sm', '#/returns?case=' + l.claim) : ''}${l.cs ? TB.btn('Open case ' + l.cs, 'sm', '#/jw-control?tab=theft&case=' + l.cs) : ''}${TB.btn('Trace the lot', 'sm', '#/trace?code=' + l.code)}</div></div></div>`
        : `<p class="sm muted" style="margin-top:10px">Only weight${l.pcs ? ' and pieces' : ''} were taken for this lot. The full receiving check was not filled. ${l.scale ? `Our scale, slip ${l.slip}.` : 'The weight is from their slip.'}</p>`}
        ${docs ? `<details class="jk-more"><summary>Papers for ${l.claim}</summary>${TB.docs.panel('jwclaim', l.claim, { bare: true })}</details>` : l.claim ? '<p class="sm muted" style="margin-top:8px">Papers: our challan, their challan, scale slip, debit note.</p>' : ''}` });
  };

  /* ---------- receiving check. Live: type a weight or a count and the balance changes ----------
     o.lot = example lot, o.noWeigh = the screen already has the weights, only cones, slip, moisture and defects are asked */
  const DEMO = {
    'T-DEC26-03': { sent: 1200, lim: 'tfo', gross: 1228, cone: 38, bag: 12, dw: 0.5, rate: 286, oc: 'Claim with debit note' },
    'T-NOV26-09': { sent: 3000, lim: 'tfo', gross: 3105, cone: 96, bag: 30, dw: 0.5, rate: 248, oc: 'Accept' },
    'D-DEC26-024': { sent: 405.2, lim: 'dye', back: 402, pcs: 1080, got: 1080, dw: 5.2 / 14, rate: 560, pcRate: 210, oc: '', sw: ['WB-12', 'White'] },
    'D-NOV26-019': { sent: 96, lim: 'dye', back: 94.6, pcs: 184, got: 183, dw: 0.515, rate: 558, pcRate: 290, oc: 'Accept', sw: ['LD-88', 'Navy'] },
    'D-DEC26-017': { sent: 1300, lim: '', back: 1300, dw: 1, rags: 2, rate: 62, oc: 'Downgrade to seconds' },
  };
  J.checkForm = (proc, code, o = {}) => {
    const P = J.PROC[proc], d = DEMO[code], c = J.CHECKS[code], q = d && !J.lot(code).own ? J.lotRule(J.lot(code)) : { limit: 0, rule: '' }, wst = d && J.waste(J.lot(code)), F = (x) => TB.field(Object.assign({ add: true }, x)), sec = (n, t, body) => `<section class="jk-sec"><h4><i>${n}</i>${t}</h4>${body}</section>`;
    const got = (t) => { const x = c && c.bad.find((b) => b[0] === t); return x ? x[1] : 0; }, tv = (i) => (c && c.test[i] ? c.test[i][2] : '');
    let n = 0, weigh = '', tests = '';
    const slip = F({ l: 'Scale slip', v: d ? J.lot(code).slip : '', req: true, hint: 'Our scale, not theirs' });
    if (!d) weigh = `<div class="form c3">${P.inn.map((x) => F({ l: x, v: '', req: x === P.inn[0] })).join('')}${F({ l: 'Scale slip', v: '', hint: 'Our scale, not theirs' })}</div>`;
    else if (proc === 'tfo') weigh = `<div class="form c3">${o.noWeigh ? '' : F({ l: 'Gross weight', id: 'jk-gross', v: TB.n(d.gross), unit: 'kg', req: true }) + F({ l: 'Cones weight', id: 'jk-cone', v: String(d.cone), unit: 'kg', hint: 'Weigh 10 empty cones' }) + F({ l: 'Bags weight', id: 'jk-bag', v: String(d.bag), unit: 'kg' })}${F({ l: 'Cones back', v: c.io[1][2], hint: `${c.io[1][1]} sent` })}${F({ l: 'Hard waste back', id: 'jk-waste', v: '0', unit: 'kg', hint: wst ? `About ${nk(wst.exp)} kg expected, ${wst.rows[0].pct}% of input` : 'No waste rule on this date' })}${slip}</div>`;
    else if (proc === 'dye') weigh = `<div class="form c3">${F({ l: 'Pieces back', id: 'jk-pcs', v: TB.n(d.got), unit: 'pcs', req: true, hint: `${TB.n(d.pcs)} expected` })}${F({ l: 'Weight back', id: 'jk-back', v: String(d.back), unit: 'kg', req: true, hint: `${d.sent} kg sent` })}${F({ l: 'Cut pieces and fents back', id: 'jk-waste', v: '0', unit: 'kg', hint: wst ? `About ${nk(wst.exp)} kg expected` : 'No waste rule on this date' })}${slip}</div>`;
    else weigh = `<div class="form c3">${F({ l: 'Pieces back', id: 'jk-back', v: TB.n(d.back), unit: 'pcs', req: true, hint: `${TB.n(d.sent)} given` })}${F({ l: 'Of the damaged, to rags', id: 'jk-waste', v: String(d.rags), unit: 'pcs' })}${F({ l: 'Stitcher and machine', type: 'select', v: 'Jyoti Kshirsagar, S-11', opts: ['Savita More, S-07', 'Line 3, S-21 to S-26', 'Outside party'] })}</div>`;
    const swatch = d && d.sw ? `<div class="jk-sw"><div class="${d.sw[1] === 'Navy' ? 'nv' : 'wh'}"><span>Approved ${d.sw[0]}</span></div><div class="${d.sw[1] === 'Navy' ? 'nv b' : 'wh b'}"><span>This lot</span></div></div><div class="form c2" style="margin-top:10px">${F({ l: 'Match with the swatch', type: 'select', v: 'Match', opts: ['Slightly off', 'Wrong shade'] })}${F({ l: 'Shade inside the lot', type: 'select', v: 'Even', opts: ['Two shades', 'Changes from edge to edge'] })}</div>` : '';
    if (!d) tests = `<div class="form c3">${P.test.map((x) => F({ l: x, v: '' })).join('')}</div>`;
    else { const ts = c.test.map((t, i) => [t, i]).filter(([t]) => !/swatch|Shade/.test(t[0])); tests = `<div class="form ${ts.length > 3 ? '' : 'c3'}">${ts.map(([t, i]) => F({ l: t[0], v: tv(i), hint: t[1] === 'none' ? 'None allowed' : 'Asked ' + t[1] })).join('')}</div>`; }
    const defs = P.bad.map((b) => `<label class="jk-d${got(b) ? ' has' : ''}"><span>${esc(b)}</span><span class="st"><button type="button" data-jk-step="-1" aria-label="Less ${esc(b)}">−</button><input type="text" inputmode="numeric" value="${got(b)}" data-jk-def aria-label="${esc(b)}"><button type="button" data-jk-step="1" aria-label="More ${esc(b)}">+</button></span></label>`).join('');
    const body = `<div class="jk-chk"${d ? ` data-jk-form='${JSON.stringify(Object.assign({ proc, nett: o.noWeigh ? d.gross - d.cone - d.bag : 0 }, { sent: d.sent, limit: q.limit, rule: q.rule, party: J.lot(code).party, on: J.lot(code).found || J.lot(code).back, dl: J.dmgRule(J.lot(code)).limit, dn: proc === 'tfo' ? Number(c.io[1][1].replace(/,/g, '')) : d.pcs || d.sent, pcs: d.pcs || 0, dw: d.dw, rate: d.rate, pcRate: d.pcRate || 0 }))}'` : ''}>
      ${sec(++n, proc === 'stitch' || proc === 'pack' ? 'Count' : 'Weigh and count on our side', weigh)}
      ${sec(++n, `Count the damage <em>in ${P.du}</em>`, `<div class="jk-ds">${defs}</div><p class="sm muted" style="margin-top:6px">Damaged: <b data-jk-tot>0</b> ${P.du}</p>`)}
      ${swatch ? sec(++n, 'Hold it against the approved swatch', swatch) : ''}
      ${sec(++n, 'Tests', tests)}
      ${sec(++n, 'Photos', `<div class="jk-phs">${c ? c.ph.map((p) => J.photo(p[0], p[1])).join('') : ''}<button type="button" class="jk-add">Take a photo</button></div>`)}
      ${d ? sec(++n, 'Balance of this delivery', '<div data-jk-eq></div>') : ''}
      ${sec(++n, 'Outcome, and who may accept', J.outcome(d ? d.oc : '') + (d ? '<p class="jk-say" data-jk-who></p>' + J.acceptBox(code, 1) : '') + (o.noWeigh ? '' : `<div class="row" style="margin-top:12px;justify-content:flex-end">${TB.btn('Save the check', 'primary')}</div>`))}</div>`;
    return TB.card({ title: o.title || `Receiving check: ${P.t}`, sub: d ? `${TB.tag(code)} ${esc(J.lot(code).party)}, by ${esc(c.by)} on ${c.on}` : `${P.back} come back. ${P.used === 'Not used' ? 'This company does not send this out yet.' : P.used === 'Own unit' ? 'Done in our own unit now. The form is ready if you send it out.' : ''}`, right: d ? '' : TB.pill('Empty form'), body });
  };
  const num = (i) => (i ? Number(String(i.value).replace(/[^0-9.]/g, '')) || 0 : 0);
  J.refresh = (f, nett) => {
    const d = JSON.parse(f.dataset.jkForm), q = (id) => f.querySelector(`[id^="f-jk-${id}-"]`);
    if (nett != null) { d.nett = nett; f.dataset.jkForm = JSON.stringify(d); }
    const defs = [...f.querySelectorAll('[data-jk-def]')], tot = defs.reduce((s, i) => s + num(i), 0);
    defs.forEach((i) => i.closest('.jk-d').classList.toggle('has', num(i) > 0));
    f.querySelector('[data-jk-tot]').textContent = TB.n(tot);
    const back = q('gross') ? num(q('gross')) - num(q('cone')) - num(q('bag')) : q('back') ? num(q('back')) : d.nett;
    const all = r1(tot * d.dw), own = d.proc === 'stitch', waste = own ? Math.min(num(q('waste')), all) : num(q('waste')), short = d.pcs && q('pcs') ? Math.max(0, d.pcs - num(q('pcs'))) : 0;
    f.querySelector('[data-jk-eq]').innerHTML = J.mask(J.eq({ sent: d.sent, good: r1(back - all), dmg: own ? all - waste : all, waste, limit: d.limit, rule: d.rule, short, shortKg: short ? (short * d.sent) / d.pcs : 0, u: own ? 'pcs' : 'kg', val: (un) => (short ? short * d.pcRate : un * d.rate) }));
    const b = J.sum({ sent: d.sent, good: r1(back - all), dmg: own ? all - waste : all, waste, limit: d.limit, shortKg: short ? (short * d.sent) / d.pcs : 0 }), dp = Math.max(0, (tot / d.dn) * 100 - d.dl), who = f.querySelector('[data-jk-who]');
    if (who) who.innerHTML = J.mask(whoText(J.who({ proc: d.proc, party: d.party, on: d.on, over: Math.max(dp, b.un > 0 ? (b.un / d.sent) * 100 : 0), val: (b.un > 0 ? (short ? short * d.pcRate : b.un * d.rate) : 0) + (dp ? tot * (d.pcRate || d.rate) : 0) })));
  };
  J.mount = (el) => {
    settingsMount(el);
    const said = (b, t) => { const n = b.closest('.jk-acc').querySelector('[data-jk-said]'); n.textContent = t; n.className = 'badc sm b'; };
    el.querySelectorAll('[data-jk-accept]').forEach((b) => b.addEventListener('click', () => {
      const code = b.dataset.jkAccept, l = J.lot(code), t = b.closest('.jk-acc').querySelector('[data-jk-rem]').value.trim(), area = b.closest('.card') || el, pick = [...area.querySelectorAll('[data-jk-oc].on')].map((x) => x.textContent)[0];
      if (!J.may(J.whoLot(l).who)) return; if (!t) { said(b, 'Write a remark first.'); return; }
      J.ACC[code] = [J.me(), `${TODAY}, now`, t.replace(/\.$/, '')]; if (l.out[0] === 'To decide') l.out = [pick || 'Accept', 'ok']; J.redraw();
    }));
    el.querySelectorAll('[data-jk-take]').forEach((i) => i.addEventListener('input', () => { const h = Number(i.closest('.jk-acc').querySelector('[data-jk-close]').dataset.held); i.closest('.jk-acc').querySelector('[data-jk-back]').textContent = TB.inr(Math.max(0, h - num(i))); }));
    el.querySelectorAll('[data-jk-close]').forEach((b) => b.addEventListener('click', () => {
      const c = J.kase(b.dataset.jkClose), box = b.closest('.jk-acc'), h = Number(b.dataset.held), take = num(box.querySelector('[data-jk-take]')), t = box.querySelector('[data-jk-rem]').value.trim();
      if (take > h) { said(b, 'You cannot take more than is held. Use a debit note for the rest.'); return; } if (!t) { said(b, 'Write what was agreed first.'); return; }
      Object.assign(c, { open: false, keep: take, held: h, rem: t.replace(/\.$/, '') + '.', closed: `${J.me()}, ${TODAY}`, st: ['Closed', 'ok'] }); c.steps.push([`${TODAY}, now`, J.me(), 'Closed the case']); J.redraw();
    }));
    el.querySelectorAll('[data-jk-cut]').forEach((b) => b.addEventListener('click', () => { const c = J.CUTS.find((x) => x.id === b.dataset.jkCut); if (!c || !J.money()) return; c.st = b.dataset.to; c.ap = [J.me(), `${TODAY}, now`]; J.redraw(); }));
    el.querySelectorAll('[data-jk-form]').forEach((f) => { J.refresh(f); f.addEventListener('input', () => J.refresh(f)); });
    el.querySelectorAll('[data-jk-step]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); const i = b.parentElement.querySelector('input'), f = b.closest('[data-jk-form]'); i.value = Math.max(0, num(i) + Number(b.dataset.jkStep)); if (f) J.refresh(f); else i.closest('.jk-d').classList.toggle('has', num(i) > 0); }));
    el.querySelectorAll('[data-jk-oc]').forEach((b) => b.addEventListener('click', () => [...b.parentElement.children].forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); })));
  };

  /* ---------- stitching defects by stitcher and machine. m = found at the machine, c = found at checking ---------- */
  J.ST_TYPES = ['Oil stain', 'Skipped stitch', 'Open seam', 'Uneven hem', 'Label', 'Dirt'];
  J.STITCH = [
    { n: 'Jyoti Kshirsagar', mc: 'S-11', at: 'Found at checking', lot: 'D-DEC26-017', v: [0, 4, 11, 2, 1, 1], sec: 17, rej: 2, tone: 'bad', why: 'Needle timing off. Jobber on 27 Dec' },
    { n: 'Line 3', mc: 'S-21 to S-26', at: 'Stopped at the machine', lot: 'D-DEC26-020', v: [3, 2, 1, 1, 1, 1], sec: 0, rej: 9, tone: 'warn', why: 'S-24 drips oil, wipe and refit' },
    { n: 'Savita More', mc: 'S-07', at: 'Stopped at the machine', lot: 'D-DEC26-022', v: [1, 1, 0, 1, 0, 1], sec: 0, rej: 4, tone: 'ok', why: '1 of these is from D-DEC26-018' },
    { n: 'Jyoti Kshirsagar', mc: 'S-11', at: 'Stopped at the machine', lot: 'D-DEC26-021', v: [0, 1, 2, 1, 0, 0], sec: 0, rej: 4, tone: 'warn', why: '2 of these are from D-DEC26-018' },
  ].map((r) => Object.assign(r, { tot: r.v.reduce((a, b) => a + b, 0) }));
  /* ---------- wage cuts for defects. rate = piece rate, share = percent of the fault that is the stitcher's ----------
     st: ok approved, wait for the admin, no = no cut */
  const SJ = 'Sunita Jadhav', cut = (no, name, lot, item, rate, v, share, st, why, on, seen) => ({ id: 'WC-DEC26-' + no, emp: { 'Jyoti Kshirsagar': 'E-314', 'Savita More': 'E-308' }[name] || '', name, lot, item, rate, v, share, st, why, by: SJ, ap: on ? [MKU, on] : null, seen });
  J.CUTS = [
    cut('08', 'Jyoti Kshirsagar', 'D-DEC26-017', 'Hand towel 16 × 24', 0.9, { 'Open seam': 11, 'Skipped stitch': 4, 'Uneven hem': 2, Label: 1, Dirt: 1 }, 0, 'no', 'Needle timing of S-11 was off, so the machine is at fault', '26 Dec 2026'),
    cut('07', 'Jyoti Kshirsagar', 'P-DEC26-0680', 'Jacquard bath towel, bale refused by the buyer', 1.8, { 'Open seam': 108 }, 50, 'wait', 'Loose spring on S-11, so half is the machine', '', 'She has seen it and has not replied yet'),
    cut('06', 'Savita More', 'D-DEC26-022', 'Hand towel 16 × 24', 0.9, { 'Oil stain': 1, 'Skipped stitch': 1, 'Uneven hem': 1, Dirt: 1 }, 100, 'ok', 'Hem and stitch are hers, the oil stain is the machine', '26 Dec 2026'),
    cut('05', 'Line 3', 'D-DEC26-020', 'Face towel 12 × 12, 6 machines', 0.35, { 'Oil stain': 3, 'Skipped stitch': 2, 'Open seam': 1, 'Uneven hem': 1, Label: 1, Dirt: 1 }, 0, 'no', 'No name on the bundle, so nobody can be charged', '26 Dec 2026'),
    cut('04', 'Jyoti Kshirsagar', 'D-DEC26-021', 'Bath towel 30 × 60', 1.8, { 'Skipped stitch': 1, 'Open seam': 2, 'Uneven hem': 1 }, 0, 'no', 'Same needle fault of S-11', '26 Dec 2026'),
    cut('03', 'Savita More', 'D-DEC26-016', 'Bath towel 30 × 60', 1.8, { 'Open seam': 12, 'Skipped stitch': 8 }, 100, 'ok', 'Thread change was missed', '23 Dec 2026'),
    cut('02', 'Jyoti Kshirsagar', 'D-DEC26-014', 'Hand towel 16 × 24', 0.9, { 'Open seam': 20, 'Skipped stitch': 16, 'Uneven hem': 6 }, 100, 'ok', 'Hem not caught at the corner. The machine was checked and is good', '20 Dec 2026'),
    cut('01', 'Savita More', 'D-DEC26-013', 'Hand towel 16 × 24', 0.9, { 'Open seam': 24, 'Skipped stitch': 10 }, 100, 'ok', 'Wrong needle for this cloth, she had been told', '19 Dec 2026'),
  ];
  const WAGE = (n) => { const e = TB.adv && TB.adv.emp ? TB.adv.emp(n) : null; return e ? e.w[5] : { 'Jyoti Kshirsagar': 21638, 'Savita More': 24639 }[n] || 0; };
  const cutPc = (c, t) => { const r = J.SET.cut.rows.find((x) => x.what === t); return !r || r.basis === 'No cut' ? 0 : r.basis === '₹ per piece' ? r.amt : (c.rate * r.amt) / 100; };
  J.cutSum = (c) => { const full = Object.entries(c.v).reduce((s, [t, n]) => s + n * cutPc(c, t), 0); return { pcs: Object.values(c.v).reduce((a, b) => a + b, 0), full, amount: c.st === 'no' ? 0 : Math.round(full * c.share) / 100 }; };
  /* for the monthly pay run, month as 'Dec 2026'. One row per person: { emp, name, pcs, amount, reason, lots }. Approved cuts only, all: true adds the waiting ones.
     The monthly cap and the lowest take-home are already used. The pay run checks take-home again, because it knows the other deductions */
  J.wageCuts = (month, o = {}) => {
    if (month && month !== 'Dec 2026') return [];
    const cap = J.SET.cutx.rows[0].val, low = J.SET.cutx.rows[1].val, by = {};
    J.CUTS.filter((c) => c.emp && (c.st === 'ok' || (o.all && c.st === 'wait'))).forEach((c) => {
      const s = J.cutSum(c), x = by[c.name] = by[c.name] || { emp: c.emp, name: c.name, pcs: 0, amount: 0, v: {}, lots: [] };
      x.amount += s.amount; x.lots.push(c.lot); Object.entries(c.v).forEach(([t, n]) => { if (cutPc(c, t)) { x.v[t] = (x.v[t] || 0) + n; x.pcs += n; } });
    });
    return Object.values(by).map((x) => { const w = WAGE(x.name); return { emp: x.emp, name: x.name, pcs: x.pcs, amount: Math.min(x.amount, Math.max(0, Math.round(Math.min((w * cap) / 100, w - low)))), reason: 'Stitching defects: ' + Object.entries(x.v).map(([t, n]) => `${n} ${t.toLowerCase()}`).join(', '), lots: x.lots }; });
  };
  const CST = { ok: ['Approved', 'ok'], wait: ['Waiting for admin', 'warn'], no: ['No cut', 'info'] };
  J.cutCell = (lot, name) => { const c = J.CUTS.find((x) => x.lot === lot && x.name === name); return c ? (c.st === 'no' ? '<span class="muted">No cut</span>' : `<b>${TB.inr(J.cutSum(c).amount)}</b><span class="sub">${CST[c.st][0]}</span>`) : ''; };
  /* the month, one card per stitcher */
  J.cutCards = () => J.mask(`<div class="grid g2">${[...new Set(J.CUTS.map((c) => c.name))].map((n) => {
    const cs = J.CUTS.filter((c) => c.name === n), w = WAGE(n), ok = J.wageCuts('Dec 2026').filter((r) => r.name === n).reduce((s, r) => s + r.amount, 0), wait = cs.filter((c) => c.st === 'wait').reduce((s, c) => s + J.cutSum(c).amount, 0);
    return TB.card({ title: n, sub: w ? `December wage so far ${TB.inr(w)}, at most ${TB.inr((w * J.SET.cutx.rows[0].val) / 100)} may be cut` : 'Six machines, no single name', right: `<b class="jk-tot">${TB.inr(ok)}</b>`,
      body: `<ul class="jk-cut">${cs.map((c) => { const s = J.cutSum(c); return `<li><div class="row between">${TB.tag(c.lot)}<span>${s.amount ? `<b>${TB.inr(s.amount)}</b> ` : ''}${TB.pill(CST[c.st][0], CST[c.st][1])}</span></div><p>${c.item}: ${Object.entries(c.v).map(([t, k]) => `${k} ${t.toLowerCase()}`).join(', ')}</p><small>${esc(c.why)}. Proposed by ${c.by}${c.ap ? `, decided by ${c.ap[0]}, ${c.ap[1]}` : ''}.${c.seen ? ' ' + c.seen + '.' : ''}</small>${c.st === 'wait' && J.money() ? `<div class="row"><button type="button" class="btn sm primary" data-jk-cut="${c.id}" data-to="ok">Approve the cut</button><button type="button" class="btn sm" data-jk-cut="${c.id}" data-to="no">No cut</button></div>` : ''}</li>`; }).join('')}</ul>${wait ? `<p class="sm muted" style="margin-top:8px">${TB.inr(wait)} more if you approve.</p>` : ''}` });
  }).join('')}</div>`);
  J.stitchTable = () => {
    const sum = (f) => J.STITCH.reduce((s, r) => s + f(r), 0), foot = { n: 'Total', tot: sum((r) => r.tot), sec: sum((r) => r.sec), rej: sum((r) => r.rej) };
    J.ST_TYPES.forEach((t, i) => { foot['v' + i] = sum((r) => r.v[i]); });
    return J.mask(TB.table({ dense: true, cols: [{ k: 'n', t: 'Stitcher', nowrap: true, f: (v, r) => `${v}<span class="sub">${r.mc}</span>` }, { k: 'lot', t: 'Lot', nowrap: true, f: (v, r) => `${TB.tag(v)}<span class="sub">${r.at}</span>` }]
      .concat(J.ST_TYPES.map((t, i) => ({ k: 'v' + i, t, num: true, f: (v, r) => (r.v[i] ? `<b class="${r.v[i] > 5 ? 'badc' : ''}">${r.v[i]}</b>` : '<span class="muted">0</span>') })))
      .concat([{ k: 'tot', t: 'Pieces', num: true, f: (v) => `<b>${v}</b>` }, { k: 'sec', t: 'Seconds', num: true }, { k: 'rej', t: 'Rejected', num: true }, { k: 'cut', t: 'Wage cut', num: true, nowrap: true, f: (v, r) => J.cutCell(r.lot, r.n) }, { k: 'why', t: 'Cause', f: (v, r) => `<span class="${r.tone === 'bad' ? 'badc' : ''}">${v}</span>` }]), rows: J.STITCH, foot }));
  };

  const s = document.createElement('style');
  s.textContent = `
    .jk-eq { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px 18px; }
    .jk-eq > div { position: relative; background: var(--surface-2); border: 1px solid var(--line); border-radius: 9px; padding: 8px 10px; min-width: 0; font-variant-numeric: tabular-nums; }
    .jk-eq span { display: block; font-size: 12px; color: var(--muted); } .jk-eq b { font-size: 19px; color: var(--head); } .jk-eq small { color: var(--muted); margin-left: 3px; }
    .jk-eq i { position: absolute; left: -14px; top: 50%; transform: translateY(-50%); font-style: normal; font-weight: 700; color: var(--muted); }
    .jk-eq .w { background: var(--warn-soft); border-color: transparent; } .jk-eq .w b { color: var(--warn); }
    .jk-eq .b { background: var(--bad-soft); border-color: transparent; } .jk-eq .b b { color: var(--bad); }
    .jk-eq .z b { color: var(--ok); }
    .jk-say { font-size: 13px; margin: 8px 0 0; }
    .jk-2 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px 26px; margin-top: 6px; }
    .jk-lot h4, .jk-h4 { font-size: 13px; font-weight: 700; color: var(--head); margin: 14px 0 6px; }
    .jk-io { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, .9fr) minmax(0, 1.1fr); font-size: 13px; font-variant-numeric: tabular-nums; }
    .jk-io > span { padding: 5px 8px 5px 0; border-bottom: 1px solid var(--line-2); min-width: 0; overflow-wrap: break-word; } .jk-io .h { font-size: 11.5px; color: var(--muted); } .jk-io .v { font-weight: 600; } .jk-io small { display: block; font-weight: 400; color: var(--muted); font-size: 11.5px; }
    .jk-bad { list-style: none; margin: 0; padding: 0; } .jk-bad li { display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 8px; padding: 5px 0; border-bottom: 1px solid var(--line-2); font-size: 13px; align-items: baseline; }
    .jk-bad b { font-size: 16px; color: var(--bad); text-align: right; font-variant-numeric: tabular-nums; } .jk-bad small { display: block; color: var(--muted); font-size: 11.5px; }
    .jk-phs { display: flex; flex-wrap: wrap; gap: 8px; } .jk-ph { margin: 0; width: 104px; } .jk-ph svg { width: 104px; height: 70px; border-radius: 7px; border: 1px solid var(--line); } .jk-ph figcaption { font-size: 11.5px; color: var(--muted); margin-top: 2px; line-height: 1.3; }
    .jk-ph .bg { fill: var(--line-2); } .jk-ph .cl { fill: var(--surface); stroke: var(--line-strong); } .jk-ph .wv, .jk-ph .ln { stroke: var(--line-strong); stroke-width: 1; fill: none; } .jk-ph .nv { fill: hsl(228 48% 26%); } .jk-ph .nv2 { fill: hsl(226 40% 38%); } .jk-ph .cn, .jk-ph .pg { fill: var(--surface); stroke: var(--line-strong); }
    .jk-ph .ol { fill: var(--st-cut); opacity: .8; } .jk-ph .pt { fill: var(--haldi); opacity: .5; } .jk-ph .hl { fill: var(--bad); opacity: .75; } .jk-ph .sm1 { stroke: var(--st-stitch); stroke-width: 2; fill: none; }
    .jk-add { width: 104px; height: 70px; border: 1.5px dashed var(--line-strong); border-radius: 7px; background: transparent; color: var(--brand); font-weight: 600; font-size: 12.5px; cursor: pointer; }
    .jk-led { list-style: none; margin: 0; padding: 0; } .jk-led li { position: relative; padding: 0 0 10px 18px; font-size: 13px; } .jk-led li::before { content: ""; position: absolute; left: 0; top: 5px; width: 9px; height: 9px; border-radius: 50%; background: var(--muted); } .jk-led li:not(:last-child)::after { content: ""; position: absolute; left: 4px; top: 16px; bottom: -3px; width: 1px; background: var(--line-strong); }
    .jk-led .bad::before { background: var(--bad); } .jk-led .warn::before { background: var(--warn); } .jk-led .ok::before { background: var(--ok); } .jk-led .info::before { background: var(--info); } .jk-led span { display: block; color: var(--muted); font-size: 12.5px; }
    .jk-oc { display: flex; flex-wrap: wrap; gap: 6px; } .jk-oc button { height: 36px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--field-line); background: var(--field); font-size: 13px; font-weight: 600; cursor: pointer; } .jk-oc button.on { background: var(--inv); color: var(--on-inv); border-color: var(--inv); }
    .jk-more { margin-top: 12px; } .jk-more summary { cursor: pointer; color: var(--brand); font-weight: 600; padding: 6px 0; font-size: 13px; }
    .jk-sec + .jk-sec { margin-top: 18px; } .jk-sec > h4 { font-size: 13.5px; font-weight: 700; color: var(--head); margin: 0 0 8px; display: flex; gap: 8px; align-items: center; } .jk-sec > h4 > i { font-style: normal; font-size: 11.5px; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: var(--brand-soft); color: var(--brand); flex: none; } .jk-sec > h4 em { font-style: normal; font-weight: 400; color: var(--muted); }
    .jk-ds { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); gap: 4px 26px; }
    .jk-d { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px; border-bottom: 1px solid var(--line-2); padding: 4px 0; } .jk-d > span:first-child { min-width: 0; } .jk-d.has > span:first-child { font-weight: 700; color: var(--bad); }
    .jk-d .st { display: grid; grid-template-columns: 34px 46px 34px; flex: none; } .jk-d button { height: 34px; border: 1px solid var(--field-line); background: var(--surface-2); font-weight: 700; cursor: pointer; padding: 0; } .jk-d button:first-child { border-radius: 7px 0 0 7px; } .jk-d button:last-child { border-radius: 0 7px 7px 0; } .jk-d input { height: 34px; width: 46px; text-align: center; border: 1px solid var(--field-line); border-width: 1px 0; background: var(--field); font-variant-numeric: tabular-nums; border-radius: 0; }
    .jk-sw { display: grid; grid-template-columns: 1fr 1fr; max-width: 420px; } .jk-sw div { height: 64px; position: relative; border: 1px solid var(--line-strong); } .jk-sw div + div { border-left: 0; } .jk-sw span { position: absolute; left: 8px; bottom: 5px; font-size: 12px; font-weight: 600; } .jk-sw .nv { background: hsl(229 48% 24%); color: hsl(0 0% 100%); } .jk-sw .nv.b { background: hsl(229 47% 25%); } .jk-sw .wh { background: hsl(50 20% 96%); color: hsl(229 40% 18%); } .jk-sw .wh.b { background: hsl(50 24% 95%); }
    .jk-f { display: flex; gap: 14px; align-items: center; padding: 11px 16px; border-bottom: 1px solid var(--line-2); border-left: 4px solid var(--line-strong); } .jk-f:last-child { border-bottom: 0; } .jk-f.bad { border-left-color: var(--bad); } .jk-f.warn { border-left-color: var(--warn); } .jk-f.info { border-left-color: var(--info); } .jk-f[hidden] { display: none; }
    .jk-f .tx { flex: 1; min-width: 0; } .jk-f .tx > b { color: var(--head); } .jk-f .tx > span { display: block; color: var(--muted); font-size: 12.5px; } .jk-f .mt { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 4px; font-size: 12.5px; }
    .jk-f .en { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex: none; } .jk-f .vl { font-variant-numeric: tabular-nums; } .jk-f .en .btn { min-width: 136px; justify-content: center; }
    .jk-f .hd { color: var(--warn); font-weight: 600; } .jk-w { font-size: 13px; margin: 8px 0 0; }
    .jk-acc { margin-top: 12px; padding: 10px 14px; border-radius: 9px; background: var(--warn-soft); font-size: 13px; } .jk-acc.ok { background: var(--ok-soft); } .jk-acc > b { display: block; color: var(--head); } .jk-acc p { margin: 3px 0 0; } .jk-acc .r { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; margin-top: 8px; } .jk-acc .r > input { flex: 1 1 200px; max-width: 420px; min-width: 0; } .jk-acc label { display: flex; gap: 8px; align-items: center; } .jk-acc .r > .btn { flex: none; }
    .jk-in { height: 32px; max-width: 100%; border: 1px solid var(--field-line); border-radius: 7px; background: var(--field); color: var(--text); padding: 0 7px; font: inherit; font-size: 13px; } .jk-in.n { width: 76px; text-align: right; font-variant-numeric: tabular-nums; } .jk-iw { display: inline-flex; gap: 5px; align-items: center; } .jk-iw small { color: var(--muted); white-space: nowrap; } .jk-ck { width: 18px; height: 18px; accent-color: var(--brand); } .jk-was { color: var(--info); }
    .jk-misc { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 24px; font-size: 13px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--r); padding: 14px 16px; } .jk-misc > div > span:first-child { display: block; color: var(--muted); font-size: 12px; margin-bottom: 3px; } .jk-misc > div > small { display: block; color: var(--muted); margin-top: 3px; font-size: 12px; }
    .jk-cut { list-style: none; margin: 0; padding: 0; font-size: 13px; } .jk-cut li { padding: 9px 0; border-bottom: 1px solid var(--line-2); } .jk-cut li:last-child { border-bottom: 0; } .jk-cut p { margin: 4px 0 0; } .jk-cut small { color: var(--muted); font-size: 12px; } .jk-cut li > .row { margin-top: 2px; } .jk-tot { font-size: 18px; color: var(--head); font-variant-numeric: tabular-nums; }
    .jk-fl.small .jk-f { flex-wrap: wrap; gap: 8px; padding: 9px 12px; } .jk-fl.small .tx { flex: 1 1 200px; } .jk-fl.small .en .btn { min-width: 0; }
    @media (max-width: 1100px) { .jk-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } .jk-eq { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (max-width: 600px) {
      .jk-misc { grid-template-columns: minmax(0, 1fr); } .jk-in { height: 40px; } .jk-ck { width: 22px; height: 22px; }
      .jk-2 { grid-template-columns: minmax(0, 1fr); } .jk-eq { grid-template-columns: minmax(0, 1fr); gap: 0; border: 1px solid var(--line); border-radius: 9px; overflow: hidden; }
      .jk-eq > div { display: grid; grid-template-columns: 16px minmax(0, 1fr) max-content 24px; align-items: baseline; border: 0; border-bottom: 1px solid var(--line-2); border-radius: 0; padding: 7px 10px; } .jk-eq > div:last-child { border-bottom: 0; }
      .jk-eq i { position: static; transform: none; grid-column: 1; } .jk-eq span { grid-column: 2; font-size: 13px; } .jk-eq b { font-size: 16px; }
      .jk-f { flex-wrap: wrap; gap: 8px; padding: 11px 12px; } .jk-f .tx { flex: 1 1 100%; } .jk-f .en { flex: 1 1 100%; justify-content: space-between; } .jk-f .en .btn { margin-left: auto; }
      .jk-oc { display: grid; grid-template-columns: 1fr 1fr; } .jk-oc button { height: auto; min-height: 42px; padding: 4px 8px; } .jk-d .st { grid-template-columns: 40px 48px 40px; } .jk-d button, .jk-d input { height: 40px; } .jk-d input { width: 48px; } .jk-more summary { padding: 10px 0; }
    }`;
  document.head.appendChild(s);
})();
